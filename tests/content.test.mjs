import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const storage = new Map();
const context = vm.createContext({
  TextEncoder,
  localStorage: {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value)
  },
  document: {querySelector: () => ({querySelector: () => ({textContent: 'TaxHub guidance'})})}
});
const run = code => vm.runInContext(code, context);
for (const file of ['data', 'ir35', 'calculator', 'savings', 'glossary', 'planning',
  'filing', 'deadlines', 'scenarios', 'moving', 'chat-content']) {
  run(readFileSync(new URL('../' + file + '.js', import.meta.url), 'utf8'));
}
run("const byCode = new Map(countries.map(country => [country.code, country]));");
const evaluate = code => JSON.parse(JSON.stringify(run(code)));

test('progressive bands charge only income within each band', () => {
  assert.equal(run('bandTax(100, [[100, 0], [200, .1], [Infinity, .2]])'), 0);
  assert.equal(run('bandTax(250, [[100, 0], [200, .1], [Infinity, .2]])'), 20);
});

test('calculator regression cases for all four supported countries', () => {
  const cases = [
    ['GB', '{gross: 12570, expenses: 0, selfEmployed: false, region: "england"}', 0, 0],
    ['GB', '{gross: 22570, expenses: 0, selfEmployed: false, region: "england"}', 2000, 800],
    ['IN', '{gross: 475000, expenses: 0, regime: "new", ageGroup: "under60"}', 0, 0],
    ['US', '{gross: 26100, expenses: 0, filingStatus: "single", itemized: 0}', 1000, 1996.65],
    ['AU', '{gross: 18200, expenses: 0, standardWorkDeduction: false}', 0, 0]
  ];
  for (const [code, input, tax, contribution] of cases) {
    const result = evaluate(`taxModels.${code}.calculate(${input})`);
    assert.equal(result.incomeTax, tax, code);
    assert.ok(Math.abs(result.contribution - contribution) < .01, code);
    assert.ok(result.taxable >= 0, code);
  }
});

test('tax-year labels and payment estimates retain their scope', () => {
  assert.equal(run('taxModels.GB.year'), '6 April 2026 – 5 April 2027');
  const format = "new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP'})";
  assert.match(run(`paymentComparison(taxModels.GB, false, '120', 100, 50, ${format})`), /Potential refund/);
  assert.match(run(`paymentComparison(taxModels.GB, true, '120', 100, 50, ${format})`), /Estimated balance due/);
});

test('deadline export contains selected events, source links and folded UTF-8 lines', () => {
  const calendar = run('deadlineCalendarText("GB", deadlineModels.GB.entries.slice(0, 2))');
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, 2);
  assert.match(calendar, /DTSTART;VALUE=DATE:20270131/);
  assert.match(calendar, /URL:https:\/\/www\.gov\.uk/);
  assert.ok(calendar.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
});

test('chat retrieval uses glossary content, respects country, and excludes unrelated queries', () => {
  run("const chatIndex = buildChatIndex(value => value.toLowerCase().replace(/[^a-z0-9 ]/g, ' '));");
  const glossary = evaluate('chatIndex.search("double taxation", undefined, "glossary")');
  assert.ok(glossary.some(doc => doc.path === 'glossary'));
  const records = evaluate('chatIndex.search("filing records", "GB", "filing")');
  assert.ok(records.length > 0);
  assert.ok(records.every(doc => !doc.country || doc.country === 'GB'));
  assert.equal(run('chatIndex.search("spacecraft nebula guitar").length'), 0);
});

test('saved scenarios reject corrupt and non-finite records', () => {
  storage.set('taxhub-tax-scenarios', 'invalid json');
  assert.equal(run('readTaxScenarios().length'), 0);
  storage.set('taxhub-tax-scenarios', JSON.stringify([{code: 'GB'}, {code: 'XX'}]));
  assert.equal(run('readTaxScenarios().length'), 0);
});
