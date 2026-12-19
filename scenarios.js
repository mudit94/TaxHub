const taxScenarioStorageKey = 'taxhub-tax-scenarios';
const taxScenarioLimit = 24;

function readTaxScenarios() {
  try {
    const stored = JSON.parse(localStorage.getItem(taxScenarioStorageKey) || '[]');
    return Array.isArray(stored) ? stored.filter(item =>
      item && Object.hasOwn(taxModels,item.code) && typeof item.id === 'string' &&
      typeof item.name === 'string' && typeof item.year === 'string' &&
      item.currency === taxModels[item.code].currency && item.inputs &&
      [item.inputs.gross,item.total,item.afterTax,item.incomeTax,item.contribution].every(Number.isFinite)
    ).slice(0,taxScenarioLimit) : [];
  } catch {
    return [];
  }
}

function writeTaxScenarios(scenarios) {
  localStorage.setItem(taxScenarioStorageKey, JSON.stringify(scenarios));
}

function mountScenarioSave(container, code, inputs, figures) {
  const prompt = document.createElement('section');
  prompt.className = 'calc-savings scenario-save';
  prompt.innerHTML = `<h3>Save this scenario</h3>
    <p>Keep this estimate in this browser to compare with another one.</p>
    <form class="scenario-save-form">
      <label>Scenario name<input name="scenarioName" maxlength="60" required placeholder="e.g. New job offer"></label>
      <button class="secondary" type="submit">Save scenario</button>
    </form>
    <p class="scenario-feedback" role="status"></p>
    <a class="text-link" href="#scenarios">Compare saved scenarios ${icon('arrow')}</a>`;
  container.append(prompt);
  const form = prompt.querySelector('form');
  const nameInput = form.elements.scenarioName;
  const status = prompt.querySelector('[role=status]');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      status.textContent = 'Enter a scenario name.';
      return;
    }
    const scenarios = readTaxScenarios();
    if (scenarios.length >= taxScenarioLimit) {
      status.textContent = 'You can save up to 24 scenarios. Remove one before saving another.';
      return;
    }
    try {
      const {year,currency} = taxModels[code];
      const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random();
      writeTaxScenarios([{id,name,code,year,currency,inputs,...figures},...scenarios]);
      status.textContent = 'Scenario saved.';
      form.reset();
    } catch {
      status.textContent = 'This browser could not save the scenario.';
    }
  });
}

const scenarioFields = [
  ['Gross annual income', item => item.inputs.gross],
  ['Estimated income tax', item => item.incomeTax],
  ['Included contributions', item => item.contribution],
  ['Total modeled tax and contributions', item => item.total],
  ['Annual take-home estimate', item => item.afterTax],
  ['Monthly take-home equivalent', item => item.afterTax / 12]
];

function scenarioCurrency(item) {
  return new Intl.NumberFormat(taxModels[item.code].locale || 'en', {
    style:'currency', currency:item.currency, currencyDisplay:'code'
  });
}

function describeTaxScenario(item) {
  const contract = item.code === 'GB' && Object.hasOwn(ukContractProfiles,item.inputs.employment) ? ukContractProfiles[item.inputs.employment] : null;
  const values = [contract?.label || (item.inputs.selfEmployed ? 'Self-employed' : 'Employee')];
  if (item.code === 'GB' && item.inputs.employment === 'outside') values.push('Personal PAYE salary only');
  const format = scenarioCurrency(item);
  const {region,filingStatus,regime,pension,expenses,itemized,indiaDeductions,standardWorkDeduction,tradingAllowance} = item.inputs;
  if (item.code === 'GB') values.push(region === 'scotland' ? 'Scotland' : 'England, Wales or Northern Ireland');
  if (item.code === 'US') values.push(filingStatus === 'joint' ? 'Married filing jointly' : 'Single');
  if (item.code === 'IN') values.push(regime === 'old' ? 'Old tax regime' : 'New tax regime');
  if (Number.isFinite(pension) && pension > 0) values.push(format.format(pension) + ' workplace retirement contribution');
  if (Number.isFinite(expenses) && expenses > 0) values.push(format.format(expenses) + ' expenses');
  if (item.inputs.extraDeductions > 0) values.push(format.format(item.inputs.extraDeductions) + ' entered deductions');
  if (Number.isFinite(itemized) && itemized > 0) values.push(format.format(itemized) + ' entered itemized deductions');
  if (regime === 'old' && Number.isFinite(indiaDeductions) && indiaDeductions > 0) values.push(format.format(indiaDeductions) + ' entered old-regime deductions');
  if (standardWorkDeduction) values.push('Standard work-expense deduction selected');
  if (item.inputs.selfEmployed && tradingAllowance) values.push('Trading allowance selected');
  return values;
}

