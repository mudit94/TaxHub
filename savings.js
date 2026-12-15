const indiaAct = 'https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf';
const ukExpenses = 'https://www.gov.uk/expenses-if-youre-self-employed';
const usIndividual = 'https://www.irs.gov/credits-and-deductions-for-individuals';
const auWork = 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses';

const savingsGuides = {
  IN: [
    ['all','Compare the new and old regimes','Start with the same gross income in both calculator scenarios. Compare the new regime’s slabs and rebate with the deductions and exemptions you can actually claim under the old regime. If you have business income, check the rules for opting out and switching back.','https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act'],
    ['employee','Check your salary deduction and rebate','The calculator includes the standard salary deduction of ₹75,000 under the new regime or ₹50,000 under the old regime, capped at salary. The new-regime rebate can eliminate ordinary slab tax for eligible residents with taxable income up to ₹12 lakh.','https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf/ff3d0e10-88a0-b11f-3c27-b58375974227'],
    ['all','Count qualifying payments under the old regime','Check the shared ₹1.5 lakh limit for eligible provident fund contributions, qualifying life insurance premiums, tuition fees, home-loan principal and other listed payments. Start with amounts you have already paid or contributed.','https://www.incometaxindia.gov.in/w/section-123-92'],
    ['all','Check health insurance, NPS and donations','Under the old regime, review deductions for eligible health insurance premiums, personal National Pension System contributions and approved donations. Each has its own eligibility rules, payment conditions or caps. Keep receipts and contribution statements.',indiaAct],
    ['employee','Review HRA, travel allowance and employer NPS','If you rent and receive House Rent Allowance, check the old-regime exemption. Review Leave Travel Concession for eligible domestic travel under the old regime. Ask payroll about qualifying employer NPS contributions, which can also receive relief in the new regime.',indiaAct],
    ['all','Check home-loan interest and family reliefs','Review qualifying home-loan interest under the old regime, including the conditions for a self-occupied property. Check separate provisions for eligible education-loan interest, disability or medical expenses if they apply to your household.',indiaAct],
    ['self','Compare actual expenses with presumptive taxation','Track eligible operating costs and depreciation for your business. If your business or profession qualifies for presumptive taxation, compare the deemed profit with your actual profit and check the recordkeeping and scheme rules before choosing.',indiaAct]
  ],
  GB: [
    ['inside','Review relief on inside-IR35 pay','Reconcile PAYE already withheld and check which employment expenses are eligible. Ask which amounts qualify under the off-payroll rules before assuming ordinary sole-trader deductions or the trading allowance apply to this engagement.',ir35Sources.medium],
    ['outside','Review company costs and how you take money out','Check legitimate company expenses or capital allowances separately from your personal salary or dividends. Ask your accountant for a comparison covering company tax, employer contributions and personal tax before changing how you withdraw money.',ir35Sources.withdrawals],
    ['umbrella','Check your umbrella’s payroll and pension terms','Compare gross payslip pay for the same assignment and check how any pension arrangements work. Ask for a breakdown of employer costs and employee deductions and be wary of offers of untaxed take-home pay.',ir35Sources.umbrella],
    ['all','Check pension contributions and tax relief','Check how your scheme gives relief and whether you need to claim an additional amount from HMRC. Review the annual allowance and earnings limits before increasing contributions.','https://www.gov.uk/tax-on-your-private-pension'],
    ['employee','Review pension salary sacrifice','Ask payroll whether it offers a pension salary sacrifice arrangement. Compare the change in take-home pay and pension funding, and check the effect on salary-linked benefits and minimum wage.','https://www.gov.uk/guidance/salary-sacrifice-and-the-effects-on-paye'],
    ['employee','Claim eligible job expenses','Check eligible professional subscriptions, uniforms, tools and business travel you paid for yourself. Keep records of reimbursements and separate ordinary commuting from qualifying business travel.','https://www.gov.uk/tax-relief-for-employees'],
    ['self','Compare actual costs with the trading allowance','Compare allowable business costs with the £1,000 trading allowance if eligible. Choose one method for the same income. Check whether equipment costs qualify for a deduction or capital allowances under your accounting method.',ukExpenses],
    ['all','Check Marriage Allowance','If you are married or in a civil partnership and one partner has unused Personal Allowance, check whether you can transfer part of it. The other partner’s tax band matters, including the Scottish rules.','https://www.gov.uk/marriage-allowance'],
    ['all','Claim higher-rate relief on Gift Aid donations','If you donate through Gift Aid and pay above the basic rate, check whether you can claim extra relief. Keep donation records and make sure your UK tax covers what the charity reclaims.','https://www.gov.uk/donating-to-charity/gift-aid'],
    ['all','Shelter eligible savings and investment returns','Check the annual ISA subscription limit and eligibility. ISA interest, income and gains can receive tax protection. The tax benefit applies to the returns inside the account.', 'https://www.gov.uk/individual-savings-accounts']
  ],
  US: [
    ['all','Compare the standard deduction with itemizing','Compare the federal standard deduction for your filing status with your eligible Schedule A total. Review qualified mortgage interest, state and local taxes, charitable gifts and qualifying medical expenses, subject to their thresholds and limits.',usIndividual],
    ['all','Check credits for work, children and education','Review the Earned Income Tax Credit, Child Tax Credit, dependent care credit, Saver’s Credit and education credits. Eligibility can depend on income, filing status, dependents and school expenses.',usIndividual],
    ['employee','Review retirement and health benefits at work','Check traditional 401(k) contributions and whether you qualify for a deductible traditional IRA contribution. Review eligible HSA contributions or an employer FSA and check how the coverage rules interact.','https://www.irs.gov/publications/p969'],
    ['all','Check special federal deductions for 2026','Review the separate deductions for qualifying tips, eligible overtime premiums, certain car-loan interest and qualifying seniors. Each has its own limits and phaseouts. Check payroll records and loan documents for the relevant amounts.','https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers'],
    ['self','Track business expenses and review the QBI deduction','Keep records of ordinary and necessary expenses. Check eligible business mileage, home office costs, equipment and self-employed health insurance. Review whether the qualified business income deduction applies to your profit.','https://www.irs.gov/publications/p334'],
    ['self','Review retirement plans for sole proprietors','Compare a SEP IRA, SIMPLE IRA and one-participant 401(k). Contribution limits, plan deadlines and rules for employing other people can affect the choice.','https://www.irs.gov/retirement-plans/retirement-plans-for-self-employed-people'],
    ['all','Check state and local relief separately','Use your state tax agency’s site to review its credits, deductions and filing rules. A federal estimate only covers the federal portion of your liability.', 'https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites']
  ],
  AU: [
    ['employee','Compare the work-expense deduction with actual costs','For 2026–27, eligible residents with labour income can receive up to A$1,000 as a standard deduction. Compare it with documented eligible costs. Covered expenses reduce the standard amount dollar for dollar, while expenses such as qualifying union fees are treated separately.',auWork],
    ['employee','Review salary sacrifice into super','Ask whether your employer offers salary sacrifice into super. Compare current take-home pay, contribution tax and your concessional cap. Check the effect on benefits, study-loan repayments and the Medicare levy surcharge.','https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/salary-sacrificing-for-employees'],
    ['all','Claim eligible personal super contributions','Check whether a personal contribution is deductible and how it counts toward your cap. Send your fund a valid notice of intent by the applicable deadline and get its acknowledgment before claiming.','https://www.ato.gov.au/forms-and-instructions/superannuation-personal-contributions-notice-of-intent-to-claim-or-vary-a-deduction/instructions'],
    ['all','Check offsets, donations and tax-agent fees','TaxHub includes the Low Income Tax Offset in the calculator. Also review deductions for eligible gifts to deductible gift recipients and qualifying costs of managing your tax affairs, such as registered tax-agent fees.','https://www.ato.gov.au/print/section/9eab54d3-6618-4bd4-aa96-a0c9fe7b130c'],
    ['all','Check Medicare levy and surcharge separately','Review any income-based reduction or exemption. For the separate Medicare levy surcharge, check household income and whether you held qualifying hospital cover for the relevant period. Compare premiums and surcharge exposure.','https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy'],
    ['self','Claim eligible business expenses and asset costs','Record operating costs and apportion mixed-use expenses. Check whether equipment qualifies for an immediate write-off or has to be depreciated. Personal services income rules can restrict deductions for some contractors.','https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/income-and-deductions-for-business/deductions'],
    ['self','Check the small business income tax offset','If you are a sole trader or receive a share of eligible small-business income, check the turnover and income rules. Report the qualifying amounts so the ATO can work out the offset.','https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/income-and-deductions-for-business/concessions-offsets-and-rebates/small-business-income-tax-offset']
  ]
};

