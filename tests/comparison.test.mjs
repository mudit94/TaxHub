import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const storage = new Map();
const context = vm.createContext({sessionStorage:{getItem:key => storage.get(key),setItem:(key,value) => storage.set(key,value)}});
for (const file of ['data','tax-schedules','tax-reliefs','income-tax','tax-estimate-ui','comparison']) {
  vm.runInContext(readFileSync(new URL(`../${file}.js`,import.meta.url),'utf8'),context);
}
const evaluate = source => JSON.parse(JSON.stringify(vm.runInContext(source,context)));

test('comparison uses own currency and current calculator model results',() => {
  const results = evaluate("['GB','US','IN','AU'].map(code => comparisonEstimate(countries.find(c=>c.code===code),100000,false))");
  assert.deepEqual(results.map(item=>item.currency),['GBP','USD','INR','AUD']);
  assert.equal(results[0].incomeTax,27432);
  assert.equal(results[2].incomeTax,0);
  assert.ok(results.every(item=>Number.isFinite(item.incomeTax) && Number.isFinite(item.contribution)));
});

test('comparison retains local schedule scope and supported automatic deductions',() => {
  const result = evaluate("comparisonEstimate(countries.find(c=>c.code==='TW'),1000000,false)");
  assert.equal(result.currency,'TWD');
  assert.equal(result.taxable,536000);
  assert.match(result.scope,/Income tax only/);
  assert.ok(result.savings>0);
  const unavailable = evaluate('countries.filter(c => !taxModels[c.code] && localTaxPreset(c).salaryOnly).every(c=>comparisonEstimate(c,100000,true) === null)');
  assert.equal(unavailable,true);
});

test('breakdown handles costs and includes all modeled income components',() => {
  const values = evaluate('taxBreakdownParts({incomeTax:12,contribution:3,expenses:5,pension:10,afterTax:70})');
  assert.equal(values.reduce((total,part)=>total+part[1],0),100);
  assert.equal(evaluate('taxBreakdownParts({incomeTax:12,afterTax:-2})')[0][1],0);
});

test('recent calculator results are limited to six within session storage',() => {
  vm.runInContext("for (let i=0;i<8;i++) rememberTaxCalculation({code:'GB',gross:i})",context);
  const records = JSON.parse(storage.get('taxhub-recent-calculations'));
  assert.equal(records.length,6);
  assert.equal(records[0].gross,7);
});
