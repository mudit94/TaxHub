// Ordinary resident, single-filer defaults for the indicated income year.
// A missing rule means a default has not been verified, not that relief is unavailable.
const localTaxReliefs = {
  MY:{year:'2026', allowance:9000, credit:({taxable}) => taxable <= 35000 ? 400 : 0,
    note:'Automatic individual relief of RM9,000 and the resident rebate when chargeable income is RM35,000 or less. Other reliefs depend on actual eligibility.',
    sources:[['HASiL 2026 individual reliefs','https://www.hasil.gov.my/wp-content/uploads/Pelepasan-Cukai-TT2026.pdf'],['HASiL resident rebates','https://www.hasil.gov.my/individu/rebat/']]},
  JP:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : japanSalaryDeduction(gross),
    allowance:({net}) => net <= 4890000 ? 1040000 : net <= 6550000 ? 670000 : net <= 23500000 ? 620000 : net <= 24000000 ? 480000 : net <= 24500000 ? 320000 : net <= 25000000 ? 160000 : 0,
    note:'Ordinary Japanese national basic deduction and employee salary deduction. Other income, special deductions and local resident tax are excluded.',
    sources:[['NTA salary deductions','https://www.nta.go.jp/english/taxes/individual/12012.htm'],['NTA 2026 basic deductions','https://www.nta.go.jp/publication/pamph/koho/kurashi/pdf/01.pdf']]},
  FR:{year:'2025 (2026 assessment)', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,Math.max(509,Math.min(14555,gross*.1))),
    note:'The employee 10% work-expense deduction is an alternative to actual eligible expenses. Self-employed business regimes differ.',
    sources:[['French tax authority work-expense deduction','https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2026/aides/frais.htm']]},
  VN:{year:'2026', allowance:({selfEmployed}) => selfEmployed ? 0 : 186000000,
    note:'Resident salary personal deduction of VND 15.5 million per month. Dependant and business-income rules are separate.',
    sources:[['Vietnam Personal Income Tax Law 109/2025','https://pbgdpl.angiang.gov.vn/Lists/QuanLyVanBan/Attachments/810/luat109-2025.pdf']]},
  LV:{year:'2026', allowance:6600,
    note:'Basic annual non-taxable minimum for ordinary working-age residents. Pensioners and dependants have different reliefs.',
    sources:[['Latvian State Revenue Service basic exemption','https://www.vid.gov.lv/lv/neapliekamais-minimums']]},
  SK:{year:'2026', allowance:({net}) => net <= 26083.13 ? 5966.73 : Math.max(0,14661.11-net/3),
    note:'Active-income personal allowance tapers as the tax base rises. Special self-employed rates and spouse relief are separate.',
    sources:[['Slovak Financial Administration 2026 allowance','https://podpora.financnasprava.sk/214187-Nezdanite%C4%BEn%C3%A1-%C4%8Das%C5%A5-z%C3%A1kladu-dane-na-da%C5%88ovn%C3%ADka-za-rok-2026?r=1']]},
  KZ:{year:'2026', allowance:({selfEmployed}) => selfEmployed ? 0 : 1557000,
    note:'Employee basic deduction of 30 monthly calculation indices per month, assuming twelve months and one employer. Entrepreneur regimes differ.',
    sources:[['Kazakhstan State Revenue Committee deduction','https://www.gov.kz/org/kgd-pavlodar/press/news/details/1349527?lang=en']]},
  PS:{year:'2026', allowance:36000,
    note:'Annual individual exemption in the published income tax amendment.',
    sources:[['Palestinian income tax law amendment','https://mjr.ogb.gov.ps/Decrees/Download/?p=ca8ea5b3-c5e6-4871-b6f6-f36ae64083cc.pdf']]},
  NL:{year:'2026', credit:({gross,taxable,selfEmployed}) => {
    const general = Math.max(0,3115-Math.max(0,taxable-29736)*.06398);
    if (selfEmployed) return general;
    const earned = Math.min(gross,11965)*.08324 + Math.min(Math.max(0,gross-11965),13880)*.31009 + Math.min(Math.max(0,gross-25845),19747)*.0195;
    return general+Math.max(0,Math.min(5685,earned)-Math.max(0,gross-45592)*.06510);
  }, note:'General tax credit and employee labour credit for a person below pension age. Entrepreneur allowances and labour credit on business profit depend on the business rules.',
    sources:[['Dutch Tax Administration 2026 tax credits','https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-2a-2b-tax-credits-2026']]},
  CZ:{year:'2026', credit:30840, note:'Basic annual taxpayer credit; spouse, disability and dependent child reliefs are separate.',
    sources:[['Czech Financial Administration 2026 taxpayer credit','https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/zamestnanci-zamestnavatele/dotazy-a-odpovedi/2026/aktualni-dotazy-a-odpovedi-k-dani-z']]},
  AT:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,132), credit:({selfEmployed}) => selfEmployed ? 0 : 496,
    note:'Employee work-cost lump sum and ordinary employee transport credit. Low-income supplements and other reliefs are not automatically assumed.',
    sources:[['Austrian Ministry of Finance employee deduction','https://www.bmf.gv.at/themen/steuern/arbeitnehmerveranlagung/was-kann-ich-geltend-machen/werbungskosten/werbungskosten-ueberblick.html'],['Austrian tax credits','https://www.bmf.gv.at/themen/steuern/arbeitnehmerveranlagung/steuertarif-steuerabsetzbetraege/uebersicht-steuerabsetzbetraege.html']]},
  FI:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,750),
    note:'The default employee income-production deduction is an alternative to actual eligible expenses. National and municipal tax credits have further rules.',
    sources:[['Finnish Tax Administration income-production deduction','https://www.vero.fi/en/individuals/deductions/expenses-for-the-production-of-income/how-to-claim-expenses-for-the-production-of-income/']]},
  BR:{year:'2026 (2027 assessment)', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross*.2,17640),
    credit:({gross}) => gross <= 60000 ? 2694.15 : Math.max(0,8429.73-gross*.095575),
    note:'Annual simplified deduction and 2026 income tax reduction. The simplified option replaces other deductions; remove it if claiming actual deductible costs. Self-employed income regimes differ.',
    sources:[['Brazilian Receita Federal 2026 annual tables','https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026']]},
  CN:{year:'2026', allowance:({selfEmployed}) => selfEmployed ? 0 : 60000,
    note:'Resident comprehensive employment-income allowance. Business income follows a separate schedule; enter eligible personal and social insurance deductions separately.',
    sources:[['Shanghai government individual income tax','https://english.shanghai.gov.cn/en-Individuals-TaxandSocialSecurity-Individualincometax/20260805/20f3bf3f0da247b3b5dc7b27f88beebc.html']]},
  ID:{year:'2026', allowance:54000000, standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross*.05,6000000),
    note:'Single resident without dependants: annual PTKP and employee job-expense deduction. Other filing statuses and special small-business regimes differ.',
    sources:[['Indonesian Directorate General of Taxes guidance','https://stats.pajak.go.id/sites/default/files/2026-07/Aspek%20Perpajakan%20Koperasi%20Merah%20Putih.pdf']]},
  TH:{year:'2026', allowance:60000, standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross*.5,100000),
    note:'Single taxpayer personal allowance and the statutory employee expense deduction. Business and professional expense percentages depend on activity.',
    sources:[['Thailand government employment deductions','https://thailand.go.th/public/useful-information-detail/007_055?hl=en'],['Revenue Department personal allowance form','https://www.rd.go.th/fileadmin/download/english_form/220364guide-allow.pdf']]},
  TW:{year:'2026', allowance:237000, standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,227000),
    note:'Single resident exemption and standard deduction total NTD 237,000. The separate salary special deduction is capped at NTD 227,000; personal itemized or business reliefs differ.',
    sources:[['Taiwan Ministry of Finance 2026 exemptions and deductions','https://www.etax.nat.gov.tw/etwmain/en/announcement/alien-individual-income-tax/exemption-deduction-table']]},
  PH:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? gross*.4 : 0,
    note:'Under the regular graduated income tax regime, self-employed individuals may elect the 40% optional standard deduction instead of itemized expenses. Change or clear the amount if using another regime. The zero-rate band already includes the base threshold.',
    sources:[['Philippine BIR individual return guidance','https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%2034-2025%20Annex%20A.pdf']]},
  BE:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross*.3,6070), credit:2887.5,
    note:'Employee professional-cost lump sum (30%, capped at EUR 6,070) is based on earnings after compulsory social contributions; adjust if needed. The EUR 11,550 personal tax allowance reduces tax by EUR 2,887.50 at the lowest rate, so it appears as a credit.',
    sources:[['Belgian FPS Finance professional income guidance','https://fin.belgium.be/fr/particuliers/declaration-impot/revenus/revenus-professionnels'],['Belgian FPS Finance personal tax allowance','https://finances.belgium.be/en/private-individuals/tax-return/income/tax-rates']]},
  KE:{year:'2026', credit:28800, note:'Annual resident personal tax relief. Other deductions and qualifying insurance relief depend on actual circumstances.',
    sources:[['Kenya Revenue Authority individual relief','https://www.kra.go.ke/individual/filing-paying/types-of-taxes/individual-income-tax']]},
  PT:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,4587.09),
    note:'2026 specific employee deduction; qualifying mandatory social contributions may replace it if higher. Category B business rules differ.',
    sources:[['Portuguese tax authority 2026 specific deduction','https://info.portaldasfinancas.gov.pt/pt/at/Divulgacao/publicacoes_internas/Newsletter_AT/Documents/Newsletter-39-janeiro-2026.pdf']]},
  ES:{year:'2026', standard:({gross,selfEmployed}) => selfEmployed ? 0 : Math.min(gross,2000),
    note:'Ordinary employment other-expense deduction. Regional rates, personal and family minimums, and income-linked reductions require separate calculation.',
    sources:[['Spanish tax agency employee expense deduction','https://sede.agenciatributaria.gob.es/Sede/ayuda/renta-preguntas-frecuentes/renta-2018-preguntas-frecuentes/otras-consultas.html']]}
};

