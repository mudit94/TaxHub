function salaryChartEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g,character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}

function salaryChartMoney(value,currency) {
  if (!Number.isFinite(value)) return 'Unavailable';
  return new Intl.NumberFormat('en',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:2}).format(value);
}

function salaryChartAmount(value,currency) {
  return `<span data-no-translate>${salaryChartEscape(salaryChartMoney(value,currency))}</span>`;
}

function salaryChartDifference(value,currency) {
  if (!Number.isFinite(value)) return 'Unavailable';
  return `<span class="${value > 0 ? 'salary-positive' : value < 0 ? 'salary-negative' : ''}" data-no-translate>${value > 0 ? '+' : ''}${salaryChartEscape(salaryChartMoney(value,currency))}</span>`;
}

function salaryResultRows(result,baseCurrency) {
  const {salary,relocation} = result;
  const native = salary.currency || result.country.currency;
  const row = (title,nativeValue,baseValue) => `<div><dt>${title}</dt><dd>${salaryChartAmount(nativeValue,native)}${native !== baseCurrency ? `<small>${salaryChartAmount(baseValue,baseCurrency)}</small>` : ''}</dd></div>`;
  const ratio = relocation.exchangeRate;
  const converted = value => Number.isFinite(value) ? value * ratio : null;
  return [row('Annual gross income',salary.grossAnnual,converted(salary.grossAnnual)),
    row('Annual income tax',salary.incomeTax,converted(salary.incomeTax)),
    row('Annual modeled social contributions',salary.contribution,converted(salary.contribution)),
    ...(salary.annualExpenses > 0 ? [row('Annual business costs',salary.annualExpenses,converted(salary.annualExpenses))] : []),
    ...(salary.pension > 0 ? [row('Annual pension contributions',salary.pension,converted(salary.pension))] : []),
    ...(salary.otherPayrollDeductions > 0 ? [row('Other annual payroll deductions',salary.otherPayrollDeductions,converted(salary.otherPayrollDeductions))] : []),
    row('Monthly take-home income',relocation.takeHomeMonthly,relocation.baseTakeHomeMonthly),
    row('Total monthly living expenses',relocation.monthlyExpenses,relocation.baseMonthlyExpenses),
    row('Monthly disposable income',relocation.monthlyDisposable,relocation.baseMonthlyDisposable),
    row('Annual disposable income',relocation.annualDisposable,relocation.baseAnnualDisposable),
    row('One-time relocation costs',relocation.oneTimeCost,relocation.baseOneTimeCost),
    row('First-year disposable income after moving costs',relocation.annualDisposable-relocation.oneTimeCost,relocation.baseAnnualDisposable-relocation.baseOneTimeCost)].join('');
}

function salaryCostMarkup(result,baseCurrency) {
  if (!result.expenses) return '';
  const currency = result.relocation.currency;
  const benchmark = result.costEstimate && result.autoExpenseFields?.length ? `<p class="description">Public benchmark: ${salaryChartEscape(result.costEstimate.location)} · ${salaryChartEscape(result.costEstimate.period)}. Fields with public estimates are identified below.</p>` : '';
  return `<details class="salary-sensitivity"><summary>Monthly living expense breakdown</summary>${benchmark}<dl class="salary-result-metrics">${salaryExpenseCategories.map(([key,label]) => {
    const value = result.expenses[key] || 0;
    return `<div><dt>${label}${result.autoExpenseFields?.includes(key) ? '<small class="description">Public estimate</small>' : ''}</dt><dd>${salaryChartAmount(value,currency)}${currency !== baseCurrency ? `<small>${salaryChartAmount(value*result.relocation.exchangeRate,baseCurrency)}</small>` : ''}</dd></div>`;
  }).join('')}</dl></details>`;
}

function salaryVerdictTitle(outcome) {
  return {accept:'Accept the offer',review:'Negotiate or review before accepting',decline:'Decline the offer'}[outcome];
}

