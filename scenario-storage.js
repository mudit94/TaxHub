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
