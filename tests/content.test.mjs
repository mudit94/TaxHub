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
for (const file of ['data', 'tax-schedules', 'ir35', 'calculator', 'savings', 'glossary', 'planning',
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

test('additional resident models calculate known thresholds', () => {
  const cases = [ ['NZ',15600,1638], ['SG',21000,0], ['IE',44000,4800],
    ['EE',18400,2200], ['DE',12348,0], ['CA',16452,0], ['AE',100000,0],
    ['ZA',99000,0], ['PL',120000,10800], ['BG',20000,2000] ];
  for (const [code,gross,expected] of cases) {
    const result = evaluate(`taxModels.${code}.calculate({gross:${gross},expenses:0,selfEmployed:false})`);
    assert.ok(Math.abs(result.incomeTax-expected)<.01,code);
  }
  assert.equal(run('taxModels.AE.calculate({gross:1500000,expenses:500000,selfEmployed:true}).incomeTax'),56250);
});

test('local-rate calculator handles progressive and flat schedules and rejects incomplete schedules', () => {
  assert.equal(run('calculateLocalTax(50000,5000,5000,1000,parseLocalTaxBands("10000 0\\n30000 10\\n* 20")).incomeTax'),3000);
  assert.equal(run('calculateLocalTax(10000,0,0,0,parseLocalTaxBands("* 15")).incomeTax'),1500);
  for (const bands of ['', '10000 10', '10000 10\n5000 20\n* 30', '* 101']) {
    assert.throws(() => run(`parseLocalTaxBands(${JSON.stringify(bands)})`));
  }
  assert.equal(run('calculatorCountryPicker("BR").match(/<option /g).length'),run('countries.length'));
});

test('every country has a valid default currency and built-in models agree', () => {
  assert.equal(run('countries.every(country => /^[A-Z]{3}$/.test(country.currency))'),true);
  assert.equal(run('countries.length'),run('Object.keys(countryCurrencies).length'));
  assert.equal(run('Object.entries(taxModels).every(([code,model]) => byCode.get(code).currency === model.currency)'),true);
  assert.equal(run('byCode.get("MY").currency'),'MYR');
  assert.equal(run('byCode.get("ZW").currency'),'ZWG');
  assert.equal(run('byCode.get("BG").currency'),'EUR');
});

test('country presets have valid annual bands, matching currency and explicit provenance', () => {
  const all = evaluate('countries.filter(country => !Object.hasOwn(taxModels,country.code)).map(country => ({code:country.code,currency:country.currency,preset:localTaxPreset(country)}))');
  for (const {code,currency,preset} of all) {
    assert.equal(preset.currency,currency,code);
    if (!preset.bands.length) continue;
    assert.ok(preset.year && preset.source,code);
    assert.doesNotThrow(() => run(`parseLocalTaxBands(formatLocalTaxBands(${JSON.stringify(preset.bands)}))`),code);
  }
  assert.equal(run('localTaxPreset(byCode.get("MY")).year'),'2026');
  assert.equal(run('formatLocalTaxBands(localTaxPreset(byCode.get("MY")).bands).split("\\n")[0]'),'5000 0');
  assert.equal(run('calculateLocalTax(100000,0,0,0,parseLocalTaxBands(formatLocalTaxBands(localTaxPreset(byCode.get("MY")).bands))).incomeTax'),9400);
  assert.equal(run('localTaxPreset(byCode.get("ZW")).currency'),'ZWG');
  assert.equal(run('localTaxPreset(byCode.get("MV")).bands.at(-1)[1]'),15);
  assert.equal(run('localTaxPreset(byCode.get("VE")).bands[0][0]'),43000);
  assert.equal(run('localTaxPreset(byCode.get("VE")).verified'),false);
  assert.equal(run('localTaxPreset(byCode.get("KP")).bands.length'),0);
  assert.equal(run('calculateLocalTax(2100000,0,0,0,parseLocalTaxBands(formatLocalTaxBands(localTaxPreset(byCode.get("AO")).bands))).incomeTax'),198000);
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
