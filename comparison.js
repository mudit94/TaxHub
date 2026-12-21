function rememberTaxCalculation(summary) {
  try {
    const key = 'taxhub-recent-calculations';
    const stored = JSON.parse(sessionStorage.getItem(key) || '[]');
    sessionStorage.setItem(key,JSON.stringify([{...summary,createdAt:Date.now()},...(Array.isArray(stored) ? stored : [])].slice(0,6)));
  } catch { /* Session storage may be unavailable in private browsing. */ }
}

function taxSourceInfo(model,preset,manual = false) {
  if (model) return {kind:'sourced',label:'Source-linked calculator',year:model.year,scope:'Uses the linked sources and the calculation scope below.'};
  if (manual || !preset?.bands.length) return {kind:'manual',label:'User-entered schedule',year:preset?.year,scope:'Rates depend on the tax year, currency and bands entered by the user.'};
  return {
    kind:preset.verified ? 'sourced' : 'reference',
    label:preset.verified ? 'Official published schedule' : 'Published reference · confirmation needed',
    year:preset.year,reviewed:preset.reviewed,
    scope:preset.verified ? 'Based on the linked published tax schedule, within the stated scope.' : 'The full schedule has not been independently verified. Check current local rules before using the estimate.'
  };
}

function taxSourceMarkup(info) {
  return `<div class="tax-source-info"><span class="tax-source-badge tax-source-${info.kind}">${info.label}</span>${info.year ? `<span>Tax period: ${info.year}</span>` : ''}${info.reviewed ? `<span>Reference review: ${info.reviewed}</span>` : ''}<small>${info.scope}</small></div>`;
}

function taxBreakdownParts({incomeTax,contribution,expenses,pension,afterTax}) {
  return [
    ['Remaining income',Math.max(0,afterTax),'remain'],
    ['Income tax',Math.max(0,incomeTax),'tax'],
    ['Included contributions',Math.max(0,contribution || 0),'contribution'],
    ['Entered expenses',Math.max(0,expenses || 0),'expense'],
    ['Entered pension',Math.max(0,pension || 0),'pension']
  ];
}

function mountTaxBreakdown(container, figures, amount) {
  const section = document.createElement('section');
  section.className = 'tax-breakdown';
  const parts = taxBreakdownParts(figures);
  const distributed = parts.reduce((sum,[,value]) => sum+value,0);
  section.innerHTML = `<div class="breakdown-heading"><h3>Income breakdown</h3><label>View <select class="breakdown-period" aria-label="Income breakdown period"><option value="annual">Annual</option><option value="monthly">Monthly</option></select></label></div>
    <div class="breakdown-track" aria-hidden="true">${parts.map(([,value,key]) => `<span class="breakdown-${key}" style="width:${distributed ? value/distributed*100 : 0}%"></span>`).join('')}</div>
    <div class="breakdown-legend">${parts.map(([label,,key],index) => `<button type="button" class="breakdown-item" data-part="${index}" aria-pressed="false"><span class="breakdown-dot breakdown-${key}"></span><span>${label}</span><strong></strong></button>`).join('')}</div>
    <p class="breakdown-detail" role="status"></p>${figures.afterTax < 0 ? '<p>Entered costs and modeled tax exceed gross income. The chart shows the relative outflows.</p>' : ''}`;
  const period = section.querySelector('select');
  const detail = section.querySelector('.breakdown-detail');
  const buttons = [...section.querySelectorAll('[data-part]')];
  let selected = 0;
  function update() {
    const divisor = period.value === 'monthly' ? 12 : 1;
    buttons.forEach((button,index) => {
      button.querySelector('strong').textContent = amount.format(parts[index][1]/divisor);
      button.setAttribute('aria-pressed',String(index === selected));
    });
    const [label,value] = parts[selected];
    const percent = new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1});
    detail.textContent = `${label}: ${amount.format(value/divisor)} · ${percent.format(distributed ? value/distributed : 0)} of ${figures.afterTax < 0 ? 'modeled outflows' : 'gross income'}.`;
  }
  period.addEventListener('change',update);
  buttons.forEach((button,index) => button.addEventListener('click',() => { selected = index; update(); }));
  update();
  const firstDetail = container.querySelector('dl');
  if (firstDetail) firstDetail.before(section); else container.append(section);
}

