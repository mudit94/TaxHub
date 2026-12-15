const taxYearDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});

function calculatorTaxYearLabel({yearStart, yearEnd}) {
  const start = taxYearDateFormatter.format(new Date(yearStart));
  const end = taxYearDateFormatter.format(new Date(yearEnd));
  return (yearStart.slice(0, 4) === yearEnd.slice(0, 4) ? start.slice(0, -5) : start) + ' – ' + end;
}

const taxModels = {
  IN: {
    currency: 'INR', locale: 'en-IN',
    yearStart: '2026-04-01', yearEnd: '2027-03-31', taxYearTimeZone: 'Asia/Kolkata',
    get year() { return calculatorTaxYearLabel(this); },
    limits: 'For resident individuals with salary or sole-trader income taxed at ordinary slab rates. Includes the salary standard deduction, applicable rebate, surcharge, marginal relief and 4% health and education cess. Presumptive taxation, special-rate income and payroll deductions such as EPF and professional tax are outside this estimate. Self-employed taxpayers should check eligibility before opting for the old regime.',
    payments: {
      instructions: 'Add tax deducted at source (TDS), tax collected at source (TCS) and any income tax payments credited to you for this tax year.'
    },
    sources: [
      ['Finance Act 2026', 'https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1'],
      ['Income-tax Act 2025, as amended', 'https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf'],
      ['Budget 2026 tax FAQs', 'https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf/ff3d0e10-88a0-b11f-3c27-b58375974227'],
      ['Choosing a tax regime', 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act'],
      ['Income Tax Department payment guidance', 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments']
    ],
    calculate({gross, expenses, selfEmployed, regime, ageGroup, indiaDeductions}) {
      const oldRegime = regime === 'old';
      const standardDeduction = selfEmployed ? 0 : oldRegime ? 50000 : 75000;
      const deductions = oldRegime ? indiaDeductions : 0;
      const taxable = Math.round(Math.max(0, gross - expenses - standardDeduction - deductions) / 10) * 10;
      const exemption = {under60:250000, senior:300000, superSenior:500000}[ageGroup];
      const bands = oldRegime
        ? [[exemption,0],[500000,.05],[1000000,.20],[Infinity,.30]]
        : [[400000,0],[800000,.05],[1200000,.10],[1600000,.15],[2000000,.20],[2400000,.25],[Infinity,.30]];
      let tax = bandTax(taxable, bands);
      if (oldRegime && taxable <= 500000) tax = Math.max(0, tax - 12500);
      if (!oldRegime) {
        tax = taxable <= 1200000 ? Math.max(0, tax - 60000) : Math.min(tax, taxable - 1200000);
      }

      const surchargeTiers = [[5000000,.10],[10000000,.15],[20000000,.25]];
      if (oldRegime) surchargeTiers.push([50000000,.37]);
      const tier = surchargeTiers.findLastIndex(([threshold]) => taxable > threshold);
      if (tier >= 0) {
        const [threshold, rate] = surchargeTiers[tier];
        const previousRate = tier === 0 ? 0 : surchargeTiers[tier - 1][1];
        const taxAtThreshold = bandTax(threshold, bands) * (1 + previousRate);
        tax = Math.min(tax * (1 + rate), taxAtThreshold + taxable - threshold);
      }
      return {taxable, incomeTax: Math.round(tax * 1.04 / 10) * 10, contribution: 0};
    }
  },

  GB: {
    currency: 'GBP',
    yearStart: '2026-04-06', yearEnd: '2027-04-05', taxYearTimeZone: 'Europe/London',
    get year() { return calculatorTaxYearLabel(this); },
    contribution: 'National Insurance',
    limits: 'Assumes full-year UK tax residence, standard National Insurance rates and steady employee pay. Includes entered workplace pension salary sacrifice. Other pension relief, other income, student loans and special reliefs are outside this estimate.',
    payments: {
      instructions: 'Enter PAYE income tax withheld for this tax year. Exclude employee National Insurance and other payslip deductions.',
      selfEmployedInstructions: 'Enter Self Assessment payments credited to this tax year, including payments on account covering Income Tax and Class 4 National Insurance.',
      selfEmployedTax: 'Income Tax and Class 4 National Insurance'
    },
    sources: [
      ['HMRC income tax bands', 'https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past'],
      ['Employee National Insurance', 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027'],
      ['Self-employed National Insurance', 'https://www.gov.uk/national-insurance/how-much-you-pay'],
      ['Trading allowance eligibility', 'https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income'],
      ['Pension salary sacrifice', 'https://www.gov.uk/guidance/salary-sacrifice-and-the-effects-on-paye'],
      ['HMRC Self Assessment payments on account', 'https://www.gov.uk/understand-self-assessment-bill/payments-on-account']
    ],
    calculate({gross, expenses, selfEmployed, region, tradingAllowance, pension = 0}) {
      const profit = Math.max(0, gross - pension - (selfEmployed && tradingAllowance ? 1000 : expenses));
      const allowance = Math.max(0, 12570 - Math.floor(Math.max(0, profit - 100000) / 2));
      const taxable = Math.max(0, profit - allowance);
      const bands = region === 'scotland'
        ? [[3967,.19],[16956,.20],[31092,.21],[62430,.42],[125140,.45],[Infinity,.48]]
        : [[37700,.20],[125140,.40],[Infinity,.45]];
      const contribution = bandTax(profit, [[12570,0],[50270,selfEmployed ? .06 : .08],[Infinity,.02]]);
      return {taxable, incomeTax: bandTax(taxable, bands), contribution};
    }
  },
  US: {
    currency: 'USD',
    yearStart: '2026-01-01', yearEnd: '2026-12-31', taxYearTimeZone: 'America/New_York',
    get year() { return calculatorTaxYearLabel(this); },
    contribution: 'Social Security and Medicare',
    limits: 'Federal estimate for one earner under age 65. Includes standard or entered itemized deductions. State and local taxes, tax credits, special deductions such as qualified business income, and the alternative minimum tax are outside this estimate.',
    payments: {
      tax: 'Federal income tax',
      instructions: 'Add federal income tax withheld and any federal estimated payments for this tax year. Exclude Social Security, Medicare and state or local taxes.',
      selfEmployedInstructions: 'Enter federal estimated payments credited to this tax year for income and self-employment taxes. Exclude state or local payments.',
      selfEmployedTax: 'Federal income and self-employment taxes'
    },
    sources: [
      ['IRS 2026 federal tax bands', 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill'],
      ['Employee payroll tax', 'https://www.irs.gov/taxtopics/tc751'],
      ['Self-employment tax', 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes'],
      ['Additional Medicare tax', 'https://www.irs.gov/taxtopics/tc560'],
      ['Traditional 401(k) tax treatment', 'https://www.irs.gov/taxtopics/tc424'],
      ['401(k) contribution limits', 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits'],
      ['IRS withholding and estimated payments', 'https://www.irs.gov/publications/p505']
    ],
    calculate({gross, expenses, selfEmployed, filingStatus, itemized, pension = 0}) {
      const joint = filingStatus === 'joint';
      const income = gross - expenses;
      const thresholds = joint ? [24800,100800,211400,403550,512450,768700] : [12400,50400,105700,201775,256225,640600];
      thresholds.push(Infinity);
      const rates = [.10,.12,.22,.24,.32,.35,.37];
      const bands = thresholds.map((limit,index) => [limit,rates[index]]);
      const payrollIncome = selfEmployed ? income * .9235 : income;
      const baseContribution = selfEmployed
        ? (payrollIncome >= 400 ? Math.min(payrollIncome,184500) * .124 + payrollIncome * .029 : 0)
        : Math.min(payrollIncome,184500) * .062 + payrollIncome * .0145;
      const additionalMedicare = Math.max(0, payrollIncome - (joint ? 250000 : 200000)) * .009;
      const deduction = Math.max(itemized, joint ? 32200 : 16100);
      const taxable = Math.max(0, income - deduction - pension - (selfEmployed ? baseContribution / 2 : 0));
      return {taxable, incomeTax: bandTax(taxable, bands), contribution: baseContribution + additionalMedicare};
    }
  },
  AU: {
    currency: 'AUD',
    yearStart: '2026-07-01', yearEnd: '2027-06-30', taxYearTimeZone: 'Australia/Sydney',
    get year() { return calculatorTaxYearLabel(this); },
    limits: 'Income tax estimate for a full-year Australian tax resident. Includes the Low Income Tax Offset and the work-expense standard deduction when selected. Medicare levy, Medicare levy surcharge, HELP debt repayments and other offsets are outside this estimate.',
    payments: {
      instructions: 'Enter PAYG tax withheld for this income year. Your actual assessment can also include Medicare levies or HELP repayments.',
      selfEmployedInstructions: 'Add PAYG instalments credited to this income year and any PAYG tax withheld. Your actual assessment can also include Medicare levies or HELP repayments.'
    },
    sources: [
      ['ATO resident income tax rates', 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents'],
      ['Low Income Tax Offset', 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset'],
      ['Work-expense standard deduction', 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses'],
      ['ATO PAYG withholding and instalments', 'https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/reports-and-returns/due-dates-for-lodging-and-paying/due-dates-by-topic/pay-as-you-go-withholding-and-instalments']
    ],
    calculate({gross, expenses, standardWorkDeduction}) {
      const workDeduction = standardWorkDeduction ? Math.max(expenses, Math.min(1000, gross)) : expenses;
      const taxable = gross - workDeduction;
      const bands = [[18200,0],[45000,.15],[135000,.30],[190000,.37],[Infinity,.45]];
      const offset = Math.max(0, 700 - Math.min(Math.max(0,taxable - 37500),7500) * .05 - Math.max(0,taxable - 45000) * .015);
      return {taxable, incomeTax: Math.max(0, bandTax(taxable, bands) - offset), contribution: 0};
    }
  }
};

function bandTax(income, bands) {
  let tax = 0;
  let previous = 0;
  for (const [upper, rate] of bands) {
    tax += Math.max(0, Math.min(income, upper) - previous) * rate;
    previous = upper;
  }
  return tax;
}

function calculatorLink(code) {
  return `<a class="secondary" href="#calculator/${code}">${icon('calculator')} Estimate tax</a>`;
}

function savingsComparison(model, inputs, total, amount) {
  const liability = options => {
    const {incomeTax, contribution} = model.calculate(options);
    return incomeTax + contribution;
  };
  const baseline = liability({...inputs, expenses:0, pension:0, tradingAllowance:false, itemized:0,
    indiaDeductions:0, standardWorkDeduction:false});
  const savings = Math.max(0, Math.round((baseline - total) * 100) / 100);
  let regimeComparison = '';
  if (model.currency === 'INR') {
    const newTax = liability({...inputs, regime:'new'});
    const oldTax = liability({...inputs, regime:'old'});
    const difference = Math.abs(newTax - oldTax);
    regimeComparison = `<h3>Compare Indian tax regimes</h3><dl>
      <div><dt>New regime</dt><dd>${amount.format(newTax)}</dd></div>
      <div><dt>Old regime with entered deductions</dt><dd>${amount.format(oldTax)}</dd></div>
    </dl><p>${difference ? `The ${newTax < oldTax ? 'new' : 'old'} regime is ${amount.format(difference)} lower if you qualify.` : 'Both regimes give the same estimate.'}</p>`;
  }
  return `<section class="calc-savings">
    <h3>Potential annual savings</h3>
    <div class="calc-total">${amount.format(savings)}</div>
    <p>Compares the same gross income and tax settings before and after the optional amounts you entered. ${model.contribution ? 'Includes the change in modeled payroll contributions.' : ''}</p>
    <dl>
      <div><dt>Before optional inputs</dt><dd>${amount.format(baseline)}</dd></div>
      <div><dt>With your inputs</dt><dd>${amount.format(total)}</dd></div>
    </dl>
    ${regimeComparison}
  </section>`;
}

function paymentComparison(model, selfEmployed, paidValue, incomeTax, contribution, amount) {
  if (paidValue === '') return '';

  const {tax = 'Income tax', selfEmployedTax} = model.payments;
  const includeContribution = selfEmployed && Boolean(selfEmployedTax);
  const coveredTax = incomeTax + (includeContribution ? contribution : 0);
  const paid = Number(paidValue);
  const balance = (Math.round(coveredTax * 100) - Math.round(paid * 100)) / 100;
  const status = balance > 0 ? 'Estimated balance due' : balance < 0 ? 'Potential refund' : 'No estimated balance';

  return `<section class="calc-savings" id="tax-payment-estimate">
    <h3>Tax payment estimate</h3>
    <dl>
      <div><dt>${includeContribution ? selfEmployedTax : tax}</dt><dd>${amount.format(coveredTax)}</dd></div>
      <div><dt>Tax already paid</dt><dd>${amount.format(paid)}</dd></div>
      <div class="calc-net"><dt>${status}</dt><dd>${amount.format(Math.abs(balance))}</dd></div>
    </dl>
    <p>This compares the tax shown here with the payments entered. Your actual balance can change with additional payments, taxes or credits.</p>
  </section>`;
}

function renderCalculator(code) {
  const model = taxModels[code];
  const countryPicker = `<label>Country<select id="calculator-country">${Object.keys(taxModels).sort((a,b) => byCode.get(a).name.localeCompare(byCode.get(b).name)).map(key =>
    `<option value="${key}" ${key === code ? 'selected' : ''}>${byCode.get(key).name}</option>`).join('')}</select></label>`;
  const countryFields = {
    GB: `<label>UK nation<select name="region"><option value="rest">England, Wales or Northern Ireland</option><option value="scotland">Scotland</option></select></label>
      <label id="pension-field">Annual pension salary sacrifice (optional)<input name="pension" type="number" min="0" step=".01" placeholder="0"><small>Use an amount your employer permits under an eligible agreement. Minimum wage and pension rules apply.</small></label>
      <label class="calc-check calc-wide" id="trading-option" hidden><input type="checkbox" name="tradingAllowance"><span>Use the £1,000 trading allowance instead of claiming expenses</span></label>`,
    US: `<label>Filing status<select name="filingStatus"><option value="single">Single</option><option value="joint">Married filing jointly (one earner)</option></select></label>
      <label>Annual itemized deductions (optional)<input name="itemized" type="number" min="0" max="1200000000" step=".01" placeholder="0"><small>The estimate uses the standard deduction if it is higher.</small></label>
      <label id="pension-field">Annual traditional 401(k) deferral (optional)<input name="pension" type="number" min="0" max="24500" step=".01" placeholder="0"><small>Enter pre-tax employee deferrals up to the regular 2026 limit. This reduces current federal income tax. Social Security and Medicare still apply.</small></label>`,
    IN: `<label>Tax regime<select name="regime"><option value="new">New regime (default)</option><option value="old">Old regime</option></select></label>
      <label>Age at any point in the tax year<select name="ageGroup"><option value="under60">Under 60</option><option value="senior">60–79</option><option value="superSenior">80 or older</option></select><small>Used for the old-regime comparison.</small></label>
      <label>Annual eligible old-regime deductions (optional)<input name="indiaDeductions" type="number" min="0" max="1200000000" step=".01" placeholder="0"><small>Enter the eligible total after applying individual limits. The calculator applies the salary standard deduction separately.</small></label>`,
    AU: `<label class="calc-check calc-wide" id="au-standard-work"><input type="checkbox" name="standardWorkDeduction"><span>Apply the eligible employee work-expense standard deduction (up to A$1,000)<small>When selected, enter only work expenses covered by the standard deduction. The estimate uses the higher amount.</small></span></label>`
  };
  main.innerHTML = heading('Salary tax calculator','Estimate tax on employment or self-employment income using the rates for the selected tax year.', `<div class="actions">${savingsLink(code)}${filingChecklistLink(code)}</div>`) +
    `<div class="calc-layout"><section class="panel">
      <h2>Income details</h2>
      <form id="tax-form" class="calc-fields">
        ${countryPicker}
        <div class="calc-year"><span>Tax year</span><strong>${model.year}</strong></div>
        <label>Employment type<select name="employment"><option value="employee">Employee</option><option value="self">Self-employed / sole trader</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
        <label>Income frequency<select name="frequency"><option value="annual">Annual</option><option value="monthly">Monthly</option></select></label>
        <label><span id="income-label">Gross pay (${model.currency})</span><input name="income" type="number" min="0" max="100000000" step=".01" required inputmode="decimal" placeholder="0.00"><small id="income-help">Enter pay before tax, including any bonus.</small></label>
        <label id="expenses-field" ${code === 'AU' ? '' : 'hidden'}><span id="expenses-label">Annual deductible work expenses (optional)</span><input name="expenses" type="number" min="0" max="1200000000" step=".01" inputmode="decimal" placeholder="0.00" ${code === 'AU' ? '' : 'disabled'}></label>
        ${countryFields[code]}
        ${code === 'GB' ? `<div class="calc-savings calc-wide" id="uk-contract-scope" hidden><p id="uk-contract-description"></p><div class="actions source-row">${ir35Link()}<span id="uk-umbrella-tool" hidden>${ext('HMRC umbrella pay calculator',ir35Sources.umbrellaPay)}</span></div></div>
          <label class="calc-check calc-wide" id="outside-salary-option" hidden><input type="checkbox" name="salaryOnly" required disabled><span>I’m entering personal PAYE salary only.</span></label>` : ''}
        <label class="calc-wide"><span id="tax-paid-label">Tax already paid (${model.currency}, optional)</span><input name="taxPaid" type="number" min="0" step=".01" inputmode="decimal" placeholder="Leave blank to skip" aria-labelledby="tax-paid-label" aria-describedby="tax-paid-help"><small id="tax-paid-help">${model.payments.instructions}</small></label>
        <div class="calc-wide"><button class="primary" type="submit">${icon('calculator')} Calculate tax and savings</button></div>
      </form>
    </section><section class="panel calc-results" aria-live="polite" aria-atomic="true" id="tax-results">
      <h2>Your estimate</h2><p>Enter your income and any eligible amounts to see your annual tax and potential savings.</p>
    </section></div>
    <section class="panel directory"><h2>Scope and official sources</h2><p>${model.limits}</p>
      <div class="actions">${model.sources.map(source => ext(...source)).join('')}<a class="text-link" href="#glossary">Look up a financial term ${icon('arrow')}</a>${code === 'GB' ? ir35Link() : ''}</div>
    </section>`;

  const form = main.querySelector('#tax-form');
  const fields = form.elements;
  const results = main.querySelector('#tax-results');
  const initialResults = results.innerHTML;
  const paidHelp = main.querySelector('#tax-paid-help');
  const amount = new Intl.NumberFormat(model.locale || 'en', {style:'currency', currency:model.currency});
  const percent = new Intl.NumberFormat('en', {style:'percent', maximumFractionDigits:1});

  main.querySelector('#calculator-country').addEventListener('change', event => location.hash = 'calculator/' + event.target.value);
  form.addEventListener('input', () => {
    const employment = fields.employment.value;
    const selfEmployed = employment === 'self';
    const contract = code === 'GB' && Object.hasOwn(ukContractProfiles,employment) ? ukContractProfiles[employment] : null;
    paidHelp.textContent = contract ? 'Enter annual PAYE Income Tax already withheld on the pay entered above. Keep employee and employer National Insurance separate.' : (selfEmployed && model.payments.selfEmployedInstructions) || model.payments.instructions;
    if (code === 'GB') {
      main.querySelector('#uk-contract-scope').hidden = !contract;
      main.querySelector('#uk-contract-description').textContent = contract?.scope || '';
      main.querySelector('#uk-umbrella-tool').hidden = employment !== 'umbrella';
      main.querySelector('#outside-salary-option').hidden = employment !== 'outside';
      fields.salaryOnly.disabled = employment !== 'outside';
      if (fields.salaryOnly.disabled) fields.salaryOnly.checked = false;
    }
    const trading = fields.tradingAllowance;
    if (fields.pension) {
      main.querySelector('#pension-field').hidden = selfEmployed || Boolean(contract);
      fields.pension.disabled = selfEmployed || Boolean(contract);
      fields.pension.setCustomValidity('');
    }
    if (trading) {
      main.querySelector('#trading-option').hidden = !selfEmployed;
      trading.disabled = !selfEmployed;
    }
    if (fields.standardWorkDeduction) {
      main.querySelector('#au-standard-work').hidden = selfEmployed;
      fields.standardWorkDeduction.disabled = selfEmployed;
    }
    const allowsExpenses = selfEmployed || code === 'AU';
    const usesTradingAllowance = selfEmployed && trading?.checked;
    main.querySelector('#expenses-field').hidden = !allowsExpenses || usesTradingAllowance;
    fields.expenses.disabled = !allowsExpenses || usesTradingAllowance;
    fields.expenses.setCustomValidity('');
    main.querySelector('#income-label').textContent = `${contract?.gross || (selfEmployed ? 'Gross business revenue' : 'Gross pay')} (${model.currency})`;
    main.querySelector('#income-help').textContent = contract?.input || (selfEmployed ? 'Enter revenue before business expenses.' : 'Enter pay before tax and pension contributions, including any bonus.');
    main.querySelector('#expenses-label').textContent = selfEmployed ? 'Annual allowable business expenses (optional)' : 'Annual deductible work expenses (optional)';
    results.innerHTML = initialResults;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const gross = Math.round(fields.income.valueAsNumber * (fields.frequency.value === 'monthly' ? 1200 : 100)) / 100;
    const expenses = fields.expenses.disabled ? 0 : Number(fields.expenses.value);
    if (expenses > gross) {
      fields.expenses.setCustomValidity('Enter expenses no higher than the annual gross income. This calculator does not model business losses.');
      fields.expenses.reportValidity();
      return;
    }
    const pension = fields.pension && !fields.pension.disabled ? Number(fields.pension.value) : 0;
    if (pension > gross) {
      fields.pension.setCustomValidity('Enter a contribution no higher than annual gross pay.');
      fields.pension.reportValidity();
      return;
    }
    const inputs = {
      gross, expenses, pension,
      employment: fields.employment.value,
      selfEmployed: fields.employment.value === 'self',
      region: fields.region?.value, tradingAllowance: Boolean(fields.tradingAllowance?.checked),
      filingStatus: fields.filingStatus?.value, itemized: Number(fields.itemized?.value || 0),
      regime: fields.regime?.value, ageGroup: fields.ageGroup?.value,
      indiaDeductions: Number(fields.indiaDeductions?.value || 0),
      standardWorkDeduction: Boolean(fields.standardWorkDeduction?.checked && !fields.standardWorkDeduction.disabled)
    };
    const {taxable, incomeTax, contribution} = model.calculate(inputs);
    const total = incomeTax + contribution;
    const afterTax = gross - expenses - pension - total;
    const contract = code === 'GB' && Object.hasOwn(ukContractProfiles,inputs.employment) ? ukContractProfiles[inputs.employment] : null;
    results.innerHTML = `<h2>Your estimate</h2><p>Estimated annual ${model.contribution ? 'tax and contributions' : 'income tax'}${contract ? ' on personal pay' : ''}</p>
      <div class="calc-total">${amount.format(total)}</div>
      <dl>
        <div><dt>Annual gross income</dt><dd>${amount.format(gross)}</dd></div>
        <div><dt>Taxable income</dt><dd>${amount.format(taxable)}</dd></div>
        <div><dt>Income tax</dt><dd>${amount.format(incomeTax)}</dd></div>
        ${model.contribution ? `<div><dt>${model.contribution}</dt><dd>${amount.format(contribution)}</dd></div>` : ''}
        <div><dt>Effective rate on gross income</dt><dd>${percent.format(gross ? total / gross : 0)}</dd></div>
        ${pension ? `<div><dt>Workplace retirement contribution</dt><dd>${amount.format(pension)}</dd></div>` : ''}
        <div class="calc-net"><dt>After included taxes and entered costs</dt><dd>${amount.format(afterTax)}</dd></div>
        <div><dt>Monthly equivalent</dt><dd>${amount.format(afterTax / 12)}</dd></div>
      </dl>
      ${paymentComparison(model, inputs.selfEmployed, fields.taxPaid.value, incomeTax, contribution, amount)}
      ${savingsComparison(model, inputs, total, amount)}`;
    mountScenarioSave(results, code, inputs, {total, afterTax, incomeTax, contribution});
  });
}
