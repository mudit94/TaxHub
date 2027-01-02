const salaryOfferLimit = 6;
const salaryCurrencies = [...new Set(countries.map(country => country.currency))].sort();
const salaryRateCache = new Map();
let salaryOpenRatesRequest;
let salaryOpenRatesExpires = 0;

function salaryRateDisplay(value) {
  const rounded = value.toFixed(2);
  return Number(rounded) === 0 && value > 0 ? value.toFixed(Math.ceil(-Math.log10(value))+1) : rounded;
}

function salaryRatePrecisionNote(rate) {
  return Number(rate.value) !== Number(rate.dataset.exactRate) ? ` Calculations use the unrounded rate (${rate.dataset.exactRate}).` : '';
}

function salaryOpenRates() {
  if (salaryOpenRatesRequest && Date.now() < salaryOpenRatesExpires) return salaryOpenRatesRequest;
  salaryOpenRatesExpires = Date.now() + 300000;
  salaryOpenRatesRequest = fetch('/api/exchange-rates',{signal:AbortSignal.timeout(10000)})
    .then(response => response.ok ? response.json() : null)
    .catch(() => null)
    .then(data => {
      if (!data) salaryOpenRatesExpires = Date.now()+15000;
      return data;
    });
  return salaryOpenRatesRequest;
}

function salaryNumberField(name,label,help = '',required = false) {
  return `<label>${label}<input name="${name}" type="number" min="0" max="100000000000000" step="any" inputmode="decimal" ${required ? 'required' : ''} placeholder="${required ? 'Enter amount' : '0'}">${help ? `<small>${help}</small>` : ''}</label>`;
}

