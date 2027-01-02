const movingResources = {
  GB: [
    ['HMRC residence and split-year treatment','https://www.gov.uk/tax-foreign-income/residence'],
    ['HMRC tax when leaving the UK','https://www.gov.uk/tax-right-retire-abroad-return-to-uk'],
    ['HMRC double taxation relief','https://www.gov.uk/tax-foreign-income/taxed-twice'],
    ['HMRC off-payroll rules for overseas clients',ir35Sources.overseas]
  ],
  US: [
    ['IRS federal tax residence','https://www.irs.gov/individuals/international-taxpayers/introduction-to-residency-under-us-tax-law'],
    ['IRS guide for US citizens and resident aliens abroad','https://www.irs.gov/publications/p54'],
    ['IRS international tax questions and relief','https://www.irs.gov/individuals/international-taxpayers/frequently-asked-questions-about-international-individual-tax-matters']
  ],
  IN: [
    ['Income Tax Department guidance for non-residents','https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/non-resident'],
    ['Income Tax Department double taxation relief','https://www.incometaxindia.gov.in/w/double-taxation-relief'],
    ['Income Tax Department e-filing portal','https://www.incometax.gov.in/iec/foportal/']
  ],
  AU: [
    ['ATO tax residence when arriving or leaving','https://www.ato.gov.au/Individuals/Coming-to-Australia-or-going-overseas/Your-tax-residency/'],
    ['ATO income tax treaties','https://www.ato.gov.au/about-ato/international-tax-agreements/income-tax-treaties'],
    ['ATO foreign income tax offset','https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/tax-offsets-a-m/claiming-a-foreign-income-tax-offset']
  ]
};

const movingSteps = [
  ['timeline','Record your travel and work dates','Keep a timeline of your arrival, departure and return trips. Note where you actually worked, where you had a home available and where your immediate family lived. Start before you move and keep it updated.'],
  ['residence','Check tax residence in both countries','Use each tax authority’s rules for the move year. Check whether your status changes partway through the year, whether you need to tell either authority, and whether citizenship or permanent resident status can affect your filing obligations.'],
  ['income','List income and assets that cross borders','Include pay, bonuses, freelance income, rental income, dividends, interest, pensions and investment sales. Note dates, currency, where you worked or the asset was held, and any tax withheld. Check whether either country requires separate reporting of foreign accounts or assets.'],
  ['treaty','Check a treaty and double taxation relief','Look up whether the two countries have an income tax treaty in force and whether it covers your income. If both could tax the same income, check which country can grant a credit, exemption or reduced withholding. Keep evidence of tax paid and check for required forms or a residence certificate.'],
  ['payroll','Review payroll and social contributions','If you’ll work abroad, ask payroll or a local adviser how the move affects withholding and social contributions. Check whether employer registration or self-employment instalments apply, especially if you work remotely.'],
  ['filing','Make a filing and payment plan','Write down the tax year and filing and payment dates for both countries. Check whether you need a departure return, an arrival-year return or ongoing filings for income you keep earning after the move. Retain payslips, tax statements and proofs of payment.']
];

let movingOrigin = '';

