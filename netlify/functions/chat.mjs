import {generateChatReply} from '../../chat-api.mjs';

const headers = {'Cache-Control': 'no-store'};

export default async function chat(request) {
  const key = process.env.OPENAI_API_KEY;
  if (request.method === 'GET') return Response.json({enabled: Boolean(key)}, {headers});
  if (request.method !== 'POST') return new Response(null, {status: 405, headers: {...headers, Allow: 'GET, POST'}});
  if (!key) return Response.json({error: 'Generation unavailable'}, {status: 503, headers});
  if (request.headers.get('origin') !== new URL(request.url).origin ||
      request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return Response.json({error: 'Expected a same-origin JSON request'}, {status: 403, headers});
  }
  let body = '';
  try {
    const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader();
    if (reader) {
      try {
        while (true) {
          const {done, value} = await reader.read();
          if (done) break;
          body += value;
          if (body.length > 16000) {
            await reader.cancel();
            return Response.json({error: 'Request too large'}, {status: 413, headers});
          }
        }
      } finally {
        reader.releaseLock();
      }
    }
  } catch {
    return Response.json({error: 'Invalid request body'}, {status: 400, headers});
  }
  const {status, ...reply} = await generateChatReply(body, key, process.env.OPENAI_MODEL);
  return Response.json(reply, {status, headers});
}

export const config = {
  path: '/api/chat',
  rateLimit: {windowLimit: 12, windowSize: 60, aggregateBy: ['ip']}
};
