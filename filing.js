const filingIndiaReturns = 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/income-tax-returns';
const filingIndiaPayments = 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments';
const filingUkReturns = 'https://www.gov.uk/self-assessment-tax-returns/who-must-send-a-tax-return';
const filingUsDocuments = 'https://www.irs.gov/filing/gather-your-documents';
const filingUsGig = 'https://www.irs.gov/businesses/small-businesses-self-employed/manage-taxes-for-your-gig-work';
const filingAuBusiness = 'https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/reports-and-returns/income-tax-return';
const filingAuFirst = 'https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodging-your-first-tax-return';

const filingModels = {
  IN: {
    office: 'Income Tax Department e-Filing',
    portal: 'https://www.incometax.gov.in/iec/foportal/',
    note: 'Select Tax Year 2026–27 for income from April 2026 to March 2027. The portal also uses the label Assessment Year 2026–27 for an earlier period. Check the period and form before filing.',
    employee: [
      ['requirement', 'Check whether you need to file', 'Review the filing requirements for your income and circumstances. Use the forms the department publishes for the selected tax year.', 'Income Tax Department return guidance', filingIndiaReturns],
      ['records', 'Collect salary and deduction records', 'Gather payslips and the salary TDS certificate from each employer that deducted tax. Under the new rules the certificate is Form 130. Keep evidence for any exemptions or deductions you claim.', 'Income-tax form mapping', 'https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-03/Guide%20to%20IT%20Act%202025%20forms.pdf']
    ],
    self: [
      ['requirement', 'Review business filing and audit rules', 'Check whether the ordinary profit method or a presumptive scheme applies and whether your records require a tax audit. If you plan to use the old regime, check the election rules and timing for business income.', 'Income Tax Department guidance on the new Act', 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act'],
      ['records', 'Collect income and expense records', 'Gather sales invoices, bank and platform statements, expense receipts and asset records. Note the tax your clients withheld and any advance tax you paid for this tax year.', 'Income Tax Department tax payments', filingIndiaPayments]
    ],
    shared: [
      ['credits', 'Reconcile income and tax already paid', 'Check the annual information statement for the selected year against your own records. Review TDS and advance payments and investigate any mismatch before relying on pre-filled figures.', 'Tax deducted at source guidance', 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tds-compliance'],
      ['submit', 'File and verify the return', 'Submit the applicable return on the e-Filing portal, complete verification using an available method and keep the acknowledgement. Check whether you owe a balance and how the portal directs you to pay.', 'Income Tax Department verification guidance', 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/e-verify']
    ]
  },
  GB: {
    office: 'HMRC Self Assessment',
    portal: 'https://www.gov.uk/log-in-file-self-assessment-tax-return',
    note: 'PAYE and Self Assessment are different processes. Check whether HMRC requires a return before you use the filing steps.',
    inside: [
      ['ir35-status','Keep the status determination and contract','Keep the Status Determination Statement if your client provides one. For a small private or voluntary-sector client, keep your intermediary’s assessment and deemed-payment working where applicable.','HMRC off-payroll guidance',ir35Sources.overview],
      ['ir35-pay','Reconcile off-payroll income and PAYE','Keep statements showing gross taxable pay, Income Tax and employee National Insurance. If you file Self Assessment, check the employment pages and pre-filled amounts against those records. Follow HMRC’s intermediary guidance for payments that have already been taxed.','HMRC reporting for intermediaries and contractors',ir35Sources.medium],
      ['requirement','Check whether you must file a personal return','PAYE deductions and a personal filing obligation are separate questions. Check whether your income, charges or an HMRC notice require you to file.','Who must send a Self Assessment return',filingUkReturns]
    ],
    outside: [
      ['ir35-status','Document the outside-IR35 engagement','Keep the contract, the determination or assessment and evidence of the actual working arrangements. Review status if the engagement changes.','HMRC off-payroll guidance',ir35Sources.overview],
      ['company-return','Prepare your company’s accounts and tax return','Keep company invoices, expenses and payroll records separately. Check Companies House accounts deadlines, when to pay any Corporation Tax, and when to file the Company Tax Return.','HMRC company accounts and tax deadlines',ir35Sources.company],
      ['personal-return','Check personal reporting for salary and dividends','Use payroll records and dividend vouchers when checking any personal filing requirement. Company invoices and your personal salary or dividends are different records.','Taking money out of a limited company',ir35Sources.withdrawals]
    ],
    umbrella: [
      ['umbrella-pay','Check your umbrella pay and deductions','Keep the Key Information Document, payslips and any reconciliation statements. Check gross pay and employee deductions against the breakdown from the assignment rate.','HMRC umbrella guidance',ir35Sources.umbrella],
      ['requirement','Check whether Self Assessment applies','Keep your P60 or P45 where applicable. Check whether other income, charges or an HMRC notice mean you also need a personal return.','Who must send a Self Assessment return',filingUkReturns]
    ],
    employee: [
      ['requirement', 'Check whether Self Assessment applies', 'If your employer deducts Income Tax through PAYE, check whether you also need to file because of other income, charges or a notice from HMRC.', 'Who must send a Self Assessment return', filingUkReturns],
      ['records', 'Gather PAYE records', 'Keep your P60, any P45 from a job you left, and any benefits statement such as a P11D. Check your jobs, tax code and estimated tax in your HMRC account.', 'Check your Income Tax', 'https://www.gov.uk/check-income-tax-current-year']
    ],
    self: [
      ['requirement', 'Check registration and digital filing rules', 'Check whether you need to register for Self Assessment. If Making Tax Digital for Income Tax applies to you, check which software you need to use.', 'Who must send a Self Assessment return', filingUkReturns],
      ['records', 'Organise your business records', 'Gather sales, expenses and bank statements for the tax year and keep the supporting evidence. Check how to report allowable expenses or whether the trading allowance is available to you.', 'HMRC self-employment guidance', 'https://www.gov.uk/guidance/help-with-self-employment-on-your-self-assessment-tax-return']
    ],
    shared: [
      ['credits', 'Review what you have already paid', 'If you have to file, compare Income Tax deducted through PAYE and any payments on account with your records. Check which income and reliefs belong on the return.', 'HMRC Self Assessment help', 'https://www.gov.uk/guidance/help-online-for-self-assessment'],
      ['submit', 'Submit and check your balance if required', 'Check your filing and payment deadlines. After you send the return using the appropriate service, review the calculation, the balance due and any payments on account.', 'HMRC filing and payment deadline tool', 'https://www.gov.uk/guidance/check-your-tax-filing-and-payment-deadlines']
    ]
  },
  US: {
    office: 'IRS federal filing',
    portal: 'https://www.irs.gov/individual-tax-filing',
    note: 'The IRS guidance covers federal tax. Your state or local authority may have separate filing rules.',
    employee: [
      ['requirement', 'Check your federal filing requirement', 'Review the filing rules for your income and filing status, and check for any other conditions that require a return.', 'IRS individual tax filing', 'https://www.irs.gov/individual-tax-filing'],
      ['records', 'Gather W-2s and other records', 'Collect Form W-2 from each employer and any applicable Forms 1099. Keep records of other income and expenses that support deductions or credits.', 'IRS document checklist', filingUsDocuments]
    ],
    self: [
      ['requirement', 'Review self-employment filing and payment rules', 'Check whether you need to file Schedule C with Form 1040 and whether Schedule SE applies. Review any need to pay estimated tax during the year.', 'IRS guidance for self-employment and gig work', filingUsGig],
      ['records', 'Gather business income and expense records', 'Collect invoices, receipts and any information returns such as Forms 1099-NEC or 1099-K. Track all reportable business income, including payments without a tax form.', 'IRS document checklist', filingUsDocuments]
    ],
    shared: [
      ['credits', 'Reconcile federal withholding and payments', 'Gather records of federal tax withheld and estimated payments for the return. Keep these separate from amounts withheld for state tax, Social Security or Medicare.', 'IRS document checklist', filingUsDocuments],
      ['submit', 'File the federal return and check local obligations', 'Use the IRS filing guidance to choose a filing method and review the balance due or refund. Check the relevant state tax authority separately if you lived or worked in more than one jurisdiction.', 'IRS directory of state government websites', 'https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites']
    ]
  },
  AU: {
    office: 'ATO lodgment and myTax',
    portal: filingAuFirst,
    note: 'Use the ATO instructions for the income year shown. If you lodge through a registered tax agent, check which due date applies to you.',
    employee: [
      ['requirement', 'Check whether you need to lodge', 'Use the ATO guidance for the relevant income year. If you do not need to lodge a tax return, check how to submit a non-lodgment advice.', 'ATO non-lodgment guidance', 'https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodge-a-non-lodgment-advice'],
      ['records', 'Wait for income statements to be tax ready', 'Check your employer income statements in ATO online services or gather payment summaries. Keep receipts for eligible claims and check any applicable private health insurance information.', 'ATO first return guide', filingAuFirst]
    ],
    self: [
      ['requirement', 'Check sole trader lodgment requirements', 'Report your business income in your individual tax return. If you carried on a business, check the business and professional items required even if your income is below the tax-free threshold.', 'ATO business income tax return guidance', filingAuBusiness],
      ['records', 'Gather business income and expense records', 'Collect sales and expense records, asset details and instalment records. Include reportable cash, platform and other business income when you review your figures.', 'ATO business income reporting', 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/income-you-must-declare/business-partnership-and-trust-income']
    ],
    shared: [
      ['credits', 'Review pre-filled data and payments', 'Check the pre-filled amounts against your records. Review your PAYG withholding or instalments and add other income or eligible deductions that are missing.', 'ATO return preparation guide', 'https://www.ato.gov.au/individuals-and-families/your-tax-return/before-you-prepare-your-tax-return/preparing-your-tax-return'],
      ['submit', 'Lodge and review your assessment', 'Use myTax through a myGov account linked to the ATO, or use a registered tax agent. Check your notice of assessment for any balance, payment date or refund.', 'ATO notice of assessment', 'https://www.ato.gov.au/individuals-and-families/your-tax-return/your-notice-of-assessment']
    ]
  }
};

// For countries without a dedicated authored checklist, use the official country
// resource and any verified filing notes. The steps are preparation questions,
// rather than assertions that every individual has a tax return obligation.
for (const {code,name} of countries) {
  if (Object.hasOwn(filingModels,code)) continue;
  const {office,portal,guidance,scope} = planningSource(code);
  filingModels[code] = {
    office, portal, note: scope,
    employee: [
      ['requirement','Check your personal filing requirement',scope + ' Check whether payroll withholding settles your liability or you must submit a return in ' + name + '.', 'Official guidance', guidance],
      ['records','Gather employment income and tax records','Collect pay statements, annual employer certificates where issued, and evidence of amounts withheld. Check which other income must be declared.', office, portal]
    ],
    self: [
      ['requirement','Check registration and business reporting rules',scope + ' Confirm whether you need to register as a sole trader, submit accounts, make advance payments or use a separate business regime.', 'Official guidance', guidance],
      ['records','Organise business records','Gather invoices, receipts, income and expense records, withholding certificates and evidence of advance payments. Confirm which records and schedules the local authority requires.', office, portal]
    ],
    shared: [
      ['tax-period','Confirm your tax year and deadlines','Check residence, the relevant reporting period, applicable filing and payment dates, and any extension or exemption with the competent authority.', 'Official guidance', guidance],
      ['credits','Reconcile income and tax already paid','Review deductions, credits, other income and tax paid against your records and the applicable rules before preparing a return.', office, portal],
      ['submit','Complete any required filing and payment','Use the official instructions to choose the applicable form and submit it if required. Verify the calculation or assessment, check the payment deadline, and retain the acknowledgement.', office, portal]
    ]
  };
}

let filingEmployment = 'employee';
const filingProgress = new Map();

function getFilingProgress(key, steps) {
  if (filingProgress.has(key)) return filingProgress.get(key);
  let saved = [];
  try { saved = readTaxHubSaved(key); } catch {}
  const complete = new Set(Array.isArray(saved) ? steps.filter(([id]) => saved.includes(id)).map(([id]) => id) : []);
  filingProgress.set(key, complete);
  return complete;
}

function renderFiling(code) {
  const {office, portal, note, shared, ...profiles} = filingModels[code];
  const country = byCode.get(code);
  const year = planningYear(code);
  if (!Object.hasOwn(profiles,filingEmployment)) filingEmployment = 'employee';

  main.innerHTML = heading(`Filing checklist for ${country.name}`, 'Work through the steps that apply to you and open the official guidance when you need it.', `<a class="secondary" href="#calculator/${code}">Estimate your tax</a>`) +
    `<section class="panel filing-filters" aria-label="Checklist settings">
      <label>Country<select id="filing-country">${planningCountryOptions(code)}</select></label>
      <label>Employment type<select id="filing-employment"><option value="employee">Employee</option><option value="self">Self-employed / sole trader</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
      <div class="filing-year"><strong>Tax year</strong><span>${year}</span></div>
    </section>
    <section class="panel filing-portal" aria-labelledby="filing-portal-title">
      <div><h2 id="filing-portal-title">Official tax guidance and filing</h2><p>${note}</p></div>
      <div class="actions">${ext(office,portal)}${worldwidePlanningSchedules[code] ? ext('Filing instructions',worldwidePlanningSchedules[code][1]) : ''}<a class="text-link" href="#deadlines/${code}">Tax deadline calendar</a>${code === 'GB' ? ir35Link() : ''}</div>
    </section>
    <section class="filing-list" id="filing-list" aria-labelledby="filing-tasks-title"></section>`;

  const list = main.querySelector('#filing-list');
  const countrySelect = main.querySelector('#filing-country');
  const employmentSelect = main.querySelector('#filing-employment');
  employmentSelect.value = filingEmployment;
  countrySelect.addEventListener('change', () => { location.hash = `filing/${countrySelect.value}`; });
  employmentSelect.addEventListener('change', () => {
    filingEmployment = employmentSelect.value;
    renderSteps();
  });

  function renderSteps() {
    const steps = [...profiles[filingEmployment], ...shared];
    const key = `taxhub-filing:${code}:${year}:${filingEmployment}`;
    const complete = getFilingProgress(key, steps);
    list.innerHTML = `<div class="filing-progress">
      <div><h2 id="filing-tasks-title">Your steps</h2><p>Tick a step once you have reviewed it or completed it.</p></div>
      <span id="filing-status" role="status"></span>
    </div>
    <ol class="filing-steps">${steps.map(([id,title,detail,source,url]) => `<li class="panel filing-step">
      <label><input type="checkbox" data-filing-step="${id}" ${complete.has(id) ? 'checked' : ''}> <span>${title}</span></label>
      <p>${detail}</p>
      ${ext(source,url)}
    </li>`).join('')}</ol>`;

    function updateProgress() {
      list.querySelector('#filing-status').textContent = `${complete.size} of ${steps.length} steps checked`;
    }

    for (const checkbox of list.querySelectorAll('[data-filing-step]')) {
      checkbox.addEventListener('change', async () => {
        const id = checkbox.dataset.filingStep;
        const checked = checkbox.checked;
        const next = new Set(complete);
        if (checked) next.add(id);
        else next.delete(id);
        checkbox.disabled = true;
        try {
          await writeTaxHubSaved(key,[...next]);
          if (checked) complete.add(id);
          else complete.delete(id);
          if (checkbox.isConnected) updateProgress();
        } catch (error) {
          checkbox.checked = complete.has(id);
          if (checkbox.isConnected) list.querySelector('#filing-status').textContent = error.message;
        } finally {
          checkbox.disabled = false;
        }
      });
    }

    updateProgress();
  }

  renderSteps();
}
