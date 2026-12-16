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
  const {status, ...reply} = await generateChatReply(await request.text(), key, process.env.OPENAI_MODEL);
  return Response.json(reply, {status, headers});
}

export const config = {
  path: '/api/chat',
  rateLimit: {windowLimit: 12, windowSize: 60, aggregateBy: ['ip']}
};
