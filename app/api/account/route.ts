import { authClient, json, readJson, session } from '../../access';

export async function GET() {
  const {client,user,unavailable} = await session();
  if (unavailable) return json({error:'Account service unavailable.'},503);
  if (!client || !user) return json({enabled:Boolean(client),user:null});
  const {data,error} = await client.rpc('taxhub_is_admin');
  if (error) return json({error:'Account roles are unavailable.'},503);
  return json({enabled:true,user:{id:user.id,email:user.email,role:data === true ? 'admin' : 'member'}});
}

export async function POST(request: Request) {
  const body = await readJson(request,2048);
  if (body instanceof Response) return body;
  const client = await authClient();
  if (!client) return json({error:'Sign-in is unavailable.'},503);
  if (body.action === 'sign-out') {
    const {error} = await client.auth.signOut({scope:'local'});
    return error ? json({error:'Sign-out failed. Try again.'},503) : json({ok:true});
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({error:'Enter a valid email address.'},400);
  }
  if (body.action === 'request-code') {
    const {error} = await client.auth.signInWithOtp({email});
    if (error?.status === 429) return json({error:'Too many attempts. Wait before requesting another code.'},429);
    if (error && (error.status ?? 500) >= 500) return json({error:'Sign-in is temporarily unavailable.'},503);
    return json({ok:true});
  }
  if (body.action === 'verify-code' && typeof body.code === 'string' && /^\d{6}$/.test(body.code)) {
    const {error} = await client.auth.verifyOtp({email,token:body.code,type:'email'});
    if (error?.status === 429) return json({error:'Too many attempts. Wait before trying again.'},429);
    return error ? json({error:'The code is invalid or expired.'},400) : json({ok:true});
  }
  return json({error:'Invalid sign-in request.'},400);
}
