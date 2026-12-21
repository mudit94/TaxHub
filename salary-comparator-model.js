// All tax and pay amounts are local-currency annual amounts except the entered gross and manual pay.
// The comparison layer applies currency conversion and living costs after this calculation.
function salaryComparatorEstimate(input) {
  const country = countries.find(item => item.code === input.code);
  const currency = country?.currency;
  const annualMultiplier = input.frequency === 'monthly' ? 12 : 1;
  const grossAnnual = Number(input.gross) * annualMultiplier;
  const mode = input.mode === 'manual' ? 'manual' : 'automatic';
  const base = {currency,grossAnnual,grossMonthly:grossAnnual/12,mode};
  const unavailable = reason => ({...base,available:false,reason});
  if (!country || input.gross === '' || input.gross == null || !Number.isFinite(grossAnnual) || grossAnnual < 0) {
    return unavailable('Enter a valid gross income and country.');
  }
  const model = taxModels[country.code];
  const preset = model ? null : localTaxPreset(country);
  const year = model?.year || preset?.year || '';
  if (mode === 'manual') {
    const netAnnual = Number(input.manualTakeHome) * annualMultiplier;
    if (input.manualTakeHome === '' || input.manualTakeHome == null || !Number.isFinite(netAnnual) || netAnnual < 0 || netAnnual > grossAnnual) {
      return unavailable('Enter take-home pay between zero and gross income, in the selected income frequency.');
    }
    return {...base,available:true,year,netAnnual,netMonthly:netAnnual/12,incomeTax:null,contribution:null,
      annualExpenses:null,pension:null,otherPayrollDeductions:null,sources:[],sourceInfo:{kind:'manual',label:'Entered take-home pay',year,scope:'Uses the take-home figure you supplied.'},
      scope:'The entered take-home amount should already exclude all taxes, payroll deductions and business expenses. Gross less net is the difference between the two entered pay figures.'};
  }

  const employment = input.employment || 'employee';
  const selfEmployed = employment === 'self';
  const contract = country.code === 'GB' ? ukContractProfiles[employment] : null;
  if (!['employee','self'].includes(employment) && !contract) return unavailable('Choose a supported employment type for this country.');
  if (employment === 'outside' && !input.outsideSalaryConfirmed) {
    return unavailable('Confirm that the entered gross amount is personal PAYE salary, or enter your expected take-home pay directly.');
  }
  const amount = key => Number(input[key] ?? 0);
  const expenses = selfEmployed || country.code === 'AU' ? amount('expenses') : 0;
  const pension = amount('pension');
  const additionalPayroll = amount('otherPayrollDeductions');
  const extraDeductions = amount('extraDeductions');
  const indiaDeductions = amount('indiaDeductions');
  const indiaNpsSalary = amount('indiaNpsSalary');
  const itemized = amount('itemized');
  const deductions = [expenses,pension,additionalPayroll,extraDeductions,indiaDeductions,indiaNpsSalary,itemized];
  if (deductions.some(value => !Number.isFinite(value) || value < 0) || expenses > grossAnnual || pension > grossAnnual) {
    return unavailable('Enter valid, nonnegative deductions and costs. Business expenses and pension amounts cannot exceed gross income.');
  }
  if (country.code === 'IN' && !selfEmployed && pension > 0 && (indiaNpsSalary <= 0 || indiaNpsSalary > grossAnnual)) {
    return unavailable('Employer NPS requires an eligible annual salary greater than zero and no higher than gross salary.');
  }
  // Only countries whose existing tax models use pension inputs receive a tax deduction for it.
  const modelPension = !selfEmployed && !contract && ['GB','US','IN'].includes(country.code) ? pension : 0;
  const taxInputs = {gross:grossAnnual,expenses,selfEmployed,region:input.region || 'rest',
    filingStatus:input.filingStatus || 'single',itemized,regime:input.regime || 'new',ageGroup:input.ageGroup || 'under60',
    indiaDeductions,indiaNpsSalary,indiaGovernmentEmployer:Boolean(input.indiaGovernmentEmployer),
    standardWorkDeduction:country.code === 'AU' && !selfEmployed && input.standardWorkDeduction !== false,
    pension:modelPension,tradingAllowance:selfEmployed && Boolean(input.tradingAllowance),extraDeductions};
  let estimate;
  let scope;
  let sources;
  let sourceInfo;
  if (model) {
    estimate = model.calculate(taxInputs);
    scope = model.limits;
    sources = model.sources;
    sourceInfo = taxSourceInfo(model,null);
  } else {
    if (!preset.bands.length || (selfEmployed && preset.salaryOnly)) {
      return unavailable('No applicable tax model is available for this employment type. Enter the expected take-home pay manually.');
    }
    const bands = parseLocalTaxBands(formatLocalTaxBands(preset.bands));
    const defaults = localReliefDefaults(country.code,preset.year,preset.currency,taxInputs);
    const usedExpenses = Math.max(expenses,defaults.standard || 0);
    const totalAllowances = (defaults.allowance || 0)+extraDeductions;
    const credits = localReliefDefaults(country.code,preset.year,preset.currency,{...taxInputs,allowanceOverride:totalAllowances}).credits || 0;
    estimate = calculateLocalTax(grossAnnual,usedExpenses,totalAllowances,credits,bands);
    scope = `Income tax only. Social insurance, special regimes and unentered reliefs are outside this estimate. ${preset.note || ''} ${defaults.rule?.note || ''}`;
    sources = [...(preset.source ? [[preset.verified ? 'Tax schedule' : preset.sourceTitle || 'Published schedule',preset.source]] : []),...(defaults.rule?.sources || [])];
    sourceInfo = taxSourceInfo(null,preset);
  }
  if (contract) {
    scope += ` ${contract.input} ${contract.scope}`;
    sources = [...sources,['UK off-payroll working rules',ir35Sources.overview]];
    if (employment === 'umbrella') sources.push(['HMRC umbrella pay calculation',ir35Sources.umbrellaPay]);
    if (employment === 'outside') sources.push(['Taking money out of a limited company',ir35Sources.withdrawals]);
  }
  if (pension && !modelPension) scope += ' The entered pension reduces cash pay without an additional modeled tax deduction.';
  if (additionalPayroll) scope += ' Additional payroll deductions reduce cash pay without a further modeled tax deduction.';
  const {incomeTax,contribution,taxable} = estimate;
  const netAnnual = grossAnnual - expenses - pension - additionalPayroll - incomeTax - contribution;
  if (![incomeTax,contribution,netAnnual].every(Number.isFinite)) {
    return unavailable('This estimate could not be calculated with the supplied inputs. Enter expected take-home pay manually.');
  }
  return {...base,available:true,year,netAnnual,netMonthly:netAnnual/12,incomeTax,contribution,taxable,
    annualExpenses:expenses,pension,otherPayrollDeductions:additionalPayroll,scope,sources,sourceInfo};
}
