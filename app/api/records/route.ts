import { json, readJson, session } from '../../access';

const exactKeys = new Map([
  ['taxhub-favorites','favorites'],
  ['taxhub-accountant-quotes','quotes'],
  ['taxhub-job-offer-comparisons-v1','offers'],
  ['taxhub-tax-scenarios','scenarios']
]);

function groupFor(key: string) {
  if (exactKeys.has(key)) return exactKeys.get(key);
  if (/^taxhub-savings-reviewed-[A-Z]{2}$/.test(key)) return 'savings';
  if (/^taxhub-moving:[A-Z]{2}:[A-Z]{2}$/.test(key)) return 'moving';
  if (/^taxhub-filing:[A-Z]{2}:[^:\r\n]{1,65}:(employee|self|inside|outside|umbrella)$/.test(key)) return 'filing';
}

export async function GET() {
  const {client,user,unavailable} = await session();
  if (unavailable) return json({error:'Account service unavailable.'},503);
  if (!client || !user) return json({error:'Sign in to access saved records.'},401);
  const {data,error} = await client.from('taxhub_saved_records').select('category,records,version').eq('owner_id',user.id);
  return error ? json({error:'Saved records are unavailable.'},503) : json({accountId:user.id,groups:data});
}

export async function PUT(request: Request) {
  const body = await readJson(request,310000);
  if (body instanceof Response) return body;
  const {client,user,unavailable} = await session();
  if (unavailable) return json({error:'Account service unavailable.'},503);
  if (!client || !user) return json({error:'Sign in to save records.'},401);
  if (body.accountId !== user.id) return json({error:'This tab belongs to a different session. Reload the page.'},409);
  const key = body.key;
  const value = body.value;
  const category = typeof key === 'string' && key.length < 100 ? groupFor(key) : null;
  const versions = body.versions;
  const version = category && versions && typeof versions === 'object'
    ? (versions as Record<string,unknown>)[category] ?? 0 : null;
  if (typeof key !== 'string' || !category || !Array.isArray(value) || value.length > 250 ||
      typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0 ||
      (category === 'favorites' && value.some(item => typeof item !== 'string' || !/^[A-Z]{2}$/.test(item)))) {
    return json({error:'Invalid saved record.'},400);
  }
  const selection = client.from('taxhub_saved_records');
  const {data:existing,error:readError} = await selection.select('records,version').eq('owner_id',user.id).eq('category',category).maybeSingle();
  if (readError) return json({error:'Saved records are unavailable.'},503);
  const conflict = () => json({error:'Saved records changed in another tab. Reload and try again.'},409);
  if ((existing?.version ?? 0) !== version) return conflict();
  const records = {...existing?.records,[key]:value};
  if (new TextEncoder().encode(JSON.stringify(records)).length > 300000) return json({error:'Saved records are full. Remove an entry and try again.'},413);
  const next = version + 1;
  const saved = existing
    ? await selection.update({records,version:next}).eq('owner_id',user.id).eq('category',category).eq('version',version).select('version').maybeSingle()
    : await selection.insert({owner_id:user.id,category,records,version:next}).select('version').single();
  if (saved.error?.code === '23505') return conflict();
  if (saved.error) return json({error:'The record could not be saved.'},503);
  if (!saved.data) return conflict();
  return json({category,version:saved.data.version});
}
