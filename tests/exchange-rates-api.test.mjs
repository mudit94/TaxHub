import test from 'node:test';
import assert from 'node:assert/strict';
import {readOpenExchangeRates} from '../exchange-rates-api.mjs';

test('returns unavailable without a configured token or when the provider fails', async () => {
  assert.equal(await readOpenExchangeRates({appId:''}),null);
  assert.equal(await readOpenExchangeRates({appId:'test',fetchRates:async()=>({ok:false})}),null);
});

test('uses a server token, filters rates and shares a cached USD table', async () => {
  let calls = 0;
  const fetchRates = async (url,options) => {
    calls++;
    assert.equal(url,'https://openexchangerates.org/api/latest.json');
    assert.equal(options.headers.Authorization,'Token test');
    return {ok:true,json:async()=>({base:'USD',timestamp:1700000000,rates:{GBP:0.8,INR:80,BAD:-1,malformed:2}})};
  };
  const options = {appId:'test',fetchRates,now:()=>100};
  const [a,b] = await Promise.all([readOpenExchangeRates(options),readOpenExchangeRates(options)]);
  assert.equal(calls,1);
  assert.deepEqual(a,b);
  assert.deepEqual(a.rates,{GBP:0.8,INR:80,USD:1});
  assert.equal(a.rates.GBP/a.rates.INR,0.01);
  await readOpenExchangeRates(options);
  assert.equal(calls,1);
});
