const groups = {
  "Africa": "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW EH",
  "Asia": "AF AM AZ BH BD BT BN KH CN CY GE IN ID IR IQ IL JP JO KZ KW KG LA LB MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE",
  "Europe": "AL AD AT BY BE BA BG HR CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA",
  "North America": "AG BS BB BZ CA CR CU DM DO SV GD GT HT HN JM MX NI PA KN LC VC TT US",
  "South America": "AR BO BR CL CO EC GY PY PE SR UY VE",
  "Oceania": "AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU"
};
const names = new Intl.DisplayNames(['en'], {type:'region'});
const overrides = {US:'United States', GB:'United Kingdom', CZ:'Czechia', CD:'Democratic Republic of the Congo', CG:'Republic of the Congo', PS:'Palestine', VA:'Vatican City'};
const aliases = {US:'usa america united states of america', GB:'uk great britain england scotland wales northern ireland', AE:'uae emirates dubai', CZ:'czech republic', KR:'republic of korea', TR:'turkey', CI:'ivory coast', NL:'holland', IN:'bharat', DE:'deutschland'};
// Default local currencies, based on Unicode CLDR territory information and ISO 4217.
// https://www.unicode.org/cldr/charts/49/supplemental/territory_information.html
// https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html
const countryCurrencies = {
  DZ:'DZD', AO:'AOA', BJ:'XOF', BW:'BWP', BF:'XOF', BI:'BIF', CV:'CVE', CM:'XAF', CF:'XAF', TD:'XAF',
  KM:'KMF', CG:'XAF', CD:'CDF', CI:'XOF', DJ:'DJF', EG:'EGP', GQ:'XAF', ER:'ERN', SZ:'SZL', ET:'ETB',
  GA:'XAF', GM:'GMD', GH:'GHS', GN:'GNF', GW:'XOF', KE:'KES', LS:'LSL', LR:'LRD', LY:'LYD', MG:'MGA',
  MW:'MWK', ML:'XOF', MR:'MRU', MU:'MUR', MA:'MAD', MZ:'MZN', NA:'NAD', NE:'XOF', NG:'NGN', RW:'RWF',
  ST:'STN', SN:'XOF', SC:'SCR', SL:'SLE', SO:'SOS', ZA:'ZAR', SS:'SSP', SD:'SDG', TZ:'TZS', TG:'XOF',
  TN:'TND', UG:'UGX', ZM:'ZMW', ZW:'ZWG', EH:'MAD',
  AF:'AFN', AM:'AMD', AZ:'AZN', BH:'BHD', BD:'BDT', BT:'BTN', BN:'BND', KH:'KHR', CN:'CNY', CY:'EUR',
  GE:'GEL', IN:'INR', ID:'IDR', IR:'IRR', IQ:'IQD', IL:'ILS', JP:'JPY', JO:'JOD', KZ:'KZT', KW:'KWD',
  KG:'KGS', LA:'LAK', LB:'LBP', MY:'MYR', MV:'MVR', MN:'MNT', MM:'MMK', NP:'NPR', KP:'KPW', OM:'OMR',
  PK:'PKR', PS:'ILS', PH:'PHP', QA:'QAR', SA:'SAR', SG:'SGD', KR:'KRW', LK:'LKR', SY:'SYP', TW:'TWD',
  TJ:'TJS', TH:'THB', TL:'USD', TR:'TRY', TM:'TMT', AE:'AED', UZ:'UZS', VN:'VND', YE:'YER',
  AL:'ALL', AD:'EUR', AT:'EUR', BY:'BYN', BE:'EUR', BA:'BAM', BG:'EUR', HR:'EUR', CZ:'CZK', DK:'DKK',
  EE:'EUR', FI:'EUR', FR:'EUR', DE:'EUR', GR:'EUR', HU:'HUF', IS:'ISK', IE:'EUR', IT:'EUR', XK:'EUR',
  LV:'EUR', LI:'CHF', LT:'EUR', LU:'EUR', MT:'EUR', MD:'MDL', MC:'EUR', ME:'EUR', NL:'EUR', MK:'MKD',
  NO:'NOK', PL:'PLN', PT:'EUR', RO:'RON', RU:'RUB', SM:'EUR', RS:'RSD', SK:'EUR', SI:'EUR', ES:'EUR',
  SE:'SEK', CH:'CHF', UA:'UAH', GB:'GBP', VA:'EUR',
  AG:'XCD', BS:'BSD', BB:'BBD', BZ:'BZD', CA:'CAD', CR:'CRC', CU:'CUP', DM:'XCD', DO:'DOP', SV:'USD',
  GD:'XCD', GT:'GTQ', HT:'HTG', HN:'HNL', JM:'JMD', MX:'MXN', NI:'NIO', PA:'PAB', KN:'XCD', LC:'XCD',
  VC:'XCD', TT:'TTD', US:'USD',
  AR:'ARS', BO:'BOB', BR:'BRL', CL:'CLP', CO:'COP', EC:'USD', GY:'GYD', PY:'PYG', PE:'PEN', SR:'SRD',
  UY:'UYU', VE:'VES',
  AU:'AUD', FJ:'FJD', KI:'AUD', MH:'USD', FM:'USD', NR:'AUD', NZ:'NZD', PW:'USD', PG:'PGK', WS:'WST',
  SB:'SBD', TO:'TOP', TV:'AUD', VU:'VUV'
};
const countries = Object.entries(groups).flatMap(([region, codes]) => codes.split(' ').map(code => ({
  code, region, name: overrides[code] || names.of(code), aliases: aliases[code] || '', currency:countryCurrencies[code]
}))).sort((a,b) => a.name.localeCompare(b.name));
const featured = ['US','GB','CA','AU','IN','DE'];
const taxIndex = 'https://taxsummaries.pwc.com/';
const ifac = 'https://www.ifac.org/who-we-are/membership';
const caAnzDirectory = ['CA ANZ Find a CA','https://www.charteredaccountantsanz.com/find-a-ca'];
const localAccountantDirectories = {
  AU: [caAnzDirectory],
  NZ: [caAnzDirectory],
  CA: [
    ['CPA Ontario directories','https://www.cpaontario.ca/protecting-the-public/directories'],
    ['Western Canada CPA directories','https://www.cpawsb.ca/cpa-pep-overview/verify-or-find-a-cpa/']
  ],
  IE: [['Chartered Accountants Ireland','https://www.charteredaccountants.ie/find-a-firm']],
  SG: [['ISCA member verification','https://www.isca.org.sg/membership/member-services/member-directory']],
  US: [['NASBA CPA license lookup','https://www.cpaverify.org/']],
  ZA: [['SAICA member verification','https://www.saica.org.za/verify-a-member/']]
};
const guides = {
  US: {slug:'united-states', authority:['Internal Revenue Service','https://www.irs.gov/'], rates:['37%','21%','Varies'], labels:['Top federal income tax','Federal corporate tax','State and local sales tax'], notes:['Federal income tax is progressive. State or local income tax may also apply, and your filing status affects your federal brackets.','The federal corporate rate applies to C corporations. State corporate taxes and the rules for pass-through businesses are separate.','Sales taxes are set by states and localities. The rate and the items it covers depend on the location.'], directory:['IRS tax preparer directory','https://irs.treasury.gov/rpo/rpo.jsf']},
  GB: {slug:'united-kingdom', authority:['HM Revenue & Customs','https://www.gov.uk/browse/tax'], rates:['45%','25%','20%'], labels:['Top income tax','Main corporation tax','Standard VAT'], notes:['The 45% additional rate applies to relevant income bands in England, Wales and Northern Ireland. Scotland sets its own rates on earnings, pensions and most other non-savings income.','The main corporation tax rate is 25%. A lower rate or marginal relief may apply to companies with smaller taxable profits.','The standard VAT rate is 20%. Some goods and services qualify for reduced or zero rates or are exempt.'], directory:['ICAEW Find a Chartered Accountant','https://find.icaew.com/']},
  CA: {slug:'canada', authority:['Canada Revenue Agency','https://www.canada.ca/en/services/taxes.html'], rates:['33%','15%','5%'], labels:['Top federal income tax','Federal corporate tax','Federal GST'], notes:['You usually pay federal income tax plus a provincial or territorial amount. The federal system applies higher rates to successive portions of taxable income.','The general net federal corporate rate is 15%. Provincial tax generally applies as well, and eligible small businesses may have lower rates.','The federal GST is 5%. Depending on the province, a combined HST or a separate provincial sales tax may apply.'], directory:['CPA Canada and provincial bodies','https://www.cpacanada.ca/']},
  AU: {slug:'australia', authority:['Australian Taxation Office','https://www.ato.gov.au/'], rates:['45%','30%','10%'], labels:['Top resident income tax','Standard company tax','Standard GST'], notes:['Resident income tax rates rise as taxable income increases. The Medicare levy can apply separately, and foreign residents use different rates.','The standard company tax rate is 30%. Eligible base rate entities can qualify for a 25% rate.','GST is generally 10% on taxable sales. Some essentials and other categories can be GST-free or treated differently.'], directory:['Tax Practitioners Board register','https://www.tpb.gov.au/public-register']},
  IN: {slug:'india', authority:['Income Tax Department','https://www.incometax.gov.in/iec/foportal/'], rates:['30%','Varies','Multiple'], labels:['Top slab before add-ons','Corporate income tax','GST rates'], notes:['India uses income slabs. The applicable thresholds and deductions depend on the tax regime, and surcharge and cess can increase the total amount.','Company rates depend on factors such as company type, turnover and the tax regime it uses. Surcharge and cess can also apply.','GST uses multiple rates. The correct rate depends on the classification of the goods or services.'], directory:['ICAI CA Connect','https://caconnect.icai.org/']},
  DE: {slug:'germany', authority:['Federal Central Tax Office','https://www.bzst.de/EN/Home/home_node.html'], rates:['45%','15%','19%'], labels:['Top income tax','Base corporation tax','Standard VAT'], notes:['Personal income tax is progressive. A solidarity surcharge or church tax may apply based on your circumstances.','The base corporation rate is 15%, plus a solidarity surcharge. Municipal trade tax also matters and varies by location.','The standard VAT rate is 19%. A 7% rate applies to certain goods and services.'], directory:['German chamber of tax advisers directory','https://www.bstbk.de/de/steuerberaterverzeichnis']}
};
function planningCountryOptions(selected) {
  return countries.map(({code,name}) => `<option value="${code}"${code === selected ? ' selected' : ''}>${name}</option>`).join('');
}

