const glossaryGroups = {
  'Accounting and reporting': [
    ['Accounts payable (AP)', 'Amounts a business owes suppliers for goods or services it has already received.'],
    ['Accounts receivable (AR)', 'Amounts customers owe a business for goods or services it has already delivered.'],
    ['Accrual accounting', 'Recording revenue when earned and expenses when incurred, regardless of when cash changes hands.'],
    ['Amortization', 'Spreading the accounting cost of an intangible asset over its useful life. In lending, it also means paying down a loan over time.'],
    ['Assets', 'Resources a company controls that can provide economic value, such as cash, inventory, equipment or certain rights.'],
    ['Balance sheet', 'A snapshot of a company’s assets, liabilities and equity on a specific date.', 'If a company has assets of 500,000 and liabilities of 300,000, its book equity is 200,000.'],
    ['Cash flow statement', 'A report of cash inflows and outflows during a period, usually grouped into operating, investing and financing activities.'],
    ['Depreciation', 'Allocating the cost of a tangible asset across its useful life for accounting purposes. Tax depreciation can follow different rules.'],
    ['EBITDA (Earnings Before Interest, Taxes, Depreciation and Amortization)', 'An earnings measure before financing costs, taxes and two accounting charges. Businesses may report adjusted versions, so check what each one excludes.'],
    ['Equity', 'In accounting, the difference between assets and liabilities. In investing, equity means an ownership interest, such as shares.'],
    ['GAAP (Generally Accepted Accounting Principles)', 'The accounting principles an entity uses to prepare its financial statements. The applicable framework can vary by jurisdiction.'],
    ['Gross margin', 'Gross profit as a percentage of revenue. Gross profit is revenue minus the cost of goods or services sold.'],
    ['IFRS (International Financial Reporting Standards)', 'Accounting standards issued by the International Accounting Standards Board and used in many jurisdictions.'],
    ['Income statement (Profit and Loss or P&L)', 'A report that shows revenue, expenses and profit or loss over a period.'],
    ['Liabilities', 'Obligations a company owes, such as supplier bills, taxes payable and borrowings.'],
    ['Net income (net profit)', 'The profit left after subtracting expenses, interest and taxes from revenue for a period.'],
    ['Revenue', 'Amounts earned from ordinary activities such as selling goods or providing services, before subtracting related expenses.'],
    ['Working capital', 'Current assets minus current liabilities. It shows how short-term resources compare with short-term obligations.']
  ],
  'Corporate finance': [
    ['CapEx (Capital Expenditure)', 'Spending to acquire or improve long-lived assets such as equipment, property or software.'],
    ['Capital structure', 'The mix of debt and equity a business uses to fund itself.'],
    ['Dilution', 'A reduction in an existing investor’s percentage ownership when a company issues additional shares and that investor does not acquire a proportional share.'],
    ['Free cash flow (FCF)', 'Cash available after the spending needed to support the business. A common simplified measure subtracts capital expenditure from operating cash flow.'],
    ['IRR (Internal Rate of Return)', 'The discount rate that makes a project’s net present value equal to zero. Some cash-flow patterns can produce multiple rates or none.'],
    ['Leverage', 'The use of debt or other financing to increase exposure to an investment. It can amplify both gains and losses.'],
    ['M&A (Mergers and Acquisitions)', 'Transactions in which companies combine or one company buys another business or some of its assets.'],
    ['ROE (Return on Equity)', 'Net income expressed as a percentage of shareholders’ equity, often using average equity for the period.']
  ],
  'Valuation': [
    ['Adjusted EBITDA', 'EBITDA with additional items added back or removed, such as restructuring costs or gains on asset sales. Check which adjustments a company makes and whether it treats comparable items consistently.'],
    ['Asset-based valuation', 'Estimating equity value from the value of a company’s assets after subtracting its liabilities. A valuation may adjust book amounts to reflect market values.'],
    ['Book value of equity', 'The accounting value of shareholders’ equity on the balance sheet. It starts from reported assets minus reported liabilities.'],
    ['Comparable company analysis (Trading comps)', 'Estimating value using the multiples at which similar publicly traded companies trade. Check differences in growth, profitability, risk and accounting before applying a peer multiple.'],
    ['Control premium', 'The amount above a reference share price paid to gain control of a company, usually expressed as a percentage. An acquisition price can also reflect other factors, such as expected synergies.'],
    ['Cost of equity', 'The return shareholders require in exchange for bearing the risk of owning a company’s equity. Analysts use it to discount cash flows available to equity holders.'],
    ['DCF (Discounted Cash Flow)', 'A valuation method that discounts expected future cash flows to today. A business DCF often estimates cash flows year by year and adds the present value of a terminal value.'],
    ['Discount rate', 'The rate used to convert future cash flows to present value. Choose a rate that fits the risk and type of cash flows being valued.', 'At a 10% discount rate, 110 received in one year has a present value of 100.'],
    ['Dividend discount model (DDM)', 'An equity valuation method that discounts the dividends shareholders are expected to receive. A constant-growth version assumes dividends grow at a steady rate indefinitely.'],
    ['Enterprise value (EV)', 'An estimate of the value of a company’s operations to its capital providers. A common calculation starts with equity value, adds debt and subtracts excess cash, with further adjustments where relevant.'],
    ['Enterprise-to-equity value bridge', 'A reconciliation from enterprise value to the value attributable to shareholders. Subtract debt and other senior claims, add excess cash and other non-operating assets, and make any applicable adjustments.', 'An enterprise value of 100 million, less debt of 25 million and plus excess cash of 5 million, gives equity value of 80 million before further adjustments.'],
    ['Equity value', 'The value attributable to shareholders after accounting for debt and other claims senior to equity. For a listed company, market capitalization reflects the market value of its outstanding common shares.'],
    ['EV/EBITDA multiple', 'Enterprise value divided by earnings before interest, taxes, depreciation and amortization. It compares operating value with an operating earnings measure.', 'An enterprise value of 80 million and EBITDA of 10 million give an EV/EBITDA multiple of 8×.'],
    ['EV/Revenue multiple (EV/Sales)', 'Enterprise value divided by revenue. Compare businesses with similar margins or growth prospects, since the multiple alone gives no measure of profitability.'],
    ['Exit multiple', 'A multiple applied to a projected metric at the end of a forecast, often to estimate terminal value.', 'Applying an exit multiple of 8× to forecast EBITDA of 10 million gives a terminal enterprise value of 80 million at the end of that forecast.'],
    ['FCFE (Free Cash Flow to Equity)', 'Cash flow available to shareholders after operating costs, taxes, required investment and net debt cash flows. Discounting it at the cost of equity estimates equity value.'],
    ['FCFF (Free Cash Flow to the Firm)', 'Cash flow from operations after tax and required investment, before financing flows such as debt interest and principal repayments. Discounting it at WACC estimates the value of operations.'],
    ['Forward multiple', 'A valuation multiple calculated using expected financial results, such as next year’s EBITDA or earnings. Its usefulness depends on the quality of the forecasts.'],
    ['Gordon growth model (Perpetuity growth)', 'A way to value a cash flow expected to grow at a constant rate indefinitely. Divide next period’s cash flow by the discount rate minus the growth rate. The growth rate must be below the discount rate.', 'With next year’s cash flow of 5 million, a 10% discount rate and 2% growth, the value is 62.5 million.'],
    ['Implied share price', 'Estimated common equity value divided by the relevant share count. Use a diluted share count where the valuation accounts for dilutive securities.', 'An equity value of 80 million divided by 20 million shares gives an implied price of 4 per share.'],
    ['Intrinsic value', 'An estimate of what a business or security is worth based on its expected financial performance and risk. Different assumptions can produce different estimates.'],
    ['Liquidation value', 'The expected proceeds from selling assets and paying liabilities as a business winds down. The estimate depends on selling costs and whether assets can be sold in an orderly process.'],
    ['NPV (Net Present Value)', 'The value today of expected cash inflows minus the value today of expected cash outflows, using a chosen discount rate.'],
    ['P/B ratio (Price-to-Book)', 'Market price per share divided by book value per share. Inconsistent accounting or a negative book value can make comparisons less useful.'],
    ['P/E ratio (Price-to-Earnings)', 'A share price divided by earnings per share. Use consistent periods and check whether earnings are historical or forecast.', 'A share price of 40 divided by earnings of 4 per share gives a P/E of 10×.'],
    ['Precedent transaction analysis (Transaction comps)', 'Estimating value using prices paid in past acquisitions of comparable businesses. Consider deal timing, control premiums, synergies and market conditions.'],
    ['Sensitivity analysis', 'Checking how a valuation changes when one or more assumptions change.', 'A DCF sensitivity table can show how value moves across different discount rates and long-term growth rates.'],
    ['Terminal value', 'The value at the end of a forecast of the cash flows expected beyond that point. In a DCF, discount terminal value back to the valuation date.'],
    ['Trailing multiple', 'A valuation multiple based on historical financial results, often the last twelve months (LTM).'],
    ['WACC (Weighted Average Cost of Capital)', 'A company’s estimated blended cost of financing, weighted by its mix of debt and equity. Analysts often use it to discount cash flows available to all capital providers.']
  ],
  'Banking and credit': [
    ['APY (Annual Percentage Yield)', 'The yearly return on a deposit after taking account of compounding.'],
    ['Basis point (bp)', 'One hundredth of a percentage point.', 'A rate increase from 4.00% to 4.25% is an increase of 25 basis points.'],
    ['Collateral', 'An asset pledged to secure an obligation. A lender may have rights over it if the borrower fails to repay.'],
    ['Covenant', 'A condition in a loan or bond agreement, such as a requirement to maintain a financial ratio or a limit on taking on more debt.'],
    ['Credit spread', 'The difference between the yield on a debt security and that of a benchmark with a comparable maturity, usually quoted in basis points.'],
    ['Default', 'Failure to meet a financial obligation or another condition specified in an agreement.'],
    ['Fixed and variable rates', 'A fixed rate stays the same for a specified period. A variable rate may change under the terms of the agreement.'],
    ['Loan-to-value ratio (LTV)', 'The loan amount divided by the assessed value of the property or asset securing it.', 'A loan of 180,000 against property worth 240,000 has an LTV of 75%.'],
    ['Net interest margin (NIM)', 'A bank’s interest income minus its interest expense, expressed as a share of its average interest-earning assets.'],
    ['Refinancing', 'Replacing existing debt with a new loan or financing agreement, often with a different rate, repayment period or lender.']
  ],
  'Investing and markets': [
    ['Asset allocation', 'How a portfolio is divided among different kinds of investments, such as stocks, bonds and cash.'],
    ['Bid–ask spread', 'The gap between the highest price a buyer is offering and the lowest price a seller is asking.'],
    ['Bond', 'A debt security through which an investor lends to a government, company or other issuer. The terms specify when payment is due.'],
    ['Coupon', 'The stated interest payment on a bond, or its rate expressed as a percentage of the bond’s face value.'],
    ['Derivative', 'A contract whose value depends on an underlying asset, rate, index or event. Futures, options and swaps are common examples.'],
    ['Diversification', 'Spreading exposure across different investments so a single holding or sector has less influence on the overall portfolio.'],
    ['Duration', 'A measure related to the timing of bond cash flows. Modified duration estimates how much a bond’s price changes when its yield moves.'],
    ['ETF (Exchange-Traded Fund)', 'A fund whose shares trade on an exchange. Each share represents a stake in the fund’s portfolio.'],
    ['Foreign exchange (FX)', 'The market and process of exchanging one currency for another.'],
    ['Index fund', 'A fund designed to track the performance of a market index, such as a basket of stocks or bonds.'],
    ['IPO (Initial Public Offering)', 'The first time a company offers its shares to the public.'],
    ['Market capitalization', 'A listed company’s share price multiplied by its number of outstanding shares.'],
    ['Maturity', 'The date on which a debt instrument’s principal is scheduled to be repaid.'],
    ['Mutual fund', 'An investment fund that pools money from multiple investors to buy a portfolio of assets. Shares typically transact at the fund’s calculated net asset value.'],
    ['NAV (Net Asset Value)', 'The value of a fund’s assets minus its liabilities. Per-share NAV divides that amount by the number of shares outstanding.'],
    ['Option', 'A contract that gives its holder the right to buy or sell an underlying asset at a specified price under the contract’s terms.'],
    ['Short selling', 'Selling an asset you do not own, generally by borrowing it, with the aim of buying it back later. A rising price can cause losses.'],
    ['Yield', 'Income from an investment expressed as a percentage of its price or value. The exact calculation depends on the type of yield.']
  ],
  'Risk, insurance and compliance': [
    ['AML (Anti-Money Laundering)', 'Rules and controls designed to detect and deter attempts to disguise the proceeds of crime.'],
    ['Counterparty risk', 'The risk that the other party in a financial transaction fails to meet its obligations.'],
    ['Credit risk', 'The possibility of financial loss because a borrower or other obligor cannot or does not pay as agreed.'],
    ['Deductible (insurance excess)', 'The portion of a covered loss the policyholder pays before or alongside the insurer’s payment, as the policy specifies.'],
    ['Hedging', 'Taking a position intended to reduce the impact of an existing exposure, such as changes in interest rates or exchange rates.'],
    ['KYC (Know Your Customer)', 'Checks financial firms use to identify customers, understand relevant risks and meet compliance obligations.'],
    ['Liquidity risk', 'The risk of being unable to sell an asset promptly at a reasonable price or to raise cash in time to meet obligations.'],
    ['Market risk', 'The possibility of loss from changes in market prices, interest rates, exchange rates or other market factors.'],
    ['Operational risk', 'The risk of loss from failed systems, processes or people, or from external events.'],
    ['Premium (insurance)', 'The amount you pay for insurance coverage.'],
    ['Reinsurance', 'Insurance that an insurer buys to transfer a portion of its risk to another insurer.'],
    ['Volatility', 'A measure of how much prices or returns vary over time.']
  ],
  'Tax basics': [
    ['Double taxation (dual taxation)', 'When two countries tax the same income. A double taxation agreement or local tax relief rules may reduce or eliminate the overlap, depending on the countries, income type and eligibility.', 'If you earn income abroad and your country of residence also taxes it, you may qualify for a credit for foreign tax paid or an exemption. Check the relevant treaty and local rules.', 'https://www.gov.uk/tax-foreign-income/taxed-twice'],
    ['Double taxation agreement (DTA)', 'A treaty between two countries that sets out how income may be taxed across their borders and how double taxation may be relieved. The treatment varies by treaty and type of income.', '', 'https://www.gov.uk/tax-foreign-income/taxed-twice'],
    ['Capital gain', 'The profit you make when you dispose of an asset, such as shares or property, for more than its cost after applicable adjustments.', 'If shares cost you 1,000 and you sell them for 1,300, the gain is 300 before any adjustments.'],
    ['Effective tax rate', 'The share of income that goes toward tax overall. TaxHub divides the taxes and contributions included in the estimate by gross annual income.', 'If the calculator includes 6,000 of tax on gross pay of 50,000, the effective rate is 12%.'],
    ['GST (Goods and Services Tax)', 'A consumption tax applied to many goods and services. Countries such as India and Australia use the name GST.'],
    ['Income tax', 'A tax on income such as wages, business profits or investment income. The income covered and the rates vary by country.'],
    ['Marginal tax rate', 'The income tax rate that applies to the next unit of taxable income under the applicable bracket.', 'If your next 100 of taxable income falls in a 20% bracket, it adds 20 of income tax before any changes to credits or other charges.'],
    ['Progressive tax', 'A system in which higher portions of taxable income can be taxed at higher rates.'],
    ['Sales tax', 'A tax charged on eligible purchases. In the US, state and local governments generally set sales taxes.'],
    ['Tax bracket (tax band or slab)', 'A range of taxable income to which a particular tax rate applies.', 'If a higher bracket starts above 50,000, only the part above 50,000 enters that bracket.'],
    ['Tax residence', 'A status under a country’s tax rules that helps determine which income it can tax. It can depend on how long you stay, where you live, or other ties.'],
    ['Taxable income', 'The amount to which income tax rules apply after taking account of allowable deductions or exemptions.'],
    ['VAT (Value Added Tax)', 'A consumption tax collected at stages of producing and selling goods or services. The final consumer generally pays it as part of the purchase price.']
  ],
  'Pay and work': [
    ['IR35 (off-payroll working rules)', 'UK rules that determine how tax applies when someone works for a client through an intermediary, such as their own limited company. Status is assessed for each engagement based on the contract and how the work is carried out.', '', ir35Sources.overview],
    ['Inside IR35', 'The engagement is treated as employment for tax. Where the client is responsible for applying the rules, the deemed employer generally deducts Income Tax and employee National Insurance. If the intermediary is responsible, it may need to calculate a deemed employment payment.', 'For a public-sector engagement found to be inside IR35, the agency paying the contractor’s company may make those payroll deductions before paying the company.', ir35Sources.medium],
    ['Outside IR35', 'The engagement does not require employment tax treatment under the off-payroll working rules. The intermediary generally receives the agreed fee without off-payroll PAYE deductions and remains responsible for its own tax obligations.', 'A limited company receiving contract fees still accounts for its profits and any Corporation Tax. Salary and dividends the owner takes out have their own tax rules.', ir35Sources.withdrawals],
    ['Umbrella company', 'A business that normally employs temporary workers supplied to a client through a recruitment agency. It runs payroll and deducts Income Tax and employee National Insurance through PAYE.', 'The assignment rate paid to the umbrella includes employment costs. Use the gross pay on your payslip or reconciliation statement when estimating your personal tax.', ir35Sources.umbrella],
    ['Personal service company (PSC)', 'A company through which an individual supplies their services to clients. It can act as an intermediary under the UK off-payroll working rules.'],
    ['Status Determination Statement (SDS)', 'A UK client’s written conclusion and reasons for an engagement’s employment status for tax, where the client is responsible for the off-payroll determination.'],
    ['401(k)', 'A US workplace retirement plan. Eligible pre-tax contributions to a traditional 401(k) generally reduce current federal taxable wages, while Social Security and Medicare still apply.'],
    ['Gross pay (gross salary)', 'Your employment pay before tax, payroll deductions and retirement contributions are taken out.', 'Use gross pay as the starting amount in TaxHub’s salary calculator.'],
    ['National Insurance (NI)', 'UK contributions that help fund state benefits including the State Pension. The rules differ for employees and self-employed people.'],
    ['Net pay (take-home pay)', 'The cash you receive after taxes and other payroll deductions are taken out of your gross pay.'],
    ['PAYE (Pay As You Earn)', 'The UK system employers use to collect Income Tax and employee National Insurance through payroll.'],
    ['PAYG withholding (Pay As You Go)', 'An Australian system for withholding tax from wages and some other payments before paying the recipient.'],
    ['Payroll withholding', 'Money an employer takes out of pay and sends to a tax authority during the year. It generally counts toward the employee’s tax bill.'],
    ['Salary sacrifice', 'An agreement to exchange part of your cash pay for an employer benefit, such as a workplace pension contribution. The tax treatment depends on the country and benefit.'],
    ['Self-employed', 'Working for yourself and earning income from your own business or trade. The exact classification depends on local rules and your working arrangement.'],
    ['Sole trader (sole proprietor)', 'Someone who runs a business as an individual. The owner generally reports the business profit on their own tax return.'],
    ['Superannuation (super)', 'Australia’s retirement savings system. Employers generally make contributions for eligible workers, and individuals may also contribute.'],
    ['TDS (Tax Deducted at Source)', 'In India, tax a payer deducts from certain payments, such as salary, and sends to the government. The recipient can generally claim credit for that tax when filing.']
  ],
  'Deductions and filing': [
    ['Advance tax', 'Tax paid in instalments during the year on income you expect to earn. The rules determine when payments are required.'],
    ['Adjusted gross income (AGI)', 'A US federal tax figure calculated by subtracting certain adjustments from gross income. It helps determine eligibility for some deductions and credits.'],
    ['Cess', 'In India, an additional charge collected for a stated purpose. Health and Education Cess is calculated on income tax plus any applicable surcharge.'],
    ['Deduction', 'An eligible amount you can subtract from income when calculating income tax.', 'A 1,000 deduction at a 20% marginal rate can reduce tax by 200 if the whole deduction falls in that bracket.'],
    ['Filing status', 'A category used on a US tax return, such as single or married filing jointly. It affects the tax brackets, deductions and credits that may apply.'],
    ['HRA (House Rent Allowance)', 'A salary component some Indian employers pay toward housing costs. An eligible employee may receive an exemption under the old tax regime.'],
    ['Itemized deductions', 'Eligible expenses you list individually on a US tax return if you choose to itemize. They replace the standard deduction for that federal return.'],
    ['Marginal relief', 'A rule that limits a sudden increase in tax when income moves just above a threshold. India uses marginal relief in some rebate and surcharge calculations.'],
    ['Personal Allowance', 'An amount of income many UK taxpayers can receive before paying Income Tax. Eligibility and the amount can depend on income and circumstances.'],
    ['Standard deduction', 'A deduction set by tax rules for eligible filers. The amount and how it applies vary by country.'],
    ['Surcharge', 'An extra tax charge triggered by specified conditions. In India, certain income levels can trigger a surcharge on income tax.'],
    ['Tax credit (tax offset)', 'An amount that reduces tax directly. Some credits can produce a refund if they exceed the tax owed.', 'A 200 credit reduces a 1,000 tax bill to 800, assuming you can use the full credit.'],
    ['Tax liability', 'The total tax you owe under the tax rules for a period, before subtracting payments already made toward that bill.'],
    ['Tax rebate', 'A reduction in tax under a specific rule. In some contexts the term also refers to money returned to a taxpayer.'],
    ['Tax refund', 'Money returned when payments and applicable refundable credits exceed the amount owed.'],
    ['Tax regime', 'A set of rules for calculating tax, including rates and permitted deductions. India’s old and new regimes use different combinations of rates and reliefs.'],
    ['Tax return (ITR)', 'A form that reports income, deductions, credits and other tax information. India uses the abbreviation ITR for Income Tax Return.'],
    ['Tax year (financial year)', 'The period over which income and tax are measured. Start and end dates vary by country and sometimes by taxpayer.']
  ],
  'Saving and borrowing': [
    ['APR (Annual Percentage Rate)', 'A yearly measure of borrowing cost that includes interest and certain fees. Use it to compare similar loans.'],
    ['Compound interest', 'Interest calculated on the original amount and on previously added interest.', 'At 5% per year, savings of 1,000 become 1,050 after one year and 1,102.50 after two years, before any fees or tax.'],
    ['Credit score', 'A number based on information in your credit history that lenders may use to assess the likelihood of repayment.'],
    ['Dividend', 'A payment a company may make to its shareholders. Dividends can have different tax rules from wages or interest.'],
    ['Emergency fund', 'Money set aside to cover unexpected bills or a loss of income.'],
    ['Inflation', 'A broad rise in prices over time that reduces what the same amount of money can buy.'],
    ['ISA (Individual Savings Account)', 'A UK account that generally protects eligible savings interest, investment income and capital gains from UK tax.'],
    ['Liquidity', 'How easily something can be turned into cash without a significant loss in value.'],
    ['Mortgage', 'A loan secured by property. The lender may take action against the property if the borrower does not repay as agreed.'],
    ['NPS (National Pension System)', 'An Indian retirement savings system. Tax treatment depends on who contributes and which tax regime applies.'],
    ['Principal', 'The amount originally borrowed or invested. For a loan, it can also mean the unpaid balance excluding interest and fees.']
  ]
};