function comparisonEstimate(country,gross,selfEmployed,expenses = 0) {
  const code = country.code;
  const model = taxModels[code];
  if (model) {
    const inputs = {gross,expenses,selfEmployed,region:'rest',filingStatus:'single',itemized:0,
      regime:'new',ageGroup:'under60',indiaDeductions:0,standardWorkDeduction:code === 'AU' && !selfEmployed,
      pension:0,tradingAllowance:false,extraDeductions:0};
    const estimate = model.calculate(inputs);
    return {...estimate,year:model.year,currency:model.currency,scope:model.limits,sources:model.sources,
      sourceInfo:taxSourceInfo(model,null),savings:Math.max(0,calculatorBaselineLiability(model,inputs)-estimate.incomeTax-estimate.contribution)};
  }
  const preset = localTaxPreset(country);
  if (!preset.bands.length || (selfEmployed && preset.salaryOnly)) return null;
  const bands = parseLocalTaxBands(formatLocalTaxBands(preset.bands));
  const defaults = localReliefDefaults(code,preset.year,preset.currency,{gross,expenses,selfEmployed});
  const usedExpenses = Math.max(expenses,defaults.standard || 0);
  const estimate = calculateLocalTax(gross,usedExpenses,defaults.allowance || 0,defaults.credits || 0,bands);
  const beforeRelief = calculateLocalTax(gross,0,0,0,bands).incomeTax;
  return {...estimate,band:incomeTaxBand(estimate.taxable,bands),year:preset.year,currency:preset.currency,
    savings:Math.max(0,beforeRelief-estimate.incomeTax),sourceInfo:taxSourceInfo(null,preset),
    scope:`Income tax only. Social insurance, special regimes and additional personal relief are outside this comparison. ${preset.note || ''} ${defaults.rule?.note || ''}`,
    sources:preset.source ? [[preset.verified ? 'Tax schedule' : preset.sourceTitle || 'Published schedule',preset.source]] : []};
}

function comparisonCountryPicker(name,code) {
  return `<label>Country<select name="${name}">${countries.map(country => `<option value="${country.code}"${country.code === code ? ' selected' : ''}>${country.name}</option>`).join('')}</select></label>`;
}