function buildTaxScenarioCard(item) {
  const card = document.createElement('section');
  card.className = 'panel scenario-card';
  card.innerHTML = '<h3></h3><p class="description"></p><ul class="scenario-assumptions"></ul><dl></dl>';
  card.querySelector('h3').textContent = item.name;
  card.querySelector('p').textContent = [byCode.get(item.code).name,item.year,item.currency].join(' · ');
  for (const value of describeTaxScenario(item)) {
    const label = document.createElement('li');
    label.textContent = value;
    card.querySelector('ul').append(label);
  }
  const formatter = scenarioCurrency(item);
  for (const [label,read] of scenarioFields) {
    const row = document.createElement('div');
    row.innerHTML = '<dt></dt><dd></dd>';
    row.querySelector('dt').textContent = label;
    row.querySelector('dd').textContent = formatter.format(read(item));
    card.querySelector('dl').append(row);
  }
  return card;
}

function renderScenarios() {
  const scenarios = readTaxScenarios();
  const openCalculator = '<a class="secondary" href="#calculator">Open calculator</a>';
  main.innerHTML = heading('Compare tax scenarios','Save calculator estimates and compare their taxes and take-home pay.',openCalculator);
  if (!scenarios.length) {
    main.insertAdjacentHTML('beforeend','<section class="empty"><h2>No saved scenarios yet</h2><p>Calculate an estimate, then give it a name and save it.</p></section>');
    return;
  }
  main.insertAdjacentHTML('beforeend',`<section class="panel scenario-picker">
    <label>Scenario A<select id="scenario-a"></select></label>
    <label>Scenario B<select id="scenario-b"></select></label>
    <button type="button" class="secondary" id="scenario-remove">Remove scenario A</button>
    <p role="status" id="scenario-status"></p>
  </section>
  <div id="scenario-results" class="scenario-results"></div>
  <p class="description scenario-delta" id="scenario-delta" aria-live="polite"></p>`);
  const first = main.querySelector('#scenario-a');
  const second = main.querySelector('#scenario-b');
  const remove = main.querySelector('#scenario-remove');
  const status = main.querySelector('#scenario-status');
  const results = main.querySelector('#scenario-results');
  const delta = main.querySelector('#scenario-delta');
  for (const item of scenarios) {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.name + ' · ' + byCode.get(item.code).name;
    first.append(option);
    second.append(option.cloneNode(true));
  }
  second.insertAdjacentHTML('afterbegin','<option value="">Choose another scenario</option>');
  second.value = scenarios[1]?.id || '';
  function compare() {
    const left = scenarios.find(item => item.id === first.value);
    const right = scenarios.find(item => item.id === second.value);
    results.replaceChildren(buildTaxScenarioCard(left));
    if (!right || right.id === left.id) {
      delta.textContent = 'Choose two different scenarios to compare.';
      return;
    }
    results.append(buildTaxScenarioCard(right));
    if (left.code !== right.code || left.year !== right.year || left.currency !== right.currency) {
      delta.textContent = 'Figures use each scenario’s own tax year and currency. A direct difference is available for scenarios from the same country, tax year and currency.';
      return;
    }
    if ((left.inputs.employment === 'outside') !== (right.inputs.employment === 'outside')) {
      delta.textContent = 'The outside-IR35 figure covers personal PAYE salary only. A full contract comparison also needs company profit, company taxes and dividends.';
      return;
    }
    const currency = scenarioCurrency(left);
    const difference = right.afterTax - left.afterTax;
    if (Math.round(difference * 100) === 0) {
      delta.textContent = 'The estimated annual take-home pay is the same in both scenarios.';
    } else {
      delta.textContent = `Scenario B estimates ${currency.format(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} annual take-home than scenario A.`;
    }
  }
  first.addEventListener('change',compare);
  second.addEventListener('change',compare);
  remove.addEventListener('click',() => {
    try {
      writeTaxScenarios(readTaxScenarios().filter(item => item.id !== first.value));
      renderScenarios();
      const remaining = main.querySelector('#scenario-status');
      if (remaining) {
        remaining.textContent = 'Scenario removed.';
        main.querySelector('#scenario-a').focus();
      } else {
        main.querySelector('a[href="#calculator"]').focus();
      }
    } catch {
      status.textContent = 'This browser could not remove the scenario.';
    }
  });
  compare();
}