// These zero-rate bands already represent the ordinary tax-free threshold.
const embeddedAllowanceCountries = new Set(['MV','TO','DM','CY','NG','PK','PA','TL','ZW','CH','AO']);

function japanSalaryDeduction(gross) {
  if (gross <= 740999) return gross;
  if (gross < 2191000) return 740000;
  if (gross < 2193000) return gross-1451000;
  if (gross < 2196000) return gross-1453000;
  if (gross < 2200000) return gross-1456000;
  const quarter = Math.floor(gross/4000)*1000;
  if (gross < 3600000) return gross-(quarter*2.8-80000);
  if (gross < 6600000) return gross-(quarter*3.2-440000);
  if (gross < 8500000) return gross-(gross*.9-1100000);
  return 1950000;
}

function reliefValue(rule,inputs) {
  if (rule === undefined) return null;
  const value = typeof rule === 'function' ? rule(inputs) : rule;
  return Math.round(Math.max(0,value)*100)/100;
}

function localReliefDefaults(code,year,currency,inputs) {
  const rule = localTaxReliefs[code];
  const preset = localTaxPreset({code,currency:countryCurrencies[code]});
  if (!rule && embeddedAllowanceCountries.has(code) && preset.year === year && currency === preset.currency) {
    return {standard:null,allowance:0,credits:null,rule:{note:'The ordinary tax-free threshold is already included in the first tax band. Do not deduct it again. Enter any additional verified personal reliefs or costs.'}};
  }
  if (!rule || rule.year !== year || countryCurrencies[code] !== currency) return {standard:null,allowance:null,credits:null,rule:null};
  const standard = reliefValue(rule.standard,inputs);
  const net = Math.max(0,inputs.gross-Math.max(inputs.expenses,inputs.standardOverride ?? standard ?? 0));
  const allowance = reliefValue(rule.allowance,{...inputs,net});
  const taxable = Math.max(0,net-(inputs.allowanceOverride ?? allowance ?? 0));
  const credits = reliefValue(rule.credit,{...inputs,net,taxable});
  return {standard,allowance,credits,rule};
}
