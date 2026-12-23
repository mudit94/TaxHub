import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const context = vm.createContext({});
vm.runInContext(readFileSync(new URL('../salary-relocation.js',import.meta.url),'utf8'),context);
const evaluate = source => JSON.parse(JSON.stringify(vm.runInContext(source,context)));

vm.runInContext(`const currentInput = {currency:'GBP',exchangeRate:1,grossMonthly:4000,takeHomeMonthly:3000,expenses:{rent:1200,utilities:200,groceries:300,transport:100,healthcare:100,childcare:200,entertainment:100,miscellaneous:100,other:100}};
const offerInput = {currency:'EUR',exchangeRate:.8,grossMonthly:6000,takeHomeMonthly:4500,expenses:{rent:1500,utilities:300,groceries:500,transport:200,healthcare:100,childcare:300,entertainment:100,miscellaneous:100,other:100},oneTimeCosts:{moving:1000,visa:500,other:500},baseCurrency:'GBP'};
const currentEstimate = salaryRelocationEstimate(currentInput);
const offerEstimate = salaryRelocationEstimate(offerInput);
const netFromGross = gross => gross*.75;`,context);

test('expenses and moving costs are converted separately, preserving destination currency figures',() => {
  const estimate = evaluate('offerEstimate');
  assert.equal(estimate.monthlyExpenses,3200);
  assert.equal(estimate.monthlyDisposable,1300);
  assert.equal(estimate.annualDisposable,15600);
  assert.equal(estimate.baseMonthlyDisposable,1040);
  assert.equal(estimate.baseOneTimeCost,1600);
});

test('decision measures annual savings and first-year difference after relocation costs',() => {
  const decision = evaluate('salaryRelocationDecision(currentEstimate,offerEstimate,netFromGross)');
  assert.equal(decision.monthlyDifference,440);
  assert.equal(decision.annualDifference,5280);
  assert.equal(decision.firstYearDifference,3680);
  assert.equal(decision.breakEvenTakeHomeMonthly,3950);
  assert.ok(Math.abs(decision.breakEvenGrossMonthly-5266.67)<.02);
  assert.ok(Math.abs(decision.paybackMonths-1600/440)<.00001);
});

test('decision handles unavailable tax estimation, net losses and no incremental moving cost',() => {
  const manual = evaluate('salaryRelocationDecision(currentEstimate,offerEstimate,null)');
  assert.equal(manual.breakEvenGrossMonthly,null);
  assert.equal(manual.breakEvenTakeHomeMonthly,3950);
  const declined = evaluate('salaryRelocationDecision(offerEstimate,currentEstimate,() => {throw Error("unavailable")})');
  assert.equal(declined.paybackMonths,0);
  assert.equal(declined.breakEvenGrossMonthly,null);
  const loss = evaluate('salaryRelocationDecision(currentEstimate,salaryRelocationEstimate({...offerInput,takeHomeMonthly:1000}),null)');
  assert.equal(loss.paybackMonths,null);
  assert.ok(loss.monthlyDifference<0);
});

test('sensitivity recalculates salary tax and compares rent and exchange-rate scenarios independently',() => {
  const results = evaluate('salaryRelocationSensitivity(currentEstimate,offerInput,netFromGross)');
  assert.equal(results.length,6);
  assert.equal(results.find(row=>row.factor==='rent'&&row.change===10).monthlyDifference,320);
  assert.ok(Math.abs(results.find(row=>row.factor==='salary'&&row.change===10).monthlyDifference-800)<.000001);
  assert.ok(Math.abs(results.find(row=>row.factor==='exchangeRate'&&row.change===10).monthlyDifference-544)<.000001);
  const noTax = evaluate('salaryRelocationSensitivity(currentEstimate,offerInput,() => {throw Error("unavailable")})');
  assert.equal(noTax.length,4);
  const local = evaluate('salaryRelocationSensitivity(currentEstimate,currentInput,netFromGross)');
  assert.ok(local.every(row=>row.factor!=='exchangeRate'));
});

test('invalid inputs fail instead of silently excluding costs',() => {
  assert.throws(()=>evaluate('salaryRelocationEstimate({...offerInput,exchangeRate:0})'),/greater than zero/);
  assert.throws(()=>evaluate('salaryRelocationEstimate({...offerInput,expenses:{rent:-100}})'),/non-negative/);
  assert.throws(()=>evaluate('salaryRelocationEstimate({...offerInput,takeHomeMonthly:Infinity})'),/finite/);
});

test('break-even gross handles fixed deductions that make very low gross pay invalid',() => {
  assert.ok(Math.abs(evaluate('salaryRelocationBreakEvenGross(2000,gross => gross < 500 ? null : gross - 500,3000)') - 2500) < .02);
});

test('financial verdict weighs recurring gains, first-year costs, sensitivity and complete budgets',() => {
  const verdict = (offer,decision,sensitivity = [],options = {}) => evaluate(`salaryRelocationVerdict(${JSON.stringify(offer)},${JSON.stringify(decision)},${JSON.stringify(sensitivity)},${JSON.stringify(options)})`);
  const offer = {baseMonthlyDisposable:1200,baseAnnualDisposable:14400,baseOneTimeCost:1000};
  const gain = {monthlyDifference:600,firstYearDifference:6200};
  assert.deepEqual(verdict(offer,gain,[{monthlyDifference:300}]),{outcome:'accept',reason:'financial-gain'});
  assert.equal(verdict(offer,{...gain,monthlyDifference:-10}).outcome,'decline');
  assert.equal(verdict({...offer,baseMonthlyDisposable:-100},gain).reason,'monthly-deficit');
  assert.equal(verdict(offer,{...gain,monthlyDifference:0}).reason,'no-monthly-gain');
  assert.equal(verdict(offer,{...gain,firstYearDifference:-50}).reason,'first-year-costs');
  assert.equal(verdict(offer,gain,[{monthlyDifference:-10}]).reason,'sensitivity-risk');
  assert.equal(verdict(offer,gain,[],{missingEssentials:true}).reason,'incomplete-expenses');
  assert.equal(verdict(offer,gain,[],{salaryOnlyContract:true}).reason,'outside-ir35');
});

test('negotiation target covers first-year costs and adverse salary, rent and exchange-rate scenarios',() => {
  const result = evaluate(`(() => {
    const target = salaryRelocationNegotiationTarget(currentEstimate,offerEstimate,offerInput,netFromGross,10);
    const grossMonthly = target.grossAnnual/12;
    const proposed = {...offerInput,grossMonthly,takeHomeMonthly:netFromGross(grossMonthly)};
    const relocation = salaryRelocationEstimate(proposed);
    const decision = salaryRelocationDecision(currentEstimate,relocation,netFromGross);
    const sensitivity = salaryRelocationSensitivity(currentEstimate,proposed,netFromGross,10);
    return {target,decision,verdict:salaryRelocationVerdict(relocation,decision,sensitivity),manual:salaryRelocationNegotiationTarget(currentEstimate,offerEstimate,offerInput,null,10)};
  })()`);
  assert.ok(result.target.grossAnnual > 0);
  assert.ok(result.decision.firstYearDifference > 0);
  assert.equal(result.verdict.outcome,'accept');
  assert.equal(result.manual.grossAnnual,null);
  assert.equal(result.manual.takeHomeMonthly,result.target.takeHomeMonthly);
});
