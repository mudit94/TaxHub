import { isAccountId, json, readJson, session } from '../../access';

export async function POST(request: Request) {
  const body = await readJson(request,2048);
  if (body instanceof Response) return body;
  const {client,user,unavailable} = await session();
  if (unavailable) return json({error:'Account service unavailable.'},503);
  if (!client || !user) return json({error:'Sign in to manage access.'},401);
  const {data:admin,error:roleError} = await client.rpc('taxhub_is_admin');
  if (roleError) return json({error:'Account roles are unavailable.'},503);
  if (admin !== true) return json({error:'Administrator access is required.'},403);
  if (!isAccountId(body.target) || body.target.toLowerCase() === user.id ||
      typeof body.enabled !== 'boolean' || body.accountId !== user.id) {
    return json({error:'Enter another member’s account ID.'},400);
  }
  const {error} = await client.rpc('taxhub_set_admin',{target:body.target,enabled:body.enabled});
  if (error?.code === '42501') return json({error:'Administrator access is required.'},403);
  if (error?.code === '23503') return json({error:'No account matched that ID.'},404);
  return error ? json({error:'Access could not be updated.'},503) : json({ok:true});
}
