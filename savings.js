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

const canadaReliefs = 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/deductions-credits-expenses.html';
const irelandReliefs = 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/differences-between-tax-credits-reliefs-and-exemptions/tax-reliefs.aspx';
const estoniaReliefs = 'https://www.emta.ee/en/private-client/taxes-and-payment/tax-incentives';
const malaysiaReliefs = 'https://www.hasil.gov.my/individu/pelepasan-cukai/';
const southAfricaReliefs = 'https://www.sars.gov.za/about/sars-tax-and-customs-system/budget/budget-2026-frequently-asked-questions/';
Object.assign(savingsGuides, {
  CA: [
    ['all','Review RRSP and first-home savings deductions','Check your available RRSP contribution room and whether you are eligible for a First Home Savings Account (FHSA). Qualifying contributions may reduce taxable income. Review withdrawal rules and contribution deadlines.',canadaReliefs],
    ['all','Review family, tuition and medical credits','Check the credits available for eligible dependants, tuition, medical expenses, disability and charitable donations, including provincial or territorial rules.',canadaReliefs],
    ['employee','Claim eligible employment expenses','Review employment expenses and the Canada employment amount. Confirm any employer certification and expense requirements before claiming.',canadaReliefs],
    ['self','Deduct eligible business expenses','Keep records of expenses incurred to earn business income and review the separate rules for vehicle, home-office and capital costs.',canadaReliefs]
  ],
  SG: [
    ['all','Review earned income relief','The amount of earned-income relief depends on age and earned income. Compare the applicable amount with the calculator’s under-55 assumption.',taxModels.SG.sources[1][1]],
    ['self','Compare actual and deemed business expenses','Claim documented allowable expenses. Eligible commission agents, drivers and other specified workers can compare prescribed expense ratios with actual expenses. Capital costs have separate allowance rules.','https://www.iras.gov.sg/taxes/individual-income-tax/self-employed-and-partnerships/business-expenses-and-deductions']
  ],
  IE: [
    ['all','Check available tax credits and reliefs','Review personal, employee or earned-income credits, qualifying tuition, rent-a-room relief and other personal reliefs. Eligibility and claim amounts differ.',irelandReliefs],
    ['employee','Review pension contributions','Check eligible occupational pensions, PRSAs and additional voluntary contributions. Income tax relief is subject to age and earnings limits. USC and PRSI have separate treatment.','https://www.revenue.ie/en/jobs-and-pensions/pension/relief/index.aspx'],
    ['self','Claim earned-income credit','Review the earned-income credit and its interaction with employee credits if you also have employment income.',taxModels.IE.sources[1][1]]
  ],
  NZ: [
    ['all','Check independent earner and donation tax credits','Review the income and eligibility conditions for the independent earner credit. Keep receipts for donations to approved donee organisations and claim qualifying donation credits separately.','https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir1---ir99/ir3g/ir3g-2026.pdf'],
    ['self','Claim allowable business costs','Calculate net profit after qualifying expenses. Keep records of business use of your home and vehicle, including a logbook where required.','https://www.ird.govt.nz/roles/self-employed']
  ],
  EE: [
    ['all','Use the basic exemption and pension relief','Review the annual basic exemption and voluntary funded pension deduction. For 2026 the latter is limited to 15% of income and €6,000.',estoniaReliefs],
    ['all','Review training costs and donations','Qualifying training, gifts and donations share an annual €1,200 limit in 2026 and cannot exceed half of taxable income in Estonia.',estoniaReliefs],
    ['employee','Check payroll exemptions','Make sure your employer has the correct basic-exemption application and treatment of mandatory contributions.',taxModels.EE.sources[0][1]]
  ],
  DE: [
    ['employee','Compare employee lump sum with actual costs','The annual employee lump sum is €1,230. Review eligible documented work-related expenses and claim the applicable amount.',taxModels.DE.sources[1][1]],
    ['all','Check special expenses','Review the rules for deductible pension and insurance contributions, charitable donations and other special expenses. The ordinary special-expense lump sum is already assumed by the calculator.','https://www.bundesfinanzministerium.de/Content/EN/Standardartikel/Press_Room/Publications/Brochures/abc-of-taxes.pdf?__blob=publicationFile&v=3']
  ],
  ZA: [
    ['all','Review retirement contributions','For 2026/27, qualifying retirement fund contributions are subject to a 27.5% income-based limit and annual R430,000 cap. Check the rules on taxable income and carried-forward contributions.',southAfricaReliefs],
    ['all','Check medical credits and donations','Review medical scheme fees credits, additional qualifying medical costs and donations to qualifying public benefit organisations with section 18A documentation.', 'https://www.sars.gov.za/individuals/i-need-help-with-my-tax/your-tax-questions-answered/individual-deductions/'],
    ['employee','Review business travel and qualifying employment costs','Check whether your travel allowance or business mileage qualifies and keep a logbook. Other salary deductions are restricted.',southAfricaReliefs],
    ['self','Review deductions for trade income','Review the costs of earning commission or business income, and the specific restrictions that apply to your income category.','https://www.sars.gov.za/individuals/i-need-help-with-my-tax/your-tax-questions-answered/individual-deductions/']
  ],
  PL: [
    ['all','Review family and other personal reliefs','Check current eligibility for child, internet, rehabilitation and other PIT reliefs, including any age, income and duration conditions.','https://podatki.gov.pl/twoj-e-pit-rozlicz-roczny-pit-online/en-pit-36-za-2025-rok'],
    ['employee','Check employment costs','Review the annual employment cost deduction and whether commuting or multiple jobs qualify for another amount.',taxModels.PL.sources[1][1]],
    ['self','Check which business tax regime applies','Compare the applicable ordinary scale with other eligible business regimes using the Ministry of Finance rules. Verify which deductions each regime permits.',taxModels.PL.sources[0][1]]
  ],
  BG: [
    ['all','Review personal income tax reliefs','Review the current Personal Income Tax Act and annual return for applicable personal reliefs, eligibility and documentation.',taxModels.BG.sources[1][1]],
    ['self','Confirm taxable professional or business income','Check the income category, eligible expenses, statutory expense rules and advance income tax before estimating liability.',taxModels.BG.sources[0][1]]
  ],
  AE: [
    ['employee','Check which income is outside corporate tax','Wages and qualifying personal investment or real-estate investment income are outside the natural-person business tax rules. Check foreign tax obligations if applicable.',taxModels.AE.sources[0][1]],
    ['self','Review small business relief','Check whether you can elect Small Business Relief for a qualifying period ending by 31 December 2026, including the AED 3 million revenue condition and other restrictions.','https://tax.gov.ae/datafolder/Files/Legislation/Corporate%20Tax/Ministerial%20Decision%20No.%2073%20of%202023%20-%20for%20publishing.pdf'],
    ['self','Check whether business turnover triggers corporate tax','A natural person’s UAE business turnover must exceed AED 1 million in the calendar year to fall within corporate tax registration rules. Review allowable business costs and separate personal income.',taxModels.AE.sources[0][1]]
  ],
  MY: [
    ['all','Review personal and family relief','Check personal relief, qualifying spouse and child relief, eligible childcare and parental medical expenses. Each category has its own conditions.',malaysiaReliefs],
    ['all','Review retirement, insurance and education relief','Check qualifying EPF and life insurance, private retirement scheme, medical or education insurance and eligible education savings. Apply the current assessment-year limits.',malaysiaReliefs],
    ['all','Check lifestyle, medical and first-home interest relief','Review eligible expenses and qualifying first-home loan interest, including the property price, purchase agreement period and restrictions.',malaysiaReliefs],
    ['employee','Review social security contributions','Check qualifying SOCSO or employment insurance contributions and the applicable annual relief limit.',malaysiaReliefs]
  ],
  CH: [
    ['all','Review Pillar 3a retirement contributions','Qualifying contributions to the restricted third pillar are deductible within annual limits. Compare limits for people with and without occupational pension coverage and review withdrawal taxation.','https://www.ch.ch/en/taxes-and-finances/old-age-pension/3rd-pillar/'],
    ['all','Check cantonal and federal deductions','Review the deductions applicable in your canton and for direct federal tax. The calculator covers direct federal tax only.','https://www.ch.ch/de/steuern-und-finanzen/steuererklarung/']
  ],
  SE: [
    ['employee','Review work travel deductions','Use the Swedish Tax Agency guidance to check eligibility for commuting and work travel deductions, including current thresholds and record requirements.','https://www.skatteverket.se/servicelankar/otherlanguages/inenglishengelska/individualsandemployees/declaringtaxesforindividuals/commondeductionsinthetaxreturn.4.7be5268414bea064694c75e.html']
  ],
  KR: [
    ['employee','Review year-end tax settlement','Check the National Tax Service year-end settlement guidance for eligible income deductions and credits, including rules for resident and non-resident employees.','https://nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1347723']
  ],
  NG: [
    ['all','Review eligible rent and pension deductions','Check the 2026 personal income tax guidance for rent relief, pension contributions and other qualifying statutory deductions. Apply the eligibility and caps before entering them.',officialTaxSchedules.NG.source]
  ],
  PA: [
    ['all','Review qualifying educational expenses','Check the Ministry of Economy and Finance guidance for eligible educational expenses and the applicable limits and documentation.',officialTaxSchedules.PA.source]
  ],
  CY: [
    ['all','Review the 2026 tax reform','Check the updated income-tax threshold, new household and personal deductions, and their eligibility conditions for the 2026 tax year.','https://www.gov.cy/taxreform/']
  ],
  LK: [
    ['all','Check personal relief and qualifying rental relief','The Inland Revenue Department publishes personal relief and a separate rental-income relief for qualifying resident individuals. Confirm the applicable assessment year and income category.','https://www.ird.gov.lk/en/publications/SitePages/tax_chart_2526.aspx?menuid=140408']
  ],
  CL: [
    ['all','Compare voluntary pension savings regimes','Check the APV tax treatment. Eligible contributions under regime B can reduce taxable income, and early withdrawals may be taxed. Review annual limits and both available regimes.','https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf'],
    ['all','Review mortgage interest deductions','Check eligible mortgage interest actually paid for qualifying housing and the income-based conditions on the deduction.','https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_8361.htm']
  ],
  BO: [
    ['employee','Review RC-IVA deductions and invoice credits','Check the applicable minimum-wage-based exemptions and credits, and record eligible purchase invoices using Form 110. Confirm invoice dates and submission requirements.','https://www.impuestos.gob.bo/index.php/rc-iva-dependientes/']
  ]
});

