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
    calculate({gross, expenses = 0, selfEmployed, regime, ageGroup = 'under60', indiaDeductions = 0,
      pension = 0, indiaNpsSalary = 0, indiaGovernmentEmployer = false}) {
      const oldRegime = regime === 'old';
      const standardDeduction = selfEmployed ? 0 : Math.min(gross,oldRegime ? 50000 : 75000);
      const deductions = oldRegime ? indiaDeductions : 0;
      const employerNps = selfEmployed ? 0 : Math.min(pension,Math.min(gross,indiaNpsSalary) * (oldRegime && !indiaGovernmentEmployer ? .10 : .14));
      const taxable = Math.round(Math.max(0, gross - expenses - standardDeduction - deductions - employerNps) / 10) * 10;
      const exemption = {under60:250000, senior:300000, superSenior:500000}[ageGroup];
      const bands = oldRegime
        ? [[exemption,0],[500000,.05],[1000000,.20],[Infinity,.30]]
        : [[400000,0],[800000,.05],[1200000,.10],[1600000,.15],[2000000,.20],[2400000,.25],[Infinity,.30]];
      let tax = bandTax(taxable, bands);
      const beforeRebate = tax;
      if (oldRegime && taxable <= 500000) tax = Math.max(0, tax - 12500);
      if (!oldRegime) {
        tax = taxable <= 1200000 ? Math.max(0, tax - 60000) : Math.min(tax, taxable - 1200000);
      }

      const rebate = beforeRebate-tax;
      const afterRebate = tax;
      const surchargeTiers = [[5000000,.10],[10000000,.15],[20000000,.25]];
      if (oldRegime) surchargeTiers.push([50000000,.37]);
      const tier = surchargeTiers.findLastIndex(([threshold]) => taxable > threshold);
      if (tier >= 0) {
        const [threshold, rate] = surchargeTiers[tier];
        const previousRate = tier === 0 ? 0 : surchargeTiers[tier - 1][1];
        const taxAtThreshold = bandTax(threshold, bands) * (1 + previousRate);
        tax = Math.min(tax * (1 + rate), taxAtThreshold + taxable - threshold);
      }
      const cess = tax * .04;
      return {taxable, incomeTax: Math.round((tax + cess) / 10) * 10, contribution: 0, band:incomeTaxBand(taxable,bands),
        reliefs:{standard:standardDeduction,allowance:employerNps,credits:rebate},
        indiaTaxDetail:{bands,slabTax:beforeRebate,rebate,surcharge:tax-afterRebate,cess,standardDeduction,employerNps,deductions}};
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
      return {taxable, incomeTax: bandTax(taxable, bands), contribution, band:incomeTaxBand(taxable,bands), reliefs:{allowance,standard:selfEmployed && tradingAllowance ? 1000 : 0}};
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
      return {taxable, incomeTax: bandTax(taxable, bands), contribution: baseContribution + additionalMedicare, band:incomeTaxBand(taxable,bands),reliefs:{standard:deduction,allowance:selfEmployed ? baseContribution/2 : 0}};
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
      return {taxable, incomeTax: Math.max(0, bandTax(taxable, bands) - offset), contribution: 0, band:incomeTaxBand(taxable,bands), reliefs:{standard:standardWorkDeduction ? 1000 : 0,credits:offset}};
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

function incomeTaxBand(income,bands) {
  const index = bands.findIndex(([upper]) => income <= upper);
  if (index < 0) return null;
  const [upper,rate] = bands[index];
  return {lower:index === 0 ? 0 : bands[index-1][0],upper,rate};
}

function taxBandLabel(band,amount) {
  if (!band) return 'Enter income to see your band';
  const rate = new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:3}).format(band.rate);
  if (band.lower === undefined) return rate + ' marginal rate';
  const range = band.upper === Infinity ? `Above ${amount.format(band.lower)}` : `${amount.format(band.lower)} – ${amount.format(band.upper)}`;
  return `${rate} · ${range}`;
}

// Additional models estimate ordinary resident income tax, with local exclusions stated in the UI.
function residentIncomeModel(currency, taxYearTimeZone, limits, sources, calculate, dates = {}) {
  return {
    currency, taxYearTimeZone, yearStart:'2026-01-01', yearEnd:'2026-12-31', ...dates,
    get year() { return calculatorTaxYearLabel(this); },
    limits, sources, calculate, extraDeductions:true,
    payments:{instructions:'Enter income tax withheld and other income tax payments credited to this tax year. Exclude social insurance contributions.'}
  };
}

function ordinaryIncome(inputs, allowance = 0) {
  return Math.max(0, inputs.gross - inputs.expenses - (inputs.extraDeductions || 0) - allowance);
}

function residentBandEstimate(taxable,bands,credits = 0,reliefs = {}) {
  return {taxable,incomeTax:Math.max(0,bandTax(taxable,bands)-credits),contribution:0,band:incomeTaxBand(taxable,bands),reliefs:{...reliefs,credits}};
}

