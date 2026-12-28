function calculatorCountryPicker(code) {
  return `<label>Country<select id="calculator-country">${countries.map(country =>
    `<option value="${country.code}" ${country.code === code ? 'selected' : ''}>${country.name}${Object.hasOwn(taxModels,country.code) ? '' : localTaxPreset(country).bands.length ? ' (reference rates)' : ' (enter local rates)'}</option>`).join('')}</select></label>`;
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
  main.innerHTML = heading('Salary tax calculator',`Estimate tax on employment or self-employment income in ${byCode.get(code).name}.`, `<div class="actions">${savingsLink(code)}${filingChecklistLink(code)}${salaryComparatorLink(code)}</div>`) +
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
        <label class="calc-wide">Local marginal tax bands<textarea name="bands" rows="${Math.max(5,Math.min(12,preset.bands.length))}" maxlength="${taxBandTextLimit}" required placeholder="10000 0&#10;30000 10&#10;* 20">${presetBands}</textarea><small>One cumulative annual income limit and marginal percentage per line. Use * for the final unlimited band. ${preset.bands.some(band => band.length === 3) ? 'The third column is the fixed annual tax at the lower threshold. ' : ''}You can edit these rates if the local rules differ. Enter up to ${taxBandRowLimit} bands.</small></label>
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
    const manual = fields.taxYear.value !== preset.year || fields.currency.value !== preset.currency ||
      fields.bands.value.length > taxBandTextLimit || fields.bands.value.trim() !== presetBands.trim() ||
      (preset.salaryOnly && fields.employment.value === 'self');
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