const glossaryTerms = Object.entries(glossaryGroups).flatMap(([group, entries]) =>
  entries.map(([term, definition, example, source]) => ({group, term, definition, example, source}))
).sort((a,b) => a.term.localeCompare(b.term));

function renderGlossary(initialTopic, initialQuery = '') {
  const valuation = initialTopic === 'valuation';
  main.innerHTML = heading('Financial glossary','Look up terms used across the finance industry, from financial statements and valuation to investing, banking, risk and tax.',
    valuation ? '<a class="secondary" href="#glossary">Browse all topics</a>' : '<a class="secondary" href="#glossary/valuation">Browse valuation terms</a>') +
    `<section class="panel glossary-controls" aria-label="Filter glossary">
      <label>Search terms<input id="glossary-query" type="search" maxlength="${searchInputLimit}" placeholder="Try EBITDA, ETF or working capital"></label>
      <label>Topic<select id="glossary-topic"><option value="">All topics</option>${Object.keys(glossaryGroups).map(group => `<option>${group}</option>`).join('')}</select></label>
    </section>
    <p id="glossary-count" class="description list-page-status" role="status" tabindex="-1"></p>
    <div id="glossary-results" class="grid"></div>
    <div id="glossary-pagination"></div>
    <section class="panel directory"><h2>Further reading</h2><div class="actions source-row">
      ${ext('CFPB financial glossary','https://www.consumerfinance.gov/consumer-tools/educator-tools/youth-financial-education/glossary/')}
      ${ext('Investor.gov investing glossary','https://www.investor.gov/introduction-investing/investing-basics/glossary')}
      ${ext('SEC guide to financial statements','https://www.sec.gov/about/reports-publications/beginners-guide-financial-statements')}
      ${ext('CFI valuation glossary','https://corporatefinanceinstitute.com/resources/valuation/business-valuation-glossary/')}
      ${ext('CFA Institute valuation multiples','https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/market-based-valuation-price-enterprise-value-multiples')}
      ${ext('NYU Stern valuation methods','https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm')}
      ${ext('BIS financial infrastructure principles','https://www.bis.org/committees/cpmi/pfmi/overview')}
      ${ext('IRS credits and deductions','https://www.irs.gov/credits-and-deductions-for-individuals')}
      ${ext('HMRC income tax rates and allowances','https://www.gov.uk/income-tax-rates')}
      ${ext('India Income Tax Department abbreviations','https://www.incometax.gov.in/iec/foportal/help/all-topics/abbreviations')}
    </div></section>`;

  const input = main.querySelector('#glossary-query');
  const topic = main.querySelector('#glossary-topic');
  if (valuation) topic.value = 'Valuation';
  if (initialTopic === 'search') input.value = initialQuery.slice(0,searchInputLimit);
  const count = main.querySelector('#glossary-count');
  const results = main.querySelector('#glossary-results');
  const pagination = main.querySelector('#glossary-pagination');
  let page = 1;
  let pageSize = listPageSizes[0];
  function showTerms() {
    const words = normalizeSearchQuery(input.value).split(/\s+/).filter(Boolean);
    const terms = glossaryTerms.filter(entry => {
      if (topic.value && entry.group !== topic.value) return false;
      const title = typeof translatedSearchText === 'function' ? translatedSearchText(entry.term) : entry.term;
      const definition = typeof translatedSearchText === 'function' ? translatedSearchText(entry.definition) : entry.definition;
      const content = normalize(`${title} ${definition}${entry.term.startsWith('IR35') ? ' ir65' : ''}`);
      return words.every(word => content.includes(word));
    });
    const pageCount = Math.max(1, Math.ceil(terms.length / pageSize));
    const start = (page - 1) * pageSize;
    const visible = terms.slice(start,start + pageSize);
    count.textContent = terms.length > 1 ? `Showing ${start + 1}–${start + visible.length} of ${terms.length} terms · Page ${page} of ${pageCount}` : `${terms.length} ${terms.length === 1 ? 'term' : 'terms'}`;
    results.innerHTML = visible.length ? visible.map(({group,term,definition,example,source}) => `<article class="card glossary-entry">
      <span class="savings-audience">${group}</span><h3>${term}</h3><p>${definition}</p>
      ${example ? `<p class="glossary-example"><strong>Example</strong> ${example}</p>` : ''}
      ${source ? `<div class="actions source-row">${ir35Link()}${ext('HMRC guidance',source)}</div>` : ''}
    </article>`).join('') : `<div class="empty glossary-empty"><h3>No matching terms</h3><p>Try a shorter search or choose another topic.</p><button class="secondary" id="glossary-reset">Clear filters</button></div>`;
    pagination.innerHTML = terms.length ? listPagination({page,pageSize,pageCount,key:'glossary',itemLabel:'Terms',navLabel:'Glossary pages'}) : '';
  }
  function resetPage() {
    page = 1;
    showTerms();
  }
  input.addEventListener('input', resetPage);
  topic.addEventListener('change', resetPage);
  pagination.addEventListener('click', event => {
    const button = event.target.closest('button[data-glossary-page]');
    if (!button || button.disabled) return;
    page = Number(button.dataset.glossaryPage);
    showTerms();
    count.focus();
  });
  pagination.addEventListener('change', event => {
    if (event.target.id !== 'glossary-page-size') return;
    pageSize = Number(event.target.value);
    resetPage();
    count.focus();
  });
  results.addEventListener('click', event => {
    if (event.target.id !== 'glossary-reset') return;
    input.value = '';
    topic.value = '';
    resetPage();
    input.focus();
  });
  showTerms();
}
