import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const storage = new Map();
const context = vm.createContext({
  TextEncoder,
  normalize: value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim(),
  localStorage: {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value)
  },
  document: {querySelector: () => ({querySelector: () => ({textContent: 'TaxHub guidance'})})}
});
const run = code => vm.runInContext(code, context);
for (const file of ['data', 'advisor-directory', 'tax-schedules', 'tax-reliefs', 'ir35', 'income-tax', 'calculator', 'savings-country-details', 'savings', 'glossary', 'planning-country-data', 'planning',
  'filing', 'deadlines', 'account-storage', 'scenario-storage', 'scenarios', 'moving', 'global-search', 'chat-content']) {
  run(readFileSync(new URL('../' + file + '.js', import.meta.url), 'utf8'));
}
run("const byCode = new Map(countries.map(country => [country.code, country]));");
run("taxHubAccount = {enabled:false,user:null};");
const evaluate = code => JSON.parse(JSON.stringify(run(code)));

test('global search finds country, tool, financial term and advisor deep links', () => {
  assert.equal(run('globalSearchResults("Malaysia")[0].path'),'country/MY');
  assert.ok(run('globalSearchResults("Compare countries").some(entry => entry.path === "comparison")'));
  assert.ok(run('globalSearchResults("EBITDA").some(entry => entry.path.startsWith("glossary/search/"))'));
  assert.ok(run('globalSearchResults("Marul Chandak").some(entry => entry.path.startsWith("advisors/GB/"))'));
  assert.equal(run('globalSearchResults("not-a-real-search-term").length'),0);
});

test('tax savings guidance covers every country and keeps country-specific source links', () => {
  assert.equal(run('countries.every(country => savingsOptionsFor(country).length > 0)'), true);
  assert.equal(run('Object.keys(savingsGuides).length'),run('countries.length'));
  assert.ok(run('new Set(worldwideSavingsMeasures.map(row => row[0])).size >= 153'));
  assert.equal(run('worldwideSavingsMeasures.every(row => row.length === 8 && row.slice(2).every(Boolean))'),true);
  assert.ok(run('savingsOptionsFor(byCode.get("AL")).some(entry => entry[5]?.includes("600,000"))'));
  assert.ok(run('savingsOptionsFor(byCode.get("MY")).some(entry => entry[1].includes("retirement"))'));
  assert.ok(run('savingsOptionsFor(byCode.get("GB")).some(entry => entry[0] === "outside")'));
  assert.ok(run('savingsOptionsFor(byCode.get("AF")).some(entry => entry[0] === "self")'));
  assert.equal(run('countries.every(country => savingsOptionsFor(country).every(entry => entry[3].startsWith("https://")))'),true);
});

