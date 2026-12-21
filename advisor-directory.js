// Public professional biographies and business contact details. Credentials are as stated by the source.
// LinkedIn-only profiles can be employees or public-sector professionals. Their client availability is unconfirmed.
function advisorMatchesQualification(person, qualification) {
  if (!qualification) return true;
  const title = person.title || '';
  const referral = Boolean(person.kind) || /credential confirmation pending|unconfirmed credential/i.test(person.note || '');
  const patterns = {
    chartered: /chartered accountant|\b(?:CA|FCA|ACA)\b|expert.comptable/i,
    certified: /certified (?:public |professional )?accountant|\b(?:CPA|FCPA|PMS)\b|public accountant/i,
    acca: /\b(?:ACCA|FCCA)\b/i,
    other: /registeraccountant|steuerberater|licensed|enrolled agent|\b(?:ICPAK|ICAB|DEC)\b/i
  };
  if (qualification === 'referral') return referral || !Object.values(patterns).some(pattern => pattern.test(title));
  return !referral && Boolean(patterns[qualification]?.test(title));
}

function advisorMatchesSpecialty(person, specialty) {
  const patterns = {
    tax: /\b(?:tax|taxation)\b/i,
    audit: /\bauditor?s?\b|\baudit\b/i,
    accounting: /\b(?:accounting|accountancy|bookkeeping)\b/i,
    business: /\b(?:financial|business|advisory|consulting|consultant)\b/i
  };
  return !specialty || Boolean(patterns[specialty]?.test(person.title || ''));
}

function advisorMatchesContact(person, contact) {
  switch (contact) {
    case 'email': return Boolean(person.email);
    case 'linkedin': return Boolean(person.linkedin);
    case 'both': return Boolean(person.email && person.linkedin);
    case 'quote': return Boolean(person.email && person.quote !== false);
    default: return true;
  }
}

