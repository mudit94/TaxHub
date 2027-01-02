import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

test('local preview serves the app and assets without an API key', {timeout: 90000}, async t => {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const {port} = listener.address();
  await new Promise(resolve => listener.close(resolve));
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: {...process.env, PORT: String(port), OPENAI_API_KEY: '', SUPABASE_URL:'', SUPABASE_PUBLISHABLE_KEY:''}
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

  // Netlify inserts a line break and a hosting comment after the charset meta.
  // The cleanup must run in the served document before React hydrates it.
  const bootstrap = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => match[1]).find(script => script.includes('document.head.childNodes'));
  assert.ok(bootstrap, 'document initialization script is present');
  const meta = {nodeType: 1, content: '#ffffff'};
  const comment = {nodeType: 8, textContent: 'Netlify hosting facts'};
  const whitespace = {nodeType: 3, textContent: '\n  ', remove() { nodes.splice(nodes.indexOf(this),1); }};
  const nodes = [meta, whitespace, comment];
  const document = {head:{childNodes:nodes}, documentElement:{dataset:{}}, querySelector: () => meta};
  runInNewContext(bootstrap,{document, Node:{TEXT_NODE:3}, localStorage:{getItem: () => 'dark'}});
  assert.deepEqual(nodes,[meta, comment]);
  assert.equal(document.documentElement.dataset.theme,'dark');
  assert.equal(meta.content,'#121d31');

  const runtime = await fetch(base + '/taxhub-runtime.js');
  assert.equal(runtime.status, 200);
  const shell = await runtime.text();
  assert.match(shell, /function loadTaxHubFeature/);
  assert.doesNotMatch(shell, /function renderCalculator/);
  const calculator = await fetch(base + '/taxhub-features/calculator.js');
  assert.equal(calculator.status, 200);
  assert.match(await calculator.text(), /function renderCalculator/);
  assert.deepEqual(await (await fetch(base + '/api/chat')).json(), {enabled: false});
  assert.equal((await fetch(base + '/api/chat', {method: 'POST'})).status, 503);
  assert.deepEqual(await (await fetch(base + '/api/account')).json(), {enabled:false,user:null});
  assert.equal((await fetch(base + '/api/records')).status,401);
  const admin = await fetch(base + '/api/admin',{
    method:'POST',headers:{'Content-Type':'application/json',Origin:'https://unrelated.invalid'},body:'{}'
  });
  assert.equal(admin.status,403);
  assert.equal((await fetch(base + '/.git/config')).status, 404);
});
