import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const context = vm.createContext({});
for (const file of ['data','tax-schedules','tax-reliefs','ir35','income-tax','tax-estimate-ui','salary-comparator-model','salary-relocation','salary-comparator-charts']) {
  vm.runInContext(readFileSync(new URL(`../${file}.js`,import.meta.url),'utf8'),context);
}
const evaluate = source => JSON.parse(JSON.stringify(vm.runInContext(source,context)));
const estimate = input => evaluate(`salaryComparatorEstimate(${JSON.stringify(input)})`);

test('annualizes India salary and applies the current new regime or selected old regime',() => {
  const annual = estimate({code:'IN',gross:2400000,frequency:'annual',employment:'employee'});
  const monthly = estimate({code:'IN',gross:200000,frequency:'monthly',employment:'employee'});
  assert.equal(annual.incomeTax,292500);
  assert.equal(annual.netAnnual,2107500);
  assert.equal(annual.netMonthly,175625);
  assert.deepEqual(monthly,annual);
  assert.notEqual(estimate({code:'IN',gross:2400000,regime:'old',indiaDeductions:150000}).incomeTax,annual.incomeTax);
});

test('uses independent currencies and respects UK contractor coverage',() => {
  const employee = estimate({code:'GB',gross:70000,employment:'employee'});
  const inside = estimate({code:'GB',gross:70000,employment:'inside'});
  assert.equal(inside.netAnnual,employee.netAnnual);
  assert.match(inside.scope,/known taxable pay/);
  assert.equal(employee.currency,'GBP');
  assert.equal(estimate({code:'US',gross:70000}).currency,'USD');
  assert.equal(estimate({code:'GB',gross:70000,employment:'outside'}).available,false);
  assert.match(estimate({code:'GB',gross:70000,employment:'outside',outsideSalaryConfirmed:true}).scope,/salary-only estimate/);
  assert.match(estimate({code:'GB',gross:70000,employment:'umbrella'}).scope,/assignment rate/);
});

test('deducts actual business costs and excluded payroll deductions once',() => {
  const basic = estimate({code:'GB',gross:70000,employment:'self',expenses:2000});
  const adjusted = estimate({code:'GB',gross:70000,employment:'self',expenses:2000,otherPayrollDeductions:1000});
  assert.equal(basic.netAnnual,70000-basic.incomeTax-basic.contribution-2000);
  assert.equal(adjusted.netAnnual,basic.netAnnual-1000);
  assert.equal(adjusted.incomeTax,basic.incomeTax);
  assert.equal(estimate({code:'GB',gross:70000,employment:'self',expenses:71000}).available,false);
});

test('uses local schedule coverage and allows manual take-home for unsupported schedules',() => {
  assert.equal(estimate({code:'TW',gross:1000000}).available,true);
  assert.equal(estimate({code:'KP',gross:1000000}).available,false);
  const manual = estimate({code:'KP',gross:10000,manualTakeHome:8000,frequency:'monthly',mode:'manual'});
  assert.equal(manual.netAnnual,96000);
  assert.equal(manual.incomeTax,null);
  assert.equal(manual.contribution,null);
  assert.equal(estimate({code:'KP',gross:10000,manualTakeHome:11000,mode:'manual'}).available,false);
});

test('compares the same salary after tax and living costs and escapes user-supplied city names',() => {
  const result = vm.runInContext(`(() => {
    const country = countries.find(item => item.code === 'IN');
    const salary = salaryComparatorEstimate({code:'IN',gross:2400000});
    const relocation = salaryRelocationEstimate({currency:'INR',exchangeRate:1,takeHomeMonthly:salary.netMonthly,grossMonthly:salary.grossMonthly,expenses:{rent:50000}});
    const ext = () => '';
    return {monthly:relocation.monthlyDisposable,city:salaryChartLocation({country,city:'<script>alert(1)</script>'}),costs:salaryCostMarkup({country,relocation,expenses:{rent:50000}},'INR')};
  })()`,context);
  assert.equal(result.monthly,125625);
  assert.doesNotMatch(result.city,/<script>/);
  assert.match(result.city,/&lt;script&gt;/);
  assert.match(result.costs,/50,000/);
});
