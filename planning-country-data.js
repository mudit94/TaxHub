// Official tax-administration and government resources for TaxHub's country catalogue.
// Authority directories: OECD Tax Administration 2026, Annex B; European Commission
// National Tax Administrations; and Pacific Islands Tax Administrators Association.
// Links to an authority are research starting points, not evidence of a filing date.
const planningAuthorities = {
  AF:['Afghanistan Revenue Department','https://ard.gov.af/english'],
  AL:['General Directorate of Taxation','https://tatime.gov.al/deklarimi/'],
  DZ:['General Directorate of Taxes','https://www.mfdgi.gov.dz/'],
  AD:['Department of Taxes and Borders','https://www.finances.ad/'],
  AO:['General Tax Administration','https://agt.minfin.gov.ao/'],
  AG:['Inland Revenue Department','https://ird.gov.ag/'],
  AR:['Revenue and Customs Control Agency (ARCA)','https://www.arca.gob.ar/'],
  AM:['State Revenue Committee','https://www.src.am/'],
  AU:['Australian Taxation Office','https://www.ato.gov.au/'],
  AT:['Federal Ministry of Finance','https://www.bmf.gv.at/'],
  AZ:['State Tax Service','https://www.taxes.gov.az/en'],
  BS:['Department of Inland Revenue','https://inlandrevenue.finance.gov.bs/'],
  BH:['National Bureau for Revenue','https://www.nbr.gov.bh/'],
  BD:['National Board of Revenue','https://nbr.gov.bd/'],
  BB:['Barbados Revenue Authority','https://bra.gov.bb/'],
  BY:['Ministry of Taxes and Duties','https://nalog.gov.by/'],
  BE:['Federal Public Service Finance','https://finance.belgium.be/en'],
  BZ:['Belize Tax Service','https://bts.gov.bz/'],
  BJ:['General Directorate of Taxes','https://impots.bj/'],
  BT:['Department of Revenue and Customs','https://www.mof.gov.bt/'],
  BO:['National Tax Service','https://www.impuestos.gob.bo/'],
  BA:['Federation Tax Administration','https://www.pufbih.ba/'],
  BW:['Botswana Unified Revenue Service','https://www.burs.org.bw/'],
  BR:['Federal Revenue Service','https://www.gov.br/receitafederal/pt-br'],
  BN:['Ministry of Finance and Economy','https://www.mofe.gov.bn/'],
  BG:['National Revenue Agency','https://nra.bg/'],
  BF:['General Directorate of Taxes','https://dgi.bf/'],
  BI:['Burundi Revenue Authority','https://www.obr.bi/'],
  KH:['General Department of Taxation','https://www.tax.gov.kh/'],
  CM:['General Directorate of Taxes','https://www.impots.cm/'],
  CA:['Canada Revenue Agency','https://www.canada.ca/en/services/taxes.html'],
  CV:['National Directorate of State Revenue','https://www.mf.gov.cv/'],
  CF:['Ministry of Finance and Budget','https://www.finances.gouv.cf/'],
  TD:['Ministry of Finance and Budget','https://finances.gouv.td/'],
  CL:['Internal Revenue Service','https://www.sii.cl/'],
  CN:['State Taxation Administration','https://www.chinatax.gov.cn/'],
  CO:['National Tax and Customs Directorate','https://www.dian.gov.co/'],
  KM:['Ministry of Finance','https://finances.gouv.km/'],
  CR:['Ministry of Finance','https://www.hacienda.go.cr/'],
  CI:['General Directorate of Taxes','https://www.dgi.gouv.ci/'],
  HR:['Tax Administration','https://www.porezna-uprava.hr/'],
  CU:['National Tax Administration Office','https://www.onat.gob.cu/'],
  CY:['Tax Department','https://www.gov.cy/mof-tax/en/'],
  CZ:['Financial Administration','https://financnisprava.gov.cz/'],
  CD:['General Directorate of Taxes','https://www.dgi.gouv.cd/'],
  DK:['Danish Tax Agency','https://skat.dk/en-us'],
  DJ:['Ministry of Budget','https://budget.gouv.dj/'],
  DM:['Inland Revenue Division','https://ird.gov.dm/'],
  DO:['General Directorate of Internal Taxes','https://dgii.gov.do/'],
  EC:['Internal Revenue Service','https://www.sri.gob.ec/'],
  EG:['Egyptian Tax Authority','https://www.eta.gov.eg/en'],
  SV:['Ministry of Finance','https://www.mh.gob.sv/'],
  GQ:['Official State Gazette','https://boe.gob.gq/'],
  ER:['Government of Eritrea information service','https://shabait.com/'],
  EE:['Tax and Customs Board','https://www.emta.ee/en'],
  SZ:['Eswatini Revenue Service','https://www.ers.org.sz/'],
  ET:['Ministry of Revenue','https://www.mor.gov.et/'],
  FJ:['Fiji Revenue and Customs Service','https://frcs.org.fj/'],
  FI:['Finnish Tax Administration','https://www.vero.fi/en/individuals/'],
  FR:['Public Finance Directorate','https://www.impots.gouv.fr/'],
  GA:['General Directorate of Taxes','https://www.dgi.ga/'],
  GM:['Gambia Revenue Authority','https://www.gra.gm/'],
  GE:['Revenue Service','https://www.rs.ge/'],
  DE:['ELSTER tax administration portal','https://www.elster.de/'],
  GH:['Ghana Revenue Authority','https://gra.gov.gh/'],
  GR:['Independent Authority for Public Revenue','https://www.aade.gr/'],
  GD:['Inland Revenue Division','https://www.iamgov.gd/'],
  GT:['Superintendency of Tax Administration','https://portal.sat.gob.gt/'],
  GN:['Ministry of Budget','https://mbudget.gov.gn/'],
  GW:['Ministry of Finance taxpayer portal','https://kontaktu.mef.gw/'],
  GY:['Guyana Revenue Authority','https://www.gra.gov.gy/'],
  HT:['General Directorate of Taxes','https://dgi.gouv.ht/'],
  HN:['Revenue Administration Service','https://www.sar.gob.hn/'],
  HU:['National Tax and Customs Administration','https://nav.gov.hu/en'],
  IS:['Iceland Revenue and Customs','https://www.skatturinn.is/english/'],
  IN:['Income Tax Department','https://www.incometax.gov.in/iec/foportal/'],
  ID:['Directorate General of Taxes','https://www.pajak.go.id/en'],
  IR:['Iranian National Tax Administration portal','https://my.tax.gov.ir/'],
  IQ:['General Commission for Taxes','https://tax.mof.gov.iq/'],
  IE:['Revenue Commissioners','https://www.revenue.ie/en/home.aspx'],
  IL:['Israel Tax Authority','https://www.gov.il/en/departments/israel_tax_authority'],
  IT:['Revenue Agency','https://www.agenziaentrate.gov.it/'],
  JM:['Tax Administration Jamaica','https://www.jamaicatax.gov.jm/'],
  JP:['National Tax Agency','https://www.nta.go.jp/english/'],
  JO:['Income and Sales Tax Department','https://www.istd.gov.jo/'],
  KZ:['State Revenue Committee','https://kgd.gov.kz/en'],
  KE:['Kenya Revenue Authority','https://www.kra.go.ke/'],
  KI:['Taxation Office','https://tax.gov.ki/'],
  XK:['Tax Administration of Kosovo','https://www.atk-ks.org/'],
  KW:['Ministry of Finance','https://www.mof.gov.kw/'],
  KG:['State Tax Service','https://sti.gov.kg/'],
  LA:['Ministry of Finance','https://www.mof.gov.la/'],
  LV:['State Revenue Service','https://www.vid.gov.lv/en'],
  LB:['Ministry of Finance','https://www.finance.gov.lb/'],
  LS:['Revenue Services Lesotho','https://www.rsl.org.ls/'],
  LR:['Liberia Revenue Authority','https://revenue.lra.gov.lr/'],
  LY:['Ministry of Finance','https://mof.gov.ly/'],
  LI:['Tax Administration','https://www.llv.li/'],
  LT:['State Tax Inspectorate','https://www.vmi.lt/'],
  LU:['Government tax filing portal','https://guichet.public.lu/en/citoyens/fiscalite.html'],
  MG:['General Directorate of Taxes','https://www.impots.mg/'],
  MW:['Malawi Revenue Authority','https://www.mra.mw/'],
  MY:['Inland Revenue Board of Malaysia','https://www.hasil.gov.my/en/'],
  MV:['Maldives Inland Revenue Authority','https://www.mira.gov.mv/'],
  ML:['Government administrative services','https://demarchesadministratives.gouv.ml/'],
  MT:['Malta Tax and Customs Administration','https://mtca.gov.mt/'],
  MH:['Republic of the Marshall Islands legislation','https://rmiparliament.org/'],
  MR:['Ministry of Finance','https://www.finances.gov.mr/'],
  MU:['Mauritius Revenue Authority','https://www.mra.mu/'],
  MX:['Tax Administration Service','https://www.sat.gob.mx/'],
  FM:['Department of Finance and Administration','https://dofa.gov.fm/'],
  MD:['State Tax Service','https://sfs.md/en'],
  MC:['Government of Monaco public services','https://monservicepublic.gouv.mc/en'],
  MN:['General Department of Taxation','https://mta.gov.mn/'],
  ME:['Government of Montenegro tax administration','https://www.gov.me/en'],
  MA:['General Directorate of Taxes','https://www.tax.gov.ma/'],
  MZ:['Mozambique Tax Authority','https://www.at.gov.mz/'],
  MM:['Internal Revenue Department','https://www.ird.gov.mm/'],
  NA:['Namibia Revenue Agency','https://www.namra.org.na/'],
  NR:['Government of Nauru','https://www.nauru.gov.nr/'],
  NP:['Inland Revenue Department','https://ird.gov.np/'],
  NL:['Tax Administration','https://www.belastingdienst.nl/'],
  NZ:['Inland Revenue','https://www.ird.govt.nz/'],
  NI:['General Revenue Directorate','https://www.dgi.gob.ni/'],
  NE:['Ministry of Finance','https://finances.gouv.ne/'],
  NG:['Joint Tax Board (federal and state coordination)','https://www.jtb.gov.ng/'],
  KP:['Public legal research: UN documentation','https://www.ohchr.org/en/countries/democratic-peoples-republic-korea'],
  MK:['Public Revenue Office','https://www.ujp.gov.mk/'],
  NO:['Norwegian Tax Administration','https://www.skatteetaten.no/en/'],
  OM:['Tax Authority','https://tms.taxoman.gov.om/portal/home'],
  PK:['Federal Board of Revenue','https://www.fbr.gov.pk/'],
  PW:['Ministry of Finance, Revenue and Taxation','https://www.palaugov.pw/executive-branch/ministries/finance/brt/'],
  PS:['Ministry of Finance','https://www.pmof.ps/'],
  PA:['General Directorate of Revenue','https://dgi.mef.gob.pa/'],
  PG:['Internal Revenue Commission','https://irc.gov.pg/'],
  PY:['National Directorate of Tax Revenue','https://www.dnit.gov.py/'],
  PE:['National Superintendency of Customs and Tax Administration','https://www.sunat.gob.pe/'],
  PH:['Bureau of Internal Revenue','https://www.bir.gov.ph/'],
  PL:['Ministry of Finance tax portal','https://www.podatki.gov.pl/'],
  PT:['Tax and Customs Authority','https://www.portaldasfinancas.gov.pt/'],
  QA:['General Tax Authority','https://www.gta.gov.qa/'],
  CG:['General Directorate of Taxes and Domains','https://www.impots.gouv.cg/'],
  RO:['National Agency for Fiscal Administration','https://www.anaf.ro/'],
  RU:['Federal Tax Service','https://www.nalog.gov.ru/'],
  RW:['Rwanda Revenue Authority','https://www.rra.gov.rw/'],
  WS:['Ministry of Customs and Revenue','https://revenue.gov.ws/'],
  SM:['Government of San Marino public administration','https://www.pa.sm/'],
  ST:['Ministry of Finance','https://www.financas.gov.st/'],
  SA:['Zakat, Tax and Customs Authority','https://zatca.gov.sa/en/'],
  SN:['General Directorate of Taxes and Domains','https://www.dgid.sn/'],
  RS:['Tax Administration','https://www.purs.gov.rs/'],
  SC:['Seychelles Revenue Commission','https://src.gov.sc/'],
  SL:['National Revenue Authority','https://nra.gov.sl/'],
  SG:['Inland Revenue Authority of Singapore','https://www.iras.gov.sg/'],
  SK:['Financial Administration','https://www.financnasprava.sk/'],
  SI:['Financial Administration','https://www.fu.gov.si/en/'],
  SB:['Inland Revenue Division','https://www.ird.gov.sb/'],
  SO:['Ministry of Finance','https://www.mof.gov.so/'],
  ZA:['South African Revenue Service','https://www.sars.gov.za/'],
  KR:['National Tax Service','https://nts.go.kr/english/main.do'],
  SS:['Ministry of Finance and Planning','https://mofp.gov.ss/'],
  ES:['Tax Agency','https://sede.agenciatributaria.gob.es/'],
  LK:['Inland Revenue Department','https://www.ird.gov.lk/'],
  KN:['Inland Revenue Department','https://www.sknird.com/'],
  LC:['Inland Revenue Department','https://irdstlucia.gov.lc/'],
  VC:['Inland Revenue Department','https://ird.gov.vc/'],
  SD:['Taxation Chamber','https://tax.gov.sd/'],
  SR:['Tax and Customs Administration','https://belastingdienst.sr/'],
  SE:['Swedish Tax Agency','https://www.skatteverket.se/'],
  CH:['Federal Tax Administration','https://www.estv.admin.ch/'],
  SY:['Ministry of Finance','https://www.mof.gov.sy/'],
  TW:['Ministry of Finance tax portal','https://www.etax.nat.gov.tw/'],
  TJ:['Tax Committee','https://andoz.tj/'],
  TZ:['Tanzania Revenue Authority','https://www.tra.go.tz/'],
  TH:['Revenue Department','https://www.rd.go.th/english/'],
  TL:['Tax Authority of Timor-Leste','https://attl.gov.tl/'],
  TG:['Togolese Revenue Office','https://www.otr.tg/'],
  TO:['Ministry of Customs and Revenue','https://www.revenue.gov.to/'],
  TT:['Inland Revenue Division','https://www.ird.gov.tt/'],
  TN:['Ministry of Finance','https://www.finances.gov.tn/'],
  TR:['Revenue Administration','https://www.gib.gov.tr/'],
  TM:['Ministry of Justice legislation portal','https://minjust.gov.tm/'],
  TV:['Tuvalu legislation','https://tuvalu-legislation.tv/'],
  UG:['Uganda Revenue Authority','https://ura.go.ug/'],
  UA:['State Tax Service','https://tax.gov.ua/en/'],
  AE:['Federal Tax Authority','https://tax.gov.ae/en/'],
  GB:['HM Revenue and Customs','https://www.gov.uk/browse/tax'],
  US:['Internal Revenue Service','https://www.irs.gov/'],
  UY:['General Tax Directorate','https://www.gub.uy/direccion-general-impositiva/'],
  UZ:['Tax Committee','https://soliq.uz/'],
  VU:['Department of Customs and Inland Revenue','https://customsinlandrevenue.gov.vu/'],
  VA:['Holy See official legal documents','https://www.vatican.va/'],
  VE:['National Integrated Customs and Tax Administration','https://www.seniat.gob.ve/'],
  VN:['Government tax administration','https://www.gdt.gov.vn/'],
  EH:['United Nations territorial status information','https://www.un.org/dppa/decolonization/en/nsgt/western-sahara'],
  YE:['Tax Authority','https://tax.gov.ye/'],
  ZM:['Zambia Revenue Authority','https://www.zra.org.zm/'],
  ZW:['Zimbabwe Revenue Authority','https://www.zimra.co.zw/']
};