function salaryOfferMarkup(index,code) {
  const isCurrent = index === 0;
  return `<section class="panel salary-offer" data-salary-offer="${index}" aria-labelledby="salary-offer-heading-${index}">
    <div class="salary-offer-head"><div><span class="salary-offer-kicker">${isCurrent ? 'Baseline' : 'Potential move'}</span><h2 id="salary-offer-heading-${index}">${isCurrent ? 'Current job' : 'Offer ' + index}</h2></div>${isCurrent ? '' : '<button class="secondary" type="button" data-remove-offer>Remove offer</button>'}</div>
    <div class="salary-fields">
      <label>Country<select name="code">${planningCountryOptions(code)}</select></label>
      <label>City or location<input name="city" maxlength="80" placeholder="Type or select a city" autocomplete="off" list="salary-cities-${index}"><datalist id="salary-cities-${index}" data-city-options></datalist></label>
      <label>Income currency<output class="salary-currency" data-currency></output></label>
      <label>Employment type<select name="employment"><option value="employee">Employee / permanent</option><option value="self">Self-employed / sole trader</option>${ukContractOptions()}</select></label>
      <label>Salary frequency<select name="frequency"><option value="annual">Annual</option><option value="monthly">Monthly</option></select></label>
      <label data-salary-field="india-unit">Income amount unit<select name="incomeUnit"><option value="rupees">Rupees (₹)</option><option value="lakh">Lakhs (₹1,00,000 each)</option></select></label>
      ${salaryNumberField('gross','Gross salary or revenue','Enter the amount in the selected currency and frequency.',true)}
      <div class="salary-wide salary-annual-preview"><span>Annual gross income</span><output data-annual-preview></output></div>
      <label>Take-home calculation<select name="mode"><option value="automatic">Estimate using TaxHub tax rules</option><option value="manual">Enter expected take-home pay</option></select></label>
      <label data-salary-field="manual" hidden>Expected take-home pay<input name="manualTakeHome" type="number" min="0" step="any" disabled><small>Use the same frequency and unit as gross income, after tax, payroll deductions and any self-employment costs.</small></label>
      <label data-salary-field="exchange">Exchange rate to comparison currency<input name="exchangeRate" type="number" min="0.0000000001" max="10000000000" step="any" required><small data-exchange-help></small><span class="description" data-exchange-status role="status"></span><a class="text-link" data-google-rate target="_blank" rel="noopener noreferrer" hidden>View current Google Finance rate ↗</a></label>
    </div>
    <details class="salary-subsection" data-tax-settings open><summary>Tax and payroll assumptions</summary><div class="salary-fields">
      <div class="salary-wide salary-tax-note" data-tax-note></div>
      <div data-salary-field="business">${salaryNumberField('expenses','Annual allowable business expenses','Separate from personal living expenses.')}</div>
      <label data-salary-field="uk">UK nation<select name="region"><option value="rest">England, Wales or Northern Ireland</option><option value="scotland">Scotland</option></select></label>
      <label class="calc-check" data-salary-field="uk-self"><input name="tradingAllowance" type="checkbox"><span>Use the trading allowance instead of actual business expenses</span></label>
      <label class="calc-check salary-wide" data-salary-field="uk-outside"><input name="outsideSalaryConfirmed" type="checkbox"><span>I am comparing personal PAYE salary only for this outside-IR35 engagement. To include company profit, dividends and corporation tax, use the manual take-home option.</span></label>
      <label data-salary-field="us">US filing status<select name="filingStatus"><option value="single">Single</option><option value="joint">Married filing jointly (one earner)</option></select></label>
      <div data-salary-field="us">${salaryNumberField('itemized','Annual itemized deductions','The detailed calculator applies the higher eligible deduction.')}</div>
      <label data-salary-field="india">Indian tax regime<select name="regime"><option value="new">New regime</option><option value="old">Old regime</option></select></label>
      <label data-salary-field="india">Age group<select name="ageGroup"><option value="under60">Under 60</option><option value="senior">60–79</option><option value="superSenior">80 or older</option></select></label>
      <div data-salary-field="india-old">${salaryNumberField('indiaDeductions','Annual eligible old-regime deductions','Exclude standard deduction and employer NPS entered separately.')}</div>
      <div data-salary-field="india-employee">${salaryNumberField('indiaNpsSalary','Annual NPS-eligible salary','Basic salary and qualifying dearness allowance.')}</div>
      <label class="calc-check" data-salary-field="india-employee"><input type="checkbox" name="indiaGovernmentEmployer"><span>Central or State Government employer</span></label>
      <div data-salary-field="pension">${salaryNumberField('pension','Annual eligible retirement contribution','Enter a qualifying pre-tax contribution included in gross pay.')}</div>
      <div data-salary-field="extra">${salaryNumberField('extraDeductions','Other eligible annual tax deductions','Check local limits. Do not repeat amounts already included.')}</div>
      <label class="calc-check" data-salary-field="australia"><input type="checkbox" name="standardWorkDeduction" checked><span>Apply eligible Australian work-expense standard deduction</span></label>
      ${salaryNumberField('otherPayrollDeductions','Other annual deductions from pay','Include known payroll deductions excluded from the tax model, such as local taxes, pension or social insurance. Do not duplicate modeled deductions.')}
    </div></details>
    <details class="salary-subsection" open><summary>Monthly living expenses <span data-expense-total></span></summary><p class="description" data-expense-help>Enter expected household or personal costs in the selected currency. Use the same basis for every offer.</p>
      <div class="salary-cost-assistant"><div class="salary-fields"><label data-cost-household>Household profile<select name="costMembers"><option value="1">1 adult</option><option value="2">2 adults</option><option value="3">2 adults and 1 child</option><option value="4">2 adults and 2 children</option></select></label>
      <label data-cost-bedrooms>Rental property size<select name="costBedrooms"><option value="1">1 bedroom</option><option value="2">2 bedrooms</option><option value="3">3 bedrooms</option><option value="4">4+ bedrooms</option></select></label></div>
      <div class="salary-cost-actions"><button type="button" class="secondary" data-apply-costs>Apply public estimates</button><span class="description" data-cost-state role="status">Select a city to auto-fill available expenses.</span></div>
      <div class="salary-cost-details" data-cost-details hidden><strong data-cost-location></strong><p class="description" data-cost-period></p><p class="description" data-cost-note></p><div class="actions" data-cost-sources></div></div></div>
      <div class="salary-expense-grid">${salaryExpenseCategories.map(([key,label]) => `<label>${label}<input name="expense-${key}" type="number" min="0" max="100000000000000" step="any" inputmode="decimal" placeholder="0"><small data-expense-origin="${key}">Manual entry</small></label>`).join('')}</div>
    </details>
    ${isCurrent ? '' : `<details class="salary-subsection" open><summary>One-time moving costs <span data-moving-total></span></summary><p class="description">Enter costs you expect to pay personally, after employer reimbursements.</p><div class="salary-expense-grid">
      ${salaryNumberField('moving','Moving and travel')}${salaryNumberField('visa','Visa and permits')}${salaryNumberField('otherOneTime','Other one-time costs','Deposits, temporary housing, or setup costs.')}
    </div></details>`}
    <div class="salary-offer-foot"><a class="text-link" data-salary-guide href="#calculator/${code}">Full tax calculator ${icon('arrow')}</a><a class="text-link" data-salary-moving href="#moving/${code}">Relocation and double taxation ${icon('arrow')}</a></div>
  </section>`;
}