// The calculator's sourced statutory reliefs also inform the savings guide.
for (const [code, rule] of Object.entries(localTaxReliefs)) {
  const entries = savingsGuides[code] ||= [];
  entries.push(['all','Review automatic deductions and credits',rule.note,rule.sources[0][1]]);
  for (const [label,url] of rule.sources.slice(1)) {
    entries.push(['all',label,'Review the official eligibility rules, applicable limits and claim procedures for this measure.',url]);
  }
}

for (const [code,audience,title,eligibility,limit,url,period,label] of worldwideSavingsMeasures) {
  (savingsGuides[code] ||= []).push([audience,title,eligibility,url,label,limit,period]);
}

const savingsAudiences = {all:'Individuals', employee:'Employees', self:'Self-employed', inside:'Inside IR35', outside:'Outside IR35', umbrella:'Umbrella company'};

function savingsOptionsFor(country) {
  const specific = savingsGuides[country.code] || [];
  if (['IN','GB','US','AU'].includes(country.code)) return specific;
  const preset = localTaxPreset(country);
  const reference = guides[country.code]?.authority?.[1] || taxModels[country.code]?.sources[0]?.[1] || (preset.verified ? preset.source : taxIndex);
  const label = reference === taxIndex ? 'International tax reference' : 'Tax authority reference';
  const review = [
    ['all','Check personal and family relief eligibility','Check whether local law permits deductions, allowances, credits or exemptions for your filing status, dependants, retirement savings, disability, medical expenses and donations. Confirm each amount and the relevant tax year.',reference,label],
    ['employee','Review salary deductions and payroll benefits','Check whether employee work expenses, compulsory contributions or employer benefits qualify for relief. Confirm the rules for reimbursed costs and any standard allowance before entering amounts.',reference,label],
    ['self','Review business costs and eligible tax regimes','Find out whether documented business expenses, capital allowances or a simplified tax regime apply to your activity. Confirm which taxes and registration rules apply to self-employment.',reference,label]
  ];
  if (embeddedAllowanceCountries.has(country.code) && preset.bands.length) {
    review.unshift(['all','Check the tax-free threshold','The calculator’s reference schedule includes a zero-rate band. Check whether the threshold applies to your income category and residency before claiming any separate allowance.',preset.source,preset.verified ? 'Tax authority reference' : 'Published tax reference']);
  }
  return [...specific,...review];
}