// Calendar entries use the specified tax period, not the calculator's reference year.
// Fixed dates are either published explicitly or derived from the stated recurring rule.
// Each entry has its own audience and qualification; holiday/extension notices may alter it.
// [year, official guidance URL, filing context, [date, title, audience, details, optional URL][]]
const worldwidePlanningSchedules = {
  AL:['2026','https://tatime.gov.al/deklarimi/','Check whether you must submit the annual personal income declaration (DVAP), including income from multiple employers or income not withheld.',[
    ['2027-03-31','Annual personal income declaration','both','Standard filing date for the 2026 income year; confirm eligibility and any extension.']]],
  BB:['2026','https://bra.gov.bb/File/Personal-Income-Tax','Use TAMIS to review earnings and third-party data and determine whether a personal income tax return is required.',[
    ['2027-04-30','Personal income tax return','both','Annual return for the previous calendar year for individuals required to file.']]],
  BG:['2026','https://nra.bg/wps/wcm/connect/agency/site/taxes/danak-vurhu-dohodite-na-fizicheski-lica','Select the appropriate annual declaration under Article 50. Trading sole proprietors and certain farmers have a separate filing period.',[
    ['2027-04-30','Ordinary annual income tax return','both','Standard deadline for ordinary personal income; trading sole proprietors use the separate June deadline.'],
    ['2027-06-30','Trading sole proprietor return','self','Applies to sole traders and specified agricultural taxpayers under the special business rules.']]],
  BZ:['2026','https://bts.gov.bz/guide/employee-return-guide','Employees preparing an annual return gather the TD4 slips from each employer. Business-tax obligations follow separate rules.',[
    ['2027-03-31','Employee income tax return','employee','Normal employee filing deadline; check any approved extension.']]],
  CA:['2026','https://www.canada.ca/en/services/taxes/resources-for-small-and-medium-businesses/2026-tax-deadlines-canadian-businesses-self-employed-individuals.html','Prepare the T1 income tax and benefit return, collect tax slips and business records as applicable, and distinguish filing from the balance-due date.',[
    ['2027-04-30','Pay individual income tax balance','both','Payment date for the 2026 return for a standard December year-end.'],
    ['2027-04-30','Ordinary individual return','employee','Ordinary personal return date; taxpayers or spouses with qualifying self-employment may have a later filing date.','https://www.canada.ca/en/services/taxes/income-tax/personal-income-tax/how-file.html'],
    ['2027-06-15','Self-employed T1 return','self','Ordinary deadline for self-employed individuals and qualifying spouses; some tax-shelter cases have an earlier deadline.'],
    ['2027-03-15','First income tax instalment','both','Applies where CRA requires instalments for 2027.'],
    ['2027-06-15','Second income tax instalment','both','Applies where CRA requires instalments for 2027.'],
    ['2027-09-15','Third income tax instalment','both','Applies where CRA requires instalments for 2027.'],
    ['2027-12-15','Fourth income tax instalment','both','Applies where CRA requires instalments for 2027.']]],
  CL:['2026','https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf','Review the SII proposed Form 22 declaration and check the new annual Operación Renta notice for your category.',[
    ['2027-04-30','Annual income declaration – standard date','both','The 2026 official guide states the recurring general April deadline; confirm the 2027 campaign-specific dates.']]],
  CN:['2026','https://www.chinatax.gov.cn/eng/c102962/c102967/c102997/c103004/c5248296/content.html','Review comprehensive-income reconciliation and the exemptions under the annual reconciliation measures. Business income requires separate checks.',[
    ['2027-06-30','Comprehensive income reconciliation','both','Standard end of the March–June reconciliation period for 2026 comprehensive income; departures and exempt cases differ.']]],
  CY:['2026','https://www.gov.cy/mof-tax/en/documents/forologiki-dilosi-eisodimatos-atomoy/','Confirm the individual return obligation and the Tax For All filing system. The government may extend the deadline by decree.',[
    ['2027-07-31','Individual income return – statutory date','both','Statutory date for the preceding year; check for a later date set by decree.']]],
  CZ:['2025','https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/fyzicke-osoby/obecne-informace','Determine whether a return is required, then confirm the applicable paper, electronic or adviser-assisted deadline for your tax period.',[
    ['2026-04-01','Ordinary paper return','both','Published deadline for the 2025 tax period.'],
    ['2026-05-04','Electronic return','both','Published 2025 electronic-filing deadline where the extended electronic period applies.'],
    ['2026-07-01','Adviser or audit return','both','Published deadline for the 2025 tax period where the six-month rule applies.']]],
  DE:['2026','https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_est_ufa_10_2026','Determine whether filing is compulsory or voluntary. Prepare the ELSTER income tax return and supporting schedules; agricultural and adviser-assisted cases may differ.',[
    ['2027-07-31','Ordinary compulsory income tax return','both','ELSTER gives 31 July as the general 2026 return deadline; confirm the applicable weekend or extension rule.']]],
  DM:['2026','https://www.ird.gov.dm/customer-service/tax-due-dates','Check whether employment income alone is exempt from filing, and choose the appropriate IT return for mixed income or business activities.',[
    ['2027-03-31','Annual return and balance due','both','Calendar-year filers required to submit a return.'],
    ['2027-03-31','First prepayment','self','Applies to calendar-year self-employed or business-income taxpayers required to make prepayments.'],
    ['2027-06-30','Second prepayment','self','Applies where prepayments are required.'],
    ['2027-09-30','Third prepayment','self','Applies where prepayments are required.']]],
  DO:['2026','https://dgii.gov.do/legislacion/reglamentos/Documents/2000/T%C3%ADtulo%202.pdf#page=40','Review the personal income declaration and any final withholding exemption under the income tax rules.',[
    ['2027-03-31','Annual personal income tax declaration','both','Ordinary return and payment for the previous year where applicable; confirm current DGII instructions.']]],
  EE:['2026','https://emta.ee/en/private-client/foreigner-non-resident/foreigners/declaration-income','Review the prefilled e-MTA return, add missing income and check residency and deductions.',[
    ['2027-04-30','Annual income tax return','both','Ordinary filing date for individuals who must declare income.']]],
  FJ:['2026','https://frcs.org.fj/public-notice/special-cases-requiring-personal-income-tax-filing-by-salary-and-wage-earners/','Salary earners should check the special cases that require filing and obtain the employer withholding certificate where applicable.',[
    ['2027-03-31','Annual personal income tax return','employee','Normal date for the calendar-year salary-earner returns that are required.']]],
  FR:['2025','https://www.economie.gouv.fr/particuliers/impots-et-fiscalite/gerer-mon-impot-sur-le-revenu/impot-sur-le-revenu-le-calendrier-de-la-declaration-en-2026','The filing campaign and online date vary by département and filing method. Review the current official timetable before adding an online deadline.',[
    ['2026-05-19','Paper income declaration','both','Published 2026 paper deadline for 2025 income, including eligible non-residents.','https://www.impots.gouv.fr/sites/default/files/media/1_metier/5_international/actualite/dossier-de-presse-dinr-revenus-2025_03_2026.pdf#page=23']]],
  GH:['2026','https://gra.gov.gh/income-tax-faq/','Determine the applicable reporting requirement, collect withholding certificates and use GRA filing and payment services.',[
    ['2027-04-30','Annual income return – December year-end','both','Ordinary four-month filing period measured from a 31 December 2026 year-end.']]],
  GR:['2025','https://minfin.gov.gr/paratasi-eos-15-maiou-gia-tis-diloseis-me-ekptosi-forou-4/','Review the annual declaration, filing category and payment instalment schedule; 2027 campaign dates must be checked separately.',[
    ['2026-07-15','Ordinary income return','both','Officially announced general 2026 campaign date for 2025 income; check special cases and final extensions.']]],
  GT:['2026','https://portal.sat.gob.gt/portal/descarga/5001/capacitacion-presentaciones/17205/isr-sobre-utilidades-#page=31','Check whether business income falls in the profits-based ISR regime and whether Form SAT-1411 applies. Employment withholding uses different procedures.',[
    ['2027-03-31','Annual ISR profits-regime declaration','self','Ordinary deadline for the profits regime, for a calendar-year 2026 period.']]],
  GY:['2026','https://gra.gov.gy/optimal/individual-income-tax-return/','Determine whether an annual individual return is required, gather employer and other income records, and review advance payments for non-employment income.',[
    ['2027-04-30','Individual income tax return','both','Ordinary date for the previous calendar-year income.'],
    ['2027-04-01','First advance payment','self','For applicable income other than employment.'],
    ['2027-07-01','Second advance payment','self','For applicable income other than employment.'],
    ['2027-10-01','Third advance payment','self','For applicable income other than employment.'],
    ['2027-12-31','Fourth advance payment','self','For applicable income other than employment.']]],
  HN:['2026','https://www.sar.gob.hn/faqs/','Check the individual ISR return and payment rules, including where salary is only one of your income sources.',[
    ['2027-04-30','Income tax declaration and payment','both','Ordinary date for a 31 December year-end; special periods use a different timetable.']]],
  ID:['2026','https://www.pajak.go.id/en/taxpayer/personal/business/reporting/annual-spt','Prepare the annual personal SPT and reconcile income, withholding, assets and liabilities. An extension may be available for qualifying business filers.',[
    ['2027-03-31','Annual individual SPT','both','Three months after tax year-end, for a calendar-year 2026 return.']]],
  IE:['2026','https://www.revenue.ie/en/self-assessment-and-self-employment/guide-to-self-assessment/pay-file-system.aspx','Distinguish PAYE returns from Form 11 self-assessment. Use ROS for applicable self-assessed income and check any separately announced online extension.',[
    ['2027-10-31','Pay and file under self-assessment','self','Standard date to file the 2026 return, pay its balance and make 2027 preliminary tax; confirm the ROS extension and holiday rules.']]],
  JP:['2026','https://www.nta.go.jp/english/taxes/individual/12011.htm','Check the final return requirement and year-end adjustment exemption, then gather withholding records and any other income details.',[
    ['2027-03-15','Final income tax return','both','Ordinary date for a required final return covering January–December 2026.']]],
  KE:['2026','https://www.kra.go.ke/individual/filing-paying/types-of-taxes/individual-income-tax','Check the KRA PIN income-tax obligation, gather income and withholding records, and prepare the individual return through iTax, including a nil return if required.',[
    ['2027-06-30','Individual income tax return','both','Recurring 30 June date for the prior calendar year under KRA guidance.']]],
  KI:['2026','https://tax.gov.ki/wp-content/uploads/2026/01/JAN-2026-Tax-Obligation-pamphlet.pdf#page=2','Check the separate employer PAYE and sole-trader annual income tax rules.',[
    ['2027-03-31','Sole trader income tax return','self','Ordinary annual sole-trader deadline under the 2026 Taxation Office pamphlet.']]],
  KR:['2026','https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7664&mi=','Check employer year-end settlement and whether comprehensive income must be reported through HomeTax. Certain certified filers have a later deadline.',[
    ['2027-05-31','Comprehensive income return and payment','both','Ordinary deadline for applicable comprehensive income.'],
    ['2027-06-30','Certified compliance return','self','Applies only to eligible filers submitting the required compliance certification.']]],
  LK:['2026/27','https://www.ird.gov.lk/en/Type%20of%20Taxes/SitePages/Income%20Tax.aspx?menuid=1201','Use IRD e-services to check registration and return obligations and review the statement of estimated tax and instalments where applicable.',[
    ['2027-02-15','Third estimated tax instalment','both','For instalment payers for the 2026/27 assessment year.'],
    ['2027-05-15','Fourth estimated tax instalment','both','For instalment payers for the 2026/27 assessment year.'],
    ['2027-11-30','Income tax return','both','Ordinary date for required returns for the 2026/27 assessment year.']]],
  LT:['2026','https://www.vmi.lt/evmi/lt/nuolatini%C5%B3-lietuvos-gyventoj%C5%B3-pajam%C5%B3-deklaravimas','Check whether you must submit Form GPM311 in the electronic declaration system. Special residency and departure rules apply.',[
    ['2027-05-01','Annual resident income declaration – statutory date','both','Statutory May date; confirm the official weekend/holiday adjustment and investment-account exceptions.']]],
  LU:['2026','https://guichet.public.lu/en/citoyens/fiscalite/declaration-impot-decompte/activite-professionnelle/declaration-revenus/declaration-impot-electronique.html','Check assessment obligations and use Form 100 where required. Respect any separate correspondence from the tax office.',[
    ['2026-12-31','2025 tax return','both','Explicitly published deadline for the 2025 tax year.'],
    ['2027-12-31','2026 tax return','both','Ordinary statutory date under the recurring year-after rule.']]],
  LV:['2026','https://www.vid.gov.lv/lv/gada-ienakumu-deklaracija','Determine whether an annual declaration is mandatory or voluntary and check any different high-income filing timetable.',[
    ['2027-06-01','Mandatory annual income declaration – ordinary date','both','Regular deadline; confirm the separate timetable where high-income or other special rules apply.']]],
  MV:['2026','https://mira.gov.mv/Legislations/View/Incometaxact','Review the Income Tax Act, including any employment-only or other return exemption; reconcile interim tax payments where required.',[
    ['2027-01-31','Second interim payment and return','both','If applicable for the 2026 tax year under sections 41–42.'],
    ['2027-06-30','Final income tax return and payment','both','Ordinary final date under section 42 for the 2026 tax year.']]],
  MX:['2026','https://wwwmat.sat.gob.mx/articulo/83662/articulo-150','Check whether annual filing is required under Article 150 and whether any salary-only or final-withholding exceptions apply.',[
    ['2027-04-30','Annual individual income tax declaration','both','Ordinary end of the April filing month for 2026 income; check SAT notices.']]],
  MY:['2026','https://www.hasil.gov.my/en/individu/lapor-pendapatan/tempoh-melapor/','Choose the correct return for a resident individual with or without business income. Check the annual filing programme for e-filing grace periods.',[
    ['2027-04-30','Form BE – statutory filing date','employee','Normal date for income without business activity.'],
    ['2027-06-30','Form B – statutory filing date','self','Normal date for individuals with business income.']]],
  NL:['2026','https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/content/filing-an-online-tax-return-in-4-steps','Review your invitation letter, DigiD access, annual statements and prefilled information. The date on your own invitation governs.',[
    ['2027-04-30','Usual invitation-based filing cutoff','both','For the ordinary invitation requiring receipt before 1 May. Use the actual date on your invitation.']]],
  NO:['2026','https://www.skatteetaten.no/en/person/taxes/tax-return/extended-deadline/','Review the prefilled tax return and any business information, and check whether you or your spouse qualify for the business timetable.',[
    ['2027-04-30','Individual tax return','employee','Ordinary date for income recipients and pensioners.'],
    ['2027-05-31','Sole proprietor tax return','self','Normal business deadline; check the shared spouse deadline or any extension.']]],
  NZ:['2026/27','https://www.ird.govt.nz/end-of-year-assessments','Check whether Inland Revenue automatically assesses your taxed income or requires an IR3 for untaxed income, including business income.',[
    ['2027-07-07','IR3 individual income return','both','Normal filing date for the tax year ending March 2027 if an IR3 is required. Tax agent extensions and different balance dates may apply.']]],
  PH:['2026','https://www.bir.gov.ph/bir-forms?datasetCode=3381&idTag=BIR1706&label=1706&tab=Income+Tax+Return&type=TAB+LINK','Confirm the applicable annual BIR return and any substituted-filing exemption for compensation earners.',[
    ['2027-04-15','Annual individual income tax return','both','Normal deadline for a required return covering the previous taxable year.']]],
  PK:['2026/27','https://www.fbr.gov.pk/categ/income-tax-due-dates/51147/40846/81148','Confirm personal return obligations and the relevant tax period using FBR guidance and IRIS services.',[
    ['2027-09-30','Individual income tax return','both','General recurring individual deadline; verify announced extensions and your relevant period.']]],
  PL:['2026','https://podatki.gov.pl/en/residents','Gather PIT-11 statements where applicable and choose the correct PIT form for employment, business or mixed income.',[
    ['2027-04-30','Annual PIT return','both','Ordinary date for applicable annual PIT forms; consult tax authority notices.']]],
  PT:['2026','https://www.gov.pt/servicos/simular-e-entregar-a-declaracao-anual-do-irs','Check whether a declaration is required, confirm prefilled details and use the applicable Modelo 3 schedules online.',[
    ['2027-06-30','Annual IRS declaration','both','Recurring April–June filing window for the preceding income year, including weekends and holidays.','https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs60.aspx']]],
  RW:['2026','https://www.rra.gov.rw/en/taxes-fees/domestic-taxes/income-tax/declare-income-tax-1','Check whether taxable income-generating activities require an annual declaration, and prepare accounts and applicable supporting annexes.',[
    ['2027-03-31','Annual income tax declaration','self','Standard annual filing date for eligible taxable activities.'],
    ['2027-03-31','Annual income tax balance','self','Ordinary payment date for declared income tax.','https://www.rra.gov.rw/en/taxes-fees/domestic-taxes/income-tax/pay-income-tax']]],
  SB:['2026','https://www.ird.gov.sb/income-tax/','Sole traders should prepare their business income and expenses, other income and IR21 return; check separate final withholding and non-standard periods.',[
    ['2027-03-31','Business income return','self','Ordinary date for a calendar-year sole trader where no different balance date or extension applies.'],
    ['2027-09-30','Balance of assessed income tax','self','Regular assessment balance date; check your assessment.']]],
  SG:['2025','https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/understanding-my-income-tax-filing/tax-season-2026---all-you-need-to-know','Review the filing notification in myTax Portal. A filing or correction may be needed even where employer income has been prefilled.',[
    ['2026-04-18','Year of Assessment 2026 e-filing','both','Published 2026 filing deadline for 2025 income. Confirm the next filing campaign.']]],
  SK:['2026','https://www.financnasprava.sk/en/individuals/taxes-individuals/income-tax/taxation-of-incomes-of-a-sr-no','Check whether annual reconciliation through an employer or a personal Form A/B return applies. Extensions have their own notification requirements.',[
    ['2027-03-31','Ordinary return and tax payment','both','Financial Administration states 31 March 2027 for the 2026 calendar tax year.']]],
  SV:['2026','https://www.mh.gob.sv/wp-content/uploads/2025/12/BOLETIN-PARA-NUEVOS-CONTRIBUYENTES-01122025.pdf#page=6','Confirm whether Form F-11 applies, including the exceptions for income wholly subject to salary withholding.',[
    ['2027-04-30','Annual F-11 income return','both','Four months after the end of a standard December tax year.']]],
  TH:['2026','https://www.rd.go.th/english/6045','Review personal income reporting, withholding credits and whether business or other specified income triggers a half-year declaration.',[
    ['2027-03-31','Annual personal income tax return and payment','both','Ordinary statutory deadline for the 2026 tax year.'],
    ['2027-09-30','Half-year personal income tax return','self','Applies only to specified types of income in the first half of 2027.']]],
  TL:['2026','https://attl.gov.tl/annual-income-tax-return-guidelines/','Individual employees do not normally lodge an annual income tax form; individuals operating a business must review annual filing and instalments.',[
    ['2027-03-31','Annual business income tax return','self','Usual calendar-year filing and payment date under the authority registration guidance.','https://attl.gov.tl/wp-content/uploads/2020/01/PACKAGE_G_English.pdf#page=3']]],
  TT:['2026','https://www.ird.gov.tt/etax/non-logged_in_returns/faqs','Check the individual return requirement and applicable electronic filing declaration method.',[
    ['2027-04-30','Individual income tax return','both','Ordinary due date following the filing period, or next business day where applicable.']]],
  TW:['2026','https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-introduction/VPogwlP','Check resident or non-resident filing requirements and the applicable annual declaration; special departure rules may apply.',[
    ['2027-05-31','Annual individual income tax declaration','both','Ordinary end of annual May reporting period in the official schedule.']]],
  UG:['2026/27','https://ura.go.ug/en/domestic-taxes/returns/','Confirm whether a return is required, including the single-employer exception. Choose the relevant provisional or final return in e-services.',[
    ['2026-12-31','Annual return – period ending June 2026','both','Six months after 30 June 2026 for taxpayers on this accounting period.'],
    ['2027-12-31','Annual return – period ending June 2027','both','Six months after 30 June 2027; different financial periods produce different dates.']]],
  VC:['2026','https://ird.gov.vc/index.php/taxes','Review the employee online filing route or business-income return and gather financial statements if required.',[
    ['2027-03-31','Personal income tax return and payment','both','Standard date for the previous calendar year.']]],
  WS:['2026','https://revenue.gov.ws/inland-revenue-services/','Sole proprietors should register and prepare annual business income declarations. Confirm provisional tax and any approved substitute tax year.',[
    ['2027-03-31','Annual income tax return and payment','self','Ordinary date after a 31 December income year.'],
    ['2027-03-31','First provisional payment','self','If subject to provisional tax.'],
    ['2027-07-31','Second provisional payment','self','If subject to provisional tax.'],
    ['2027-10-31','Third provisional payment','self','If subject to provisional tax.']]],
  ZA:['2025/26','https://www.sars.gov.za/wp-content/uploads/Ops/Guides/Legal-Pub-Guide-IT01-Guide-on-Income-Tax-and-the-Individual.pdf#page=10','Check whether SARS has auto-assessed you and whether you are classified as a provisional taxpayer. Review supporting documents and your return on eFiling.',[
    ['2026-10-23','Non-provisional individual return','both','Published 2026 filing season closing date.'],
    ['2027-01-22','Provisional individual return','both','Published closing date for provisional taxpayers. Status is determined by SARS rules; both employees and self-employed individuals may be affected.']]],
  ZM:['2026','https://www.zra.org.zm/payment-due-dates/','Check the annual self-assessed income return and provisional instalments, where applicable, through the Tax Portal.',[
    ['2027-06-21','Annual self-assessed return and balance','self','Ordinary annual income tax return and payment date.'],
    ['2027-04-10','First provisional payment','self','Payment by the stated April date if provisional tax applies.'],
    ['2027-07-10','Second provisional payment','self','Payment by the stated July date if provisional tax applies.'],
    ['2027-10-10','Third provisional payment','self','Payment by the stated October date if provisional tax applies.']]],
  ZW:['2025','https://www.zimra.co.zw/public-notices?download=4494%3Apublic-notice-26-of-2026-extension-for-submission-of-income-tax-returns-itf12c-for-tax-year-ended-31-december-2025','Check the ZIMRA notices for the applicable self-assessment or non-final-deduction employee return.',[
    ['2026-05-30','Extended annual return date','both','Extension specifically announced for the year ended 31 December 2025; check current-year notices separately.']]]
};

