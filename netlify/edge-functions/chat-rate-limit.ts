// Apply the quota before the Next.js route or a Netlify Function handles the request.
export default function chatRateLimit() {}

export const config = {
  path: '/api/chat',
  method: 'POST',
  rateLimit: {windowLimit: 12, windowSize: 60, aggregateBy: ['ip','domain']}
};