const savingsCategories = [
  ['retirement','Pension & retirement',/pension|retirement|annuity|superannuation|provident|401k|rrsp/i],
  ['health','Healthcare & insurance',/health|medical|disability|insurance|disab/i],
  ['education','Education & childcare',/education|school|childcare|training|student/i],
  ['housing','Housing & property',/housing|home|rent|property|mortgage/i],
  ['investment','Investment & donations',/investment|savings account|charity|donat|gift|capital gain/i],
  ['work','Employment & business',/salary|payroll|employment|employee|business|work|profession|ir35|contractor|trade|expense/i],
  ['personal','Personal & family',/personal|family|dependent|dependant|spouse|child|resident|allowance|threshold/i]
];

function savingsEntryCategories(entry) {
  const title = entry[1];
  const tags = savingsCategories.filter(([, , pattern]) => pattern.test(title)).map(([key]) => key);
  return tags.length ? tags : ['other'];
}

function renderSavings(code) {
  const country = byCode.get(code);
  const entries = savingsOptionsFor(country);
  const year = taxModels[code]?.year || localTaxPreset(country).year || 'Confirm with local authority';
  main.innerHTML = heading(`Tax savings in ${country.name}`, 'Review deductions, credits and other reliefs that may apply to your income.', calculatorLink(code)) +
    `<section class="panel savings-controls">
      <label>Country<select id="savings-country">${countries.map(item => `<option value="${item.code}" ${item.code === code ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
      <label>Employment type<select id="savings-employment"><option value="all">Show all options</option><option value="employee">Employee</option><option value="self">Self-employed</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
      <p>Calculator tax year <strong>${year}</strong></p>
    </section>
    <p class="description">Country-specific measures and eligibility checks. Source periods are shown where available. Verify historical or proposed rules and current limits before entering amounts.</p>
    <section class="panel savings-checklist-toolbar" aria-label="Tax savings checklist">
      <div><h2>My savings checklist</h2><p class="description">Mark measures you have reviewed. Your checklist is saved on this device.</p></div>
      <div class="savings-checklist-progress"><progress id="savings-progress" value="0" max="${entries.length}" aria-label="Measures reviewed"></progress><span id="savings-progress-label" role="status"></span></div>
      <label>Category<select id="savings-category"><option value="">All categories</option>${[...savingsCategories.map(([key,label]) => [key,label]),['other','Other reliefs']].map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
      <label class="savings-review-toggle"><input type="checkbox" id="savings-unreviewed"> Show unreviewed only</label>
    </section>
    <div class="grid savings-grid" id="savings-options" aria-live="polite"></div>
    <section class="panel directory"><h2>Check what you can claim</h2><p>Use the linked sources to check eligibility, limits and records for each measure. The salary calculator covers the items listed in its scope. For other deductions or credits, use the authority’s filing guidance or ask a local tax professional.</p><div class="actions"><a href="#advisors/${code}" class="text-link">Find a tax professional ${icon('arrow')}</a>${code === 'GB' ? ir35Link() : ''}</div></section>`;

  const employment = main.querySelector('#savings-employment');
  const options = main.querySelector('#savings-options');
  const category = main.querySelector('#savings-category');
  const unreviewed = main.querySelector('#savings-unreviewed');
  const storageKey = 'taxhub-savings-reviewed-' + code;
  const reviewKey = entry => entry[0] + ':' + entry[1];
  let reviewed = new Set();
  try {
    const saved = readTaxHubSaved(storageKey);
    if (Array.isArray(saved)) reviewed = new Set(saved.filter(value => typeof value === 'string'));
  } catch { /* Storage may be unavailable. */ }
  function updateProgress() {
    const done = entries.filter(entry => reviewed.has(reviewKey(entry))).length;
    main.querySelector('#savings-progress').value = done;
    main.querySelector('#savings-progress-label').textContent = `${done} of ${entries.length} reviewed`;
  }
  function showOptions() {
    const visible = entries.map((entry,index) => ({entry,index})).filter(({entry}) =>
      (employment.value === 'all' || entry[0] === 'all' || entry[0] === employment.value) &&
      (!category.value || savingsEntryCategories(entry).includes(category.value)) &&
      (!unreviewed.checked || !reviewed.has(reviewKey(entry)))
    );
    options.innerHTML = visible.map(({entry,index}) => {
      const [audience,title,details,url,label,limit,period] = entry;
      const tags = savingsEntryCategories(entry).map(key => savingsCategories.find(([id]) => key === id)?.[1] || 'Other reliefs');
      return `<article class="card savings-card">
      <div class="savings-category-tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</div>
      <span class="savings-audience">${savingsAudiences[audience]}</span>
      <h3>${title}</h3>
      ${limit ? `<dl class="savings-measure"><div><dt>Eligibility</dt><dd>${details}</dd></div><div><dt>Applicable limit or restriction</dt><dd>${limit}</dd></div><div><dt>Source period</dt><dd>${period}</dd></div></dl>` : `<p>${details}</p>`}
      <div class="source-row">${ext(label || 'Official guidance',url)}</div>
      <label class="savings-review-toggle"><input type="checkbox" data-savings-review="${index}" ${reviewed.has(reviewKey(entry)) ? 'checked' : ''}> Reviewed</label>
    </article>`;
    }).join('') || '<div class="empty"><h3>No matching measures</h3><p>Choose another category or employment type, or show reviewed measures.</p></div>';
    updateProgress();
  }
  employment.addEventListener('change', showOptions);
  category.addEventListener('change', showOptions);
  unreviewed.addEventListener('change', showOptions);
  options.addEventListener('change', async event => {
    const checkbox = event.target.closest('[data-savings-review]');
    if (!checkbox) return;
    const entry = entries[Number(checkbox.dataset.savingsReview)];
    if (!entry) return;
    const key = reviewKey(entry);
    const next = new Set(reviewed);
    if (checkbox.checked) next.add(key);
    else next.delete(key);
    checkbox.disabled = true;
    try {
      await writeTaxHubSaved(storageKey,[...next]);
      reviewed = next;
      if (!options.isConnected) return;
      if (unreviewed.checked) showOptions();
      else updateProgress();
    } catch (error) {
      checkbox.checked = reviewed.has(key);
      if (options.isConnected) main.querySelector('#savings-progress-label').textContent = error.message;
    } finally {
      checkbox.disabled = false;
    }
  });
  main.querySelector('#savings-country').addEventListener('change', event => location.hash = 'savings/' + event.target.value);
  showOptions();
}