// Official sources describing no ordinary personal-income-tax return, future introduction,
// or special territorial authority limitations. Other taxes can still apply.
const planningSpecialRules = {
  AG:['No ordinary personal income tax','Ordinary personal income tax was abolished in 2016. Check business taxes and contributions separately.','https://ab.gov.ag/pdf/budget/2016/2016_budget_speech.pdf#page=28'],
  BH:['No ordinary personal income tax','Bahrain has no general personal income tax; check social insurance and other obligations.','https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/bahrain-tax-residency.pdf#page=1'],
  KW:['No ordinary personal income tax','Check business tax and other obligations separately from ordinary employment income.','https://kdipa.gov.kw/wp-content/uploads/2025/11/Final-Arabic-Invest-in-Kuwait.pdf#page=12'],
  MC:['No ordinary personal income tax','Check the special rules for French nationals covered by the bilateral convention and applicable business taxes.','https://monservicepublic.gouv.mc/content/download/48067/file/welcomeofficeFR.pdf?inLanguage=fre-FR&version=1#page=28'],
  SA:['No ordinary personal income tax','Check Zakat and business income tax obligations separately from ordinary wages.','https://rhq.misa.gov.sa/investing-in-ksa/'],
  NR:['Employment tax applies above the threshold','Check the current employment tax schedule and applicable withholding and business tax obligations with the Nauru Revenue Office.','https://www.nauru.gov.nr/media/192135/gazette_33-23.pdf#page=2'],
  AE:['No ordinary personal income tax','The UAE government states that personal income is not taxed. A natural person carrying on business may have corporate-tax obligations; check the Federal Tax Authority for the applicable return and dates.','https://u.ae/en/Help/FAQs/finance-and-investment'],
  BN:['No ordinary personal income tax','The Ministry of Finance states that employment and self-employment income of individuals is not taxed under the ordinary income-tax regime. Check any business registration or other applicable obligations.','https://www.mof.gov.bn/div_revenue_faq_corporatetax/'],
  BS:['No ordinary personal income tax','The Department of Inland Revenue confirms there is no domestic personal income tax regime. Check other taxes and business obligations as applicable.','https://inlandrevenue.finance.gov.bs/wp-content/uploads/2024/07/MAP-GUIDANCE-DOCUMENT-Volume-3-01-07-24.pdf#page=6'],
  KN:['No ordinary personal income tax','The Inland Revenue Department states that individual income tax was abolished. Check any business levies or other local obligations.','https://www.sknird.com/TOR/IncomeTax-Page.aspx?PageID=137'],
  OM:['Personal income tax begins in 2028','The Tax Authority states that Royal Decree 56/2025 introduces personal income tax from the beginning of 2028. Business-tax obligations may apply independently.','https://tms.taxoman.gov.om/portal/en/web/taxportal/w/issuance-of-personal-income-tax-pit-law'],
  QA:['No ordinary salary income tax','The General Tax Authority states there is no ordinary personal tax on wages or salaries. Business registration and tax obligations may apply separately.','https://www.gta.gov.qa/en/investors'],
  VU:['No ordinary income tax','The Department of Customs and Inland Revenue states that Vanuatu has no income tax system. Verify other taxes, including business and rental levies, with the authority.','https://customsinlandrevenue.gov.vu/images/Forms/VCA/VU_AEOI_Guide_v4.pdf#page=50'],
  BA:['Entity-specific authorities','The Federation of Bosnia and Herzegovina, Republika Srpska and Brčko District have distinct tax administrations. Confirm the competent entity and filing period before recording a date.','https://www.pufbih.ba/'],
  CH:['Canton-specific calendar','Individual filing and payment dates are set by the competent canton. Check the canton and its tax notice before entering a date.','https://www.estv.admin.ch/'],
  EH:['Territorial applicability must be confirmed','The United Nations lists Western Sahara as a Non-Self-Governing Territory. Determine the competent local authority and applicable rules with qualified local advice; no common individual deadline is asserted.','https://www.un.org/dppa/decolonization/en/nsgt/western-sahara'],
  KP:['Local rules require confirmation','An independently verifiable domestic individual filing schedule was not identified. Consult qualified local guidance before assuming a filing or payment obligation. The linked UN resource is general country information, not tax instructions.','https://www.ohchr.org/en/countries/democratic-peoples-republic-korea'],
  VA:['Local rules require confirmation','Do not infer a filing or payment obligation from another country’s tax calendar. Confirm your residence, employment arrangements and applicable agreements with the competent authority.','https://www.vatican.va/']
};