function salaryVerdictReason(result,amount) {
  const {reason} = result.verdict;
  const {decision,relocation} = result;
  return {
    'incomplete-expenses':'Complete the rent, utilities, groceries and transportation amounts for both jobs. Enter zero if a cost does not apply.',
    'outside-ir35':'The outside-IR35 calculation covers personal PAYE salary only. Enter expected total take-home after company tax, salary, dividends and costs to assess the full engagement.',
    'monthly-deficit':`Estimated monthly spending exceeds take-home pay by ${amount(Math.abs(relocation.baseMonthlyDisposable))}.`,
    'lower-disposable-income':`You would have ${amount(Math.abs(decision.monthlyDifference))} less disposable income each month.`,
    'no-monthly-gain':'The offer provides no additional monthly disposable income or leaves no monthly financial cushion.',
    'first-year-costs':'The monthly improvement does not provide a positive first-year gain after moving costs, or the first-year budget is negative. Consider negotiating relocation assistance.',
    'sensitivity-risk':'At least one tested change in pay, rent or exchange rates could erase your monthly financial improvement. Review the sensitivity analysis and negotiate a buffer.',
    'financial-gain':'The offer improves monthly and first-year disposable income and maintains a monthly advantage in the tested sensitivity scenarios.'
  }[reason];
}

function salaryNegotiationIsProvisional(verdict) {
  return ['incomplete-expenses','outside-ir35'].includes(verdict.reason);
}

function salaryVerdictMarkup(result,baseCurrency) {
  if (!result.verdict) return '';
  const {outcome} = result.verdict;
  const {decision,relocation} = result;
  const target = result.negotiation;
  const provisional = salaryNegotiationIsProvisional(result.verdict);
  const currency = relocation.currency;
  const negotiation = target ? `<div class="salary-negotiation" data-negotiation-target><h5>${provisional ? 'Provisional negotiation target' : 'Minimum salary to negotiate'}</h5>
    ${Number.isFinite(target.grossAnnual) ? `<strong>${salaryChartAmount(target.grossAnnual,currency)} <small>annual gross</small></strong><p>${salaryChartAmount(target.grossAnnual/12,currency)} gross per month${target.raiseAnnual > 0 ? ` · Ask for at least ${salaryChartAmount(target.raiseAnnual,currency)} more annually.` : ' · The offered salary meets this estimated target.'}</p><p>Estimated take-home at target: ${salaryChartAmount(target.expectedTakeHome,currency)} per month.</p>` : `<strong>${salaryChartAmount(target.takeHomeMonthly,currency)} <small>monthly take-home</small></strong><p>Ask for at least ${salaryChartAmount(target.takeHomeMonthly*12,currency)} annual take-home. A gross salary target requires an applicable complete tax calculation.</p>`}
    <small>Target improves monthly disposable income, covers first-year relocation costs, and allows for the selected ${target.percentage}% sensitivity scenarios where applicable.${provisional ? ' Update the incomplete inputs before relying on this figure.' : ''}</small></div>` : '';
  return `<section class="salary-verdict salary-verdict-${outcome}" data-verdict="${outcome}" aria-label="Financial verdict">
    <span class="salary-verdict-label">Financial verdict</span><h4>${salaryVerdictTitle(outcome)}</h4><p>${salaryVerdictReason(result,value => salaryChartAmount(value,baseCurrency))}</p>
    <dl><div><dt>Monthly gain or loss</dt><dd>${salaryChartDifference(decision.monthlyDifference,baseCurrency)}</dd></div><div><dt>First-year gain or loss</dt><dd>${salaryChartDifference(decision.firstYearDifference,baseCurrency)}</dd></div></dl>
    ${negotiation}<small>Based on the income, expenses, exchange rates and tax assumptions entered. Consider career growth, benefits, job security and personal priorities too.</small></section>`;
}

function salaryOverallVerdict(results) {
  const offers = results.filter(result => result.verdict);
  if (offers.length < 2) return null;
  const recommended = offers.filter(result => result.verdict.outcome === 'accept')
    .sort((a,b) => b.decision.firstYearDifference-a.decision.firstYearDifference || b.decision.monthlyDifference-a.decision.monthlyDifference)[0];
  const message = recommended ? `Accept ${recommended.label} on financial grounds` :
    offers.some(result => result.verdict.outcome === 'review') ? 'Negotiate or review before accepting any offer' : 'Stay with your current job on financial grounds';
  return {message,recommended};
}

