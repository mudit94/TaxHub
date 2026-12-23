const salaryExpenseCategories = [
  ['rent','Rent or mortgage'],['utilities','Utilities and internet'],
  ['groceries','Groceries and dining'],['transport','Transportation'],
  ['healthcare','Healthcare and insurance'],['childcare','Childcare and education'],
  ['entertainment','Entertainment'],['miscellaneous','Miscellaneous expenses'],['other','Other recurring expenses']
];

const salaryOneTimeCategories = [
  ['moving','Moving and relocation'],['visa','Visa and immigration fees'],['other','Other one-time costs']
];

function salaryRelocationNumber(value,label,{allowNegative = false} = {}) {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number) || (!allowNegative && number < 0)) {
    throw new RangeError(`${label} must be a finite ${allowNegative ? 'number' : 'non-negative amount'}.`);
  }
  return number;
}

function salaryRelocationTotal(values,categories) {
  return categories.reduce((total,[key,label]) => total + salaryRelocationNumber(values?.[key],label),0);
}

// Exchange rates express one native unit in the chosen comparison currency.
function salaryRelocationEstimate({takeHomeMonthly,grossMonthly,currency,exchangeRate,expenses,oneTimeCosts}) {
  const rate = salaryRelocationNumber(exchangeRate,'Exchange rate');
  if (!rate) throw new RangeError('Exchange rate must be greater than zero.');
  const net = salaryRelocationNumber(takeHomeMonthly,'Monthly take-home',{allowNegative:true});
  const gross = salaryRelocationNumber(grossMonthly,'Monthly gross income');
  const monthlyExpenses = salaryRelocationTotal(expenses,salaryExpenseCategories);
  const oneTimeCost = salaryRelocationTotal(oneTimeCosts,salaryOneTimeCategories);
  const monthlyDisposable = net-monthlyExpenses;
  const annualDisposable = monthlyDisposable*12;
  const baseTakeHomeMonthly = net*rate;
  const baseMonthlyExpenses = monthlyExpenses*rate;
  const baseMonthlyDisposable = monthlyDisposable*rate;
  const baseAnnualDisposable = annualDisposable*rate;
  const baseOneTimeCost = oneTimeCost*rate;
  const values = {currency,exchangeRate:rate,takeHomeMonthly:net,grossMonthly:gross,monthlyExpenses,monthlyDisposable,
    annualDisposable,oneTimeCost,baseTakeHomeMonthly,baseMonthlyExpenses,baseMonthlyDisposable,baseAnnualDisposable,baseOneTimeCost};
  if (Object.values(values).some(value => typeof value === 'number' && !Number.isFinite(value))) {
    throw new RangeError('Amounts are too large to compare.');
  }
  return values;
}

// Find an approximate gross salary yielding the target take-home. The caller supplies
// the applicable tax model and its input scope; no assumptions are made about tax rates.
function salaryRelocationBreakEvenGross(target,takeHomeForGross,startingGross = 0) {
  if (typeof takeHomeForGross !== 'function') return null;
  const netAt = gross => {
    try {
      const value = takeHomeForGross(gross);
      return Number.isFinite(value) ? value : null;
    } catch { return null; }
  };
  const netAtZero = netAt(0);
  if (netAtZero !== null && netAtZero >= target) return 0;
  let lower = 0;
  let upper = Math.max(1,startingGross,target);
  let net = netAt(upper);
  for (let i=0; (net === null || net < target) && i<40; i++) {
    lower = upper;
    upper *= 2;
    net = netAt(upper);
  }
  if (net === null || net < target || !Number.isFinite(upper)) return null;
  for (let iteration=0; iteration<64 && upper-lower>0.005; iteration++) {
    const midpoint = (lower+upper)/2;
    const midNet = netAt(midpoint);
    if (midNet !== null && midNet >= target) upper = midpoint;
    else lower = midpoint;
  }
  return Math.ceil(upper*100)/100;
}

function salaryRelocationDecision(current,offer,takeHomeForGross) {
  const monthlyDifference = offer.baseMonthlyDisposable-current.baseMonthlyDisposable;
  const annualDifference = monthlyDifference*12;
  const extraMovingCost = offer.baseOneTimeCost-current.baseOneTimeCost;
  const paybackMonths = extraMovingCost <= 0 ? 0 : monthlyDifference > 0 ? extraMovingCost/monthlyDifference : null;
  const breakEvenTakeHomeMonthly = Math.max(0,current.baseMonthlyDisposable/offer.exchangeRate+offer.monthlyExpenses);
  const breakEvenGrossMonthly = salaryRelocationBreakEvenGross(breakEvenTakeHomeMonthly,takeHomeForGross,offer.grossMonthly);
  return {monthlyDifference,annualDifference,extraMovingCost,paybackMonths,breakEvenTakeHomeMonthly,
    breakEvenGrossMonthly,firstYearDifference:annualDifference-extraMovingCost};
}