Object.assign(worldwidePlanningSchedules, {
  AM:['2026','https://src.am/am/getNews/1826','Check the universal income declaration requirement for qualifying Armenian resident citizens and verify prefilled data. Sole-proprietor business income has separate reporting.',[
    ['2027-07-01','Annual individual income declaration','both','Officially announced deadline for 2026 income declarations.']]],
  AZ:['2026','https://www.taxes.gov.az/az/page/vergi-beyennamesi-teqdim-eden-sexsler','Confirm whether income not taxed at source or overseas income requires a declaration, and reconcile any advance business payments.',[
    ['2027-03-31','Annual income tax declaration and payment','both','Ordinary deadline for individuals with the specified filing obligation.']]],
  BD:['2026/27','https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf#page=7','Identify your Tax Day and filing category, including separate first-return and overseas taxpayer provisions. Check NBR extension notices.',[
    ['2027-11-30','Ordinary individual Tax Day','both','The general recurring statutory day following the income year; check first-return and special exceptions and current notices.']]],
  BT:['2026','https://mof.gov.bt/wp-content/uploads/2026/03/Rules-on-the-Income-Tax-Act-of-Bhutan-2025-1.pdf#page=58','Review the new Income Tax Act and its electronic return requirements, using the correct individual income year.',[
    ['2027-04-30','Ordinary annual income tax return','both','Rule 181 sets the ordinary February–April filing period following the income year.']]],
  BW:['2026/27','https://www.burs.org.bw/index.php/about-us/faq/tax-faq/income-tax-faq','Check individual filing obligations and gather the employer or other income certificates relevant to your BURS return.',[
    ['2027-09-30','Individual income tax return','both','Ordinary date three months after the standard June tax-year end.']]],
  BY:['2026','https://nalog.gov.by/individuals/income_taxation/submission_of_income/','Check whether your income falls within the personal income declaration requirement under Article 219; use the official assessment notice for payment.',[
    ['2027-03-31','Personal income declaration','both','Standard date following the calendar year.'],
    ['2027-06-01','Tax payment under declaration','both','Payment based on the tax authority notice, where applicable.']]],
  DZ:['2026','https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/bic','Check the relevant professional income regime and whether a global income declaration (G1) is required. Salary withholding is reported separately by the employer.',[
    ['2027-04-30','Global income declaration for actual-regime businesses','self','Standard G1 deadline; next business day applies if a legal holiday.']]],
  EG:['2025','https://www.eta.gov.eg/ar/news/asbw-fqt-wybnthy-mwsm-tqdym-alaqrarat-aldrybyt-lalafrad-n-am-2025','Use electronic tax filing and confirm individual filing requirements for the current season, including professional and business income.',[
    ['2026-03-31','Individual tax return','both','The published 2026 season cutoff for 2025 income.']]],
  GE:['2026','https://www.rs.ge/PersonsTaxes-en?cat=1&tab=1','The Revenue Service sets annual reporting requirements for income not taxed at source; review deductions and tax already paid.',[
    ['2027-03-31','Annual income tax return and payment','both','Normal cutoff before 1 April for individuals with applicable income not taxed at source.']]],
  GM:['2026','https://www.gra.gm/dtd','Determine registration and filing obligations and attach the relevant supporting documents to the individual return.',[
    ['2027-03-31','Annual individual income tax return','both','General date listed by the Domestic Taxes Department.']]],
  LR:['2026','https://revenue.lra.gov.lr/domestic-tax-profile/businesstaxkinds/','Check the annual personal-income filing category and distinguish employer deductions and small-business presumptive-tax obligations.',[
    ['2027-03-31','Annual personal income tax return and payment','both','Ordinary date for taxpayers within the published annual return category.']]],
  LS:['2026/27','https://www.rsl.org.ls/important-dates','Collect relevant P16 employee certificates or business financial records. Review the applicable income tax return and payment schedule.',[
    ['2027-03-31','Third personal income tax instalment','self','If subject to instalment tax for the standard year.'],
    ['2027-06-30','Annual income tax return and final payment','both','Ordinary date shown in the RSL tax calendar.']]],
  MA:['2026','https://www.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu/%21ut/p/z0/04_Sj9CPykssy0xPLMnMz0vMAfIjo8zizSwdnQ2NvQ18LEwMzQ0cXcOMA_x8zA0sQw30C7IdFQHPel-j/','Verify whether an Article 86 exemption applies and which global-income filing rules govern professional or non-professional income.',[
    ['2027-02-28','Ordinary non-professional global income declaration','employee','Statutory cutoff before 1 March for individuals required to file; confirm holiday adjustments.'],
    ['2027-04-30','Professional net-income declaration','self','Statutory cutoff before 1 May for the actual or simplified net-income regime.']]],
  MD:['2026','https://www.sfs.md/uploads/files/codul%20fiscal/PARLAMENTUL%20REPUBLICII%20MOLDOVA.pdf#page=96','Check whether CET18 applies to you as an individual, and distinguish registered entrepreneur return requirements.',[
    ['2027-04-30','Individual income tax declaration','employee','Ordinary statutory date for individual taxpayers outside the separate organizational/entrepreneur category.']]],
  NP:['Confirm local income year','https://ird.gov.np/public/pdf/2043238011.pdf#page=175','Section 96 provides a three-month annual return period from the end of the income year, subject to exceptions. Confirm the applicable Nepali-calendar date and any extension with IRD. ',[]],
  SZ:['2025/26','https://ers.org.sz/whatsnew-file/1791462650754-1784270658474_Notice_for_Filing_Income_tax_Returns_Public_Notice_Final_Aligned.pdf#page=1','Check the published notice for the year ended June 2026, including the relevant segment and the TaxEase submission requirement.',[
    ['2026-10-31','Business taxpayer return and payment','self','Published 2026 deadline for covered business classes.'],
    ['2026-11-30','Specified individual return and payment','both','Published date for the specified personal-income or asset categories.']]],
  TG:['2026','https://www.otr.tg/index.php/en/documentation/sur-les-impots/code-general-des-impots/600-code-general-des-impots-livre-des-procedures-fiscales-mis-a-jour-2025/file.html#page=222','Check whether salary or investment income was fully withheld at source and therefore exempt from the annual declaration.',[
    ['2027-03-31','Personal annual tax declaration','both','Ordinary Article 20 filing date if required; confirm the latest tax code.']]],
  TO:['2026','https://www.revenue.gov.to/Tax-Return-and-Payment','Business taxpayers prepare Form 11 with financial statements for the approved fiscal year. Employees use the applicable withholding and individual-return provisions.',[
    ['2027-04-30','Business income tax return','self','Normal date for a calendar-year business under the four-month rule.']]],
  AE:['2026','https://tax.gov.ae/en/taxes/corporate.tax/corporate.tax.topics/basis.of.taxation.natural.person.aspx','Ordinary wages are outside UAE corporate tax. A natural person with qualifying business activity and turnover must check the FTA registration and corporate tax requirements.',[
    ['2027-09-30','Natural-person business corporate tax return','self','Applicable only where the natural person has a taxable business with a December 2026 tax-period end; ordinary return/payment period is nine months.','https://tax.gov.ae/en/faq.aspx?keyword=How+often+will+UAE+businesses+need+to+file+a+UAE+CT+return%3F+']]],
  MW:['Confirm accounting period','https://www.mra.mw/assets/upload/downloads/Tax_Return_Brochure.pdf#page=2','The MRA lists individual Form ITF1 within 180 days from the accounting date. Check the actual period and applicable approved extension, then enter the confirmed date. ',[]],
  FM:['Confirm applicable tax period','https://dofa.gov.fm/wp-content/uploads/2021/09/Taxpayer-Services-Booklet.pdf#page=13','Wages and salaries tax is generally withheld by the employer. Employees of qualifying foreign employers may be responsible for their own filing and payment; confirm timing with the Division of Customs and Tax Administration.',[]],
  PG:['Confirm applicable assessment','https://irc.gov.pg/pages/taxes/taxation-of-individuals','Check the IRC income tax return requirement and the payment date on the individual assessment notice. IRC guidance states that the payment date is specified on that notice.',[]]
});