const researchedAdvisorProfiles = [
  ['DZ', 'Riad Abdallah Otsmane', 'Chartered accountant / CPA', 'Ecovis Audit Algeria', 'Algiers', 'riad.otsmane@ecovis.dz', 'https://dz.ecovis.com/contact/'],
  ['AD', 'Josep Garcia', 'Accountant and tax adviser', 'Advantia Assessors', 'Andorra la Vella', 'josepgarcia@advantia.ad', 'https://www.ggi.com/contacts/7QnLzMz2EG'],
  ['AZ', 'Araz Hüseynov', 'Certified professional accountant (PMS)', 'Meridian Tax Partners', 'Baku', 'info@meridiantax.az', 'https://meridiantax.az/en', 'firm'],
  ['BB', 'Brett Massiah', 'Fellow of ICAB · CPA', 'NEXA', '', 'bmassiah@nexa.bb', 'https://nexa.bb/brett-massiah/'],
  ['BY', 'Natalia Shulzhenko', 'ACCA member · tax and accounting', 'SCHNEIDER GROUP', 'Minsk', '', 'https://schneider-group.com/en/about/team/Natalia-Shulzhenko/'],
  ['BJ', 'Chrystelle M. Dohou', 'Expert-comptable', 'Warys Conseils', 'Calavi', 'chrystelle.dohou@warys-conseils.com', 'https://www.warysconseils.com/'],
  ['BT', 'Tshechu', 'FCPA (Australia)', 'Tshechu & Associates', '', 'tshechu.associates@gmail.com', 'https://www.bhutanaudit.gov.bt/wp-content/uploads/2025/07/6.-Tshechu-AssociatesBH_1.pdf#page=5', 'firm'],
  ['BI', 'Hervé Ndayininahaze', 'Certified public accountant · managing partner', 'Hashen Consulting', '', '', 'https://hashenconsulting.com/team/'],
  ['CD', 'Joseph Dhena Ndahora', 'CPA · consulting and taxation', 'AGeC SARL', 'Kinshasa', 'agec@agec-rdc.com', 'https://agec-rdc.com/en_us/', 'firm'],
  ['DK', 'Peter Seeberg', 'State-authorised public accountant · tax', 'Redmark', '', 'ps@redmark.dk', 'https://redmark.dk/en/find-your-advisor/'],
  ['FI', 'Susanna Salminen', 'Certified accountant · partner', 'AccountingROCKS', '', 'susanna.salminen@accountingrocks.fi', 'https://www.accountingrocks.fi/tietoa-meista/'],
  ['IS', 'Pétur Örn Björnsson', 'Certified public accountant · tax advisory', 'Kapital Ráðgjöf', 'Reykjavík', 'petur@kapitalradgjof.is', 'https://fjarhusid.is/en/kapital-radgjof/'],
  ['IR', 'Nasrollah Saadati', 'Certified public accountant · partner', 'McMillan Woods Iran', 'Tehran', 'abdidehmohaseban@iacpa.ir', 'https://www.mcmillanwoods.com/global-offices/global-office-iran/', 'firm'],
  ['XK', 'Xhevdet Beqiri', 'CPA · certified statutory auditor', 'Nexia Kosovo', 'Pristina', 'xhevdetbeqiri@nexia-ks.com', 'https://nexia-ks.com/en/about/our-people/'],
  ['LI', 'Aurelian Reisner', 'Swiss certified public accountant', 'SERATIO Law & Tax', 'Vaduz', 'a.reisner@seratio.li', 'https://www.seratio.li/de/ueber-seratio/'],
  ['MG', 'Randriamiandrisoa Jean Patrick', 'Chartered accountant', 'Cabinet APEX Audit', 'Antananarivo', 'apex.audit@gmail.com', 'https://reanda-international.com/firms/cabinet-apex-audit', 'firm'],
  ['MV', 'Ibrahim Naeem', 'Chartered accountant · managing partner', 'Naeem & Jinan LLP', '', 'i.naeem@naeem-jinan.com', 'https://naeem-jinan.com/people/'],
  ['MC', 'Carole Kloosterman', 'Chartered accountant and legal auditor', 'Kloosterman', 'Monaco', 'carole@kloosterman.mc', 'https://kloosterman.mc/'],
  ['NL', 'Wim Cox', 'Registeraccountant (RA)', 'Cox360', '', 'wim@cox360.nl', 'https://www.cox360.nl/en/over-wim/'],
  ['NE', 'Kader Kaneye', 'Chartered accountant · executive partner', 'HLB KMC West Africa', '', '', 'https://www.kmc-hlb.com/meet-our-leadership-team/'],
  ['CG', 'Sylvester Njumbe', 'FCA · managing partner', 'BDO Republic of Congo', '', 'roc@bdo-ea.com', 'https://www.bdo-ea.com/en-gb/our-people/sylvester-njumbe%2C-fca%2C-phd', 'firm'],
  ['WS', 'Catherine Viona Curry', 'Certified public accountant', 'Independent practice', 'Apia', 'vionacurry@samoa.ws', 'https://sifa.ws/accounting-firms-3/'],
  ['SM', 'Giulia Magnani', 'Chartered accountant and auditor · taxation', 'Sfera Professionisti Associati', '', 'g.magnani@sferastp.com', 'https://www.sferastp.com/en/portfolio/giulia-magnani-2/'],
  ['KN', 'Tian Arthurton', 'FCCA · founder', 'Pinnacle Outsourced Accounting Solutions', 'Frigate Bay', 'info@pinnacleoutsourced.com', 'https://www.pinnacleoutsourced.com/about', 'firm'],
  ['SR', 'Hans Girjasing', 'CA / AA · accounting and tax', 'RHG Accountants & Belastingadviseurs', 'Paramaribo', 'Hansgirjasing@gmail.com', 'https://rhgaccountants.com/over-rhg/'],
  ['MD', 'Vladimir Melnic', 'ACCA member · tax partner', 'Taxaco Group', 'Chișinău', 'vmelnic@taxaco.biz', 'https://storage.mtender.gov.md/get/3440261b-d12b-4ee5-943f-14b693d2ed23-1701334224370#page=12'],
  ['BD', 'Mohammed Tofazzul Hussain', 'FCA · managing partner', 'Amin Hussain & Co.', 'Dhaka', 'Tofazzul@aminhussain.com', 'https://aminhussain.com/'],
  ['CN', 'Pingwen Hu', 'Chartered accountant / CPA · tax consultant', 'Ecovis Focus China', '', '', 'https://www.ecovis.com/focus-china/person/pingwen-hu/'],
  ['FR', 'Céline Durand', 'French chartered accountant (DEC) · CPA', 'RSM France', 'Paris', 'celine.durand@rsmfrance.fr', 'https://www.rsm.global/france/en/people/celine-durand'],
  ['ID', 'Rexon Nainggolan', 'CPA, CA · managing partner', 'KAP Rexon Nainggolan & Rekan', '', 'rexon@kaprexon.com', 'https://www.kaprexon.com/'],
  ['JP', 'Hiroki Ouchi', 'Japanese CPA · registered tax accountant', 'Bespoke Partner', 'Tokyo', 'houchi@bespokep.com', 'https://bespoke-pro.jp/en/index.html'],
  ['KE', 'Kamal Anantroy Bhatt', 'ICPAK member · managing partner', 'Anant Bhatt LLP', '', 'kamal@anantbhatt.com', 'https://www.anantbhattllp.com/team'],
  ['NG', 'Ayuba Audu', 'FCA · principal partner', 'Audu Ayuba & Co.', '', 'contact@auduayuba.com', 'https://www.auduayuba.com/', 'firm'],
  ['SG', 'Yap Boon Pang', 'CA Singapore, FCCA · partner', 'Pinebridge LLP', 'Singapore', 'boonpang@pinebridgellp.com', 'https://www.accmaster.com.sg/about-us-team-people'],
  ['AE', 'Gopu Rama Naidu', 'FCA, CPA, ACCA · managing partner', 'KGRN Accounting Associates', 'Dubai', '', 'https://integra-international.net/find-an-integra-firm/find-firm-profile/name/gopu-naidu/'],
  ['MY', 'Eu Hui Jing', 'MIA chartered accountant · tax director', 'TKT & Partners', '', 'euhj@tktpartners.com.my', 'https://tktpartners.com.my/about-us/'],
  ['MY', 'Huang Shze Jiun', 'MIA chartered accountant · licensed tax agent', 'Baker Tilly Malaysia', 'Johor Bahru', 'sj.huang@bakertilly.my', 'https://www.bakertilly.my/meet-the-team-2', '', 'huangshzejiun'],
  ['MY', 'Cheryl Wong Cheah Ling', 'Chartered accountant · approved tax agent', 'Hills & Cheryl Corporate Advisory', '', 'cheryl@cwca.com.my', 'https://www.cwca.com.my/about-us/our-specialists-profile/'],
  ['ZA', 'Deshen Rabinarain', 'CA(SA) · tax and advisory', 'PKF Johannesburg', 'Johannesburg', 'deshenr@pkfjhb.co.za', 'https://www.pkf.co.za/our-firms/pkf-johannesburg'],
  ['SZ', 'Thabsile Ntshalintshali', 'FCCA · chartered accountant (Eswatini)', 'Orange Capital Partners', 'Ezulwini', 'thabsile@orangecp.com', 'https://orangecp.com/thabsile-ntshalintshali/'],
  ['PS', 'Issa Abu Farha', 'Certified public accountant', 'Al Shayeb Auditing & Accountancy Corporation', '', 'info@alshayebco.com', 'https://www.ggi.com/contacts/1q9VXq2jBJ', 'firm'],
  ['DM', 'Orlando A. Richards', 'FCCA, CA · partner', 'KPB Chartered Accountants', '', '', 'https://kpbcharteredaccountants.com/about-kpb-chartered-accountants.html'],
  ['SY', 'Bassel Saleh', 'Syrian certified public accountant', 'Bassel Saleh & Co.', '', 'info@basselsalehco.com', 'https://basselsalehco.com/team/bassel-saleh/', 'firm'],
  ['SD', 'Amira AR Musa', 'FCCA · partner', 'McMillan Woods Sudan', 'Khartoum', 'sudan@mcmillanwoods.com', 'https://www.mcmillanwoods.com/global-offices/global-office-sudan/', 'firm'],
  ['RU', 'Ruslan Nizamov', 'ACCA · partner', 'KBK Accounting', 'Moscow', '', 'https://kbk-accounting.ru/en/contact-us/'],
  ['MR', 'Malainine El Moujtaba', 'CPA · founder', 'MAUREX-SA', 'Nouakchott', '', 'https://maurex.mr/about/', '', 'malainine-el-moujtaba-944322240'],
  ['VU', 'Scott Proud', 'CPA · accounting practitioner', 'iCOUNT Accountants Consultants Advisors', 'Port Vila', '', 'https://vu.linkedin.com/in/scott-proud-416344b', 'linkedin', 'scott-proud-416344b'],
  ['BA', 'Denis Zukic', 'CPA · accounting consultant', 'FEB d.d. Sarajevo', 'Sarajevo', '', 'https://ba.linkedin.com/in/deniszukic', 'linkedin', 'deniszukic'],
  ['CF', 'Antoine Matouc', 'Chartered accountant · financial management', 'Private and public sectors', 'Bangui', '', 'https://cf.linkedin.com/in/antoine-matouc-3a731317', 'linkedin', 'antoine-matouc-3a731317'],
  ['TD', 'Thierry Tiaho', 'Expert-comptable', 'SEC TIAHO & ASSOCIÉS SAS', 'N’Djamena', '', 'https://td.linkedin.com/in/thierry-tiaho-0606a11aa', 'linkedin', 'thierry-tiaho-0606a11aa'],
  ['MH', 'Monica Clark', 'CPA (Philippines) · accounting and bookkeeping', 'Flexure', 'Majuro', '', 'https://mh.linkedin.com/in/clarkmonicam', 'linkedin', 'clarkmonicam'],
  ['NR', 'Teu Teulilo', 'Chartered accountant (CA ANZ) · public financial management', 'Republic of Nauru', 'Yaren', '', 'https://nr.linkedin.com/in/teu-teulilo', 'linkedin', 'teu-teulilo'],
  ['FM', 'Marites Delos Reyes', 'CPA · accounting and financial management', 'Etscheit’s Enterprises', 'Pohnpei', '', 'https://fm.linkedin.com/in/marites-delos-reyes-32147622', 'linkedin', 'marites-delos-reyes-32147622'],
  ['PW', 'Douglas Alboria', 'CPA · accounting', 'Palau Adventist Wellness Center', 'Koror', '', 'https://pw.linkedin.com/in/douglas-alboria-cpa-a46783111', 'linkedin', 'douglas-alboria-cpa-a46783111'],
  ['GN', 'James O. Alagbe', 'FCA · financial services', 'FBNBank Guinée', 'Conakry', '', 'https://gn.linkedin.com/in/james-o-alagbe-fca-mba-cisa-0a9399171', 'linkedin', 'james-o-alagbe-fca-mba-cisa-0a9399171'],
  ['CU', 'Matthew Pickles', 'ACA · accounting and transaction advisory', 'EY', 'Havana', '', 'https://cu.linkedin.com/in/matthew-pickles-a9610353', 'linkedin', 'matthew-pickles-a9610353']
].map(([country, name, title, firm, city, email, source, contactKind, linkedin]) => ({
  country, name, title, firm, city, email, source, linkedin,
  sourceLabel: contactKind === 'linkedin' ? 'Public LinkedIn profile' : 'Professional source',
  emailLabel: contactKind === 'firm' ? 'Firm email' : 'Public email',
  note: contactKind === 'linkedin' ? 'Qualification and location are self-reported on LinkedIn. Confirm practising status and availability.' : 'Qualification is reported by the published professional source. Confirm current registration and availability.',
  quote: Boolean(email)
}));

