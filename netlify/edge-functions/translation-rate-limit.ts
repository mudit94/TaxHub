// Leave request validation and translation to the downstream handler.
export default function translationRateLimit() {}

export const config = {
  path: '/api/translate',
  method: 'POST',
  rateLimit: {windowLimit: 40, windowSize: 60, aggregateBy: ['ip','domain']}
};