const advisors = [
  {country:'GB', name:'Marul Chandak', title:'UK business partner · Lease accounting', firm:'LeazeOn', email:'marul.chandak@leazeon.com', linkedin:'marulchandak', source:'https://uk.linkedin.com/in/eshu-gupta', sourceLabel:'Public role announcement', note:'UK business contact. Professional credential confirmation pending.', quote:false},
  {country:'GB', city:'London', name:'Jon Dell', title:'Chartered accountant (ACA) · Personal tax and company accounts', firm:'Jon Ieuan Dell Limited', email:'hello@jdell.co.uk', linkedin:'jondell', source:'https://www.jdell.co.uk/', registry:'https://find.icaew.com/firms/london/jon-leuan-dell-limited/1FNQ1U'},
  {country:'GB', city:'Glasgow', name:'Katy Thomson', title:'Chartered accountant · Corporate and private client tax', firm:'Claritas Tax', email:'Katy.Thomson@claritastax.com', linkedin:'katy-thomson-815692a4', source:'https://claritastax.com/team/katy-thomson/'},
  {country:'GB', city:'Birmingham', name:'Iain Wright', title:'Chartered accountant and tax adviser · Corporate tax', firm:'Claritas Tax', email:'iain.wright@claritastax.com', linkedin:'iainwrightclaritas', source:'https://claritastax.com/team/iain-wright/'},
  {country:'GB', city:'Nottingham', name:'Charlotte Lynam', title:'Chartered accountant and tax adviser · Corporate and M&A tax', firm:'Claritas Tax', email:'charlotte.lynam@claritastax.com', linkedin:'charlotte-lynam-8babb9141', source:'https://claritastax.com/team/charlotte-lynam/'},
  {country:'CA', city:'Edmonton', name:'Lily Lo', title:'CPA · US–Canada cross-border tax', firm:'Lily Lo CPA Professional Corporation', email:'Lily@LilyLoCPA.com', linkedin:'LilyCPA', source:'https://www.lilylocpa.com/contact'},
  {country:'US', city:'Madison, Wisconsin', name:'Edward Blythe', title:'UK chartered accountant and US enrolled agent · Expat tax', firm:'Blythe & Co', email:'edward@blytheandco.com', linkedin:'edwardblythe', source:'https://blytheandco.com/about/'},
  {country:'AU', city:'Sydney', name:'Heath Stewart', title:'Chartered accountant · Business tax advisory', firm:'ECOVIS Clark Jacobs', email:'heath.stewart@ecovis.com.au', linkedin:'heathstewart', source:'https://ecovisclarkjacobs.com.au/team/heath-stewart/'},
  {country:'AU', city:'Sydney', name:'Andrew Pratt', title:'Chartered accountant · Tax and business advisory', firm:'ECOVIS Clark Jacobs', email:'andrew.pratt@ecovis.com.au', linkedin:'andrew-pratt-accru', source:'https://ecovisclarkjacobs.com.au/team/andrew-pratt/'},
  {country:'IN', city:'Mumbai', name:'Adityavikram Banka', title:'Chartered accountant · Tax and transaction advisory', firm:'Dhiraj & Dheeraj', email:'adityavikrambanka@gmail.com', linkedin:'adityavikrambanka', source:'https://startup.icai.org/wp-content/uploads/2025/01/CA-Adityavikram-Banka-Profile-1.pdf'},
  {country:'IN', city:'Surat', name:'Avi Agarwal', title:'Chartered accountant · Outsourced accounting and tax support', firm:'Anant Global KPO', email:'admin@anantglobalkpo.com', linkedin:'aviagarwal31', source:'https://www.anantglobalkpo.com/'},
  {country:'IE', city:'Dublin', name:'Cian O’Sullivan', title:'Chartered accountant and tax adviser · Private client tax', firm:'BDO Ireland', email:'cian.osullivan@bdo.ie', linkedin:'cian-o-sullivan1', source:'https://www.bdo.ie/en-gb/our-people/cian-o-sullivan-en'},
  {country:'NZ', city:'Auckland', name:'Kenina Court', title:'Chartered accountant · Business and investment advisory', firm:'Provia+MORE', email:'kenina.court@plusmore.co.nz', linkedin:'kenina-court', source:'https://plusmore.co.nz/provia-plusmore-office/provia-plusmore-team/'},
  {country:'DE', city:'Duisburg', name:'Eleonora Groos', title:'Steuerberaterin · SME taxation', firm:'PKF Fasselt', email:'eleonora.groos@pkf-fasselt.de', linkedin:'eleonora-groos-702779156', source:'https://www.pkf-fasselt.de/en/about-pkf/our-partnership/person/'},
  {country:'DE', city:'Berlin', name:'Julian Ehrhardt', title:'Steuerberater · Individual and corporate tax', firm:'PKF Fasselt', email:'Julian.Ehrhardt@pkf-fasselt.de', linkedin:'julianehrhardt', source:'https://www.pkf-fasselt.de/en/about-pkf/our-partnership/person/'},
  {country:null, name:'Mohasin Hossain', title:'ACCA · Remote bookkeeping, VAT and tax', note:'Serves UK and Irish clients remotely. Practice base unconfirmed.', email:'ledger@mohasinacca.co.uk', linkedin:'kazimohasin', source:'https://mohasinacca.co.uk/'}
];
