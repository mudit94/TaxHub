import {readFile} from 'node:fs/promises';
import {test, expect} from '@playwright/test';

test.beforeEach(async ({page}) => {
  await page.route('https://**/*', route => route.abort());
  await page.route('**/api/chat', route => route.fulfill({json:{enabled:false}}));
});

test('planning links and filing checklists vary by country and employment, with persistent progress', async ({page}) => {
  await page.goto('/#planning');
  await page.locator('#planning-country').selectOption('IN');
  await expect(page).toHaveURL(/#planning\/IN$/);
  await expect(page.locator('.planning-card')).toHaveCount(7);
  await page.getByRole('link',{name:'Open checklist'}).click();
  await expect(page).toHaveURL(/#filing\/IN$/);
  await expect(page.getByRole('heading',{name:'Filing checklist for India'})).toBeVisible();
  await expect(page.locator('.filing-portal a[href^="https://www.incometax.gov.in/"]').first()).toBeVisible();
  const records = page.locator('[data-filing-step=records]');
  await expect(page.getByText('Collect salary and deduction records')).toBeVisible();
  await records.check();
  await expect(page.locator('#filing-status')).toContainText('1 of');
  await page.locator('#filing-employment').selectOption('self');
  await expect(page.getByText('Collect income and expense records')).toBeVisible();
  await expect(records).not.toBeChecked();
  await page.locator('#filing-employment').selectOption('employee');
  await expect(records).toBeChecked();
  await page.reload();
  await expect(records).toBeChecked();
  await page.locator('#filing-country').selectOption('GB');
  await page.locator('#filing-employment').selectOption('inside');
  await expect(page.getByText('Keep the status determination and contract')).toBeVisible();
  await expect(page.locator('[data-filing-step=ir35-status]')).not.toBeChecked();
  await page.locator('#filing-employment').selectOption('umbrella');
  await expect(page.locator('.filing-step').first()).toContainText(/umbrella/i);
});

test('tax deadline calendar filters employment, navigates dates and exports a selected ICS event', async ({page}) => {
  await page.goto('/#deadlines/IN');
  await page.locator('#deadline-show-all').click();
  await page.locator('#deadline-employment').selectOption('employee');
  await expect(page.getByRole('heading',{name:'File an individual income tax return'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'File a non-audit business or professional return'})).toHaveCount(0);
  await page.locator('#deadline-employment').selectOption('self');
  await expect(page.getByRole('heading',{name:'File a non-audit business or professional return'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'File an individual income tax return'})).toHaveCount(0);
  const calendar = page.locator('#deadline-month-heading');
  const month = await calendar.innerText();
  await page.getByRole('button',{name:'Next month'}).click();
  await expect(calendar).not.toHaveText(month);
  await page.getByRole('button',{name:'Previous month'}).click();
  await expect(calendar).toHaveText(month);
  const form = page.locator('#personal-deadline-form');
  await form.locator('[name=date]').fill('2028-02-20');
  await form.locator('[name=event]').evaluate(select => {
    select.add(new Option('Unlisted event','unlisted audit value',false,true));
  });
  await form.getByRole('button',{name:'Add confirmed date'}).click();
  await expect(calendar).toHaveText(month);
  await expect(page.getByRole('heading',{name:'Unlisted event'})).toHaveCount(0);
  await form.locator('[name=event]').selectOption('Payment deadline');
  await form.getByRole('button',{name:'Add confirmed date'}).click();
  await expect(calendar).toHaveText('February 2028');
  await expect(page.locator('[data-deadline-day="2028-02-20"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#deadline-events')).toContainText('Date entered by you');
  const selected = page.locator('#download-selected-deadlines');
  await expect(selected).toBeDisabled();
  await page.getByRole('checkbox',{name:'Select Payment deadline'}).check();
  const downloadPromise = page.waitForEvent('download');
  await selected.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('taxhub-in-deadlines.ics');
  const calendarFile = await readFile(await download.path(),'utf8');
  expect(calendarFile).toContain('BEGIN:VCALENDAR');
  expect(calendarFile).toContain('DTSTART;VALUE=DATE:20280220');
  expect(calendarFile).toContain('Payment deadline');
  expect(calendarFile.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  await page.locator('#deadline-country').selectOption('GB');
  await page.locator('#deadline-employment').selectOption('outside');
  await expect(page.locator('#uk-contract-deadlines')).toBeVisible();
  await expect(page.locator('#uk-contract-deadline-note')).toContainText('Company Tax Return');
});

test('cross-border moving checklist persists separately by route and includes UK contractor guidance', async ({page}) => {
  await page.goto('/#moving/GB');
  await page.locator('#moving-from').selectOption('IN');
  await expect(page.locator('#moving-route-message')).toContainText('Moving from India to United Kingdom');
  const ir35 = page.locator('#moving-checklist input[value=ir35]');
  await expect(ir35).toBeVisible();
  await ir35.check();
  await expect(page.locator('#moving-progress')).toContainText('1 of');
  await expect(page.locator('#moving-reference .moving-country-resource')).toHaveCount(2);
  await page.reload();
  await page.locator('#moving-from').selectOption('IN');
  await expect(ir35).toBeChecked();
  await page.locator('#moving-from').selectOption('US');
  await expect(ir35).not.toBeChecked();
  await page.locator('#moving-from').selectOption('GB');
  await expect(page.locator('#moving-route-message')).toContainText('Choose two different countries');
  await page.locator('#moving-from').selectOption('IN');
  await expect(ir35).toBeChecked();
  await page.locator('#moving-to').selectOption('CA');
  await expect(page).toHaveURL(/#moving\/CA$/);
  await expect(ir35).toHaveCount(0);
});

test('accountant quote comparison supports currency defaults, contract scope, edit and deletion', async ({page}) => {
  await page.goto('/#quotes/GB');
  const form = page.locator('#quote-comparison-form');
  await expect(form.locator('[name=currency]')).toHaveValue('GBP');
  await form.locator('[name=name]').fill('Example UK firm');
  await form.locator('[name=contract]').selectOption('outside');
  await form.locator('[name=fee]').fill('400');
  await form.locator('[name=services]').fill('Company accounts');
  await form.getByRole('button',{name:'Save quote'}).click();
  const ukQuote = page.locator('.quote-compare-card').filter({hasText:'Example UK firm'});
  await expect(ukQuote).toContainText('Outside IR35');
  await expect(ukQuote.locator('[data-field=fee]')).toContainText('400');
  await form.locator('[name=country]').selectOption('IN');
  await expect(form.locator('[name=currency]')).toHaveValue('INR');
  await expect(form.locator('[name=contract]')).toBeDisabled();
  await form.locator('[name=name]').fill('Example India firm');
  await form.locator('[name=fee]').fill('12000');
  await form.getByRole('button',{name:'Save quote'}).click();
  await expect(page.locator('#quote-currency-note')).toBeVisible();
  await page.reload();
  await expect(page.locator('.quote-compare-card')).toHaveCount(2);
  await ukQuote.getByRole('button',{name:'Edit quote from Example UK firm'}).click();
  await form.locator('[name=fee]').fill('450');
  await form.getByRole('button',{name:'Save changes'}).click();
  await expect(ukQuote.locator('[data-field=fee]')).toContainText('450');
  page.once('dialog',dialog => dialog.accept());
  await ukQuote.getByRole('button',{name:'Remove quote from Example UK firm'}).click();
  await expect(page.locator('.quote-compare-card')).toHaveCount(1);
  await expect(page.locator('#quote-currency-note')).toBeHidden();
});

test('dashboard reflects recent calculations and saved scenarios, including payment balances', async ({page}) => {
  await page.goto('/#country/IN');
  await page.getByRole('button',{name:'Save India to favorites'}).click();
  await page.getByRole('link',{name:'Estimate tax'}).click();
  const form = page.locator('#tax-form');
  await form.locator('[name=income]').fill('2400000');
  await form.locator('[name=taxPaid]').fill('300000');
  await form.getByRole('button',{name:'Calculate tax and savings'}).click();
  await expect(page.locator('#tax-payment-estimate')).toContainText('Potential refund');
  await expect(page.locator('#tax-payment-estimate')).toContainText('7,500');
  await page.locator('[name=scenarioName]').fill('Initial offer');
  await page.getByRole('button',{name:'Save scenario'}).click();
  await form.locator('[name=income]').fill('2500000');
  await form.getByRole('button',{name:'Calculate tax and savings'}).click();
  await expect(page.locator('#tax-payment-estimate')).toContainText('Estimated balance due');
  await page.locator('[name=scenarioName]').fill('Second offer');
  await page.getByRole('button',{name:'Save scenario'}).click();
  await page.getByRole('link',{name:'Compare saved scenarios'}).click();
  await expect(page.locator('.scenario-card')).toHaveCount(2);
  await expect(page.locator('#scenario-delta')).toContainText(/annual take-home than scenario A/);
  await page.locator('#scenario-remove').click();
  await expect(page.locator('.scenario-card')).toHaveCount(1);
  await page.goto('/#dashboard');
  await expect(page.locator('.dashboard-metrics article').filter({hasText:'Saved countries'}).locator('strong')).toHaveText('1');
  await expect(page.locator('.dashboard-metrics article').filter({hasText:'Saved scenarios'}).locator('strong')).toHaveText('1');
  await expect(page.locator('.dashboard-panels section').first().locator('.dashboard-history-row')).toHaveCount(2);
  await page.locator('#dashboard-clear-history').click();
  await expect(page.locator('.dashboard-metrics article').filter({hasText:'Recent calculations'}).locator('strong')).toHaveText('0');
});

test('world map region navigation and UK contractor guide connect to official planning resources', async ({page}) => {
  await page.goto('/#explore');
  await expect(page.locator('#home-world-map')).toBeVisible();
  await page.locator('.map-regions [data-region="Europe"]').click();
  await expect(page.locator('#main [data-region="Europe"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#country-page-status')).toContainText('Page 1');
  await page.goto('/#ir35');
  await expect(page.getByRole('heading',{name:'UK contractors and IR35'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Inside IR35',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Outside IR35',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'HMRC Check Employment Status for Tax'})).toHaveAttribute('href',/https:\/\/www.gov.uk\/guidance\/check-employment-status-for-tax/);
  await page.getByRole('link',{name:'Filing checklist',exact:true}).click();
  await expect(page).toHaveURL(/#filing\/GB$/);
});

test('advisor directory pagination and combined filters support country-specific lookup', async ({page}) => {
  await page.goto('/#advisors');
  await expect(page.locator('.advisor-profile')).toHaveCount(12);
  await page.getByRole('button',{name:'Next page',exact:true}).click();
  await expect(page.locator('#advisor-profile-count')).toContainText('Page 2');
  await page.locator('#advisor-page-size').selectOption('24');
  await expect(page.locator('.advisor-profile')).toHaveCount(24);
  await page.locator('#advisor-country').selectOption('GB');
  await page.locator('#advisor-location-filter').fill('London');
  await page.locator('#advisor-qualification-filter').selectOption('chartered');
  await page.locator('#advisor-contact-filter').selectOption('both');
  await expect(page.locator('.advisor-profile').filter({hasText:'Jon Dell'})).toBeVisible();
  await page.locator('#advisor-query').fill('no such example professional');
  await expect(page.getByRole('heading',{name:'No matching profiles'})).toBeVisible();
  await page.locator('#advisor-reset-filters').click();
  await expect(page.locator('.advisor-profile').filter({hasText:'Jon Dell'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Search professional directories'})).toBeVisible();
});

test('chatbot uses grounded generated answers and falls back to linked content when generation fails', async ({page}) => {
  let providerFailed = false;
  let requestedSources;
  await page.route('**/api/chat', async route => {
    if (route.request().method() === 'GET') return route.fulfill({json:{enabled:true}});
    requestedSources = route.request().postDataJSON().sources;
    if (providerFailed) return route.fulfill({status:503,json:{error:'Unavailable'}});
    return route.fulfill({json:{answer:'Check the applicable Indian filing deadline and tax year.',citations:[0]}});
  });
  await page.goto('/#explore');
  await page.getByRole('button',{name:'Ask TaxHub'}).click();
  await expect(page.locator('#chat-panel small')).toContainText('OpenAI');
  const question = page.getByRole('textbox',{name:'Ask a question'});
  const send = page.getByRole('button',{name:'Send question'});
  await question.fill('When is the filing deadline in India for a salaried employee?');
  await send.click();
  await expect(page.locator('#chat-log')).toContainText('Check the applicable Indian filing deadline and tax year.');
  expect(requestedSources.some(source => source.path === 'deadlines/IN')).toBe(true);
  await expect(page.locator('#chat-log a[href="#deadlines/IN"]').first()).toBeVisible();
  providerFailed = true;
  await question.fill('When is the filing deadline in India for a salaried employee?');
  await send.click();
  await expect(page.locator('#chat-log p:not(.question)').last()).toContainText('File an individual income tax return');
  await expect(page.locator('#chat-log p:not(.question)').last().locator('a[href="#deadlines/IN"]')).toBeVisible();
  await page.getByRole('button',{name:'Start over'}).click();
  await expect(page.locator('#chat-log')).not.toContainText('Check the applicable Indian filing deadline');
});

const spanish = {
  'Personal income tax':'Impuesto sobre la renta personal',
  'Tax savings in India':'Ahorro fiscal en India',
  'Tax planning tools':'Herramientas de planificación fiscal',
  'Filing checklist for India':'Lista de presentación de India',
  'Tax deadline calendar for India':'Calendario fiscal de India',
  'Job Offer Comparator':'Comparador de ofertas de empleo',
  'Moving abroad checklist':'Lista de mudanza al extranjero',
  'Compare accountant quotes':'Comparar presupuestos de contables',
  'Compare tax scenarios':'Comparar escenarios fiscales',
  'Compare job offers':'Comparar ofertas de trabajo',
  'Find a ⟦0⟧ in United Kingdom':'Buscar ⟦0⟧ en Reino Unido',
  'Favorites':'Favoritos',
  '⟦0⟧ contractors and ⟦1⟧':'Contratistas de ⟦0⟧ e ⟦1⟧',
  'Gross pay (⟦0⟧)':'Salario bruto (⟦0⟧)',
  '⟦0⟧ (Discounted Cash Flow)':'⟦0⟧ (Flujo de caja descontado)',
  'Your steps':'Tus pasos'
};

test('multilingual routes translate content, preserve amounts and support translated glossary searches', async ({page}) => {
  const requested = new Set();
  await page.route('**/api/translate', async route => {
    const {locale,texts} = route.request().postDataJSON();
    requested.add(locale);
    const localizedGross = {fr:'Salaire brut (⟦0⟧)',hi:'सकल वेतन (⟦0⟧)'};
    await route.fulfill({json:{translations:texts.map(text => locale === 'es' ? spanish[text] || text :
      text === 'Gross pay (⟦0⟧)' ? localizedGross[locale] || text : text)}});
  });
  await page.goto('/#country/GB');
  const language = page.locator('.locale-control select');
  await language.selectOption('es');
  await expect(page.locator('html')).toHaveAttribute('lang','es');
  await expect(page.getByRole('heading',{name:'Reino Unido',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Impuesto sobre la renta personal'})).toBeVisible();
  await expect(page.locator('#main a[href^="https://www.gov.uk/"]').first()).toBeVisible();
  await page.goto('/#calculator/IN');
  const form = page.locator('#tax-form');
  await form.locator('[name=income]').fill('2400000');
  await expect(page.locator('#income-label')).toHaveText('Salario bruto (INR)');
  await form.getByRole('button',{name:'Calcular impuestos y ahorros'}).click();
  await expect(page.locator('#tax-results')).toContainText('2,92,500');
  await language.selectOption('fr');
  await expect(page.locator('html')).toHaveAttribute('lang','fr');
  await expect(form.getByRole('button',{name:'Calculer les impôts et les économies'})).toBeVisible();
  await expect(page.locator('#income-label')).toHaveText('Salaire brut (INR)');
  await expect(form.locator('[name=income]')).toHaveValue('2400000');
  await language.selectOption('hi');
  await expect(page.locator('html')).toHaveAttribute('lang','hi');
  await expect(form.getByRole('button',{name:'कर और बचत की गणना करें'})).toBeVisible();
  await expect(page.locator('#income-label')).toHaveText('सकल वेतन (INR)');
  await expect(form.locator('[name=income]')).toHaveValue('2400000');
  await language.selectOption('es');
  await page.goto('/#glossary/valuation');
  await expect(page.getByRole('heading',{name:'Glosario financiero'})).toBeVisible();
  await expect(page.locator('#glossary-topic')).toHaveValue('Valuation');
  await page.locator('#glossary-query').fill('Flujo de caja descontado');
  await expect(page.getByRole('heading',{name:'DCF (Flujo de caja descontado)'})).toBeVisible();
  for (const [path,heading] of [
    ['savings/IN','Ahorro fiscal en India'],['planning/IN','Herramientas de planificación fiscal'],
    ['filing/IN','Lista de presentación de India'],['deadlines/IN','Calendario fiscal de India'],
    ['salary-comparator','Comparador de ofertas de empleo'],['moving/GB','Lista de mudanza al extranjero'],
    ['quotes/GB','Comparar presupuestos de contables'],['advisors/GB','Buscar CA en Reino Unido'],
    ['comparison','Comparar países'],['dashboard','Tu panel fiscal'],['saved','Favoritos'],
    ['ir35','Contratistas de UK e IR35'],['scenarios','Comparar escenarios fiscales']
  ]) {
    await page.goto('/#'+path);
    await expect(page.getByRole('heading',{name:heading,exact:true}).first()).toBeVisible();
  }
  await page.reload();
  await expect(language).toHaveValue('es');
  await expect(page.getByRole('heading',{name:'Comparar escenarios fiscales'})).toBeVisible();
  await language.selectOption('en');
  await expect(page.getByRole('heading',{name:'Compare tax scenarios'})).toBeVisible();
  expect([...requested].sort()).toEqual(['es','fr','hi']);
});

test('translation service failure retains usable content and supports retry', async ({page}) => {
  let available = false;
  await page.route('**/api/translate', async route => {
    if (!available) return route.fulfill({status:503,json:{error:'Unavailable'}});
    const {texts} = route.request().postDataJSON();
    return route.fulfill({json:{translations:texts.map(text => spanish[text] || text)}});
  });
  await page.goto('/#savings/IN');
  await page.locator('.locale-control select').selectOption('es');
  await expect(page.locator('.translation-progress')).toContainText('Algunos textos siguen en inglés.');
  await expect(page.getByRole('heading',{name:'Tax savings in India'})).toBeVisible();
  await expect(page.locator('#savings-country')).toHaveValue('IN');
  available = true;
  await page.getByRole('button',{name:'Reintentar'}).click();
  await expect(page.getByRole('heading',{name:'Ahorro fiscal en India'})).toBeVisible();
  await expect(page.locator('.translation-progress')).toBeHidden();
});
