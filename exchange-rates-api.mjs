const cacheDuration = 60 * 60 * 1000;
let cached;
let pending;

export async function readOpenExchangeRates({appId = process.env.OPEN_EXCHANGE_RATES_APP_ID, fetchRates = fetch, now = Date.now} = {}) {
  if (!appId) return null;
  if (cached && cached.expires > now()) return cached.data;
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetchRates('https://openexchangerates.org/api/latest.json',{
        headers:{Authorization:`Token ${appId}`},
        signal:AbortSignal.timeout(8000),
        cache:'no-store'
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (data.base !== 'USD' || !Number.isFinite(data.timestamp) || !data.rates || typeof data.rates !== 'object') return null;
      const rates = Object.fromEntries(Object.entries(data.rates).filter(([currency,rate]) => /^[A-Z]{3}$/.test(currency) && Number.isFinite(rate) && rate > 0));
      rates.USD = 1;
      const result = {base:'USD',timestamp:data.timestamp,rates};
      cached = {data:result,expires:now()+cacheDuration};
      return result;
    } catch {
      return null;
    }
  })();
  try { return await pending; }
  finally { pending = undefined; }
}