function renderSalaryComparator(code) {
  const initialCode = byCode.has(code) ? code : 'GB';
  const initialCurrency = byCode.get(initialCode).currency;
  main.innerHTML = heading('Job Offer Comparator','Compare take-home pay and living costs to decide whether to accept or negotiate.') + `
    <section class="panel salary-intro"><div><h2>Compare job offers on the same basis</h2><p>Use the current job as your baseline and enter each offer in its own currency. TaxHub compares take-home pay, monthly spending, disposable income and relocation costs in one comparison currency. Your entries stay on this page.</p></div><div class="salary-intro-steps"><span>1. Income and tax</span><span>2. Living costs</span><span>3. Compare savings</span></div></section>
    <details class="panel salary-saved-reports" id="salary-saved-comparisons"><summary>Saved comparisons</summary><p class="description">Saved reports stay in this browser. Download a copy to use elsewhere.</p><div data-salary-report-list></div><p class="description" data-salary-report-status role="status"></p></details>
    <form class="salary-comparator-form" id="salary-comparator-form">
      <section class="panel salary-settings"><label>Comparison currency<select name="baseCurrency">${salaryCurrencies.map(currency => `<option value="${currency}"${currency === initialCurrency ? ' selected' : ''}>${currency}</option>`).join('')}</select></label>
        <div><label>Sensitivity change (%)<input name="sensitivity" type="number" min="1" max="50" step="1" value="10" aria-describedby="salary-sensitivity-help" required><small id="salary-sensitivity-help"></small></label><button type="button" class="text-link" data-sensitivity-reset hidden>Use suggested percentage</button></div>
        <div><button type="button" class="secondary" id="salary-fetch-rates">Refresh reference exchange rates</button><p class="description">Rates populate when you select a country or comparison currency. Powered by <a class="text-link" href="https://openexchangerates.org/" target="_blank" rel="noopener noreferrer">Open Exchange Rates</a>, with <a class="text-link" href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter</a> as a fallback. You can also check Google Finance and enter a rate manually.</p></div>
      </section>
      <div class="salary-offers" id="salary-offers">${salaryOfferMarkup(0,initialCode)}${salaryOfferMarkup(1,initialCode)}</div>
      <div class="salary-form-actions"><button type="button" class="secondary" id="salary-add-offer">+ Add another offer</button><button type="submit" class="primary">${icon('calculator')} Compare job offers</button><p class="description" role="status" id="salary-form-status"></p></div>
    </form>
    <section class="salary-results" id="salary-results" aria-live="polite"><div class="panel comparison-empty"><h2>Your move comparison</h2><p>Enter your current job and at least one offer to see how your finances would change.</p></div></section>`;

  const form = main.querySelector('#salary-comparator-form');
  const offers = form.querySelector('#salary-offers');
  const addOffer = form.querySelector('#salary-add-offer');
  const getRates = form.querySelector('#salary-fetch-rates');
  const status = form.querySelector('#salary-form-status');
  const sensitivityField = form.elements.sensitivity;
  const sensitivityHelp = form.querySelector('#salary-sensitivity-help');
  const resetSensitivity = form.querySelector('[data-sensitivity-reset]');
  let manualSensitivity = false;
  const results = main.querySelector('#salary-results');
  const saveComparison = mountSalarySavedReports(main.querySelector('#salary-saved-comparisons'));
  let nextOffer = 2;
  const offerCards = () => [...offers.querySelectorAll('.salary-offer')];
  const field = (card,name) => card.querySelector(`[name="${name}"]`);
  const number = (card,name) => Number(field(card,name)?.value || 0);
  function updateSensitivity() {
    const [current,...alternatives] = offerCards().map(card => byCode.get(field(card,'code').value)?.currency);
    const mixedCurrencies = alternatives.some(currency => currency !== current);
    const suggested = mixedCurrencies ? 15 : 10;
    if (!manualSensitivity) sensitivityField.value = suggested;
    resetSensitivity.hidden = !manualSensitivity;
    sensitivityHelp.textContent = `${manualSensitivity ? 'Suggested' : 'Auto-filled'}: ${suggested}% for ${mixedCurrencies ? 'offers in different currencies' : 'offers in the same currency'}. This is a what-if setting.`;
  }
  const costStates = new WeakMap();
  const rateRequests = new WeakMap();
  const toggle = (card,key,visible) => card.querySelectorAll(`[data-salary-field="${key}"]`).forEach(wrapper => {
    wrapper.hidden = !visible;
    wrapper.querySelectorAll('input,select').forEach(input => { input.disabled = !visible; });
  });

  function refreshCard(card) {
    const country = byCode.get(field(card,'code').value);
    const cityOptions = card.querySelector('[data-city-options]');
    if (cityOptions.dataset.country !== country.code) {
      cityOptions.dataset.country = country.code;
      cityOptions.replaceChildren(...livingCostCityOptions(country.code).map(name => {
        const option = document.createElement('option');
        option.value = name;
        return option;
      }));
    }
    card.querySelector('[data-cost-household]').hidden = !['GB','IN'].includes(country.code);
    card.querySelector('[data-cost-bedrooms]').hidden = !['GB','SG'].includes(country.code);
    const bedroomLabels = country.code === 'SG' ? ['3-room HDB','4-room HDB','5-room HDB','Executive HDB'] : ['1 bedroom','2 bedrooms','3 bedrooms','4+ bedrooms'];
    [...field(card,'costBedrooms').options].forEach((option,index) => { option.textContent = bedroomLabels[index]; });
    const base = form.elements.baseCurrency.value;
    const employment = field(card,'employment');
    for (const option of employment.options) if (['inside','outside','umbrella'].includes(option.value)) option.hidden = country.code !== 'GB';
    if (country.code !== 'GB' && ['inside','outside','umbrella'].includes(employment.value)) employment.value = 'employee';
    const self = employment.value === 'self';
    const manual = field(card,'mode').value === 'manual';
    const model = taxModels[country.code];
    card.querySelector('[data-currency]').textContent = country.currency;
    card.querySelector('[data-salary-guide]').href = '#calculator/' + country.code;
    card.querySelector('[data-salary-moving]').href = '#moving/' + country.code;
    card.querySelector('[data-tax-settings]').hidden = manual;
    toggle(card,'manual',manual);
    toggle(card,'india-unit',country.code === 'IN');
    field(card,'manualTakeHome').required = manual;
    toggle(card,'business',!manual && (self || country.code === 'AU'));
    toggle(card,'uk',!manual && country.code === 'GB');
    toggle(card,'uk-self',!manual && country.code === 'GB' && self);
    toggle(card,'uk-outside',!manual && country.code === 'GB' && employment.value === 'outside');
    field(card,'outsideSalaryConfirmed').required = !manual && country.code === 'GB' && employment.value === 'outside';
    toggle(card,'us',!manual && country.code === 'US');
    toggle(card,'india',!manual && country.code === 'IN');
    toggle(card,'india-old',!manual && country.code === 'IN' && field(card,'regime').value === 'old');
    toggle(card,'india-employee',!manual && country.code === 'IN' && !self);
    toggle(card,'pension',!manual && !self && (country.code === 'IN' || country.code === 'US' || country.code === 'GB' && employment.value === 'employee'));
    toggle(card,'extra',!manual && (!model || Boolean(model.extraDeductions)));
    toggle(card,'australia',!manual && country.code === 'AU' && !self);
    field(card,'otherPayrollDeductions').disabled = manual;
    const taxNote = card.querySelector('[data-tax-note]');
    const note = model ? model.limits : localTaxPreset(country).bands.length ? 'This estimate uses the available local income-tax reference schedule. Include additional payroll taxes and contributions if they are missing, or enter expected take-home pay manually.' : 'No applicable local tax schedule is available. Select the manual take-home option and enter your expected pay after tax.';
    const contract = country.code === 'GB' ? ukContractProfiles[employment.value] : null;
    taxNote.textContent = contract ? `${contract.input} ${contract.scope}` : note;
    const rate = field(card,'exchangeRate');
    const pair = `${country.currency}/${base}`;
    if (rate.dataset.pair !== pair) {
      const matching = offerCards().find(other => other !== card && field(other,'exchangeRate').dataset.pair === pair && field(other,'exchangeRate').value);
      rate.value = country.currency === base ? '1.00' : matching ? field(matching,'exchangeRate').value : '';
      rate.dataset.pair = pair;
      rateRequests.delete(rate);
      delete rate.dataset.manualRate;
      delete rate.dataset.exactRate;
      if (matching && field(matching,'exchangeRate').dataset.exactRate) rate.dataset.exactRate = field(matching,'exchangeRate').dataset.exactRate;
      if (matching && field(matching,'exchangeRate').dataset.manualRate) rate.dataset.manualRate = 'true';
      card.querySelector('[data-exchange-status]').textContent = country.currency === base ? 'Same currency · rate is 1.' : matching ? matching.querySelector('[data-exchange-status]').textContent : '';
    }
    rate.readOnly = country.currency === base;
    card.querySelector('[data-exchange-help]').textContent = `How many ${base} equal 1 ${country.currency}?`;
    const googleRate = card.querySelector('[data-google-rate]');
    googleRate.hidden = country.currency === base;
    googleRate.href = `https://www.google.com/finance/quote/${country.currency}-${base}`;
    const amount = new Intl.NumberFormat(undefined,{style:'currency',currency:country.currency,currencyDisplay:'code',maximumFractionDigits:2});
    card.querySelector('[data-expense-help]').textContent = `Enter monthly costs in ${country.currency}${country.code === 'IN' ? ' (rupees)' : ''}, using the same household or personal basis for every offer. Blank fields count as zero. Enter 0 for essential costs that do not apply so the financial verdict can assess a complete budget.`;
    const incomeUnit = country.code === 'IN' && field(card,'incomeUnit').value === 'lakh' ? 100000 : 1;
    const annualGross = number(card,'gross') * incomeUnit * (field(card,'frequency').value === 'monthly' ? 12 : 1);
    card.querySelector('[data-annual-preview]').textContent = field(card,'gross').value === '' ? '—' : amount.format(annualGross);
    card.querySelector('[data-expense-total]').textContent = amount.format(salaryExpenseCategories.reduce((sum,[key]) => sum + number(card,'expense-' + key),0));
    const moving = card.querySelector('[data-moving-total]');
    if (moving) moving.textContent = amount.format(number(card,'moving') + number(card,'visa') + number(card,'otherOneTime'));
  }

  function applyLivingCosts(card,replaceOverrides = false) {
    const country = byCode.get(field(card,'code').value);
    const city = field(card,'city').value.trim();
    const estimate = livingCostEstimate(country.code,city,number(card,'costMembers'),number(card,'costBedrooms'));
    const previous = costStates.get(card);
    const key = [country.code,city,number(card,'costMembers'),number(card,'costBedrooms')].join('|');
    if (!replaceOverrides && previous?.key === key) return;
    costStates.set(card,{key,currency:country.currency,estimate});
    const details = card.querySelector('[data-cost-details]');
    const message = card.querySelector('[data-cost-state]');
    const autoButton = card.querySelector('[data-apply-costs]');
    let changed = 0;
    let manual = 0;
    for (const [name] of salaryExpenseCategories) {
      const input = field(card,'expense-' + name);
      const origin = card.querySelector(`[data-expense-origin="${name}"]`);
      const value = estimate?.currency === country.currency ? estimate.expenses[name] : undefined;
      const overridden = input.dataset.manualCost === 'true';
      input.required = name === 'rent' && Boolean(estimate) && !Number.isFinite(value);
      if (Number.isFinite(value) && (!overridden || replaceOverrides)) {
        input.value = String(value);
        input.dataset.autoCost = 'true';
        delete input.dataset.manualCost;
        origin.textContent = 'Public estimate · editable';
        changed++;
      } else if (!overridden && input.dataset.autoCost === 'true') {
        input.value = '';
        delete input.dataset.autoCost;
        origin.textContent = 'Manual entry needed';
      } else {
        origin.textContent = overridden ? 'Manually adjusted' : 'Manual entry needed';
        if (overridden) manual++;
      }
    }
    details.hidden = !estimate;
    autoButton.disabled = !estimate;
    autoButton.textContent = manual ? 'Restore public estimates' : 'Apply public estimates';
    if (estimate) {
      details.querySelector('[data-cost-location]').textContent = `${estimate.location} · ${estimate.scope}`;
      details.querySelector('[data-cost-period]').textContent = estimate.period;
      details.querySelector('[data-cost-note]').textContent = estimate.note;
      const links = details.querySelector('[data-cost-sources]');
      links.replaceChildren(...estimate.sources.map(([label,url]) => {
        const link = document.createElement('a');
        link.className = 'text-link'; link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = label;
        return link;
      }));
      message.textContent = `${changed} expense fields filled. ${manual ? 'Manual adjustments retained. ' : ''}${field(card,'expense-rent').required ? 'Enter actual housing cost, or 0 if none. ' : ''}Review remaining costs before comparing.`;
    } else {
      message.textContent = 'No public spending benchmark is available for this country yet. Enter your costs manually.';
    }
    if (previous && previous.currency !== country.currency && manual) message.textContent += ' Check retained amounts in the new currency.';
    refreshCard(card);
    invalidateResults();
  }

  function updateCards() {
    offerCards().forEach((card,index) => {
      card.querySelector('h2').textContent = index ? 'Offer ' + index : 'Current job';
      const remove = card.querySelector('[data-remove-offer]');
      if (remove) remove.disabled = offerCards().length <= 2;
      refreshCard(card);
    });
    addOffer.disabled = offerCards().length >= salaryOfferLimit;
    updateSensitivity();
  }

  function readSalary(card) {
    const value = name => field(card,name)?.value;
    const activeNumber = name => field(card,name)?.disabled ? 0 : number(card,name);
    const unit = value('code') === 'IN' && value('incomeUnit') === 'lakh' ? 100000 : 1;
    return {code:value('code'),gross:number(card,'gross') * unit,frequency:value('frequency'),employment:value('employment'),mode:value('mode'),
      manualTakeHome:activeNumber('manualTakeHome') * unit,expenses:activeNumber('expenses'),pension:activeNumber('pension'),
      extraDeductions:activeNumber('extraDeductions'),otherPayrollDeductions:activeNumber('otherPayrollDeductions'),
      region:value('region'),filingStatus:value('filingStatus'),itemized:activeNumber('itemized'),regime:value('regime'),ageGroup:value('ageGroup'),
      indiaDeductions:activeNumber('indiaDeductions'),indiaNpsSalary:activeNumber('indiaNpsSalary'),indiaGovernmentEmployer:!field(card,'indiaGovernmentEmployer').disabled && field(card,'indiaGovernmentEmployer').checked,
      tradingAllowance:!field(card,'tradingAllowance').disabled && field(card,'tradingAllowance').checked,
      standardWorkDeduction:!field(card,'standardWorkDeduction').disabled && field(card,'standardWorkDeduction').checked,
      outsideSalaryConfirmed:field(card,'outsideSalaryConfirmed').checked};
  }

  function invalidateResults() {
    if (results.dataset.calculated) {
      results.dataset.calculated = '';
      results.innerHTML = '<div class="panel comparison-empty"><h2>Recalculate your comparison</h2><p>Your inputs have changed. Compare job offers again to update the results.</p></div>';
    }
  }

  async function fetchReferenceRates(force = false) {
    const base = form.elements.baseCurrency.value;
    const cards = offerCards().filter(card => {
      const rate = field(card,'exchangeRate');
      return !rate.readOnly && (force || (!rate.value && !rate.dataset.manualRate && !rateRequests.has(rate)));
    });
    if (!cards.length) return;
    const request = {};
    for (const card of cards) {
      rateRequests.set(field(card,'exchangeRate'),request);
      card.querySelector('[data-exchange-status]').textContent = 'Fetching reference rate…';
    }
    getRates.disabled = true;
    const pairs = [...new Set(cards.map(card => byCode.get(field(card,'code').value).currency))];
    const openRates = await salaryOpenRates();
    const rates = await Promise.all(pairs.map(async currency => {
      const key = `${currency}/${base}`;
      const quote = openRates?.rates?.[base] / openRates?.rates?.[currency];
      if (Number.isFinite(quote) && quote > 0 && Number.isFinite(openRates?.timestamp)) {
        return [currency,{rate:quote, date:new Date(openRates.timestamp * 1000).toISOString().slice(0,16).replace('T',' ')+' UTC', source:'Open Exchange Rates'}];
      }
      const cached = salaryRateCache.get(key);
      if (cached && cached.expires > Date.now()) return [currency,cached.data];
      try {
        const response = await fetch(`https://api.frankfurter.dev/v2/rate/${encodeURIComponent(currency)}/${encodeURIComponent(base)}`,{signal:AbortSignal.timeout(10000)});
        if (!response.ok) return [currency,null];
        const data = await response.json();
        if (data.base !== currency || data.quote !== base || !Number.isFinite(data.rate) || data.rate <= 0) return [currency,null];
        data.source = 'Frankfurter';
        salaryRateCache.set(key,{data,expires:Date.now()+300000});
        return [currency,data];
      } catch { return [currency,null]; }
    }));
    if (!form.isConnected) return;
    const byCurrency = new Map(rates);
    let updated = false;
    for (const card of cards.filter(card => card.isConnected)) {
      const rate = field(card,'exchangeRate');
      if (rateRequests.get(rate) !== request) continue;
      rateRequests.delete(rate);
      const currency = byCode.get(field(card,'code').value).currency;
      if (rate.dataset.pair !== `${currency}/${base}` || currency === base) continue;
      const data = byCurrency.get(currency);
      if (data) {
        rate.value = salaryRateDisplay(data.rate);
        rate.dataset.exactRate = String(data.rate);
        delete rate.dataset.manualRate;
        card.querySelector('[data-exchange-status]').textContent = `${data.source || 'Frankfurter'} reference rate · ${data.date}.${salaryRatePrecisionNote(rate)}`;
        updated = true;
      } else card.querySelector('[data-exchange-status]').textContent = 'Reference rate unavailable. Enter your own rate.';
    }
    getRates.disabled = offerCards().some(card => rateRequests.has(field(card,'exchangeRate')));
    if (updated) invalidateResults();
  }

  addOffer.addEventListener('click',() => {
    if (offerCards().length >= salaryOfferLimit) return;
    const index = nextOffer++;
    const code = field(offers.firstElementChild,'code').value;
    offers.insertAdjacentHTML('beforeend',salaryOfferMarkup(index,code));
    updateCards();
    fetchReferenceRates();
    invalidateResults();
    field(offers.lastElementChild,'code').focus();
  });
  offers.addEventListener('click',event => {
    const apply = event.target.closest('[data-apply-costs]');
    if (apply) {
      applyLivingCosts(apply.closest('.salary-offer'),true);
      return;
    }
    const remove = event.target.closest('[data-remove-offer]');
    if (!remove || offerCards().length <= 2) return;
    remove.closest('.salary-offer').remove();
    updateCards();
    invalidateResults();
    addOffer.focus();
  });
  form.addEventListener('input',event => {
    const card = event.target.closest('.salary-offer');
    if (event.target === sensitivityField) manualSensitivity = true;
    if (event.target === sensitivityField || (card && event.target.name === 'code')) updateSensitivity();
    if (card && event.target.name?.startsWith('expense-')) {
      event.target.dataset.manualCost = 'true';
      delete event.target.dataset.autoCost;
      const key = event.target.name.slice(8);
      card.querySelector(`[data-expense-origin="${key}"]`).textContent = 'Manually adjusted';
      card.querySelector('[data-apply-costs]').textContent = 'Restore public estimates';
    }
    if (card) refreshCard(card);
    else if (event.target === form.elements.baseCurrency) offerCards().forEach(item => refreshCard(item));
    if (event.target === form.elements.baseCurrency || (card && event.target.name === 'code')) fetchReferenceRates();
    if (card && event.target.name === 'exchangeRate') {
      const pair = event.target.dataset.pair;
      for (const matching of offerCards().filter(item => field(item,'exchangeRate').dataset.pair === pair)) {
        const rate = field(matching,'exchangeRate');
        rate.value = event.target.value;
        rate.dataset.manualRate = 'true';
        delete rate.dataset.exactRate;
        rateRequests.delete(rate);
        matching.querySelector('[data-exchange-status]').textContent = 'Manually entered rate.';
      }
      getRates.disabled = offerCards().some(item => rateRequests.has(field(item,'exchangeRate')));
    }
    status.textContent = '';
    invalidateResults();
  });
  form.addEventListener('change',event => {
    const card = event.target.closest('.salary-offer');
    if (card && event.target.name === 'exchangeRate' && event.target.dataset.manualRate) {
      const input = event.target;
      const value = Number(input.dataset.exactRate || input.value);
      if (Number.isFinite(value) && value > 0) {
        for (const matching of offerCards().filter(item => field(item,'exchangeRate').dataset.pair === input.dataset.pair)) {
          const rate = field(matching,'exchangeRate');
          rate.dataset.exactRate = String(value);
          rate.value = salaryRateDisplay(value);
          matching.querySelector('[data-exchange-status]').textContent = 'Manually entered rate.' + salaryRatePrecisionNote(rate);
        }
      }
    }
    if (card && ['code','city','costMembers','costBedrooms'].includes(event.target.name)) applyLivingCosts(card);
    if (event.target === form.elements.baseCurrency || (card && event.target.name === 'code')) {
      if (card) refreshCard(card);
      else offerCards().forEach(item => refreshCard(item));
      fetchReferenceRates();
    }
  });
  getRates.addEventListener('click',() => fetchReferenceRates(true));
  resetSensitivity.addEventListener('click',() => {
    manualSensitivity = false;
    updateSensitivity();
    sensitivityField.focus();
    invalidateResults();
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    const comparisons = [];
    const cards = offerCards();
    for (const [index,card] of cards.entries()) {
      const input = readSalary(card);
      const label = index ? 'Offer ' + index : 'Current job';
      let salary;
      try { salary = salaryComparatorEstimate(input); }
      catch { status.textContent = `${label}: TaxHub could not estimate this income. Check the assumptions or enter expected take-home pay manually.`; return; }
      if (!salary.available) {
        status.textContent = `${label}: ${salary.reason || 'Enter expected take-home pay manually.'}`;
        return;
      }
      const country = byCode.get(input.code);
      const relocationInput = {currency:salary.currency,baseCurrency:form.elements.baseCurrency.value,grossMonthly:salary.grossMonthly,takeHomeMonthly:salary.netMonthly,
        exchangeRate:Number(field(card,'exchangeRate').dataset.exactRate || field(card,'exchangeRate').value),expenses:Object.fromEntries(salaryExpenseCategories.map(([key]) => [key,number(card,'expense-' + key)])),
        oneTimeCosts:{moving:number(card,'moving'),visa:number(card,'visa'),other:number(card,'otherOneTime')}};
      const relocation = salaryRelocationEstimate(relocationInput);
      const takeHomeForGross = input.mode === 'manual' ? null : gross => {
        const recalculated = salaryComparatorEstimate({...input,gross,frequency:'monthly'});
        return recalculated.available ? recalculated.netMonthly : null;
      };
      const current = comparisons[0]?.relocation;
      const autoExpenseFields = salaryExpenseCategories.filter(([name]) => field(card,'expense-' + name).dataset.autoCost === 'true').map(([name]) => name);
      const missingEssentials = ['rent','utilities','groceries','transport'].some(name => field(card,'expense-' + name).value === '');
      const salaryOnlyContract = input.employment === 'outside' && input.mode !== 'manual';
      const decision = index ? salaryRelocationDecision(current,relocation,takeHomeForGross) : undefined;
      const sensitivityChange = Number(form.elements.sensitivity.value);
      const sensitivity = index ? salaryRelocationSensitivity(current,relocationInput,takeHomeForGross,sensitivityChange) : [];
      const verdict = index ? salaryRelocationVerdict(relocation,decision,sensitivity,{
        missingEssentials:missingEssentials || comparisons[0].missingEssentials,
        salaryOnlyContract:salaryOnlyContract || comparisons[0].salaryOnlyContract
      }) : undefined;
      const negotiation = verdict?.outcome === 'review' ? salaryRelocationNegotiationTarget(current,relocation,relocationInput,
        salaryOnlyContract ? null : takeHomeForGross,sensitivityChange) : undefined;
      comparisons.push({label,country,city:field(card,'city').value.trim(),salary,relocation,expenses:relocationInput.expenses,costEstimate:costStates.get(card)?.estimate,autoExpenseFields,
        missingEssentials,salaryOnlyContract,decision,sensitivity,verdict,negotiation});
    }
    const base = form.elements.baseCurrency.value;
    const crossBorder = comparisons.slice(1).some(item => item.country.code !== comparisons[0].country.code);
    const movingNote = crossBorder ? `<section class="panel salary-cross-border"><h3>International move considerations</h3><p>Each estimate uses the destination's available resident tax model. Check the tax year, tax residency, social insurance, pension treatment and any treaty or double-taxation relief before relying on the comparison.</p><div class="actions">${comparisons.slice(1).filter(item => item.country.code !== comparisons[0].country.code).map(item => `<a class="text-link" href="#moving/${item.country.code}">Moving to ${item.country.name} ${icon('arrow')}</a>`).join('')}</div></section>` : '';
    results.innerHTML = renderSalaryComparatorResults(comparisons,base) + movingNote;
    mountSalaryReportActions(results,comparisons,base,saveComparison);
    if (typeof mountSalaryComparatorCharts === 'function') mountSalaryComparatorCharts(results,comparisons,base);
    results.dataset.calculated = 'true';
    status.textContent = 'Comparison calculated.';
    results.scrollIntoView({block:'start',behavior:'smooth'});
  });
  updateCards();
  fetchReferenceRates();
}
