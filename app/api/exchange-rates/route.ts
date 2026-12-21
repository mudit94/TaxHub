import {readOpenExchangeRates} from '../../../exchange-rates-api.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const data = await readOpenExchangeRates();
  if (!data) return Response.json({error:'Exchange rate provider unavailable'},{status:503,headers:{'Cache-Control':'no-store'}});
  return Response.json(data,{headers:{
    'Cache-Control':'public, max-age=300, s-maxage=3600',
    'Netlify-CDN-Cache-Control':'public, s-maxage=3600'
  }});
}
