import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {test} from 'node:test';

test('local preview serves the app and assets without an API key', {timeout: 90000}, async t => {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const {port} = listener.address();
  await new Promise(resolve => listener.close(resolve));
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: {...process.env, PORT: String(port), OPENAI_API_KEY: ''}
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await once(child, 'exit');
    }
  });
  const base = 'http://127.0.0.1:' + port;
  const deadline = Date.now() + 75000;
  while (true) {
    if (child.exitCode !== null) throw new Error('Preview exited: ' + child.exitCode);
    try {
      if ((await fetch(base + '/api/chat')).ok) break;
    } catch { /* Wait for the Next.js preview to start. */ }
    if (Date.now() > deadline) throw new Error('Preview did not start');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  const homepage = await fetch(base);
  assert.equal(homepage.status, 200);
  const html = await homepage.text();
  assert.match(html, /TaxHub/);
  assert.doesNotMatch(html, /taxhub-chat-api.*enabled/);
  assert.match(html, /id="main-navigation"/);
  assert.match(html, /id="chat-panel"/);
  const runtime = await fetch(base + '/taxhub-runtime.js');
  assert.equal(runtime.status, 200);
  assert.match(await runtime.text(), /function renderCalculator/);
  assert.deepEqual(await (await fetch(base + '/api/chat')).json(), {enabled: false});
  assert.equal((await fetch(base + '/api/chat', {method: 'POST'})).status, 503);
  assert.equal((await fetch(base + '/.git/config')).status, 404);
});