function renderMoving(code) {
  const destination = byCode.get(code) || byCode.get('GB');
  const countryOptions = selected => countries.map(country => `<option value="${country.code}"${country.code === selected ? ' selected' : ''}>${country.name}</option>`).join('');
  main.innerHTML = heading('Moving abroad checklist','Prepare for tax questions before or after a move.', `<a class="secondary" href="#planning/${destination.code}">Planning tools</a>`) +
    `<section class="panel moving-selectors" aria-label="Move details">
      <label>Moving from<select id="moving-from"><option value="">Choose an origin country</option>${countryOptions(movingOrigin)}</select></label>
      <label>Moving to<select id="moving-to">${countryOptions(destination.code)}</select></label>
      <p class="description" id="moving-route-message">Choose both countries to save checklist progress for your move on this device.</p>
    </section>
    <section id="moving-checklist" aria-labelledby="moving-checklist-title"></section>
    <section class="moving-reference" id="moving-reference" aria-labelledby="moving-reference-title"></section>`;

  const from = main.querySelector('#moving-from');
  const to = main.querySelector('#moving-to');
  const message = main.querySelector('#moving-route-message');
  const checklist = main.querySelector('#moving-checklist');
  const references = main.querySelector('#moving-reference');
  let progress = new Set();
  let storageKey = '';
  let activeSteps = movingSteps;

  function resourceCard(country) {
    const official = movingResources[country.code];
    const authority = guides[country.code]?.authority;
    return `<article class="card moving-country-resource">
      <h3>${country.name}</h3>
      ${official ? official.map(link => ext(...link)).join('') : `<p>Check residence, foreign income and treaty rules with the local tax authority.</p>
        ${authority ? ext(...authority) : ''}<a class="text-link" href="#country/${country.code}">Open the country guide ${icon('arrow')}</a>`}
      <a class="text-link" href="#advisors/${country.code}">Find a tax professional ${icon('arrow')}</a>
    </article>`;
  }

  function updateCount() {
    checklist.querySelector('#moving-progress').textContent = `${progress.size} of ${activeSteps.length} reviewed`;
  }

  function showChecklist() {
    const origin = byCode.get(from.value);
    const sameCountry = origin?.code === destination.code;
    const includesUK = origin?.code === 'GB' || destination.code === 'GB';
    activeSteps = includesUK ? [...movingSteps,['ir35','Review UK contract status after the move','If you work through an intermediary, check who makes the off-payroll determination and who operates PAYE. An overseas client with no UK connection generally leaves the determination to the intermediary. Check tax residence, where you perform the work and any local payroll obligations separately.']] : movingSteps;
    message.textContent = sameCountry ? 'Choose two different countries for a cross-border checklist.' :
      origin ? `Moving from ${origin.name} to ${destination.name}. Progress is saved ${taxHubAccount.user ? 'to your account' : 'on this device'}.` :
      'Choose both countries to save checklist progress for your move.';
    storageKey = origin && !sameCountry ? `taxhub-moving:${origin.code}:${destination.code}` : '';
    progress = new Set();
    if (storageKey) {
      try {
        const saved = readTaxHubSaved(storageKey);
        if (Array.isArray(saved)) progress = new Set(saved.filter(id => activeSteps.some(step => step[0] === id)));
      } catch {}
    }
    checklist.innerHTML = `<div class="moving-progress"><h2 id="moving-checklist-title">Questions to review</h2><p role="status" id="moving-progress"></p></div>
      <p class="description">Use these steps to prepare your questions. For a decision about where you owe tax, check the official rules in both countries or ask a tax professional.</p>
      <ul class="grid moving-steps">${activeSteps.map(([id,title,description]) => `<li class="card moving-step">
        <label><input type="checkbox" value="${id}"${progress.has(id) ? ' checked' : ''}><span>${title}</span></label>
        <p>${description}</p>
        ${id === 'ir35' ? ir35Link() : ''}
      </li>`).join('')}</ul>`;
    references.innerHTML = `<h2 id="moving-reference-title">Guidance by country</h2>
      <div class="grid">${origin && !sameCountry ? resourceCard(origin) : ''}${resourceCard(destination)}</div>`;
    updateCount();
  }

  from.addEventListener('change', () => { movingOrigin = from.value; showChecklist(); });
  to.addEventListener('change', () => { location.hash = 'moving/' + to.value; });
  checklist.addEventListener('change', async event => {
    const checkbox = event.target;
    if (!checkbox.matches('input[type=checkbox]')) return;
    const next = new Set(progress);
    if (checkbox.checked) next.add(checkbox.value);
    else next.delete(checkbox.value);
    checkbox.disabled = true;
    try {
      if (storageKey) await writeTaxHubSaved(storageKey,[...next]);
      if (!checkbox.isConnected) return;
      progress = next;
      updateCount();
    } catch (error) {
      checkbox.checked = progress.has(checkbox.value);
      if (checkbox.isConnected) checklist.querySelector('#moving-progress').textContent = error.message;
    } finally {
      checkbox.disabled = false;
    }
  });
  showChecklist();
}