Object.assign(taxModels, {
  NZ: residentIncomeModel('NZD','Pacific/Auckland',
    'Resident individual income tax for wages or ordinary sole-trader profit. ACC levies, KiwiSaver, student loans and tax credits are excluded. Enter other eligible deductions yourself.',
    [['Inland Revenue individual rates','https://www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/tax-rates-for-individuals']],
    inputs => residentBandEstimate(ordinaryIncome(inputs),[[15600,.105],[53500,.175],[78100,.30],[180000,.33],[Infinity,.39]]),
    {yearStart:'2026-04-01',yearEnd:'2027-03-31'}),
  SG: residentIncomeModel('SGD','Asia/Singapore',
    'Tax resident individual, income earned in 2026 (assessment year 2027). Includes ordinary earned-income relief for an individual under 55. Enter other eligible reliefs after limits, including CPF relief if applicable. CPF cash deductions, special disability relief and rebates are excluded.',
    [['IRAS resident rates','https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates'],['Earned income relief','https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/earned-income-relief']],
    inputs => residentBandEstimate(ordinaryIncome(inputs,1000),[[20000,0],[30000,.02],[40000,.035],[80000,.07],[120000,.115],[160000,.15],[200000,.18],[240000,.19],[280000,.195],[320000,.20],[500000,.22],[1000000,.23],[Infinity,.24]],0,{allowance:1000})),
  IE: residentIncomeModel('EUR','Europe/Dublin',
    'Single resident without qualifying children. Includes the personal credit and employee or earned-income credit. Universal Social Charge, PRSI, other credits and special exemptions are excluded.',
    [['Revenue tax bands and credits','https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx?year=2026'],['Revenue earned income credit','https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/income-and-employment/earned-income-credit/index.aspx']],
    inputs => { const taxable = ordinaryIncome(inputs); return residentBandEstimate(taxable,[[44000,.20],[Infinity,.40]],2000+Math.min(2000,taxable*.20)); }),
  EE: residentIncomeModel('EUR','Europe/Tallinn',
    'Ordinary income tax for a resident below pension age. Includes the basic exemption. Social tax, pension and unemployment contributions are excluded. Enter eligible deduction amounts yourself.',
    [['Estonian Tax and Customs Board rates','https://www.emta.ee/en/private-client/taxes-and-payment/declaration-income/tax-rates']],
    inputs => residentBandEstimate(ordinaryIncome(inputs,8400),[[Infinity,.22]],0,{allowance:8400})),
  DE: residentIncomeModel('EUR','Europe/Berlin',
    'Single resident, statutory income tax tariff. Includes the ordinary employee lump sum and special-expense lump sum. Enter additional eligible deductions after those amounts. Social insurance, solidarity surcharge, church tax and special income are excluded.',
    [['Income Tax Act §32a','https://www.gesetze-im-internet.de/estg/__32a.html'],['Employee expense lump sum','https://www.gesetze-im-internet.de/estg/__9a.html'],['Special expense lump sum','https://www.gesetze-im-internet.de/estg/__10c.html']],
    inputs => {
      const standard = inputs.selfEmployed ? 0 : 1230;
      const taxable = Math.floor(ordinaryIncome(inputs,standard+36));
      const y = (taxable-12348)/10000, z = (taxable-17799)/10000;
      let tax = 0;
      if (taxable > 277825) tax = .45*taxable-19470.38;
      else if (taxable > 69878) tax = .42*taxable-11135.63;
      else if (taxable > 17799) tax = (173.10*z+2397)*z+1034.87;
      else if (taxable > 12348) tax = (914.51*y+1400)*y;
      const rate = taxable > 277825 ? .45 : taxable > 69878 ? .42 : taxable > 17799 ? (346.20*z+2397)/10000 : taxable > 12348 ? (1829.02*y+1400)/10000 : 0;
      return {taxable,incomeTax:Math.floor(tax),contribution:0,band:{rate},reliefs:{standard,allowance:36}};
    }),
  CA: residentIncomeModel('CAD','America/Toronto',
    'Federal income tax before provincial or territorial tax. Includes the federal basic personal amount and Canada employment credit for employees. Enter eligible deductions yourself. CPP, EI, provincial taxes, Quebec federal abatement and other credits are excluded.',
    [['CRA federal tax bands','https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html'],['Federal personal and employment credits','https://www.canada.ca/en/department-finance/services/publications/report-impact-reducing-lowest-marginal-personal-income-tax-rate-non-refundable-tax-credits.html']],
    inputs => {
      const taxable = ordinaryIncome(inputs);
      const personal = 16452 - 1623*Math.min(1,Math.max(0,(taxable-181440)/(258482-181440)));
      const credit = .14*(personal+(inputs.selfEmployed ? 0 : Math.min(1501,inputs.gross)));
      return residentBandEstimate(taxable,[[58523,.14],[117045,.205],[181440,.26],[258482,.29],[Infinity,.33]],credit);
    }),
  AE: residentIncomeModel('AED','Asia/Dubai',
    'Employee wages are outside UAE personal income tax. Sole traders may owe corporate tax when business turnover exceeds AED 1 million. The estimate applies the ordinary corporate rate to eligible business profit and excludes small-business relief, special deductions and pension contributions.',
    [['FTA taxation of natural persons','https://www.tax.gov.ae/en/taxes/corporate.tax/corporate.tax.topics/basis.of.taxation.natural.person.aspx'],['FTA corporate tax rates','https://tax.gov.ae/en/faq.aspx?keyword=What+are+the+UAE+CT+rates']],
    inputs => { const taxable = inputs.selfEmployed && inputs.gross > 1000000 ? ordinaryIncome(inputs) : 0; return residentBandEstimate(taxable,[[375000,0],[Infinity,.09]]); }),
  ZA: residentIncomeModel('ZAR','Africa/Johannesburg',
    'Resident individual below age 65 with ordinary income. Includes the primary rebate. Medical credits, UIF, other payroll deductions and special rebates are excluded.',
    [['SARS 2027 individual tax rates and rebates','https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/']],
    inputs => residentBandEstimate(ordinaryIncome(inputs),[[245100,.18],[383100,.26],[530200,.31],[695800,.36],[887000,.39],[1878600,.41],[Infinity,.45]],17820),
    {yearStart:'2026-03-01',yearEnd:'2027-02-28'}),
  PL: residentIncomeModel('PLN','Europe/Warsaw',
    'Individual taxation under the ordinary progressive scale, including standard annual employment costs for one job. Enter additional eligible deductions, including deductible social insurance. Health insurance, special reliefs, solidarity levy and optional business regimes are excluded.',
    [['Polish Ministry of Finance resident tax scale','https://podatki.gov.pl/en/residents'],['2026 employment cost deduction','https://podatki.gov.pl/twoj-e-pit-rozlicz-roczny-pit-online/pytania-i-odpowiedzi/koszty-uzyskania-przychodow/71-ile-wynosza-koszty-uzyskania-przychodow-w-rozliczeniu-pit-za-2026-rok']],
    inputs => { const standard = inputs.selfEmployed ? 0 : 3000; return residentBandEstimate(ordinaryIncome(inputs,standard),[[120000,.12],[Infinity,.32]],3600,{standard}); }),
  BG: residentIncomeModel('EUR','Europe/Sofia',
    'Ordinary Bulgarian income tax in euros for employees or registered sole traders. Enter legally deductible employment or business costs and social contributions yourself. Freelancer statutory expense allowances and compulsory payroll or social contributions are excluded.',
    [['National Revenue Agency personal income tax','https://nra.bg/wps/portal/nra-en/taxes.en/annual.income.tax.en/advance.income.tax.en'],['Personal Income Tax Act, Article 48','https://nra.bg/wps/wcm/connect/nra.bg25863/e0daae38-32b9-40b7-8c21-ff7feed98935/%D0%97%D0%94%D0%94%D0%A4%D0%9B%2B2026.pdf?MOD=AJPERES']],
    inputs => residentBandEstimate(ordinaryIncome(inputs),[[Infinity,inputs.selfEmployed ? .15 : .10]]))
});

