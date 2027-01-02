import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const privateHeaders = {'Cache-Control':'private, no-store'};
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function json(body: unknown, status = 200) {
  return Response.json(body,{status,headers:privateHeaders});
}

export function isAccountId(value: unknown): value is string {
  return typeof value === 'string' && uuid.test(value);
}

export async function authClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url,key,{
    cookieOptions:{httpOnly:true,secure:process.env.NODE_ENV === 'production',sameSite:'lax'},
    cookies:{
      getAll:() => jar.getAll(),
      setAll:values => {
        for (const {name,value,options} of values) jar.set(name,value,options);
      }
    }
  });
}

export async function session() {
  const client = await authClient();
  if (!client) return {client:null,user:null,unavailable:false};
  const {data:{user},error} = await client.auth.getUser();
  const unavailable = Boolean(error && error.name !== 'AuthSessionMissingError' && ![400,401,403].includes(error.status ?? 0));
  return {client,user:user?.is_anonymous ? null : user,unavailable};
}

export async function readJson(request: Request, limit: number): Promise<Record<string,unknown> | Response> {
  if (request.headers.get('origin') !== new URL(request.url).origin ||
      request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return json({error:'Expected a same-origin JSON request.'},403);
  }
  const reader = request.body?.getReader();
  if (!reader) return json({error:'Missing request body.'},400);
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return json({error:'Request too large.'},413);
      }
      text += decoder.decode(value,{stream:true});
    }
    const body = JSON.parse(text + decoder.decode());
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch { /* Treat an unreadable body as invalid. */ }
  return json({error:'Invalid JSON request.'},400);
}