// The PKF Global firm directory publishes these contact names by office location.
// These are directory leads. The network listing alone does not establish an individual's qualification or availability.
const networkAdvisorContacts = [
  ['ES', 'Jose Queipo de Llano', 'AB Integro - Malaga', 'Malaga'],
  ['CM', 'Christopher Awungjia', 'ACN & Co - Buea', 'Buea'],
  ['GT', 'Olga Siomara Arevalo de Gutierrez', 'Arevalo Perez, Iralda y Asociados, S.C', 'Guatemala City'],
  ['PA', 'Jorge Avila', 'Avila Y Asociados S.A', 'Panama'],
  ['UA', 'Valeriya Zaytseva', 'European Consulting and Appraisal Center LLC', 'Kyiv'],
  ['NA', 'Amanda Rossouw', 'PKF Financial Consulting-Services (Pty) Ltd - Mariental', 'Mariental'],
  ['BO', 'Mariela Garcia Rodriguez', 'GDCON S.R.L. - Cochabamba', 'Cochabamba'],
  ['SI', 'Luka Vremec', 'GM revizija - Ljubljana', 'Ljubljana'],
  ['LA', 'Hathsady Douangboupha', 'Grand Accounting Consultant & Auditing Services - Vientiane', 'Vientiane'],
  ['NI', 'Aldo Eli Guerra L', 'Guerra & Co', 'Managua'],
  ['DO', 'Hector Guzman Desangles', 'Guzman Tapia PKF', 'Santo Domingo'],
  ['PG', 'Paul Kiruwi', 'KTK Accountants - Papua New Guinea', 'Papua New Guinea'],
  ['YE', 'Mansoor Daghar', 'Mansoor Daghar & Partner for Auditing & Financial Consulting (MHD) - Hodeidah', 'Hodeidah'],
  ['LY', 'Tarek Mohamed Brigh', 'Mohamed O Alhadi Office - Tripoli', 'Tripoli'],
  ['GD', 'Henry A. Joseph', 'Pannell Kerr Forster (gd)', 'St George\'s'],
  ['HR', 'Jeni Krsticevic', 'PKF FACT Revizija - Zagreb', 'Zagreb'],
  ['PY', 'Nicolas Airaldi', 'PKF A&M Consulting S.S', 'Ciudad del Este, Alto Parana'],
  ['AL', 'Taulant Asllani', 'PKF Albania - Tirana', 'Tirana'],
  ['CZ', 'Jiri Valenta', 'PKF APOGEO - Brno', 'Brno'],
  ['TG', 'Dieudonné Djetaba', 'PKF BAGE', 'Lomé'],
  ['BE', 'Jeroen Rans', 'PKF BOFIDI - Leuven', 'Herent'],
  ['BN', 'Yun Chin Lee', 'PKF(Brunei) - Darussalam', 'Kampong Kiulap'],
  ['CO', 'Hector Henry Cabrera Rayo', 'PKF Cabrera Internacional', 'Bogota'],
  ['IT', 'Gianluca Gatti', 'PKF Italia - Bologna', 'Bologna'],
  ['CR', 'Pablo Castro', 'PKF JC & Asociados - San Carlos', 'San Carlos'],
  ['ML', 'Aliou Toure', 'PKF Mali - Exafi', 'Bamako'],
  ['PH', 'Glenn Magcaling', 'PKF R S Bernaldo & Associates', 'Manila'],
  ['NO', 'Jo-Inge Knutsen', 'PKF ReVisjon - Oslo', 'Oslo'],
  ['SN', 'Papa Bathie Gueye', 'PKF Rubiks', 'Dakar'],
  ['ST', 'Lourenco Lobo', 'PKF São Tomé e Príncipe', ''],
  ['CH', 'Anja Walter', 'PKF Services Ltd - Baar', 'Baar'],
  ['KZ', 'Semen Berezhnoy', 'PKF Kazakhstan - Almaty', 'Almaty'],
  ['GH', 'Albert Addo Cofie', 'PKF (gh) - Accra', 'Accra'],
  ['MU', 'Christine Sek Sum', 'PKF (Mauritius)', 'Port Louis'],
  ['HN', 'Eddy A. Tovar', 'PKF & Co.- Tovar Lopez', 'Tegucigalpa'],
  ['TZ', 'Mustansir Gulamhussein', 'PKF Advisory Limited', 'Dar es salaam'],
  ['VN', 'Dang Van', 'PKF AFC Vietnam - Binh Duong', 'Binh Duong'],
  ['AF', 'Qamar Ali Mumtaz', 'PKF Afghanistan', 'Kabul'],
  ['BH', 'Maged Haleem', 'PKF Al Bassam & Co. - Manama', 'Manama'],
  ['SA', 'Mohamed Gamal', 'PKF Al Bassam & Co. - Al-Khobar', 'Al Khobar'],
  ['FJ', 'Nur Bano Ali', 'PKF Aliz Pacific - Nadi', 'Nadi'],
  ['IL', 'Haim Halfon', 'PKF Amit Halfon - Tel Aviv', 'Tel Aviv'],
  ['AO', 'Tiago Rocha', 'PKF Angola', 'Luanda'],
  ['SS', 'Atul Shah', 'PKF Associates', 'Juba'],
  ['AR', 'Julian Laski', 'PKF Audisur', 'Buenos Aires'],
  ['LU', 'Yves Mertz', 'PKF Audit & Conseil - Luxembourg', 'Luxembourg'],
  ['AM', 'Gor Davtyan', 'PKF Audit Service', 'Yerevan'],
  ['JM', 'Aulous Madden', 'PKF Aulous F Madden & Co - St Ann', 'St Ann'],
  ['GY', 'Harry Narine', 'PKF, Barcellos, Narine & Co', 'Georgetown'],
  ['BZ', 'Jose A. Bautista', 'PKF Belize', 'Belize City'],
  ['BW', 'Tim Roddy', 'PKF Botswana', 'Gaborone'],
  ['BR', 'Cleverson Lacerda', 'PKF Brazil - Ribeirão Preto', 'Ribeirão Preto'],
  ['BG', 'Yulia Peeva', 'PKF Bulgaria - Sofia', 'Sofia'],
  ['CV', 'Roberto Figueira', 'PKF Cape Verde', 'Ilha de Santiago'],
  ['VE', 'Beniamino Carpentieri', 'PKF Carpentieri Colmenares & Asociados', 'Caracas'],
  ['BS', 'Renee D. Lockhart', 'PKF Chartered Accountants', 'Nassau'],
  ['LB', 'Elie Chartouni', 'PKF Chartouni - Beirut', 'Beirut'],
  ['CL', 'Antonio Gonzalez', 'PKF Chile', 'Santiago'],
  ['AT', 'Clemens Corti alle Catene', 'PKF Corti & Partner - Graz', 'Graz'],
  ['KH', 'Fong Vathana', 'PKF Covenant', ''],
  ['DJ', 'Mohamed Youssouf Aouled', 'PKF Djibouti', 'Ville'],
  ['RO', 'Carmen Mataragiu', 'PKF Econometrica - Cluj Napoca', 'Cluj-Napoca'],
  ['EC', 'Manuel Garcia', 'PKF Ecuador - Guayaquil', 'Guayaquil'],
  ['SV', 'Horacio Alfredo Castellanos Chacón', 'PKF El Salvador', 'San Salvador'],
  ['EE', 'Rein Ruusalu', 'PKF Estonia-Tallinn', 'Tallinn'],
  ['PK', 'Ejaz Hussain Rathore', 'PKF-F.R.A.N.T.S.-(Pakistan) - Islamabad', 'Islamabad'],
  ['CI', 'Antoine Lawson', 'PKF Francophone West Africa - Abidjan', 'Vallon'],
  ['GM', 'Donald Kaye', 'PKF Gambia', 'Banjul'],
  ['GE', 'Marine Marsagishvili', 'PKF Georgia - Tbilisi', 'Tbilisi'],
  ['GR', 'Christos Vlachos', 'PKF Hellas - Athens', 'Athens'],
  ['TR', 'Kadir Sayici', 'PKF Istanbul', 'Istanbul'],
  ['HU', 'Gyorgy Pataki', 'PKF Hungary - Budapest', 'Budapest'],
  ['MN', 'Tamir Amarbayasgalan', 'PKF-IFS Mongolia - Ulaanbaatar', 'Ulaanbaatar'],
  ['ET', 'Debbie Dell', 'PKF Ethiopia', 'Addis Ababa'],
  ['IQ', 'Mohammed Khattab', 'PKF Iraq - Erbil', 'Erbil'],
  ['JO', 'Mohammed Khattab', 'PKF Jordan - Amman', 'Shmeisani Amman'],
  ['KR', 'June Ki Choi', 'PKF Seo-hyun - Busan', 'Busan'],
  ['KW', 'Tareq Bouresli', 'PKF Kuwait Bouresli & Co - Kuwait City', 'Kuwait City'],
  ['TN', 'Lassaad Marwani', 'PKF Lassaad Marwani & Co', 'Tunis'],
  ['LV', 'Maruta Zorgenfreija', 'PKF Latvia SIA - Marupe', 'Marupe'],
  ['LS', 'Sunday Adache', 'PKF Lesotho', 'Maseru'],
  ['LR', 'Nim\'ne E Mombo', 'PKF Liberia', 'Monrovia'],
  ['LT', 'Omar Tarawneh', 'PKF Lithuania - Vilnius', 'Vilnius'],
  ['MK', 'Nikolaki Miov', 'PKF Macedonia - Skopje', 'Skopje'],
  ['UZ', 'Farrukh Islamov', 'PKF Mak Alyans - Tashkent', 'Tashkent'],
  ['MT', 'George Mangion', 'PKF Malta - Birkirkara', 'Birkirkara'],
  ['SL', 'Madonna Thompson', 'PKF Mason Hill', 'Freetown'],
  ['MX', 'Eric Palma', 'PKF México - Cancun', 'Cancun, Quintana Roo'],
  ['MA', 'Abdellatif Zarkal', 'PKF Morocco', 'Casablanca'],
  ['MZ', 'Ricardo Coelho', 'PKF Mozambique', 'Maputo'],
  ['CY', 'George Koukoumas', 'PKF Nicosia', 'Nicosia'],
  ['OM', 'Ian R. Pereira', 'PKF Oman - Muscat', 'Muscat'],
  ['PL', 'Agnieszka Chamera', 'PKF Poland - Gdansk', 'Gdansk'],
  ['PT', 'Jose de Sousa Santos', 'PKF Portugal - Lisbon', 'Lisbon'],
  ['QA', 'Waleed Al Saadi', 'PKF Qatar - Doha', 'Doha'],
  ['EG', 'Hany Rashed', 'PKF Rashed, Badr & Co', 'Cairo'],
  ['SE', 'Karin Rosén', 'PKF Revidentia AB - Stockholm', 'Stockholm'],
  ['RW', 'Erick Njuguna', 'PKF Rwanda Limited', 'Kigali'],
  ['RS', 'Petar Grubor', 'PKF Serbia - Belgrade', 'Belgrade'],
  ['ME', 'Petar Grubor', 'PKF Serbia - Podgorica', 'Podgorica'],
  ['SC', 'Nico Ackermann', 'PKF Seychelles', 'Eden Island'],
  ['SK', 'Peter Sebest', 'PKF Slovensko - Bratislava', 'Bratislava'],
  ['SO', 'Enock Barongo', 'PKF Somalia/Somaliland', 'Somaliland Hargeisa'],
  ['LC', 'J. Wendell Skeete', 'PKF St. Lucia', 'Castries'],
  ['NP', 'Shashi Satyal', 'PKF T.R. Upadhya & Co.', 'Kathmandu'],
  ['TW', 'Ronnie Chang', 'PKF Taiwan - Kaohsiung City', 'Kaohsiung City'],
  ['TJ', 'Sirojiddin Karimov', 'PKF Tajikistan - Dushanbe', 'Dushanbe'],
  ['TH', 'John Sim', 'PKF Thailand - Bangkok', 'Bangkok'],
  ['UG', 'Charles Oguttu', 'PKF Uganda', 'Kampala'],
  ['UY', 'Federico Carrau', 'PKF Uruguay', 'Montevideo'],
  ['PE', 'Renato Vila', 'PKF Vila Naranjo', 'Lima'],
  ['ZM', 'Antony Ranjan', 'PKF Zambia - Livingstone', 'Livingstone'],
  ['ZW', 'Sydney Bvurere', 'PKF Zimbabwe - Bulawayo', 'Bulawayo'],
  ['MW', 'Gulam Bhana', 'PKG Associates Malawi', 'Lilongwe'],
  ['AG', 'Wilbur/Omax Harrigan/Gardner', 'Leeward Islands - St Johns', 'St Johns W1'],
  ['MM', 'Thida Cho Win', 'PKF Myanmar - Yangon', 'Yangon'],
  ['TT', 'Renee-Lisa Philip', 'PKF Trinidad', 'Port of Spain']
].map(([country, name, firm, city]) => ({
  country, name, firm, city,
  title: 'Published accounting-network contact',
  kind: 'network',
  source: 'https://pkf.com/pkf-firms/',
  sourceLabel: 'PKF Global directory',
  note: 'Named contact for this listed office. Confirm their current role, credentials and contact details through the directory.',
  quote: false
}));

