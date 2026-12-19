import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateChatReply} from '../chat-api.mjs';
import chat from '../netlify/functions/chat.mjs';

const payload = JSON.stringify({
  question: 'Where do I file?',
  country: 'GB',
  sources: [{title: 'Filing', text: 'Use the filing checklist.'}]
});

test('invalid and oversized requests are rejected before contacting the provider', async () => {
  for (const body of ['{', '{}', '{"question":"   "}', 'null']) {
    assert.equal((await generateChatReply(body, 'test')).status, 400);
  }
  assert.equal((await generateChatReply('x'.repeat(16001), 'test')).status, 413);
});

test('grounded responses trim text and retain only valid source indices', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const request = JSON.parse(options.body);
    assert.equal(request.model, 'test-model');
    assert.equal(request.store, false);
    assert.equal(request.text.format.strict, true);
    assert.deepEqual(JSON.parse(request.input), JSON.parse(payload));
    return Response.json({output: [{content: [{type: 'output_text',
      text: JSON.stringify({answer: ' Use the checklist. ', citations: [0, -1, 4]})}]}]});
  });
  assert.deepEqual(await generateChatReply(payload, 'test', 'test-model'),
    {status: 200, answer: 'Use the checklist.', citations: [0]});
});

test('provider errors and ungrounded replies return safe fallback codes', async t => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: 401}));
  for (const [status, reason] of [[401, 'credentials'], [429, 'limit'], [404, 'model'], [500, 'upstream']]) {
    fetchMock.mock.mockImplementation(async () => new Response(null, {status}));
    assert.deepEqual(await generateChatReply(payload, 'test'),
      {status: 502, error: 'Generation unavailable', reason});
  }
  fetchMock.mock.mockImplementation(async () => Response.json({output: [{content: [
    {type: 'output_text', text: '{"answer":"Unsupported","citations":[9]}'}
  ]}]}));
  assert.equal((await generateChatReply(payload, 'test')).status, 502);
});

test('Netlify endpoint supports status checks, rejects unsupported methods and disabled generation', async t => {
  const original = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  t.after(() => {
    if (original !== undefined) process.env.OPENAI_API_KEY = original;
  });
  const url = 'https://example.test/api/chat';
  assert.deepEqual(await (await chat(new Request(url))).json(), {enabled: false});
  assert.equal((await chat(new Request(url, {method: 'DELETE'}))).status, 405);
  assert.equal((await chat(new Request(url, {method: 'POST', body: payload}))).status, 503);
  process.env.OPENAI_API_KEY = 'test';
  assert.equal((await chat(new Request(url, {method: 'POST', body: payload}))).status, 403);
  const headers = {origin: 'https://example.test', 'content-type': 'application/json'};
  assert.equal((await chat(new Request(url, {method: 'POST', headers, body: 'x'.repeat(16001)}))).status, 413);
  assert.equal((await chat(new Request(url, {method: 'POST', headers, body: '{}'}))).status, 400);
});
