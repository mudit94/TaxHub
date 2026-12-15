const ir35Sources = {
  overview: 'https://www.gov.uk/guidance/understanding-off-payroll-working-ir35',
  cest: 'https://www.gov.uk/guidance/check-employment-status-for-tax',
  medium: 'https://www.gov.uk/guidance/off-payroll-working-for-intermediaries-and-contractors-providing-services-to-the-public-sector-or-medium-and-large-clients-in-the-private-sector',
  small: 'https://www.gov.uk/guidance/off-payroll-working-for-intermediaries-and-contractors-providing-services-to-small-clients-in-the-private-sector',
  deemed: 'https://www.gov.uk/guidance/how-to-calculate-the-deemed-employment-payment',
  umbrella: 'https://www.gov.uk/guidance/working-through-an-umbrella-company',
  umbrellaPay: 'https://www.gov.uk/guidance/work-out-pay-from-an-umbrella-company',
  company: 'https://www.gov.uk/prepare-file-annual-accounts-for-limited-company',
  withdrawals: 'https://www.gov.uk/running-a-limited-company/taking-money-out-of-a-limited-company',
  overseas: 'https://www.gov.uk/guidance/off-payroll-working-for-clients#when-a-client-is-overseas'
};
const ukContractProfiles = {
  inside: {
    label: 'Inside IR35 through an intermediary',
    gross: 'Gross pay subject to PAYE',
    input: 'Enter the gross amount subject to PAYE for this engagement, before Income Tax and employee National Insurance. Use the amount confirmed by the fee-payer or your intermediary.',
    scope: 'This estimates Income Tax and employee National Insurance on known taxable pay. Your intermediary must first work out any deemed employment payment where it is responsible for applying the rules.'
  },
  outside: {
    label: 'Outside IR35 through a limited company',
    gross: 'Gross PAYE salary from your company',
    input: 'Enter only the PAYE salary your company pays you. Use your payroll figure, excluding company invoices, turnover and dividends.',
    scope: 'This is a salary-only estimate. Company profit, Corporation Tax, employer National Insurance, dividends and total contract take-home require a separate company calculation.'
  },
  umbrella: {
    label: 'Umbrella company employee',
    gross: 'Gross umbrella payslip pay',
    input: 'Enter gross pay from your payslip or umbrella reconciliation, before employee deductions. Use HMRC’s umbrella tool if you only know the advertised assignment rate.',
    scope: 'Umbrella employees are generally paid through ordinary PAYE. The umbrella assignment rate includes employment costs and differs from gross payslip pay.'
  }
};

function ukContractOptions() {
  return Object.entries(ukContractProfiles).map(([id,profile]) => `<option value="${id}">${profile.label}</option>`).join('');
}
function ir35Link() {
  return `<a class="text-link" href="#ir35">UK contractor guide (IR35) ${icon('arrow')}</a>`;
}
const ir35Topics = [
    ['Inside IR35', 'Where the off-payroll rules treat the engagement as employment for tax, the deemed employer normally deducts Income Tax and employee National Insurance. For a small private or voluntary-sector client, your intermediary generally makes the determination and calculates any deemed employment payment.', 'Fee-payer and intermediary guidance',ir35Sources.medium],
    ['Outside IR35', 'The intermediary generally receives fees without off-payroll PAYE deductions. A limited company still handles its own accounts, Corporation Tax and payroll where applicable. Your personal salary and any dividends follow separate rules.', 'Taking money out of a limited company',ir35Sources.withdrawals],
    ['Umbrella and sole trader work', 'An umbrella company normally employs you and operates PAYE. A sole trader who contracts directly has a separate employment-status question. IR35 specifically concerns working through an intermediary.', 'Working through an umbrella company',ir35Sources.umbrella],
    ['Confirm status for each engagement', 'Public-sector and medium or large private or voluntary-sector clients generally determine status and issue a Status Determination Statement (SDS). A small private or voluntary-sector client or an overseas client with no UK connection can shift responsibility to your intermediary. Review the contract and how the work is actually carried out.', 'HMRC Check Employment Status for Tax',ir35Sources.cest]
];

function renderIR35() {
  main.innerHTML = heading('UK contractors and IR35','Understand the UK off-payroll working rules, who decides your status, and how to use the right pay figures.', calculatorLink('GB')) +
    `<div class="detail-grid">${ir35Topics.map(([title,description,label,url]) => `<article class="panel"><h3>${title}</h3><p>${description}</p><p class="source-row">${ext(label,url)}</p></article>`).join('')}</div>
    <section class="panel directory"><h2>Plan for your engagement</h2><div class="actions source-row">
    <a class="secondary" href="#filing/GB">Filing checklist</a><a class="secondary" href="#deadlines/GB">Deadlines</a>
    <a class="secondary" href="#savings/GB">Tax savings</a><a class="secondary" href="#moving/GB">Moving abroad</a>
    <a class="secondary" href="#quotes/GB">Compare accountant quotes</a></div>
    <div class="actions source-row">${ext('HMRC off-payroll overview',ir35Sources.overview)}${ext('Small-client rules',ir35Sources.small)}${ext('Company filing deadlines',ir35Sources.company)}</div></section>`;
}
