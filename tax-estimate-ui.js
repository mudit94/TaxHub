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