test('advisor contacts use supported jurisdictions and distinguish sourced profiles from referrals', () => {
  const entries = evaluate('advisors');
  assert.ok(new Set(entries.map(person => person.country).filter(Boolean)).size >= 197);
  assert.ok(entries.every(person => person.country === null || run(`byCode.has(${JSON.stringify(person.country)})`)));
  assert.ok(entries.every(person => person.name && person.title && /^https:\/\//.test(person.source)));
  assert.ok(entries.filter(person => person.kind === 'network').every(person => person.quote === false && !person.email));
  assert.ok(entries.some(person => person.country === 'MY' && person.linkedin && person.email));
  assert.ok(entries.some(person => person.country === 'NR' && person.linkedin && person.quote === false));
  assert.ok(entries.some(person => person.country === 'KP' && person.kind === 'regional'));
});

test('advisor filters distinguish reported credentials from referrals and contact availability', () => {
  assert.equal(run('advisorMatchesQualification({title:"Chartered accountant", kind:"network"},"chartered")'),false);
  assert.equal(run('advisorMatchesQualification({title:"Chartered accountant"},"chartered")'),true);
  assert.equal(run('advisorMatchesQualification({title:"Accountant", note:"Professional credential confirmation pending."},"referral")'),true);
  assert.equal(run('advisorMatchesContact({email:"a@example.org", linkedin:"example"},"both")'),true);
  assert.equal(run('advisorMatchesContact({email:"a@example.org", quote:false},"quote")'),false);
  assert.equal(run('advisorMatchesSpecialty({title:"Personal tax advisory"},"tax")'),true);
});

test('savings checklist categories and calendar grid preserve applicable data', () => {
  assert.deepEqual(evaluate('savingsEntryCategories(["all","Review pension and medical insurance"])'),['retirement','health']);
  const dates = evaluate('deadlineCalendarDays(2028,1)');
  assert.equal(dates.length,30);
  assert.equal(dates[0],null);
  assert.equal(dates[1],'2028-02-01');
  assert.equal(dates.at(-1),'2028-02-29');
});

test('progressive bands charge only income within each band', () => {
  assert.equal(run('bandTax(100, [[100, 0], [200, .1], [Infinity, .2]])'), 0);
  assert.equal(run('bandTax(250, [[100, 0], [200, .1], [Infinity, .2]])'), 20);
});

test('India new regime distinguishes 2.4 and 24 lakh gross salaries and applies rebate and marginal relief', () => {
  const calculate = gross => evaluate(`taxModels.IN.calculate({gross:${gross},regime:'new',selfEmployed:false})`);
  assert.equal(calculate(240000).incomeTax,0);
  assert.equal(calculate(1275000).incomeTax,0);
  assert.equal(calculate(1285000).incomeTax,10400);
  const full = calculate(2400000);
  assert.equal(full.taxable,2325000);
  assert.equal(full.indiaTaxDetail.slabTax,281250);
  assert.equal(full.indiaTaxDetail.cess,11250);
  assert.equal(full.incomeTax,292500);
  assert.equal(calculate(20000).reliefs.standard,20000);
  assert.equal(run(`calculatorIncome({income:{value:'24'},frequency:{value:'annual'},incomeUnit:{value:'lakh'}})`),2400000);
  assert.equal(run(`calculatorIncome({income:{value:'2'},frequency:{value:'monthly'},incomeUnit:{value:'lakh'}})`),2400000);
  const withNps = evaluate(`taxModels.IN.calculate({gross:2400000,regime:'new',pension:200000,indiaNpsSalary:1000000})`);
  assert.equal(withNps.reliefs.allowance,140000);
  assert.equal(withNps.taxable,2185000);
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
    ['ZA',99000,0], ['PL',120000,10440], ['BG',20000,2000] ];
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
  assert.throws(() => run('parseLocalTaxBands(" ".repeat(taxBandTextLimit) + "* 15")'), /characters/);
  const bands = Array.from({length:99},(_,index) => `${index + 1} 10`).join('\n');
  assert.equal(run(`parseLocalTaxBands(${JSON.stringify(bands + '\n* 20')}).length`),100);
  assert.throws(() => run(`parseLocalTaxBands(${JSON.stringify(bands + '\n100 10\n* 20')})`), /no more than 100 tax bands/);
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

test('automatic deduction defaults follow employment type, tax year and chargeable income', () => {
  const employee = evaluate('localReliefDefaults("MY","2026","MYR",{gross:40000,expenses:0,selfEmployed:false})');
  assert.equal(employee.allowance,9000);
  assert.equal(employee.credits,400);
  assert.equal(run('localReliefDefaults("MY","2026","MYR",{gross:50000,expenses:0,selfEmployed:false}).credits'),0);
  assert.equal(run('localReliefDefaults("MY","2025","MYR",{gross:40000,expenses:0,selfEmployed:false}).allowance'),null);
  assert.equal(run('localReliefDefaults("JP","2026","JPY",{gross:5000000,expenses:0,selfEmployed:false}).standard'),1440000);
  assert.equal(run('localReliefDefaults("JP","2026","JPY",{gross:5000000,expenses:0,selfEmployed:true}).standard'),0);
  assert.equal(run('localReliefDefaults("TH","2026","THB",{gross:400000,expenses:0,selfEmployed:false}).standard'),100000);
  assert.equal(run('localReliefDefaults("PH","2026","PHP",{gross:500000,expenses:0,selfEmployed:true}).standard'),200000);
  assert.equal(run('localReliefDefaults("PH","2026","PHP",{gross:500000,expenses:0,selfEmployed:false}).standard'),0);
  assert.equal(run('localReliefDefaults("DM","2026","XCD",{gross:50000,expenses:0,selfEmployed:false}).allowance'),0);
});

test('marginal tax band tracks taxable income after allowances', () => {
  assert.equal(run('incomeTaxBand(35000,parseLocalTaxBands("10000 0\\n30000 10\\n* 20")).rate'),.2);
  assert.equal(run('incomeTaxBand(31000,parseLocalTaxBands(formatLocalTaxBands(localTaxPreset(byCode.get("MY")).bands))).rate'),.03);
  assert.equal(run('taxModels.GB.calculate({gross:50000,expenses:0,selfEmployed:false,region:"rest"}).band.rate'),.2);
  assert.equal(run('taxModels.GB.calculate({gross:60000,expenses:0,selfEmployed:false,region:"rest"}).band.rate'),.4);
  assert.equal(run('taxModels.IN.calculate({gross:1000000,expenses:0,selfEmployed:false,regime:"new",ageGroup:"under60"}).reliefs.standard'),75000);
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


test('country pickers list the full TaxHub catalogue and planning models cover every country', () => {
  const codes = evaluate('countries.map(country => country.code)');
  for (const markup of [run('planningCountryOptions("DE")'), run('calculatorCountryPicker("DE")')]) {
    assert.deepEqual([...markup.matchAll(/<option value="([A-Z]{2})"/g)].map(match => match[1]), codes);
    assert.match(markup, /<option value="DE"\s+selected/);
  }
  assert.deepEqual(evaluate('Object.keys(filingModels).sort()'), [...codes].sort());
  assert.deepEqual(evaluate('Object.keys(deadlineModels).sort()'), [...codes].sort());
  assert.ok(run('countries.every(({code}) => planningSource(code).portal.startsWith("https://"))'));
  assert.ok(run('countries.every(({code}) => deadlineModels[code].entries.every(event => /^\\d{4}-\\d{2}-\\d{2}$/.test(event.date) && deadlineSourceUrl(event.source).startsWith("https://")))'));
});


test('all zero-rate salary presets display savings as not applicable', () => {
  const codes = evaluate('countries.filter(country => { const bands = localTaxPreset(country).bands; return bands.length && bands.every(([,rate,fixed]) => rate === 0 && !fixed); }).map(country => country.code).sort()');
  assert.deepEqual(codes, ['AG','BH','BN','BS','KN','KW','MC','OM','QA','SA','VU']);
  for (const code of codes) {
    assert.match(run(`localSavingsComparison(0, 0, localTaxPreset(byCode.get('${code}')).bands, new Intl.NumberFormat('en'))`), /Not applicable/);
  }
  assert.match(run('savingsComparison(taxModels.AE, {gross:250000,selfEmployed:false}, 0, new Intl.NumberFormat("en"))'), /Not applicable/);
  assert.ok(run('localTaxPreset(byCode.get("NR")).bands.some(([,rate]) => rate > 0)'));
});
