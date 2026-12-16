import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {generateChatReply} from './chat-api.mjs';

const key = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL;
const generationEnabled = Boolean(key);
const port = Number(process.env.PORT || 8766);
const mime = {html: 'text/html', js: 'text/javascript', css: 'text/css'};

function json(response, status, body) {
  response.writeHead(status, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
  response.end(JSON.stringify(body));
}

async function handleChat(request, response) {
  if (!generationEnabled) return json(response, 503, {error: 'Generation unavailable'});
  if (request.headers.origin !== 'http://' + request.headers.host ||
      !request.headers['content-type']?.startsWith('application/json')) {
    return json(response, 403, {error: 'Expected a same-origin JSON request'});
  }
  let body = '';
  try {
    request.setEncoding('utf8');
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 16000) return json(response, 413, {error: 'Request too large'});
    }
  } catch {
    return json(response, 400, {error: 'Invalid request body'});
  }
  const {status, ...reply} = await generateChatReply(body, key, model);
  return json(response, status, reply);
}

createServer(async (request, response) => {
  const origin = 'http://127.0.0.1:' + port;
  if (![new URL(origin).host, 'localhost:' + port].includes(request.headers.host)) {
    return json(response, 403, {error: 'Open TaxHub through its local preview URL'});
  }
  const path = new URL(request.url, origin).pathname;
  if (path === '/api/chat' && request.method === 'POST') return handleChat(request, response);
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (request.method !== 'GET' || !/^(index\.html|[a-z0-9-]+\.(js|css))$/.test(file)) {
    return json(response, 404, {error: 'Not found'});
  }
  try {
    let content = await readFile(new URL('./' + file, import.meta.url), 'utf8');
    if (file === 'index.html' && generationEnabled) {
      content = content.replace('</head>', '<meta name="taxhub-chat-api" content="enabled">\n</head>');
    }
    response.writeHead(200, {'Content-Type': mime[file.split('.').pop()] + '; charset=utf-8', 'Cache-Control': 'no-store'});
    response.end(content);
  } catch {
    json(response, 404, {error: 'Not found'});
  }
}).listen(port, '127.0.0.1', () => {
  console.log('TaxHub at http://127.0.0.1:' + port + (generationEnabled ? ' (generated answers enabled)' : ' (local retrieval)'));
});