// Firm-level and registry leads where an individual practitioner could not be confirmed.
const accountingFirmContacts = [
  ['BF', 'Cabinet Pierre Abadie', 'Accounting and tax advisory firm', 'Ouagadougou', 'pierre@abadie.bf', 'https://pierreabadie.com/'],
  ['KM', 'IBG Consulting', 'Accounting and audit firm', 'Moroni', 'ibgconsulting@yahoo.com', 'https://wiya.info/en/company/ibg-consulting'],
  ['GA', 'Delta Grant Thornton', 'Chartered accounting firm', 'Libreville', '', 'https://www.grantthornton.ga/en/about-us2/'],
  ['GW', 'Audi-Conta', 'Registered chartered accountancy firm', 'Bissau', 'geral@audicontabissau.gw', 'https://audicontabissau.gw/in-english/'],
  ['HT', 'Gaillard, Nader Leger', 'Registered chartered accountancy firm', 'Pétion-Ville', 'info@gnl.ht', 'https://www.gnl.ht/about-us'],
  ['SZ', 'KRES Chartered Accountants', 'Chartered accountancy practice', 'Manzini', 'info@kres.africa', 'https://kres.africa/contact-us/'],
  ['PS', 'Safadi Certified Public Accountants', 'CPA firm', 'Hebron', 'accounts@safadicpa.com', 'https://safadicpa.com/en/contact'],
  ['SB', 'Baoro & Associates CPA', 'Certified practising accounting firm', 'Honiara', 'info@baoroassociates.com', 'https://www.baoroassociates.com/'],
  ['LK', 'Nusith Kumaratunga & Company', 'Chartered accounting and tax advisory firm', 'Pita Kotte', 'info@nusithkumaratunga.com', 'https://www.nusithkumaratunga.com/nusith_kumaratunga.html'],
  ['VC', 'DeFreitas & Associates', 'Chartered accounting firm', '', 'info@defreitas-consulting.com', 'https://www.ntrc.vc/docs/annual%20report/NTRC_Annual_Report_2025_public.pdf#page=65'],
  ['SY', 'Bassel Saleh & Co.', 'CPA firm · tax services', '', 'info@basselsalehco.com', 'https://basselsalehco.com/'],
  ['TL', 'Decardo Public Accountant', 'Public accounting firm', 'Dili', 'auditor@decardotiles.com', 'https://www.decardotiles.com/'],
  ['TO', 'JK Chartered Accountants', 'Chartered accountancy and listed tax agent', '', 'kisione@jkca.to', 'https://www.revenue.gov.to/sites/default/files/inline-files/TA%20LIST%202025-2026.pdf%201.pdf#page=1'],
  ['TM', 'Sarayly Group', 'Audit and tax advisory firm', 'Ashgabat', 'taxadvisor@saraylygroup.com.tm', 'https://saraylygroup.com/saraylygroup-contact/'],
  ['ZA', 'LPH Chartered Accountants', 'Chartered accountancy firm · tax enquiries', 'Cape Town', 'tax@lph.co.za', 'https://www.lph.co.za/contact-us/'],
  ['KI', 'Baoro & Associates CPA', 'Accounting firm serving Kiribati (Solomon Islands based)', '', 'info@baoroassociates.com', 'https://www.baoroassociates.com/', 'regional'],
  ['GQ', 'PKF CEMAC', 'Regional accounting network serving Equatorial Guinea', '', '', 'https://www.pkf-cemac.com/equatorial-guinea/', 'regional'],
  ['MR', 'MAUREX-SA', 'Tax and accounting advisory firm', 'Nouakchott', '', 'https://maurex.mr/about/'],
  ['BA', 'Econsult', 'Certified accounting and tax consulting firm', 'Sarajevo', 'info@econsult.ba', 'https://www.econsult.ba/en'],
  ['CF', 'Bureau Comptable et Fiscal', 'CEMAC-approved accounting and tax firm', 'Bangui', 'bcf@bcf-afrique.com', 'https://www.bcf-afrique.com/contact/'],
  ['TD', 'Bureau Comptable et Fiscal', 'Accounting and tax firm', 'N’Djamena', 'bcf@bcf-afrique.com', 'https://www.bcf-afrique.com/contact/'],
  ['CU', 'Deus Expertos Contables', 'Accounting and tax advisory practice', 'Havana', 'deusexpertoscontables@gmail.com', 'https://deuscontables.com/contactenos/'],
  ['ER', 'Abraham Isaac & Company', 'Licensed public accounting firm', 'Asmara', '', 'https://www.hlberitrea.com/about-us/'],
  ['GN', 'AS Consulting', 'Accounting and tax consulting firm', 'Conakry', 'Contact@asconsulting-guinea.com', 'https://www.asconsulting-guinea.com/'],
  ['KG', 'HLB TAXENCE', 'Tax and accounting consultancy', 'Bishkek', '', 'https://www.hlbkyrgyzstan.com/hlb-taxence/'],
  ['FM', 'OIC Services Agency', 'Accounting and bookkeeping practice', '', '', 'https://www.oicmicronesia.fm/accounting-and-bookkeeping-fsm'],
  ['TV', 'IGA Group', 'Accounting services for Tuvalu (regional provider)', '', '', 'https://igagroup.com/tuvalu-accountancy/', 'regional'],
  ['KP', 'Yulchon LLC', 'South Korea-based tax practice with North Korea expertise', 'Seoul', 'sangsong@yulchon.com', 'https://yulchon.com/en/professionals/song-sangwoo/195/page.do', 'regional'],
  ['EH', 'Ramzi Conseil', 'Accounting and tax advisory practice', 'Laâyoune', 'ramziconseil@gmail.com', 'https://www.ramziconseil.com/contact'],
  ['VU', 'Adams & Company', 'Chartered accountancy practice', 'Port Vila', 'steve@adamsandcompany.com.vu', 'https://www.accountant.vu/'],
  ['PW', 'Palau Board of Accountancy', 'Official list of licensed accountants and firms', 'Koror', '', 'https://www.palauopa.org/pdf/boa/2026-Licensures-26-01-03.30.2026.pdf#page=1', 'registry']
].map(([country, name, title, city, email, source, kind = 'firm']) => ({
  country, name, title, city, email, source, kind,
  emailLabel: 'Firm email',
  sourceLabel: kind === 'registry' ? 'Official register' : 'Firm source',
  note: kind === 'regional' ? 'Cross-border referral for this jurisdiction. Confirm whether the provider can advise on your situation.' :
    kind === 'registry' ? 'Search the official list of licensed practitioners.' :
      'Public firm listing. Contact the practice to identify an appropriately qualified accountant.',
  quote: Boolean(email) && kind !== 'registry'
}));

advisors.push(...researchedAdvisorProfiles, ...networkAdvisorContacts, ...accountingFirmContacts);

