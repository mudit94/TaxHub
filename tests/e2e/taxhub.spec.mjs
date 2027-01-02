import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {inflateSync} from 'node:zlib';

test('feature scripts load when needed and a slow route cannot overwrite a newer page',async ({page}) => {
  const features = [];
  page.on('request',request => {
    const match = new URL(request.url()).pathname.match(/^\/taxhub-features\/(.+)\.js$/);
    if (match) features.push(match[1]);
  });
  let releaseCalculator;
  const calculatorReady = new Promise(resolve => { releaseCalculator = resolve; });
  await page.route('**/taxhub-features/calculator.js?*',async route => {
    await calculatorReady;
    await route.continue();
  });
  try {
    await page.goto('/#explore');
    await expect(page.getByRole('button',{name:'View all countries'})).toBeVisible();
    expect(features).toEqual([]);
    await page.evaluate(() => { location.hash = 'calculator/IN'; });
    await expect.poll(() => features.includes('calculator')).toBe(true);
    await page.evaluate(() => { location.hash = 'glossary'; });
    await expect(page.locator('#glossary-query')).toBeVisible();
    const loaded = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/calculator.js'));
    releaseCalculator();
    await loaded;
    await expect(page.locator('#glossary-query')).toBeVisible();
    await page.evaluate(() => { location.hash = 'calculator/IN'; });
    await expect(page.locator('#tax-form')).toBeVisible();
    expect(features.filter(name => name === 'calculator')).toHaveLength(1);
    expect(features).not.toContain('salary-comparator');
    expect(features).not.toContain('chat');
  } finally {
    releaseCalculator();
  }
});

test.beforeEach(async ({page}) => {
  await page.route('https://**/*', route => route.abort());
  await page.route('**/api/chat', route => route.fulfill({json:{enabled:false}}));
});

