import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {test} from 'node:test';

test('local preview serves the app and assets without an API key', {timeout: 10000}, async t => {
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
  await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(([code]) => { throw new Error('Preview exited: ' + code); })
  ]);
  const base = 'http://127.0.0.1:' + port;
  const homepage = await fetch(base);
  assert.equal(homepage.status, 200);
  const html = await homepage.text();
  assert.match(html, /TaxHub/);
  assert.doesNotMatch(html, /taxhub-chat-api.*enabled/);
  for (const [, asset] of html.matchAll(/(?:src|href)="([a-z0-9-]+\.(?:js|css))"/g)) {
    const response = await fetch(base + '/' + asset);
    assert.equal(response.status, 200, asset);
    assert.ok((await response.text()).length > 0, asset);
  }
  assert.equal((await fetch(base + '/api/chat', {method: 'POST'})).status, 503);
  assert.equal((await fetch(base + '/.git/config')).status, 404);
});