function salaryRelocationVerdict(offer,decision,sensitivity = [],{missingEssentials = false,salaryOnlyContract = false} = {}) {
  const positive = value => Math.round(value*100) > 0;
  const negative = value => Math.round(value*100) < 0;
  if (missingEssentials) return {outcome:'review',reason:'incomplete-expenses'};
  if (salaryOnlyContract) return {outcome:'review',reason:'outside-ir35'};
  if (negative(offer.baseMonthlyDisposable)) return {outcome:'decline',reason:'monthly-deficit'};
  if (negative(decision.monthlyDifference)) return {outcome:'decline',reason:'lower-disposable-income'};
  if (!positive(offer.baseMonthlyDisposable) || !positive(decision.monthlyDifference)) return {outcome:'review',reason:'no-monthly-gain'};
  if (!positive(decision.firstYearDifference) || negative(offer.baseAnnualDisposable-offer.baseOneTimeCost)) return {outcome:'review',reason:'first-year-costs'};
  if (sensitivity.some(row => Number.isFinite(row.monthlyDifference) && !positive(row.monthlyDifference))) {
    return {outcome:'review',reason:'sensitivity-risk'};
  }
  return {outcome:'accept',reason:'financial-gain'};
}

// The minimum target must improve monthly cash flow, recover moving costs within
// the first year and preserve a monthly advantage in the selected stress tests.
function salaryRelocationNegotiationTarget(current,offer,input,takeHomeForGross,percentage = 10) {
  const buffer = 0.01;
  const rate = offer.exchangeRate;
  const baseline = current.baseMonthlyDisposable;
  const expenses = offer.monthlyExpenses;
  const stress = percentage/100;
  const extraMoving = offer.baseOneTimeCost-current.baseOneTimeCost;
  const firstYearTarget = Math.max(buffer,baseline+buffer,baseline+(extraMoving+buffer)/12,offer.baseOneTimeCost/12);
  const monthlyTarget = expenses+Math.max(firstYearTarget,baseline+buffer+Number(input.expenses?.rent || 0)*stress*rate)/rate;
  const crossCurrency = input.currency !== current.currency && input.currency !== input.baseCurrency;
  const exchangeTarget = crossCurrency ? expenses+Math.max((baseline+buffer)/(rate*(1-stress)),(baseline+buffer)/(rate*(1+stress))) : 0;
  const takeHomeMonthly = Math.ceil(Math.max(0,monthlyTarget,exchangeTarget)*100)/100;
  const grossAtTarget = salaryRelocationBreakEvenGross(takeHomeMonthly,takeHomeForGross,offer.grossMonthly);
  const grossAtLowerPay = salaryRelocationBreakEvenGross(Math.max(0,expenses+(baseline+buffer)/rate),takeHomeForGross,offer.grossMonthly);
  const grossAnnual = grossAtTarget === null || grossAtLowerPay === null ? null : Math.ceil(12*Math.max(grossAtTarget,grossAtLowerPay/(1-stress)));
  const expectedTakeHome = grossAnnual === null ? null : takeHomeForGross(grossAnnual/12);
  return {takeHomeMonthly,grossAnnual,expectedTakeHome,raiseAnnual:grossAnnual === null ? null : Math.max(0,grossAnnual-offer.grossMonthly*12),percentage};
}

function salaryRelocationSensitivity(current,offerInput,takeHomeForGross,percentage = 10) {
  const size = salaryRelocationNumber(percentage,'Sensitivity percentage');
  if (size >= 100) throw new RangeError('Sensitivity percentage must be below 100.');
  const scenarios = [];
  for (const change of [-size,size]) {
    const multiplier = 1+change/100;
    const rent = salaryRelocationNumber(offerInput.expenses?.rent,'Rent');
    const variants = [['rent',{...offerInput,expenses:{...offerInput.expenses,rent:rent*multiplier}}]];
    const grossMonthly = offerInput.grossMonthly*multiplier;
    if (typeof takeHomeForGross === 'function') {
      let takeHomeMonthly;
      try { takeHomeMonthly = takeHomeForGross(grossMonthly); } catch { /* The model cannot estimate this case. */ }
      if (Number.isFinite(takeHomeMonthly)) variants.push(['salary',{...offerInput,grossMonthly,takeHomeMonthly}]);
    }
    if (offerInput.currency !== current.currency && offerInput.currency !== (offerInput.baseCurrency || current.currency)) {
      variants.push(['exchangeRate',{...offerInput,exchangeRate:offerInput.exchangeRate*multiplier}]);
    }
    for (const [factor,input] of variants) {
      const estimate = salaryRelocationEstimate(input);
      const monthlyDifference = estimate.baseMonthlyDisposable-current.baseMonthlyDisposable;
      scenarios.push({factor,change,monthlyDifference,annualDifference:monthlyDifference*12});
    }
  }
  return scenarios;
}