function calculatorCountryPicker(code) {
  return `<label>Country<select id="calculator-country">${countries.map(country =>
    `<option value="${country.code}" ${country.code === code ? 'selected' : ''}>${country.name}${Object.hasOwn(taxModels,country.code) ? '' : localTaxPreset(country).bands.length ? ' (reference rates)' : ' (enter local rates)'}</option>`).join('')}</select></label>`;
}

function calculatorLink(code) {
  return `<a class="secondary" href="#calculator/${code}">${icon('calculator')} Estimate tax</a>`;
}

function savingsComparison(model, inputs, total, amount) {
  if (model === taxModels.AE && (!inputs.selfEmployed || inputs.gross <= 1000000)) {
    const reason = inputs.selfEmployed
      ? 'The modeled business turnover does not exceed the UAE natural-person corporate tax registration threshold.'
      : 'Ordinary UAE employment income is outside personal income tax.';
    return `<section class="calc-savings"><h3>Potential annual tax savings</h3><div class="calc-total">Not applicable</div><p>${reason} There is no modeled tax liability to reduce.</p></section>`;
  }
  const liability = options => {
    const {incomeTax, contribution} = model.calculate(options);
    return incomeTax + contribution;
  };
  const baseline = calculatorBaselineLiability(model,inputs);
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

function calculatorBaselineLiability(model,inputs) {
  const {incomeTax,contribution} = model.calculate({...inputs,expenses:0,pension:0,tradingAllowance:false,itemized:0,
    indiaDeductions:0,standardWorkDeduction:false,extraDeductions:0});
  return incomeTax + contribution;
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

function calculatorIncome(fields) {
  const unit = fields.incomeUnit?.value === 'lakh' ? 100000 : 1;
  return Math.round((Number(fields.income.value)||0) * unit * (fields.frequency.value === 'monthly' ? 1200 : 100)) / 100;
}

function calculatorInputs(fields) {
  return {
    gross:calculatorIncome(fields), expenses:fields.expenses.disabled ? 0 : Number(fields.expenses.value),
    pension:fields.pension && !fields.pension.disabled ? Number(fields.pension.value) : 0,
    employment:fields.employment.value,selfEmployed:fields.employment.value === 'self',
    region:fields.region?.value,tradingAllowance:Boolean(fields.tradingAllowance?.checked),
    filingStatus:fields.filingStatus?.value,itemized:Number(fields.itemized?.value || 0),
    regime:fields.regime?.value,ageGroup:fields.ageGroup?.value,
    indiaDeductions:Number(fields.indiaDeductions?.value || 0),extraDeductions:Number(fields.extraDeductions?.value || 0),
    indiaNpsSalary:fields.indiaNpsSalary && !fields.indiaNpsSalary.disabled ? Number(fields.indiaNpsSalary.value || 0) : 0,
    indiaGovernmentEmployer:Boolean(fields.indiaGovernmentEmployer?.checked),
    standardWorkDeduction:Boolean(fields.standardWorkDeduction?.checked && !fields.standardWorkDeduction.disabled)
  };
}

function taxBandMarkup() {
  return '<div class="calc-year calc-wide" aria-live="polite"><span>Your marginal tax band</span><strong id="current-tax-band">Enter income to see your band</strong><small>Based on taxable income after deductions and allowances. Earlier bands are still taxed at their own rates.</small></div>';
}

function indiaSlabBreakdown(detail,taxable,amount) {
  let lower = 0;
  const rows = [];
  for (const [upper,rate] of detail.bands) {
    const taxed = Math.max(0,Math.min(taxable,upper)-lower);
    if (taxed > 0) {
      const range = Number.isFinite(upper) ? `${amount.format(lower)} – ${amount.format(upper)}` : `Above ${amount.format(lower)}`;
      rows.push(`<div><dt>${range} (${Math.round(rate*100)}%)</dt><dd>${amount.format(taxed*rate)}</dd></div>`);
    }
    lower = upper;
  }
  return `<details class="calc-savings"><summary>See tax calculated for each income slab</summary><dl>${rows.join('')}</dl></details>`;
}

function renderCalculator(code) {
  const model = taxModels[code];
  if (!model) return renderLocalRateCalculator(code);
  const countryPicker = calculatorCountryPicker(code);
  const countryFields = {
    GB: `<label>UK nation<select name="region"><option value="rest">England, Wales or Northern Ireland</option><option value="scotland">Scotland</option></select></label>
      <label id="pension-field">Annual pension salary sacrifice (optional)<input name="pension" type="number" min="0" step=".01" placeholder="0"><small>Use an amount your employer permits under an eligible agreement. Minimum wage and pension rules apply.</small></label>
      <label class="calc-check calc-wide" id="trading-option" hidden><input type="checkbox" name="tradingAllowance"><span>Use the £1,000 trading allowance instead of claiming expenses</span></label>`,
    US: `<label>Filing status<select name="filingStatus"><option value="single">Single</option><option value="joint">Married filing jointly (one earner)</option></select></label>
      <label>Annual itemized deductions (optional)<input name="itemized" type="number" min="0" max="1200000000" step=".01" placeholder="0"><small>The estimate uses the standard deduction if it is higher.</small></label>
      <label id="pension-field">Annual traditional 401(k) deferral (optional)<input name="pension" type="number" min="0" max="24500" step=".01" placeholder="0"><small>Enter pre-tax employee deferrals up to the regular 2026 limit. This reduces current federal income tax. Social Security and Medicare still apply.</small></label>`,
    IN: `<label>Tax regime<select name="regime"><option value="new">New regime (default)</option><option value="old">Old regime</option></select></label>
      <div class="calc-savings calc-wide" id="india-regime-note"><strong>New regime: zero tax up to ₹12 lakh of taxable income</strong><p>With the ₹75,000 standard deduction, eligible residents who earn only salary taxed at ordinary rates can have zero income tax on annual gross salary up to ₹12.75 lakh. Marginal relief applies just above the taxable income threshold.</p></div>
      <label>Age at any point in the tax year<select name="ageGroup"><option value="under60">Under 60</option><option value="senior">60–79</option><option value="superSenior">80 or older</option></select><small>Used for the old-regime comparison.</small></label>
      <label>Annual eligible old-regime deductions (optional)<input name="indiaDeductions" type="number" min="0" max="1200000000" step=".01" placeholder="0"><small>Used only for the old-regime estimate and comparison. Exclude the automatic standard deduction and employer NPS entered separately.</small></label>
      <label id="pension-field">Annual employer NPS contribution (optional)<input name="pension" type="number" min="0" step=".01" placeholder="0"><small>Enter only the employer contribution already included in gross salary.</small></label>
      <label id="india-nps-salary-field">Annual NPS-eligible salary (optional)<input name="indiaNpsSalary" type="number" min="0" step=".01" placeholder="0"><small>Basic salary plus qualifying dearness allowance, excluding other allowances and perquisites. The new regime permits up to 14% under section 124.</small></label>
      <label class="calc-check calc-wide" id="india-nps-employer-field"><input type="checkbox" name="indiaGovernmentEmployer"><span>Central or State Government employer (used for the old-regime comparison)</span></label>`,
    AU: `<label class="calc-check calc-wide" id="au-standard-work"><input type="checkbox" name="standardWorkDeduction" checked><span>Apply the eligible employee work-expense standard deduction (up to A$1,000)<small>When selected, enter only work expenses covered by the standard deduction. The estimate uses the higher amount.</small></span></label>`
  };
  main.innerHTML = heading('Salary tax calculator',`Estimate tax on employment or self-employment income in ${byCode.get(code).name}.`, `<div class="actions">${Object.hasOwn(savingsGuides,code) ? savingsLink(code) : ''}${filingChecklistLink(code)}${salaryComparatorLink(code)}</div>`) +
    `<div class="calc-layout"><section class="panel">
      <h2>Income details</h2>
      <form id="tax-form" class="calc-fields">
        ${countryPicker}
        <div class="calc-year"><span>Tax year</span><strong>${model.year}</strong></div>
        <label>Employment type<select name="employment"><option value="employee">Employee</option><option value="self">Self-employed / sole trader</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
        <label>Income frequency<select name="frequency"><option value="annual">Annual</option><option value="monthly">Monthly</option></select></label>
        ${code === 'IN' ? '<label>Income amount unit<select name="incomeUnit"><option value="rupees">Rupees (₹)</option><option value="lakh">Lakhs (₹1,00,000 each)</option></select></label>' : ''}
        <label><span id="income-label">Gross pay (${model.currency})</span><input name="income" type="number" min="0" max="100000000" step=".01" required inputmode="decimal" placeholder="0.00"><small id="income-help">Enter pay before tax, including any bonus.</small></label>
        ${code === 'IN' ? '<div class="calc-year calc-wide" aria-live="polite"><span>Annual gross income used for tax</span><strong id="india-annual-gross">—</strong><small>For an annual salary of ₹24 lakh, enter 2400000 rupees or choose Lakhs and enter 24.</small></div>' : ''}
        <label id="expenses-field" ${code === 'AU' ? '' : 'hidden'}><span id="expenses-label">Annual deductible work expenses (optional)</span><input name="expenses" type="number" min="0" max="1200000000" step=".01" inputmode="decimal" placeholder="0.00" ${code === 'AU' ? '' : 'disabled'}></label>
        ${countryFields[code] || ''}
        ${model.extraDeductions ? '<label>Other eligible annual deductions (optional)<input name="extraDeductions" type="number" min="0" step=".01" placeholder="0"><small>Enter allowable amounts after local limits; exclude expenses already entered and allowances included automatically.</small></label>' : ''}
        <section class="calc-wide calc-savings" aria-live="polite"><h3>Automatically included tax relief</h3><dl><div><dt>Standard deduction</dt><dd id="model-standard">—</dd></div><div><dt>Personal allowance or other automatic deduction</dt><dd id="model-allowance">—</dd></div><div><dt>Tax credits or rebates</dt><dd id="model-credits">—</dd></div></dl><p>These amounts already form part of the estimate. Other eligibility-based reliefs are described in the tax rules and optional inputs.</p></section>
        ${taxBandMarkup()}
        ${code === 'GB' ? `<div class="calc-savings calc-wide" id="uk-contract-scope" hidden><p id="uk-contract-description"></p><div class="actions source-row">${ir35Link()}<span id="uk-umbrella-tool" hidden>${ext('HMRC umbrella pay calculator',ir35Sources.umbrellaPay)}</span></div></div>
          <label class="calc-check calc-wide" id="outside-salary-option" hidden><input type="checkbox" name="salaryOnly" required disabled><span>I’m entering personal PAYE salary only.</span></label>` : ''}
        <label class="calc-wide"><span id="tax-paid-label">Tax already paid (${model.currency}, optional)</span><input name="taxPaid" type="number" min="0" step=".01" inputmode="decimal" placeholder="Leave blank to skip" aria-labelledby="tax-paid-label" aria-describedby="tax-paid-help"><small id="tax-paid-help">${model.payments.instructions}</small></label>
        <div class="calc-wide"><button class="primary" type="submit">${icon('calculator')} Calculate tax and savings</button></div>
      </form>
    </section><section class="panel calc-results" aria-live="polite" aria-atomic="true" id="tax-results">
      <h2>Your estimate</h2><p>Enter your income and any eligible amounts to see your annual tax and potential savings.</p>
    </section></div>
    <section class="panel directory"><h2>Scope and official sources</h2>${taxSourceMarkup(taxSourceInfo(model,null))}<p>${model.limits}</p>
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
  function refreshModel() {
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
    if (code === 'IN') {
      main.querySelector('#india-regime-note').hidden = fields.regime.value === 'old';
      main.querySelector('#india-nps-salary-field').hidden = selfEmployed;
      main.querySelector('#india-nps-employer-field').hidden = selfEmployed;
      fields.indiaNpsSalary.disabled = selfEmployed;
      fields.indiaGovernmentEmployer.disabled = selfEmployed;
      fields.indiaNpsSalary.setCustomValidity('');
      fields.income.max = fields.incomeUnit.value === 'lakh' ? '1000' : '100000000';
      const annual = calculatorIncome(fields);
      const lakh = new Intl.NumberFormat('en-IN',{maximumFractionDigits:5}).format(annual / 100000);
      main.querySelector('#india-annual-gross').textContent = fields.income.value === '' ? '—' : `${amount.format(annual)} (${lakh} lakh)`;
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
    if (code === 'IN' && fields.incomeUnit.value === 'lakh') main.querySelector('#income-label').textContent = `${selfEmployed ? 'Gross business revenue' : 'Gross pay'} (lakhs INR)`;
    main.querySelector('#income-help').textContent = contract?.input || (selfEmployed ? 'Enter revenue before business expenses.' : 'Enter pay before tax and pension contributions, including any bonus.');
    main.querySelector('#expenses-label').textContent = selfEmployed ? 'Annual allowable business expenses (optional)' : 'Annual deductible work expenses (optional)';
    const inputs = calculatorInputs(fields);
    const estimate = model.calculate({...inputs,expenses:Math.min(inputs.gross,inputs.expenses),pension:Math.min(inputs.gross,inputs.pension)});
    for (const field of ['standard','allowance','credits']) {
      const value = estimate.reliefs?.[field];
      main.querySelector('#model-' + field).textContent = Number.isFinite(value) ? amount.format(value) : '—';
    }
    main.querySelector('#current-tax-band').textContent = fields.income.value === '' ? taxBandLabel(null,amount) : taxBandLabel(estimate.band,amount);
    results.innerHTML = initialResults;
  }
  form.addEventListener('input',refreshModel);
  refreshModel();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const inputs = calculatorInputs(fields);
    const {gross,expenses,pension} = inputs;
    if (expenses > gross) {
      fields.expenses.setCustomValidity('Enter expenses no higher than the annual gross income. This calculator does not model business losses.');
      fields.expenses.reportValidity();
      return;
    }
    if (pension > gross) {
      fields.pension.setCustomValidity('Enter a contribution no higher than annual gross pay.');
      fields.pension.reportValidity();
      return;
    }
    if (code === 'IN' && pension > 0 && (inputs.indiaNpsSalary <= 0 || inputs.indiaNpsSalary > gross)) {
      fields.indiaNpsSalary.setCustomValidity('Enter the annual qualifying NPS salary, greater than zero and no higher than gross salary.');
      fields.indiaNpsSalary.reportValidity();
      return;
    }
    const {taxable, incomeTax, contribution, band, indiaTaxDetail} = model.calculate(inputs);
    const total = incomeTax + contribution;
    const afterTax = gross - expenses - pension - total;
    const contract = code === 'GB' && Object.hasOwn(ukContractProfiles,inputs.employment) ? ukContractProfiles[inputs.employment] : null;
    results.innerHTML = `<h2>Your estimate</h2><p>Estimated annual ${model.contribution ? 'tax and contributions' : 'income tax'}${contract ? ' on personal pay' : ''}</p>
      <div class="calc-total">${amount.format(total)}</div>
      <dl>
        <div><dt>Annual gross income</dt><dd>${amount.format(gross)}</dd></div>
        <div><dt>Taxable income</dt><dd>${amount.format(taxable)}</dd></div>
        ${band ? `<div><dt>Marginal income tax band</dt><dd>${taxBandLabel(band,amount)}</dd></div>` : ''}
        ${indiaTaxDetail ? `<div><dt>Salary standard deduction</dt><dd>${amount.format(indiaTaxDetail.standardDeduction)}</dd></div><div><dt>Employer NPS deduction</dt><dd>${amount.format(indiaTaxDetail.employerNps)}</dd></div><div><dt>Tax before rebate</dt><dd>${amount.format(indiaTaxDetail.slabTax)}</dd></div><div><dt>Income tax rebate or marginal rebate</dt><dd>${amount.format(indiaTaxDetail.rebate)}</dd></div><div><dt>Surcharge after marginal relief</dt><dd>${amount.format(indiaTaxDetail.surcharge)}</dd></div><div><dt>Health and education cess (4%)</dt><dd>${amount.format(indiaTaxDetail.cess)}</dd></div>` : ''}
        <div><dt>Income tax</dt><dd>${amount.format(incomeTax)}</dd></div>
        ${model.contribution ? `<div><dt>${model.contribution}</dt><dd>${amount.format(contribution)}</dd></div>` : ''}
        <div><dt>Effective rate on gross income</dt><dd>${percent.format(gross ? total / gross : 0)}</dd></div>
        ${pension ? `<div><dt>Workplace retirement contribution</dt><dd>${amount.format(pension)}</dd></div>` : ''}
        <div class="calc-net"><dt>After included taxes and entered costs</dt><dd>${amount.format(afterTax)}</dd></div>
        <div><dt>Monthly equivalent</dt><dd>${amount.format(afterTax / 12)}</dd></div>
      </dl>
      ${indiaTaxDetail ? indiaSlabBreakdown(indiaTaxDetail,taxable,amount) : ''}
      ${paymentComparison(model, inputs.selfEmployed, fields.taxPaid.value, incomeTax, contribution, amount)}
      ${savingsComparison(model, inputs, total, amount)}`;
    mountTaxBreakdown(results,{gross,incomeTax,contribution,expenses,pension,afterTax},amount);
    rememberTaxCalculation({code,year:model.year,currency:model.currency,gross,tax:total,afterTax,
      savings:Math.max(0,calculatorBaselineLiability(model,inputs)-total)});
    mountScenarioSave(results, code, inputs, {total, afterTax, incomeTax, contribution});
  });
}

// Each line sets the cumulative upper income threshold and marginal percentage.
// A final unlimited band is mandatory, so no income falls through the schedule.
function parseLocalTaxBands(value) {
  const lines = value.trim().split(/\r?\n/).filter(line => line.trim());
  if (!lines.length) throw new Error('Enter at least one local tax band.');
  let previous = 0;
  const usesFixedTax = lines[0].trim().split(/\s+/).length === 3;
  return lines.map((line,index) => {
    const parts = line.trim().split(/\s+/);
    const upper = parts[0] === '*' ? Infinity : Number(parts[0]);
    const rate = Number(parts[1]);
    const fixed = usesFixedTax ? Number(parts[2]) : undefined;
    if (parts.length !== (usesFixedTax ? 3 : 2) || !Number.isFinite(rate) || rate < 0 || rate > 100 ||
        (usesFixedTax && (!Number.isFinite(fixed) || fixed < 0)) ||
        upper <= previous || (upper === Infinity ? parts[0] !== '*' || index !== lines.length-1 : !Number.isFinite(upper) || index === lines.length-1)) {
      throw new Error('Enter increasing income limits and rates from 0 to 100. The final line must use * for unlimited income.');
    }
    previous = upper;
    return usesFixedTax ? [upper,rate/100,fixed] : [upper,rate/100];
  });
}

function calculateLocalTax(gross, expenses, deductions, credits, bands) {
  const taxable = Math.max(0,gross-expenses-deductions);
  let beforeCredits = bandTax(taxable,bands);
  if (bands[0].length === 3) {
    const index = bands.findIndex(([upper]) => taxable <= upper);
    const [,rate,fixed] = bands[index];
    const lower = index === 0 ? 0 : bands[index-1][0];
    beforeCredits = fixed + (taxable-lower)*rate;
  }
  const incomeTax = Math.max(0,beforeCredits-credits);
  return {taxable,incomeTax,contribution:0};
}

function localSavingsComparison(baseline, incomeTax, bands, amount) {
  const noModeledTax = bands.every(([,rate,fixed]) => rate === 0 && !fixed);
  return `<section class="calc-savings"><h3>Potential annual tax savings</h3><div class="calc-total">${noModeledTax ? 'Not applicable' : amount.format(Math.max(0,baseline-incomeTax))}</div><p>${noModeledTax ? 'The displayed income tax schedule has no positive tax rate or fixed tax amount to reduce. Other taxes and contributions may apply.' : 'Compared with the same gross income and tax schedule before the entered expenses, allowances and credits.'}</p></section>`;
}

function renderLocalRateCalculator(code) {
  const country = byCode.get(code);
  const preset = localTaxPreset(country);
  const presetBands = formatLocalTaxBands(preset.bands);
  const reliefRule = localTaxReliefs[code];
  const currencyCodes = [...new Set([...Intl.supportedValuesOf('currency'),country.currency])].sort();
  const referenceDescription = preset.verified ? preset.note : presetBands
    ? `${preset.note || 'The year and bands are prefilled from a published international reference.'} TaxHub has not independently verified the full schedule. Confirm the annual thresholds, current local rules and applicable allowances before calculating.`
    : 'A reliable annual local-currency schedule is not available for this country yet. Enter the applicable tax year and official bands.';
  main.innerHTML = heading('Salary tax calculator',`Calculate an estimate for ${country.name} using its local tax rules.`, `<div class="actions">${savingsLink(code)}${filingChecklistLink(code)}${salaryComparatorLink(code)}</div>`) +
    `<div class="calc-layout"><section class="panel"><h2>Income details</h2>
      <div id="local-source-status">${taxSourceMarkup(taxSourceInfo(null,preset))}</div>
      <p class="description" id="local-schedule-note">${referenceDescription}</p>
      <form id="local-tax-form" class="calc-fields">
        ${calculatorCountryPicker(code)}
        <label>Currency<select name="currency" required>${currencyCodes.map(currency => `<option value="${currency}"${currency === country.currency ? ' selected' : ''}>${currency}</option>`).join('')}</select></label>
        <label>Tax year<input name="taxYear" required maxlength="40" value="${preset.year}" placeholder="e.g. 2026"></label>
        <label>Employment type<select name="employment"><option value="employee">Employee</option><option value="self">Self-employed / sole trader</option></select></label>
        <label>Income frequency<select name="frequency"><option value="annual">Annual</option><option value="monthly">Monthly</option></select></label>
        <label>Gross income<input name="income" type="number" min="0" max="100000000000000" step="any" required></label>
        <label>Annual business or eligible work expenses<input name="expenses" type="number" min="0" step="any" placeholder="0"></label>
        <label>Annual standard deduction<input name="standardDeduction" type="number" min="0" step="any" placeholder="0"><small>We use the higher of the standard work deduction and actual expenses when applicable.</small></label>
        <label>Annual personal allowances and other deductions<input name="deductions" type="number" min="0" step="any" placeholder="0"></label>
        <label>Annual non-refundable tax credits<input name="credits" type="number" min="0" step="any" placeholder="0"></label>
        <div class="calc-wide calc-savings"><h3>Standard reliefs</h3><p id="local-relief-note"></p><button class="secondary" type="button" id="reset-local-reliefs">Reset to automatic amounts</button></div>
        <label>Tax already paid (annual, optional)<input name="taxPaid" type="number" min="0" step="any" placeholder="Leave blank to skip"></label>
        ${taxBandMarkup()}
        <label class="calc-wide">Local marginal tax bands<textarea name="bands" rows="${Math.max(5,Math.min(12,preset.bands.length))}" required placeholder="10000 0&#10;30000 10&#10;* 20">${presetBands}</textarea><small>One cumulative annual income limit and marginal percentage per line. Use * for the final unlimited band. ${preset.bands.some(band => band.length === 3) ? 'The third column is the fixed annual tax at the lower threshold. ' : ''}You can edit these rates if the local rules differ.</small></label>
        ${presetBands && !preset.verified ? '<label class="calc-check calc-wide"><input type="checkbox" name="reviewedRates" required><span>I have checked that these annual bands apply to my tax year, currency and employment type.</span></label>' : ''}
        <div class="calc-wide"><button class="primary" type="submit">${icon('calculator')} Calculate tax and savings</button></div>
      </form></section><section class="panel calc-results" id="tax-results" aria-live="polite"><h2>Your estimate</h2><p>Enter income and local rates to calculate estimated tax.</p></section></div>
      <section class="panel directory"><h2>Check local tax rules</h2><p>This calculator applies the schedule and deductions entered. Social insurance, special regimes, phase-outs and other taxes require separate calculations.</p><div class="actions"><a class="secondary" href="#country/${code}">Country tax guide</a>${preset.source ? ext(preset.verified ? 'Official tax rates' : preset.sourceTitle,preset.source) : ''}${(reliefRule?.sources || []).map(source => ext(...source)).join('')}${guides[code]?.authority ? ext(...guides[code].authority) : ext('International tax summaries',taxIndex)}<a class="secondary" href="#advisors/${code}">Find a local tax professional</a></div>${preset.atlas ? `<p class="description">Reference data adapted from ${ext('TaxAtlas.io', 'https://taxatlas.io/data')} under ${ext('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')}. Values may be incomplete or outdated.</p>` : ''}</section>`;
  const form = main.querySelector('#local-tax-form');
  const fields = form.elements;
  const results = main.querySelector('#tax-results');
  const initialResults = results.innerHTML;
  const manualReliefs = new Set();
  const reliefFields = {standard:'standardDeduction',allowance:'deductions',credits:'credits'};
  function readLocalInputs() {
    return {gross:calculatorIncome(fields),expenses:Number(fields.expenses.value),selfEmployed:fields.employment.value === 'self',
      standardOverride:manualReliefs.has('standardDeduction') ? Number(fields.standardDeduction.value) : undefined,
      allowanceOverride:manualReliefs.has('deductions') ? Number(fields.deductions.value) : undefined};
  }
  function refreshReliefValues() {
    const inputs = readLocalInputs();
    const defaults = localReliefDefaults(code,fields.taxYear.value,fields.currency.value,inputs);
    for (const [key,name] of Object.entries(reliefFields)) {
      if (!manualReliefs.has(name)) fields[name].value = defaults[key] ?? '';
    }
    main.querySelector('#local-relief-note').textContent = defaults.rule
      ? `${defaults.rule.note} Defaults assume an ordinary resident with one income. You can edit them for your circumstances.`
      : 'No verified automatic relief amounts are available for this country, currency and year. Some personal allowances may already be included in the rate schedule. Enter only additional amounts you qualify for.';
  }
  function refreshLocalBand() {
    const target = main.querySelector('#current-tax-band');
    if (!fields.income.value) { target.textContent = 'Enter income to see your band'; return; }
    try {
      const bands = parseLocalTaxBands(fields.bands.value);
      const taxable = Math.max(0,calculatorIncome(fields)-Math.max(Number(fields.expenses.value),Number(fields.standardDeduction.value))-Number(fields.deductions.value));
      const amount = new Intl.NumberFormat('en',{style:'currency',currency:fields.currency.value});
      target.textContent = taxBandLabel(incomeTaxBand(taxable,bands),amount);
    } catch { target.textContent = 'Enter valid annual bands to see your rate'; }
  }
  function refreshLocalSource() {
    const manual = fields.taxYear.value !== preset.year || fields.currency.value !== preset.currency || fields.bands.value.trim() !== presetBands.trim() || (preset.salaryOnly && fields.employment.value === 'self');
    main.querySelector('#local-source-status').innerHTML = taxSourceMarkup(taxSourceInfo(null,manual ? {...preset,year:undefined} : preset,manual));
  }
  main.querySelector('#calculator-country').addEventListener('change',event => location.hash = 'calculator/' + event.target.value);
  form.addEventListener('input',event => {
    fields.bands.setCustomValidity('');
    fields.expenses.setCustomValidity('');
    const name = event.target.name;
    if (name === 'employment' && preset.salaryOnly) {
      const selfEmployed = fields.employment.value === 'self';
      if (selfEmployed && fields.bands.value === presetBands) fields.bands.value = '';
      if (!selfEmployed && !fields.bands.value.trim()) fields.bands.value = presetBands;
      main.querySelector('#local-schedule-note').textContent = selfEmployed
        ? 'The published salary schedule is not a business tax schedule. Enter applicable official business-income bands before calculating.'
        : referenceDescription;
    }
    if (Object.values(reliefFields).includes(name)) manualReliefs.add(name);
    if (['employment','taxYear','currency'].includes(name)) manualReliefs.clear();
    if (fields.reviewedRates && ['bands','taxYear','currency','employment'].includes(event.target.name)) fields.reviewedRates.checked = false;
    refreshReliefValues();
    refreshLocalBand();
    refreshLocalSource();
    results.innerHTML = initialResults;
  });
  main.querySelector('#reset-local-reliefs').addEventListener('click',() => {
    manualReliefs.clear(); refreshReliefValues(); refreshLocalBand(); results.innerHTML = initialResults;
  });
  for (const field of [fields.currency,fields.taxYear]) {
    field.addEventListener('change',() => {
      if (fields.currency.value !== preset.currency || fields.taxYear.value !== preset.year) {
        if (fields.bands.value === presetBands) fields.bands.value = '';
      } else if (!fields.bands.value && !(preset.salaryOnly && fields.employment.value === 'self')) fields.bands.value = presetBands;
      refreshReliefValues(); refreshLocalBand(); refreshLocalSource();
    });
  }
  refreshReliefValues();
  refreshLocalBand();
  refreshLocalSource();
  form.addEventListener('submit',event => {
    event.preventDefault();
    const gross = Number(fields.income.value)*(fields.frequency.value === 'monthly' ? 12 : 1);
    const expenses = Number(fields.expenses.value), deductions = Number(fields.deductions.value), credits = Number(fields.credits.value);
    if (expenses > gross) { fields.expenses.setCustomValidity('Expenses cannot exceed annual gross income.'); fields.expenses.reportValidity(); return; }
    let bands;
    try { bands = parseLocalTaxBands(fields.bands.value); }
    catch (error) { fields.bands.setCustomValidity(error.message); fields.bands.reportValidity(); return; }
    const standardDeduction = Number(fields.standardDeduction.value);
    const eligibleExpenses = Math.max(expenses,standardDeduction);
    const {taxable,incomeTax} = calculateLocalTax(gross,eligibleExpenses,deductions,credits,bands);
    const baseline = calculateLocalTax(gross,0,0,0,bands).incomeTax;
    const amount = new Intl.NumberFormat('en',{style:'currency',currency:fields.currency.value});
    const afterTax = gross-expenses-incomeTax;
    results.innerHTML = `<h2>Your estimate</h2><p>Estimated annual income tax using the displayed rates</p><div class="calc-total">${amount.format(incomeTax)}</div>
      <dl><div><dt>Gross annual income</dt><dd>${amount.format(gross)}</dd></div><div><dt>Work or standard deduction used</dt><dd>${amount.format(Math.min(gross,eligibleExpenses))}</dd></div><div><dt>Other allowances and deductions</dt><dd>${amount.format(deductions)}</dd></div><div><dt>Taxable income</dt><dd>${amount.format(taxable)}</dd></div><div><dt>Marginal income tax band</dt><dd>${taxBandLabel(incomeTaxBand(taxable,bands),amount)}</dd></div><div><dt>Tax credits or rebates entered</dt><dd>${amount.format(credits)}</dd></div><div><dt>Income tax</dt><dd>${amount.format(incomeTax)}</dd></div><div class="calc-net"><dt>After income tax and entered expenses</dt><dd>${amount.format(afterTax)}</dd></div><div><dt>Monthly equivalent</dt><dd>${amount.format(afterTax/12)}</dd></div></dl>
      ${paymentComparison({payments:{}},fields.employment.value==='self',fields.taxPaid.value,incomeTax,0,amount)}${localSavingsComparison(baseline,incomeTax,bands,amount)}`;
    mountTaxBreakdown(results,{gross,incomeTax,contribution:0,expenses,pension:0,afterTax},amount);
    rememberTaxCalculation({code,year:fields.taxYear.value,currency:fields.currency.value,gross,tax:incomeTax,afterTax,
      savings:Math.max(0,baseline-incomeTax)});
  });
}
