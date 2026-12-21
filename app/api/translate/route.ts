import translate from '../../../netlify/functions/translate.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return translate(request);
}
