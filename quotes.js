const quoteStorageKey = 'taxhub-accountant-quotes';
const quoteDefaultCurrencies = {AU:'AUD', CA:'CAD', DE:'EUR', FR:'EUR', GB:'GBP', IE:'EUR', IN:'INR', NZ:'NZD', US:'USD'};
const quoteCurrencies = Intl.supportedValuesOf?.('currency') || ['AUD','CAD','EUR','GBP','INR','NZD','USD'];
function renderQuotes(code) {
  let accountantQuotes = [];
  try {
    const stored = readTaxHubSaved(quoteStorageKey);
    if (Array.isArray(stored)) {
      accountantQuotes = stored.filter(record => record && typeof record.id === 'string' &&
        typeof record.name === 'string' && typeof record.country === 'string' && /^[A-Z]{3}$/.test(record.currency) &&
        Number.isFinite(record.fee) && record.fee >= 0);
    }
  } catch {}
  const defaultCountry = byCode.has(code) ? code : '';
  main.innerHTML = heading('Compare accountant quotes', 'Record quotes you’ve received and compare the price, services and turnaround.') + `
    <section class="panel quote-editor" aria-labelledby="quote-editor-title">
      <h2 id="quote-editor-title">Add a quote</h2>
      <p class="description">${taxHubAccount.user ? 'Only you can access quotes saved to your account.' : 'These entries stay in this browser.'}</p>
      <form id="quote-comparison-form" class="quote-fields">
        <label>Accountant or firm<input name="name" required maxlength="120" autocomplete="organization"></label>
        <label>Country<select name="country"><option value="">Select a country (optional)</option>${countries.map(country => `<option value="${country.code}"${country.code === defaultCountry ? ' selected' : ''}>${country.name}</option>`).join('')}</select></label>
        <label id="quote-uk-contract" class="quote-full" hidden>UK contract scope<select name="contract" disabled><option value="">Unspecified</option>${ukContractOptions()}</select><small>Ask whether the fee covers status advice, payroll, company accounts or personal filing, as applicable.</small></label>
        <label>Quoted fee<input name="fee" type="number" inputmode="decimal" required min="0" max="1000000000" step="any"></label>
        <label>Currency<select name="currency" required>${quoteCurrencies.map(currency => `<option>${currency}</option>`).join('')}</select></label>
        <label>Included services<textarea name="services" rows="2" maxlength="600" placeholder="For example, return preparation and filing"></textarea></label>
        <label>Turnaround<input name="turnaround" maxlength="120" placeholder="For example, 10 business days"></label>
        <label class="quote-full">Extra fees or notes<textarea name="notes" rows="2" maxlength="600" placeholder="For example, tax added to the fee or extra charges for amendments"></textarea></label>
        <div class="actions quote-full">
          <button type="submit" class="primary" id="save-accountant-quote">Save quote</button>
          <button type="button" class="secondary" id="cancel-accountant-quote" hidden>Cancel edit</button>
        </div>
      </form>
      <p id="quote-comparison-status" role="status"></p>
    </section>
    <section class="quote-comparison" aria-labelledby="quote-comparison-title">
      <h2 id="quote-comparison-title">Saved quotes</h2>
      <p id="quote-currency-note" class="description" hidden>Prices are shown in the currencies quoted. Compare fees in the same currency or convert them using a common exchange rate.</p>
      <div id="accountant-quote-list" class="grid quote-list"></div>
    </section>
    <template id="accountant-quote-card">
      <article class="card quote-compare-card">
        <h3></h3><p class="quote-location"></p>
        <dl>
          <div data-contract-row hidden><dt>UK contract scope</dt><dd data-field="contract"></dd></div>
          <div><dt>Quoted fee</dt><dd data-field="fee"></dd></div>
          <div><dt>Included services</dt><dd data-field="services"></dd></div>
          <div><dt>Turnaround</dt><dd data-field="turnaround"></dd></div>
          <div><dt>Extra fees or notes</dt><dd data-field="notes"></dd></div>
        </dl>
        <div class="actions">
          <button type="button" class="secondary" data-edit data-no-translate>Edit</button>
          <button type="button" class="secondary" data-remove data-no-translate>Remove</button>
        </div>
      </article>
    </template>`;

  const form = main.querySelector('#quote-comparison-form');
  const fields = form.elements;
  const title = main.querySelector('#quote-editor-title');
  const save = main.querySelector('#save-accountant-quote');
  const cancel = main.querySelector('#cancel-accountant-quote');
  const status = main.querySelector('#quote-comparison-status');
  const list = main.querySelector('#accountant-quote-list');
  const template = main.querySelector('#accountant-quote-card');
  const currencyNote = main.querySelector('#quote-currency-note');
  let editing = '';

  function setInitialCurrency() {
    fields.currency.value = quoteDefaultCurrencies[fields.country.value] || 'USD';
  }
  function updateContractField() {
    fields.contract.disabled = fields.country.value !== 'GB';
    main.querySelector('#quote-uk-contract').hidden = fields.contract.disabled;
    if (fields.contract.disabled) fields.contract.value = '';
  }
  function resetEditor() {
    editing = '';
    form.reset();
    setInitialCurrency();
    updateContractField();
    title.textContent = 'Add a quote';
    save.textContent = 'Save quote';
    cancel.hidden = true;
  }
  let updating = false;
  async function writeQuotes(next,message) {
    updating = true;
    save.disabled = true;
    try {
      await writeTaxHubSaved(quoteStorageKey,next);
      accountantQuotes = next;
      status.textContent = message;
      return true;
    } catch (error) {
      status.textContent = error.message || 'The quote could not be saved.';
      return false;
    } finally {
      updating = false;
      save.disabled = false;
    }
  }
  function showQuotes() {
    list.replaceChildren();
    currencyNote.hidden = new Set(accountantQuotes.map(record => record.currency)).size < 2;
    if (!accountantQuotes.length) {
      list.innerHTML = '<div class="empty quote-full"><p>Add a quote to start your comparison.</p></div>';
      return;
    }
    for (const record of accountantQuotes) {
      const card = template.content.cloneNode(true);
      card.querySelector('h3').textContent = record.name;
      card.querySelector('.quote-location').textContent = byCode.get(record.country)?.name || 'Country unspecified';
      const currency = new Intl.NumberFormat(undefined, {style:'currency', currency:record.currency, currencyDisplay:'code', maximumFractionDigits:6});
      card.querySelector('[data-field=fee]').textContent = currency.format(record.fee);
      if (record.country === 'GB' && Object.hasOwn(ukContractProfiles,record.contract)) {
        card.querySelector('[data-contract-row]').hidden = false;
        card.querySelector('[data-field=contract]').textContent = ukContractProfiles[record.contract].label;
      }
      for (const key of ['services','turnaround','notes']) {
        card.querySelector(`[data-field=${key}]`).textContent = typeof record[key] === 'string' && record[key] ? record[key] : 'Unspecified';
      }
      const edit = card.querySelector('[data-edit]');
      edit.setAttribute('aria-label', `Edit quote from ${record.name}`);
      edit.addEventListener('click', () => {
        editing = record.id;
        for (const key of ['name','country','contract','fee','currency','services','turnaround','notes']) fields.namedItem(key).value = record[key] ?? '';
        updateContractField();
        title.textContent = 'Edit quote';
        save.textContent = 'Save changes';
        cancel.hidden = false;
        status.textContent = '';
        fields.name.focus();
      });
      const remove = card.querySelector('[data-remove]');
      remove.setAttribute('aria-label', `Remove quote from ${record.name}`);
      remove.addEventListener('click', async () => {
        if (updating || !window.confirm(`Remove the saved quote from ${record.name}?`)) return;
        if (!await writeQuotes(accountantQuotes.filter(quote => quote.id !== record.id),'Quote removed.')) return;
        if (editing === record.id) resetEditor();
        showQuotes();
        (list.querySelector('[data-remove]') || fields.name).focus();
      });
      list.append(card);
    }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (updating) return;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    if (!name) {
      fields.name.setCustomValidity('Enter an accountant or firm name.');
      fields.name.reportValidity();
      return;
    }
    const record = {
      id:editing || (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`),
      name, country:data.get('country'), contract:data.get('contract') || '', currency:data.get('currency'), fee:fields.fee.valueAsNumber,
      services:String(data.get('services')).trim(), turnaround:String(data.get('turnaround')).trim(), notes:String(data.get('notes')).trim()
    };
    const next = editing ? accountantQuotes.map(quote => quote.id === editing ? record : quote) : [...accountantQuotes, record];
    if (!await writeQuotes(next,editing ? 'Quote updated.' : 'Quote saved.')) return;
    resetEditor();
    showQuotes();
    fields.name.focus();
  });
  fields.name.addEventListener('input', () => fields.name.setCustomValidity(''));
  fields.country.addEventListener('change', () => { setInitialCurrency(); updateContractField(); });
  cancel.addEventListener('click', () => {
    resetEditor();
    status.textContent = 'Edit canceled.';
    fields.name.focus();
  });
  setInitialCurrency();
  updateContractField();
  showQuotes();
}
