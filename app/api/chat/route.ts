import chat from '../../../netlify/functions/chat.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return chat(request);
}

export async function POST(request: Request): Promise<Response> {
  return chat(request);
}