function salaryOverallVerdictMarkup(verdict,baseCurrency) {
  if (!verdict) return '';
  const {message,recommended} = verdict;
  return `<section class="panel salary-overall-verdict"><h3>Overall financial verdict</h3><strong>${salaryChartEscape(message)}</strong><p>${recommended ? `This offer has the highest first-year financial gain among the recommended offers, at ${salaryChartAmount(recommended.decision.firstYearDifference,baseCurrency)} compared with your current job.` : 'Review the individual verdicts and assumptions below.'}</p></section>`;
}

function salaryOfferSummaryMarkup(results,baseCurrency,overall) {
  const offers = results.filter(result => result.verdict);
  if (!offers.length) return '';
  const recommended = overall ? overall.recommended : offers.find(offer => offer.verdict.outcome === 'accept');
  return `<section class="panel salary-offer-summary" aria-labelledby="salary-offer-summary-title">
    <h3 id="salary-offer-summary-title">At a glance</h3>
    <p class="description">Monthly amounts, gains and losses are shown in ${salaryChartEscape(baseCurrency)}. Negotiation targets use each offer’s local currency.</p>
    <p class="description salary-offer-summary-scroll-hint">Scroll across to see all columns.</p>
    <div class="salary-offer-summary-scroll" role="region" aria-labelledby="salary-offer-summary-title" tabindex="0">
      <table aria-labelledby="salary-offer-summary-title">
        <thead><tr><th scope="col">Job</th><th scope="col">Financial verdict</th><th scope="col">Monthly take-home pay</th><th scope="col">Monthly living expenses</th><th scope="col">Monthly disposable income</th><th scope="col">Monthly gain / loss</th><th scope="col">First-year gain / loss</th><th scope="col">Minimum salary to negotiate</th></tr></thead>
        <tbody>${results.map(result => {
          const {verdict,decision,relocation,negotiation} = result;
          const selected = result === recommended;
          const hasGrossTarget = Number.isFinite(negotiation?.grossAnnual);
          const target = negotiation ? `<strong>${salaryChartAmount(hasGrossTarget ? negotiation.grossAnnual : negotiation.takeHomeMonthly,relocation.currency)}</strong>
            <small>${hasGrossTarget ? 'Annual gross' : 'Monthly take-home'}${salaryNegotiationIsProvisional(verdict) ? ' · Provisional' : ''}</small>` : '<span class="description">Not applicable</span>';
          return `<tr${selected ? ' class="salary-summary-recommended"' : ''}>
            <th scope="row">${salaryChartEscape(result.label)}${selected ? '<small class="salary-recommendation-badge">Recommended</small>' : verdict ? '' : '<small>Baseline</small>'}</th>
            <td>${verdict ? `<span class="salary-summary-verdict salary-verdict-${verdict.outcome}">${salaryVerdictTitle(verdict.outcome)}</span>` : '—'}</td>
            <td>${salaryChartAmount(relocation.baseTakeHomeMonthly,baseCurrency)}</td>
            <td>${salaryChartAmount(relocation.baseMonthlyExpenses,baseCurrency)}</td>
            <td><strong>${salaryChartAmount(relocation.baseMonthlyDisposable,baseCurrency)}</strong></td>
            <td>${decision ? salaryChartDifference(decision.monthlyDifference,baseCurrency) : '—'}</td>
            <td>${decision ? salaryChartDifference(decision.firstYearDifference,baseCurrency) : '—'}</td>
            <td>${target}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

function salaryDecisionMarkup(result,baseCurrency) {
  const decision = result.decision;
  if (!decision) return '';
  const currency = result.relocation.currency;
  const payback = Number.isFinite(decision.paybackMonths) ? `${new Intl.NumberFormat('en',{maximumFractionDigits:1}).format(decision.paybackMonths)} months` : 'Not recovered through higher monthly disposable income';
  const comparison = decision.monthlyDifference > 0 ? 'Higher monthly disposable income' : decision.monthlyDifference < 0 ? 'Lower monthly disposable income' : 'Same monthly disposable income';
  return `<section class="salary-decision"><h4>Compared with your current job</h4><p class="salary-decision-summary">${comparison}</p><dl class="salary-result-metrics">
    <div><dt>Monthly difference</dt><dd>${salaryChartDifference(decision.monthlyDifference,baseCurrency)}</dd></div>
    <div><dt>Annual difference</dt><dd>${salaryChartDifference(decision.annualDifference,baseCurrency)}</dd></div>
    <div><dt>First-year difference after moving costs</dt><dd>${salaryChartDifference(decision.firstYearDifference,baseCurrency)}</dd></div>
    <div><dt>Relocation payback period</dt><dd>${payback}</dd></div>
    <div><dt>Break-even monthly take-home</dt><dd>${salaryChartAmount(decision.breakEvenTakeHomeMonthly,currency)}</dd></div>
    <div><dt>Estimated break-even annual gross pay</dt><dd>${salaryChartAmount(Number.isFinite(decision.breakEvenGrossMonthly) ? decision.breakEvenGrossMonthly * 12 : null,currency)}</dd></div>
    </dl><p class="description">Break-even estimates the income needed to maintain your current monthly disposable income, excluding one-time costs.${result.salary.mode === 'manual' ? ' A gross salary target and gross salary sensitivity require a modeled tax estimate.' : ''}</p></section>`;
}

function salarySensitivityMarkup(result,baseCurrency) {
  if (!result.sensitivity?.length) return '';
  const labels = {rent:'Rent',salary:'Gross salary',exchangeRate:'Exchange rate'};
  const maxDifference = Math.max(1,...result.sensitivity.filter(row => Number.isFinite(row.monthlyDifference)).map(row => Math.abs(row.monthlyDifference)));
  return `<details class="salary-sensitivity"><summary>What if costs or salary change?</summary><p class="description">Each scenario changes one assumption and shows the resulting difference from your current job.</p>
    <div class="salary-table-scroll" tabindex="0" aria-label="Sensitivity analysis comparison"><table class="salary-sensitivity-table"><thead><tr><th scope="col">Assumption</th><th scope="col">Change</th><th scope="col">Monthly difference</th><th scope="col">Annual difference</th></tr></thead><tbody>${result.sensitivity.map(row => {
      const share = Number.isFinite(row.monthlyDifference) ? Math.abs(row.monthlyDifference) / maxDifference * 50 : 0;
      const position = row.monthlyDifference < 0 ? 50 - share : 50;
      return `<tr><th scope="row">${labels[row.factor] || salaryChartEscape(row.factor)}</th><td data-no-translate>${row.change > 0 ? '+' : ''}${salaryChartEscape(row.change)}%</td><td>${salaryChartDifference(row.monthlyDifference,baseCurrency)}<div class="salary-sensitivity-track" aria-hidden="true"><span class="${row.monthlyDifference < 0 ? 'is-negative' : ''}" style="left:${position}%;width:${share}%"></span></div></td><td>${salaryChartDifference(row.annualDifference,baseCurrency)}</td></tr>`;
    }).join('')}</tbody></table></div></details>`;
}

function salaryChartLocation(result) {
  return `${result.city ? `<span data-no-translate>${salaryChartEscape(result.city)}</span> · ` : ''}${salaryChartEscape(result.country.name)}`;
}

function renderSalaryComparatorResults(results,baseCurrency) {
  const valid = results.filter(result => result.salary?.available && result.relocation);
  const overall = salaryOverallVerdict(valid);
  const maximum = Math.max(1,...valid.flatMap(({relocation}) => [relocation.baseTakeHomeMonthly,relocation.baseMonthlyExpenses,Math.abs(relocation.baseMonthlyDisposable)]));
  const metrics = [['Monthly take-home income','baseTakeHomeMonthly','salary-chart-income'],['Monthly living expenses','baseMonthlyExpenses','salary-chart-cost'],['Monthly disposable income','baseMonthlyDisposable','salary-chart-disposable']];
  const chart = valid.length ? `<section class="panel salary-comparison-chart"><div class="salary-result-head"><div><h3 data-chart-title>Monthly income and spending</h3><p class="description">All amounts converted to the comparison currency using your exchange rates.</p></div><div class="salary-chart-controls"><label>View<select aria-label="Chart income period" data-chart-period><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label><span class="salary-currency-chip" data-no-translate>${salaryChartEscape(baseCurrency)}</span></div></div>
    <div class="salary-chart-legend" aria-hidden="true">${metrics.map(([label,,className]) => `<span><i class="${className}"></i><span data-chart-label="${label}">${label}</span></span>`).join('')}</div>
    ${valid.map(result => `<div class="salary-chart-group"><div class="salary-chart-label"><strong>${salaryChartEscape(result.label)}</strong><small>${salaryChartLocation(result)}</small></div><div class="salary-chart-series">${metrics.map(([label,key,className]) => {
      const value = result.relocation[key];
      const barWidth = Math.abs(value) / maximum * 100;
      return `<div class="salary-chart-row"><div class="salary-chart-bar-label"><span data-chart-label="${label}">${label}</span><span data-chart-value="${value}" data-no-translate>${salaryChartEscape(salaryChartMoney(value,baseCurrency))}</span></div><div class="salary-chart-track" aria-hidden="true"><span class="${className}${value < 0 ? ' is-negative' : ''}" style="width:${barWidth}%"></span></div></div>`;
    }).join('')}</div></div>`).join('')}</section>` : '';
  return `<h2>Your salary comparison</h2>${salaryOverallVerdictMarkup(overall,baseCurrency)}${salaryOfferSummaryMarkup(valid,baseCurrency,overall)}${chart}<div class="salary-result-cards">${results.map(result => {
    const {salary,relocation} = result;
    const available = salary?.available && relocation;
    const mode = salary?.mode === 'manual' || salary?.mode === 'manual-net' ? 'Manual take-home estimate' : salary?.mode === 'manual-tax' ? 'User-entered tax estimate' : 'Modeled estimate';
    return `<article class="panel salary-result-card"><div class="salary-result-head"><div><h3>${salaryChartEscape(result.label)}</h3><p class="description">${salaryChartLocation(result)}</p></div>${available ? `<span class="salary-currency-chip" data-no-translate>${salaryChartEscape(salary.currency)}</span>` : ''}</div>
      ${available ? `${salaryVerdictMarkup(result,baseCurrency)}<div class="salary-disposable-summary"><span>Monthly disposable income</span><strong class="${relocation.baseMonthlyDisposable < 0 ? 'salary-negative' : 'salary-positive'}">${salaryChartAmount(relocation.baseMonthlyDisposable,baseCurrency)}</strong><small>After estimated take-home deductions and living expenses</small></div><p class="description">${mode}</p><dl class="salary-result-metrics">${salaryResultRows(result,baseCurrency)}</dl>${salaryCostMarkup(result,baseCurrency)}${salaryDecisionMarkup(result,baseCurrency)}${salarySensitivityMarkup(result,baseCurrency)}${salary.sourceInfo ? taxSourceMarkup(salary.sourceInfo) : ''}<p class="description">${salaryChartEscape(salary.scope || '')}</p>${salary.sources?.length ? `<div class="actions salary-source-links">${salary.sources.slice(0,3).map(source => ext(...source)).join('')}</div>` : ''}` : `<p>${salaryChartEscape(salary?.reason || 'Enter a supported salary estimate or provide your monthly take-home income manually.')}</p>`}
      </article>`;
  }).join('')}</div>`;
}

function mountSalaryComparatorCharts(container,results,baseCurrency) {
  const chart = container.querySelector('.salary-comparison-chart');
  const period = chart?.querySelector('[data-chart-period]');
  if (!period) return;
  period.addEventListener('change',() => {
    const annual = period.value === 'annual';
    chart.querySelector('[data-chart-title]').textContent = annual ? 'Annual income and spending' : 'Monthly income and spending';
    chart.querySelectorAll('[data-chart-label]').forEach(label => { label.textContent = annual ? label.dataset.chartLabel.replace('Monthly','Annual') : label.dataset.chartLabel; });
    chart.querySelectorAll('[data-chart-value]').forEach(value => { value.textContent = salaryChartMoney(Number(value.dataset.chartValue)*(annual ? 12 : 1),baseCurrency); });
  });
}