const savingsAudiences = {all:'Individuals', employee:'Employees', self:'Self-employed', inside:'Inside IR35', outside:'Outside IR35', umbrella:'Umbrella company'};

function savingsLink(code) {
  return `<a class="secondary" href="#savings/${code}">Tax savings ${icon('arrow')}</a>`;
}

function renderSavings(code) {
  const country = byCode.get(code);
  const sortedCodes = Object.keys(savingsGuides).sort((a,b) => byCode.get(a).name.localeCompare(byCode.get(b).name));
  main.innerHTML = heading(`Tax savings in ${country.name}`, 'Review deductions, credits and other reliefs that may apply to your income.', calculatorLink(code)) +
    `<section class="panel savings-controls">
      <label>Country<select id="savings-country">${sortedCodes.map(key => `<option value="${key}" ${key === code ? 'selected' : ''}>${byCode.get(key).name}</option>`).join('')}</select></label>
      <label>Employment type<select id="savings-employment"><option value="all">Show all options</option><option value="employee">Employee</option><option value="self">Self-employed</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
      <p>Tax year <strong>${taxModels[code].year}</strong></p>
    </section>
    <div class="grid savings-grid" id="savings-options" aria-live="polite"></div>
    <section class="panel directory"><h2>Check what you can claim</h2><p>Use the official links to check eligibility, limits and records for each measure. The salary calculator covers the items listed in its scope. For other deductions or credits, use the authority’s filing guidance or ask a local tax professional.</p><div class="actions"><a href="#advisors/${code}" class="text-link">Find a tax professional ${icon('arrow')}</a>${code === 'GB' ? ir35Link() : ''}</div></section>`;

  const employment = main.querySelector('#savings-employment');
  const options = main.querySelector('#savings-options');
  function showOptions() {
    options.innerHTML = savingsGuides[code].filter(([audience]) =>
      employment.value === 'all' || audience === 'all' || audience === employment.value
    ).map(([audience,title,details,url]) => `<article class="card savings-card">
      <span class="savings-audience">${savingsAudiences[audience]}</span>
      <h3>${title}</h3><p>${details}</p><div class="source-row">${ext('Official guidance',url)}</div>
    </article>`).join('');
  }
  employment.addEventListener('change', showOptions);
  main.querySelector('#savings-country').addEventListener('change', event => location.hash = 'savings/' + event.target.value);
  showOptions();
}
