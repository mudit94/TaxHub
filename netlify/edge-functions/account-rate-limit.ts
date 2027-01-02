export default function accountRateLimit() {}

export const config = {
  path: '/api/account',
  method: 'POST',
  rateLimit: {windowLimit: 15, windowSize: 60, aggregateBy: ['ip','domain']}
};
