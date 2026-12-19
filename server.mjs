import { createServer } from 'node:http';
import next from 'next';
import './scripts/prepare-runtime.mjs';

const hostname = '127.0.0.1';
const port = Number(process.env.PORT || 8766);
const app = next({ dev: true, hostname, port });
await app.prepare();
const handler = app.getRequestHandler();
createServer((request, response) => {
  if (![`${hostname}:${port}`, `localhost:${port}`].includes(request.headers.host)) {
    response.writeHead(403, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
    response.end(JSON.stringify({error: 'Open TaxHub through its local preview URL'}));
    return;
  }
  return handler(request, response);
}).listen(port, hostname, () => {
  console.log(`TaxHub at http://${hostname}:${port}`);
});
