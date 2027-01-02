const taxScenarioStorageKey = 'taxhub-tax-scenarios';
const taxScenarioLimit = 24;

function readTaxScenarios() {
  try {
    const stored = readTaxHubSaved(taxScenarioStorageKey);
    return Array.isArray(stored) ? stored.filter(item =>
      item && byCode.has(item.code) && typeof item.id === 'string' &&
      typeof item.name === 'string' && typeof item.year === 'string' &&
      item.currency === byCode.get(item.code).currency && item.inputs &&
      [item.inputs.gross,item.total,item.afterTax,item.incomeTax,item.contribution].every(Number.isFinite)
    ).slice(0,taxScenarioLimit) : [];
  } catch {
    return [];
  }
}

function writeTaxScenarios(scenarios) {
  return writeTaxHubSaved(taxScenarioStorageKey,scenarios);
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
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      status.textContent = 'Enter a scenario name.';
      return;
    }
    const submit = form.querySelector('button');
    submit.disabled = true;
    try {
      await loadTaxHubAccount();
      const scenarios = readTaxScenarios();
      if (scenarios.length >= taxScenarioLimit) {
        status.textContent = 'You can save up to 24 scenarios. Remove one before saving another.';
        return;
      }
      const {year,currency} = taxModels[code];
      const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random();
      await writeTaxScenarios([{id,name,code,year,currency,inputs,...figures},...scenarios]);
      status.textContent = 'Scenario saved.';
      form.reset();
    } catch (error) {
      status.textContent = error.message || 'The scenario could not be saved.';
    } finally {
      submit.disabled = false;
    }
  });
}
