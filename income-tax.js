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

function calculatorBaselineLiability(model,inputs) {
  const {incomeTax,contribution} = model.calculate({...inputs,expenses:0,pension:0,tradingAllowance:false,itemized:0,
    indiaDeductions:0,standardWorkDeduction:false,extraDeductions:0});
  return incomeTax + contribution;
}

const taxBandTextLimit = 6000;
const taxBandRowLimit = 100;

function parseLocalTaxBands(value) {
  if (value.length > taxBandTextLimit) throw new Error(`Enter no more than ${taxBandTextLimit.toLocaleString('en')} characters for the tax bands.`);
  const lines = value.trim().split(/\r?\n/).filter(line => line.trim());
  if (!lines.length) throw new Error('Enter at least one local tax band.');
  if (lines.length > taxBandRowLimit) throw new Error(`Enter no more than ${taxBandRowLimit} tax bands.`);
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
