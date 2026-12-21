import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const context = vm.createContext({});
for (const file of ['cost-of-living-uk-rents','cost-of-living-singapore-rents','cost-of-living']) {
  vm.runInContext(readFileSync(new URL(`../${file}.js`,import.meta.url),'utf8'),context);
}
const estimate = context.livingCostEstimate;

test('UK rent varies by location and property size', () => {
  assert.equal(estimate('GB','London').expenses.rent,1774);
  assert.equal(estimate('GB','Manchester').expenses.rent,1010);
  assert.equal(estimate('GB','Edinburgh').location,'Lothian');
  assert.ok(estimate('GB','London',1,2).expenses.rent > estimate('GB','London').expenses.rent);
  assert.equal(estimate('GB','Unknown city').location,'United Kingdom');
  assert.ok(context.livingCostCityOptions('GB').length > 300);
});

test('spending estimates identify location, scope and unavailable costs', () => {
  assert.equal(estimate('IN','Mumbai').location,'Maharashtra');
  assert.equal(estimate('IN','Mumbai').expenses.rent,undefined);
  assert.equal(estimate('IN','Mumbai',2).expenses.groceries,5321.5);
  assert.equal(estimate('CA','Toronto').expenses.rent,2547);
  assert.equal(estimate('US','NYC').location,'New York');
  assert.equal(estimate('SG','Ang Mo Kio',1,2).expenses.rent,3400);
  assert.equal(estimate('SG','Ang Mo Kio',1,4).expenses.rent,undefined);
  assert.ok(estimate('SG','Singapore').expenses.rent > 0);
  assert.equal(estimate('AU','Sydney'),null);
});