test('browse, paginate, search and persist a favorite country', async ({page}) => {
  await page.goto('/#explore');
  await page.getByRole('button',{name:'View all countries'}).click();
  await expect(page.locator('#country-page-status')).toContainText('Page 1');
  await expect(page.locator('#main .grid > article')).toHaveCount(12);
  await page.getByRole('button',{name:'Next page',exact:true}).click();
  await expect(page.locator('#country-page-status')).toContainText('Page 2');
  await page.locator('#country-page-size').selectOption('24');
  await expect(page.locator('#main .grid > article')).toHaveCount(24);
  await page.getByRole('button',{name:'Search TaxHub'}).click();
  await page.locator('#global-search-query').fill('India');
  await page.getByRole('option').filter({has:page.getByText('India',{exact:true})}).first().click();
  await expect(page).toHaveURL(/#country\/IN$/);
  await expect(page.getByRole('heading',{name:'India',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Save India to favorites'}).click();
  await page.goto('/#saved');
  await expect(page.getByRole('link',{name:'India',exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:'Remove India from favorites'})).toBeVisible();
});

test('search and tax-band inputs bound long values', async ({page}) => {
  const prefix = 'a'.repeat(160);
  await page.goto('/#explore');
  const countrySearch = page.locator('#search');
  await expect(countrySearch).toHaveAttribute('maxlength','160');
  await countrySearch.fill(prefix + 'end');
  await expect(countrySearch).toHaveValue(prefix);
  await page.getByRole('button',{name:'Search TaxHub'}).click();
  await expect(page.locator('#global-search-query')).toHaveAttribute('maxlength','160');

  await page.goto('/?test=glossary#glossary/search/' + prefix + 'end');
  await expect(page.locator('#glossary-query')).toHaveValue(prefix);
  await expect(page.locator('#glossary-query')).toHaveAttribute('maxlength','160');
  await page.goto('/#advisors/GB/' + prefix + 'end');
  await expect(page.locator('#advisor-query')).toHaveValue(prefix);
  await expect(page.locator('#advisor-location-filter')).toHaveAttribute('maxlength','160');

  await page.goto('/#calculator/TW');
  const bands = page.locator('#local-tax-form [name=bands]');
  await expect(bands).toHaveAttribute('maxlength','6000');
});

test('India tax calculator handles salary in lakhs, rebate, marginal band and saved scenarios', async ({page}) => {
  await page.goto('/#calculator/IN');
  const form = page.locator('#tax-form');
  const results = page.locator('#tax-results');
  const incomeTax = results.locator('dl > div').filter({has:page.getByText('Income tax',{exact:true})}).locator('dd');
  await form.locator('[name=incomeUnit]').selectOption('lakh');
  await form.locator('[name=income]').fill('12');
  await form.getByRole('button',{name:'Calculate tax and savings'}).click();
  await expect(incomeTax).toHaveText(/₹\s*0\.00/);
  await form.locator('[name=income]').fill('24');
  await expect(page.locator('#current-tax-band')).toContainText('25%');
  await form.getByRole('button',{name:'Calculate tax and savings'}).click();
  await expect(incomeTax).toHaveText(/₹\s*2,92,500\.00/);
  await expect(results.getByText('Salary standard deduction',{exact:true})).toBeVisible();
  await results.getByRole('textbox',{name:'Scenario name'}).fill('India offer');
  await results.getByRole('button',{name:'Save scenario'}).click();
  await expect(results.getByText('Scenario saved.')).toBeVisible();
  await results.getByRole('link',{name:'Compare saved scenarios'}).click();
  await expect(page.getByText('India offer',{exact:true}).first()).toBeVisible();
});

test('UK IR35 and other country calculator defaults update', async ({page}) => {
  await page.goto('/#calculator/GB');
  await page.locator('[name=employment]').selectOption('outside');
  await expect(page.locator('#uk-contract-scope')).toBeVisible();
  await expect(page.locator('[name=salaryOnly]')).toBeVisible();
  await expect(page.locator('[name=salaryOnly]')).toHaveAttribute('required','');
  await page.locator('[name=employment]').selectOption('umbrella');
  await expect(page.locator('#uk-umbrella-tool')).toBeVisible();
  await page.locator('#calculator-country').selectOption('SG');
  await expect(page).toHaveURL(/#calculator\/SG$/);
  await expect(page.locator('#income-label')).toContainText('SGD');
  await page.locator('#calculator-country').selectOption('KE');
  await expect(page).toHaveURL(/#calculator\/KE$/);
  await expect(page.locator('[name=currency]')).toHaveValue('KES');
  await expect(page.locator('[name=taxYear]')).not.toHaveValue('');
  await expect(page.locator('[name=bands]')).not.toHaveValue('');
  await page.locator('[name=income]').fill('1200000');
  await page.getByRole('button',{name:'Calculate tax and savings'}).click();
  await expect(page.locator('#tax-results').getByText('Taxable income',{exact:true})).toBeVisible();
});

test('salary comparator fills live-reference rates and expenses, supports overrides and compares offers', async ({page}) => {
  let rateRequests = 0;
  await page.route('**/api/exchange-rates', async route => {
    rateRequests++;
    await route.fulfill({json:{base:'USD',timestamp:1700000000,rates:{USD:1,GBP:0.8,INR:80,SGD:1.35,VND:25000}}});
  });
  await page.goto('/#salary-comparator');
  const cards = page.locator('.salary-offer');
  const current = cards.nth(0);
  const offer = cards.nth(1);
  const rate = offer.locator('[name=exchangeRate]');
  const sensitivity = page.locator('[name=sensitivity]');
  await expect(sensitivity).toHaveValue('10');
  await expect(current.locator('[name=exchangeRate]')).toHaveValue('1.00');
  await offer.locator('[name=code]').selectOption('IN');
  await expect(sensitivity).toHaveValue('15');
  await expect(rate).toHaveValue('0.01');
  await expect(offer.locator('[data-exchange-status]')).toContainText('Open Exchange Rates');
  await offer.locator('[name=city]').fill('Mumbai');
  await offer.locator('[name=city]').press('Tab');
  await expect(offer.locator('[data-cost-location]')).toContainText('Maharashtra');
  await expect(offer.locator('[name=expense-rent]')).toHaveValue('');
  await offer.locator('[name=expense-rent]').fill('25000');
  await current.locator('[name=city]').fill('London');
  await current.locator('[name=city]').press('Tab');
  await expect(current.locator('[name=expense-rent]')).not.toHaveValue('');
  await current.locator('[name=expense-rent]').fill('1200');
  await current.locator('[name=city]').fill('Manchester');
  await current.locator('[name=city]').press('Tab');
  await expect(current.locator('[name=expense-rent]')).toHaveValue('1200');
  await rate.fill('0.012');
  await expect(offer.locator('[data-exchange-status]')).toContainText('Manually entered');
  await page.locator('[name=baseCurrency]').selectOption('USD');
  await expect(rate).toHaveValue('0.01');
  await expect(rate).toHaveAttribute('data-exact-rate','0.0125');
  await expect(current.locator('[name=exchangeRate]')).toHaveValue('1.25');
  expect(rateRequests).toBe(1);
  await current.locator('[name=gross]').fill('70000');
  await offer.locator('[name=gross]').fill('2400000');
  await page.getByRole('button',{name:'Compare job offers'}).click();
  await expect(page.getByRole('heading',{name:'Your salary comparison'})).toBeVisible();
  await expect(page.getByText('Monthly disposable income',{exact:true}).first()).toBeVisible();
  await expect(page.locator('.salary-result-card').nth(1)).toContainText(/USD\s*30,000\.00/);
  await sensitivity.fill('20');
  await offer.locator('[name=code]').selectOption('VN');
  await expect(sensitivity).toHaveValue('20');
  await page.getByRole('button',{name:'Use suggested percentage'}).click();
  await expect(sensitivity).toHaveValue('15');
  await offer.locator('[name=code]').selectOption('GB');
  await expect(sensitivity).toHaveValue('10');
  await offer.locator('[name=code]').selectOption('VN');
  await expect(rate).toHaveValue('0.000040');
  await expect(rate).toHaveAttribute('data-exact-rate','0.00004');
});

test('salary comparator gives offer verdicts and revises recommendations when costs change', async ({page}) => {
  await page.goto('/#salary-comparator');
  await page.getByRole('button',{name:'Add another offer'}).click();
  const cards = page.locator('.salary-offer');
  for (const [index,net] of [3000,4000,2700].entries()) {
    const card = cards.nth(index);
    await card.locator('[name=frequency]').selectOption('monthly');
    await card.locator('[name=mode]').selectOption('manual');
    await card.locator('[name=gross]').fill('6000');
    await card.locator('[name=manualTakeHome]').fill(String(net));
    for (const [key,value] of Object.entries({rent:1000,utilities:200,groceries:300,transport:100})) {
      await card.locator(`[name=expense-${key}]`).fill(String(value));
    }
  }
  await page.getByRole('button',{name:'Compare job offers'}).click();
  const results = page.locator('.salary-result-card');
  const summary = page.getByRole('table',{name:'At a glance'});
  const baseline = summary.getByRole('row',{name:/^Current job/});
  const firstOfferSummary = summary.getByRole('row',{name:/^Offer 1/});
  const secondOfferSummary = summary.getByRole('row',{name:/^Offer 2/});
  await expect(summary).toBeVisible();
  await expect(summary.getByRole('row')).toHaveCount(4);
  await expect(summary.getByRole('row').nth(1)).toHaveAccessibleName(/^Current job Baseline/);
  await expect(baseline.getByRole('cell')).toHaveText(['—','GBP 3,000.00','GBP 1,600.00','GBP 1,400.00','—','—','Not applicable']);
  await expect(firstOfferSummary.getByRole('cell')).toHaveText(['Accept the offer','GBP 4,000.00','GBP 1,600.00','GBP 2,400.00','+GBP 1,000.00','+GBP 12,000.00','Not applicable']);
  await expect(secondOfferSummary.getByRole('cell')).toHaveText(['Decline the offer','GBP 2,700.00','GBP 1,600.00','GBP 1,100.00','-GBP 300.00','-GBP 3,600.00','Not applicable']);
  await expect(firstOfferSummary).toContainText('Recommended');
  await expect(firstOfferSummary).toContainText('Accept the offer');
  await expect(firstOfferSummary).toContainText(/GBP\s*1,000\.00/);
  await expect(secondOfferSummary).toContainText('Decline the offer');
  await expect(secondOfferSummary).toContainText('Not applicable');
  const scrollRegion = page.locator('.salary-offer-summary-scroll');
  expect(await scrollRegion.evaluate(element => element.getBoundingClientRect().right <= window.innerWidth)).toBe(true);
  if (await scrollRegion.evaluate(element => element.scrollWidth > element.clientWidth)) {
    await scrollRegion.focus();
    await scrollRegion.press('ArrowRight');
    await expect.poll(() => scrollRegion.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  }
  await expect(results.nth(1).locator('[data-verdict]')).toHaveAttribute('data-verdict','accept');
  await expect(results.nth(2).locator('[data-verdict]')).toHaveAttribute('data-verdict','decline');
  await expect(page.locator('.salary-overall-verdict')).toContainText('Accept Offer 1');
  await cards.nth(1).locator('[name=moving]').fill('15000');
  await page.getByRole('button',{name:'Compare job offers'}).click();
  await expect(results.nth(1).locator('[data-verdict]')).toHaveAttribute('data-verdict','review');
  await expect(results.nth(1).locator('[data-verdict]')).toContainText('first-year gain');
  await expect(results.nth(1).locator('[data-negotiation-target]')).toContainText('monthly take-home');
  await expect(page.locator('.salary-overall-verdict')).toContainText('Negotiate or review');
  await expect(summary.getByText('Recommended',{exact:true})).toHaveCount(0);
  await expect(firstOfferSummary).toContainText('Negotiate or review before accepting');
  await expect(firstOfferSummary).toContainText('Monthly take-home');
  await cards.nth(1).locator('[name=expense-transport]').fill('');
  await page.getByRole('button',{name:'Compare job offers'}).click();
  await expect(results.nth(1).locator('[data-verdict]')).toContainText('Complete the rent, utilities, groceries and transportation');
  await expect(results.nth(1).locator('[data-negotiation-target]')).toContainText('Provisional negotiation target');
  await expect(firstOfferSummary).toContainText('Provisional');
  const offer = cards.nth(1);
  await offer.locator('[name=expense-transport]').fill('100');
  await offer.locator('[name=frequency]').selectOption('annual');
  await offer.locator('[name=mode]').selectOption('automatic');
  await offer.locator('[name=gross]').fill('80000');
  await offer.locator('[name=moving]').fill('30000');
  await page.getByRole('button',{name:'Compare job offers'}).click();
  const negotiation = results.nth(1).locator('[data-negotiation-target]');
  await expect(negotiation).toContainText('Minimum salary to negotiate');
  const target = Number((await negotiation.locator('strong').first().innerText()).match(/GBP\s*([\d,.]+)/)[1].replaceAll(',',''));
  expect(target).toBeGreaterThan(80000);
  const formattedTarget = new Intl.NumberFormat('en',{style:'currency',currency:'GBP',currencyDisplay:'code'}).format(target);
  await expect(firstOfferSummary).toContainText(formattedTarget);
  await expect(firstOfferSummary).toContainText('Annual gross');
  const reportActions = page.locator('.salary-report-actions');
  await reportActions.getByRole('textbox',{name:'Comparison name'}).fill('Relocation test');
  await reportActions.getByRole('button',{name:'Save comparison'}).click();
  await expect(reportActions.getByRole('status')).toHaveText('Comparison saved in this browser.');
  const liveDownload = page.waitForEvent('download');
  await reportActions.getByRole('button',{name:'Download report'}).click();
  const liveReport = await liveDownload;
  expect(liveReport.suggestedFilename()).toBe('relocation-test.txt');
  const reportText = await readFile(await liveReport.path(),'utf8');
  expect(reportText).toContain('Financial verdict: Negotiate or review before accepting');
  expect(reportText).toContain('Financial verdict: Decline the offer');
  expect(reportText).toContain(`Minimum salary to negotiate: ${formattedTarget} annual gross`);
  const livePdfDownload = page.waitForEvent('download');
  await reportActions.getByRole('button',{name:'Download PDF'}).click();
  const livePdf = await livePdfDownload;
  expect(livePdf.suggestedFilename()).toBe('relocation-test.pdf');
  const pdfBytes = await readFile(await livePdf.path());
  expect(pdfBytes.subarray(0,5).toString()).toBe('%PDF-');
  expect(pdfBytes.toString('latin1')).toMatch(/\/Count [2-9]/);
  const firstPage = inflateSync(Buffer.from(pdfBytes.toString('latin1').match(/\nstream\r?\n([\s\S]*?)\r?\nendstream/)[1],'latin1')).toString('latin1').replace(/\u00a0/g,' ');
  expect(firstPage).toContain('At a glance');
  expect(firstPage).toContain('Minimum salary to negotiate');
  expect(firstPage).toContain(formattedTarget.replace(/\s/g,' '));
  expect(firstPage).toContain('Decline the offer');
  await offer.locator('[name=gross]').fill(String(target));
  await page.getByRole('button',{name:'Compare job offers'}).click();
  await expect(results.nth(1).locator('[data-verdict]')).toHaveAttribute('data-verdict','accept');
  await page.reload();
  await page.getByText('Saved comparisons',{exact:true}).click();
  const saved = page.locator('.salary-saved-report');
  await saved.getByText(/^Relocation test/).click();
  await expect(saved.locator('pre')).toContainText('Minimum salary to negotiate');
  const savedDownload = page.waitForEvent('download');
  await saved.getByRole('button',{name:'Download report'}).click();
  expect(await readFile(await (await savedDownload).path(),'utf8')).toBe(reportText);
  const savedPdfDownload = page.waitForEvent('download');
  await saved.getByRole('button',{name:'Download PDF'}).click();
  const savedPdf = await savedPdfDownload;
  expect(savedPdf.suggestedFilename()).toBe('relocation-test.pdf');
  expect((await readFile(await savedPdf.path())).subarray(0,5).toString()).toBe('%PDF-');
  await saved.getByRole('button',{name:'Remove saved comparison'}).click();
  await expect(page.getByText('No saved comparisons yet.')).toBeVisible();
});

test('financial glossary filters valuation and IR35 terms and paginates', async ({page}) => {
  await page.goto('/#glossary');
  await expect(page.locator('#glossary-results article')).toHaveCount(12);
  await page.getByRole('button',{name:'Next page',exact:true}).click();
  await expect(page.locator('#glossary-count')).toContainText('Page 2');
  await page.locator('#glossary-query').fill('Outside IR35');
  await expect(page.getByRole('heading',{name:'Outside IR35',exact:true})).toBeVisible();
  await page.locator('#glossary-query').fill('');
  await page.getByRole('link',{name:'Browse valuation terms'}).click();
  await expect(page.locator('#glossary-topic')).toHaveValue('Valuation');
  await page.locator('#glossary-query').fill('DCF');
  await expect(page.getByRole('heading',{name:'DCF (Discounted Cash Flow)',exact:true})).toBeVisible();
});

test('exchange-rate failure falls back and a pending lookup preserves a manual entry', async ({page}) => {
  await page.route('**/api/exchange-rates', route => route.fulfill({status:503,json:{error:'Unavailable'}}));
  let releaseLookup;
  const lookupGate = new Promise(resolve => { releaseLookup = resolve; });
  await page.route('https://api.frankfurter.dev/v2/rate/INR/GBP', async route => {
    await lookupGate;
    await route.fulfill({json:{base:'INR',quote:'GBP',rate:0.01,date:'2026-12-21'}});
  });
  await page.goto('/#salary-comparator');
  const offer = page.locator('.salary-offer').nth(1);
  const rate = offer.locator('[name=exchangeRate]');
  await offer.locator('[name=code]').selectOption('IN');
  await expect(offer.locator('[data-exchange-status]')).toContainText('Fetching');
  await rate.fill('0.011');
  releaseLookup();
  await expect(offer.locator('[data-exchange-status]')).toContainText('Manually entered');
  await expect(rate).toHaveValue('0.011');
  await rate.press('Tab');
  await expect(rate).toHaveValue('0.01');
  await expect(rate).toHaveAttribute('data-exact-rate','0.011');
  await page.getByRole('button',{name:'Refresh reference exchange rates'}).click();
  await expect(rate).toHaveValue('0.01');
  await expect(offer.locator('[data-exchange-status]')).toContainText('Frankfurter');
});

test('accountant search exposes public contacts and tax savings review persists', async ({page}) => {
  await page.goto('/#advisors/GB');
  await page.locator('#advisor-query').fill('Marul Chandak');
  const profile = page.locator('.advisor-profile').filter({hasText:'Marul Chandak'});
  await expect(profile).toBeVisible();
  await expect(profile.getByRole('link',{name:'LinkedIn profile'})).toHaveAttribute('href','https://www.linkedin.com/in/marulchandak');
  await expect(profile.locator('a[href^="mailto:"]')).toBeVisible();
  await page.locator('#advisor-query').fill('Jon Dell');
  await page.locator('.advisor-profile').filter({hasText:'Jon Dell'}).getByRole('button',{name:'Request a quote'}).click();
  const quote = page.getByRole('dialog');
  await expect(quote.getByRole('heading',{name:'Request a quote'})).toBeVisible();
  await expect(quote.getByRole('button',{name:'Open email draft'})).toBeVisible();
  await quote.getByRole('button',{name:'Close',exact:true}).click();
  await expect(quote).toBeHidden();
  await page.goto('/#savings/CA');
  await expect(page.getByRole('heading',{name:'Tax savings in Canada'})).toBeVisible();
  const reviewed = page.locator('[data-savings-review]').first();
  await reviewed.check();
  await expect(page.locator('#savings-progress-label')).toContainText('1 of');
  await page.reload();
  await expect(reviewed).toBeChecked();
});

test('country tax comparison shows separate local currencies and estimates', async ({page}) => {
  await page.goto('/#comparison/GB');
  const form = page.locator('#country-comparison-form');
  await form.locator('[name=right]').selectOption('IN');
  await expect(form.locator('[data-currency=left]')).toHaveText('GBP');
  await expect(form.locator('[data-currency=right]')).toHaveText('INR');
  await form.locator('[name=leftGross]').fill('70000');
  await form.locator('[name=rightGross]').fill('2400000');
  await form.getByRole('button',{name:'Compare estimates'}).click();
  const results = page.locator('#comparison-results');
  await expect(results.getByRole('heading',{name:'Tax and income comparison'})).toBeVisible();
  await expect(results.getByRole('heading',{name:'United Kingdom',exact:true})).toBeVisible();
  await expect(results.getByRole('heading',{name:'India',exact:true})).toBeVisible();
  await expect(results.locator('.comparison-result').nth(0)).toContainText(/GBP\s*70,000\.00/);
  await expect(results.locator('.comparison-result').nth(1)).toContainText(/INR\s*292,500\.00/);
});

test('theme persists and chatbot answers across navigation', async ({page}) => {
  await page.goto('/#explore');
  await page.getByRole('button',{name:'Dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button',{name:'Ask TaxHub'}).click();
  await page.getByRole('textbox',{name:'Ask a question'}).fill('What is EBITDA?');
  await page.getByRole('button',{name:'Send question'}).click();
  await expect(page.locator('#chat-log p:not(.question)').last()).toContainText(/earnings before interest/i);
  await page.evaluate(() => { location.hash = 'calculator/GB'; });
  await expect(page.locator('#tax-form')).toBeVisible();
  await expect(page.locator('#chat-log')).toContainText('What is EBITDA?');
  await page.getByRole('button',{name:'Minimize chat'}).click();
  await expect(page.locator('#chat-panel')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)).toBe(true);
});
