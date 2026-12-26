import {test,expect} from '@playwright/test';

test.beforeAll(async ({request}) => {
  const deployId = process.env.LIVE_EXPECTED_DEPLOY_ID;
  if (!deployId) return;
  test.setTimeout(150000);
  await expect.poll(async () => {
    try {
      const response = await request.get(`/deployment.json?deploy=${encodeURIComponent(deployId)}`,{
        headers:{'Cache-Control':'no-cache'},timeout:10000
      });
      if (!response.ok()) return `HTTP ${response.status()}`;
      return (await response.json()).deployId;
    } catch { return 'Deployment not available'; }
  },{message:'Wait for this exact Netlify deployment to reach the public production URL',timeout:120000,intervals:[2000,5000,10000]}).toBe(deployId);
});

test('production runtime renders tax guides and calculates a real salary estimate', async ({page}) => {
  const response = await page.goto('/#calculator/IN',{waitUntil:'domcontentloaded'});
  expect(response?.ok()).toBe(true);
  const form = page.locator('#tax-form');
  await form.locator('[name=incomeUnit]').selectOption('lakh');
  await form.locator('[name=income]').fill('24');
  await form.getByRole('button',{name:'Calculate tax and savings'}).click();
  const incomeTax = page.locator('#tax-results dl > div').filter({has:page.getByText('Income tax',{exact:true})}).locator('dd');
  await expect(incomeTax).toHaveText(/₹\s*2,92,500\.00/);
  await page.goto('/#country/IN');
  await expect(page.getByRole('heading',{name:'India',exact:true})).toBeVisible();
  await expect(page.locator('#main a[href^="https://www.incometax.gov.in/"]').first()).toBeVisible();
});

test('live exchange-rate API automatically fills the salary comparator', async ({page}) => {
  await page.goto('/#salary-comparator',{waitUntil:'domcontentloaded'});
  await expect(page.getByRole('heading',{name:'Job Offer Comparator',exact:true})).toBeVisible();
  await expect(page.getByText('Compare take-home pay and living costs to decide whether to accept or negotiate.',{exact:true})).toBeVisible();
  await expect(page.locator('#main-navigation [data-nav="salary-comparator"]')).toHaveText('Job offers');
  const offer = page.locator('.salary-offer').nth(1);
  const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === '/api/exchange-rates');
  await offer.locator('[name=code]').selectOption('IN');
  const response = await responsePromise;
  expect(response.ok(),`Open Exchange Rates endpoint returned HTTP ${response.status()}`).toBe(true);
  const rates = await response.json();
  expect(rates.base).toBe('USD');
  expect(rates.rates.GBP).toBeGreaterThan(0);
  expect(rates.rates.INR).toBeGreaterThan(0);
  expect(Math.abs(Date.now()/1000-rates.timestamp),'Provider rate timestamp must be recent').toBeLessThan(3*86400);
  await expect(offer.locator('[data-exchange-status]')).toContainText('Open Exchange Rates');
  const actualRate = rates.rates.GBP/rates.rates.INR;
  const rounded = actualRate.toFixed(2);
  const displayed = Number(rounded) === 0 ? actualRate.toFixed(Math.ceil(-Math.log10(actualRate))+1) : rounded;
  const field = offer.locator('[name=exchangeRate]');
  await expect(field).toHaveValue(displayed);
  await expect.poll(async () => Number(await field.getAttribute('data-exact-rate'))).toBeCloseTo(actualRate,8);
});

test('live translation API returns localized text and preserves financial placeholders', async ({request,baseURL}) => {
  const response = await request.post('/api/translate',{
    headers:{Origin:new URL(baseURL).origin},
    data:{locale:'es',texts:['Review your tax return.','The annual amount is ⟦0⟧.']},timeout:45000
  });
  expect(response.ok(),`Translation endpoint returned HTTP ${response.status()}`).toBe(true);
  const {translations} = await response.json();
  expect(translations).toHaveLength(2);
  expect(translations[0]).toMatch(/declaraci[oó]n/i);
  expect(translations[0]).not.toBe('Review your tax return.');
  expect(translations[1].match(/⟦0⟧/g)).toHaveLength(1);
});

test('live chatbot generates a grounded answer with a TaxHub source link', async ({page}) => {
  await page.goto('/#explore',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Ask TaxHub'}).click();
  await expect(page.locator('#chat-panel small')).toContainText('OpenAI');
  const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === '/api/chat' && response.request().method() === 'POST');
  await page.getByRole('textbox',{name:'Ask a question'}).fill('When is the filing deadline in India for a salaried employee?');
  await page.getByRole('button',{name:'Send question'}).click();
  const response = await responsePromise;
  expect(response.ok(),`Chatbot generation endpoint returned HTTP ${response.status()}`).toBe(true);
  const {answer,citations} = await response.json();
  expect(answer.trim().length).toBeGreaterThan(10);
  expect(citations.length).toBeGreaterThan(0);
  await expect(page.locator('#chat-log p:not(.question)').last()).toContainText(answer);
  await expect(page.locator('#chat-log a[href="#deadlines/IN"]').first()).toBeVisible();
});