function renderCountryComparison(code) {
  const first = byCode.get(code)?.code || 'GB';
  const second = first === 'US' ? 'GB' : 'US';
  main.innerHTML = heading('Compare countries','Compare annual tax, remaining income and reliefs using each country’s local currency.',salaryComparatorLink(code)) +
    `<form id="country-comparison-form" class="comparison-form"><label class="comparison-employment">Employment type<select name="employment"><option value="employee">Employee</option><option value="self">Self-employed / sole trader</option></select></label>
      <div class="comparison-columns">${[['left',first],['right',second]].map(([side,selected]) => `<section class="panel comparison-input" aria-label="${side === 'left' ? 'First' : 'Second'} country">
        ${comparisonCountryPicker(side,selected)}<label>Annual gross income (<span data-currency="${side}"></span>)<input type="number" name="${side}Gross" required min="0" max="100000000000000" step="any" inputmode="decimal" placeholder="Enter local amount"></label>
        <label class="comparison-expenses" data-side="${side}" hidden>Annual allowable business expenses<input name="${side}Expenses" type="number" min="0" step="any" inputmode="decimal" placeholder="0" disabled></label>
      </section>`).join('')}</div><p class="description">Enter each salary in its own currency. Monetary amounts are not converted or ranked across currencies. Effective tax percentages compare the modeled taxes only; coverage differs by country.</p><button type="submit" class="primary">${icon('calculator')} Compare estimates</button></form>
      <section id="comparison-results" aria-live="polite"><div class="panel comparison-empty"><h2>Your comparison</h2><p>Enter both annual salaries or business revenues to see side-by-side results.</p></div></section>`;
  const form = main.querySelector('#country-comparison-form');
  const fields = form.elements;
  const results = main.querySelector('#comparison-results');
  const initial = results.innerHTML;
  function updateInputs() {
    const selfEmployed = fields.employment.value === 'self';
    for (const side of ['left','right']) {
      const country = byCode.get(fields[side].value);
      main.querySelector(`[data-currency="${side}"]`).textContent = country.currency;
      const expense = fields[side+'Expenses'];
      expense.disabled = !selfEmployed;
      expense.setCustomValidity('');
      main.querySelector(`[data-side="${side}"]`).hidden = !selfEmployed;
    }
    results.innerHTML = initial;
  }
  form.addEventListener('input',updateInputs);
  for (const side of ['left','right']) fields[side].addEventListener('change',() => {
    fields[side+'Gross'].value = '';
    fields[side+'Expenses'].value = '';
    updateInputs();
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    const selfEmployed = fields.employment.value === 'self';
    const comparisons = ['left','right'].map(side => {
      const country = byCode.get(fields[side].value);
      const gross = Number(fields[side+'Gross'].value);
      const expenses = selfEmployed ? Number(fields[side+'Expenses'].value) : 0;
      if (expenses > gross) {
        fields[side+'Expenses'].setCustomValidity('Enter expenses no greater than gross income.');
        fields[side+'Expenses'].reportValidity();
        return null;
      }
      try { return {country,gross,expenses,estimate:comparisonEstimate(country,gross,selfEmployed)}; }
      catch { return {country,gross,expenses,estimate:null}; }
    });
    if (comparisons.some(item => item === null)) return;
    results.innerHTML = `<h2>Tax and income comparison</h2><div class="comparison-columns">${comparisons.map(({country,gross,expenses,estimate}) => {
      const reliefs = (savingsGuides[country.code] || []).filter(([audience]) => audience === 'all' || audience === (selfEmployed ? 'self' : 'employee')).slice(0,3);
      const amount = new Intl.NumberFormat('en',{style:'currency',currency:country.currency,currencyDisplay:'code'});
      const metrics = estimate && (() => {
        const tax = estimate.incomeTax + estimate.contribution;
        const afterTax = gross-expenses-tax;
        const rate = new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1});
        return `${taxSourceMarkup(estimate.sourceInfo)}<div class="comparison-value">${amount.format(afterTax)}</div><p>Annual remaining income after included taxes and expenses</p><dl class="comparison-metrics"><div><dt>Gross income</dt><dd>${amount.format(gross)}</dd></div><div><dt>Income tax</dt><dd>${amount.format(estimate.incomeTax)}</dd></div><div><dt>Included contributions</dt><dd>${amount.format(estimate.contribution)}</dd></div><div><dt>Effective modeled rate</dt><dd>${rate.format(gross ? tax/gross : 0)}</dd></div><div><dt>Marginal tax band</dt><dd>${estimate.band ? taxBandLabel(estimate.band,amount) : 'Unavailable'}</dd></div><div><dt>Potential reduction vs baseline</dt><dd>${amount.format(estimate.savings)}</dd></div></dl><p class="comparison-scope">${estimate.scope}</p><div class="actions">${estimate.sources.slice(0,2).map(source => ext(...source)).join('')}</div>`;
      })();
      return `<article class="panel comparison-result"><h3>${country.name}</h3>${metrics || '<p class="comparison-scope">A suitable preset is unavailable for this employment type. Enter verified local rates in the full calculator.</p>'}<div class="comparison-reliefs"><h4>Reliefs to review</h4>${reliefs.length ? `<ul>${reliefs.map(([,title]) => `<li>${title}</li>`).join('')}</ul>` : '<p>Check local eligibility and tax-year limits.</p>'}</div><div class="actions">${calculatorLink(country.code)}${savingsLink(country.code)}</div></article>`;
    }).join('')}</div>`;
    results.querySelectorAll('.comparison-result').forEach((panel,index) => {
      const {country,gross,expenses,estimate} = comparisons[index];
      if (!estimate) return;
      mountTaxBreakdown(panel,{gross,expenses,incomeTax:estimate.incomeTax,contribution:estimate.contribution,
        afterTax:gross-expenses-estimate.incomeTax-estimate.contribution},new Intl.NumberFormat('en',{style:'currency',currency:country.currency,currencyDisplay:'code'}));
    });
  });
  updateInputs();
}
