const paths = {
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4M8 15h2m4 0h2"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon:'<path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 5h2m4 0h2m-8 4h2m4 0h2"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
  bookmark:'<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
  briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18m-9 0v2"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  external:'<path d="M13 5h6v6m0-6-9 9M10 5H5v14h14v-5"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const main = document.querySelector('#main');
const search = document.querySelector('#search');
const dialog = document.querySelector('#quote');
const byCode = new Map(countries.map(country => [country.code, country]));
const favoritesKey = 'taxhub-favorites';
let favorites = new Set();
let favoritesSaving = false;
function loadFavorites() {
  try {
    const stored = readTaxHubSaved(favoritesKey);
    favorites = new Set(Array.isArray(stored) ? stored.filter(code => byCode.has(code)) : []);
  } catch { favorites = new Set(); }
}
let region = 'All regions';
let browsing = false;
let countryPage = 1;
const listPageSizes = [12, 24, 48];
let countryPageSize = listPageSizes[0];
let activeQuote = null;
const ext = (label, url) => `<a class="text-link" href="${url}" target="_blank" rel="noopener noreferrer">${label} ${icon('external')}</a>`;
const flag = (country) => `<span class="flag" aria-hidden="true">${country.code}<img src="https://flagcdn.com/w80/${country.code.toLowerCase()}.png" alt=""></span>`;
const bookmark = ({code,name}, withText = false) => `<button class="${withText ? 'secondary' : 'icon-btn'}" type="button" data-bookmark="${code}" aria-label="${favorites.has(code) ? 'Remove' : 'Save'} ${name} ${favorites.has(code) ? 'from' : 'to'} favorites" aria-pressed="${favorites.has(code)}">${icon('bookmark')}${withText ? (favorites.has(code) ? 'Saved' : 'Save country') : ''}</button>`;
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}\p{M} ]/gu,'').trim();
const matches = (country, query) => normalize(typeof translatedSearchText === 'function' ? translatedSearchText(country.name) : country.name).includes(query) || normalize(country.aliases).includes(query) || country.code.toLowerCase() === query;
function card(country) {
  const guide = guides[country.code];
  const rates = guide ? `<div class="rates">${guide.rates.map((rate,index) => `<div><strong>${rate}</strong><small>${['Income tax','Corporate tax','VAT / Sales tax'][index]}</small></div>`).join('')}</div>` : '';
  return `<article class="card"><div class="card-top"><div class="card-head">${flag(country)}<div><h3><a href="#country/${country.code}">${country.name}</a></h3><p>${country.region}</p></div></div>${bookmark(country)}</div>${rates}<div class="card-foot"><a class="text-link" href="#country/${country.code}">View tax guide ${icon('arrow')}</a><a class="text-link" href="#advisors/${country.code}" aria-label="Find a CA in ${country.name}">Find a CA</a></div></article>`;
}
const heading = (title, subtitle, action = '', level = 'h1') => `<div class="section-head"><div><${level}>${title}</${level}><p>${subtitle}</p></div>${action}</div>`;
function calculatorLink(code) {
  return `<a class="secondary" href="#calculator/${code}">${icon('calculator')} Estimate tax</a>`;
}

function filingChecklistLink(code) {
  return `<a class="secondary" href="#filing/${code}">Filing checklist</a>`;
}

function savingsLink(code) {
  return `<a class="secondary" href="#savings/${code}">Tax savings ${icon('arrow')}</a>`;
}

function salaryComparatorLink(code) {
  return `<a class="secondary" href="#salary-comparator${byCode.has(code) ? '/' + code : ''}">${icon('calculator')} Compare job offers</a>`;
}

const showGrid = list => `<div class="grid">${list.map(card).join('')}</div>`;
function listPagination({page, pageSize, pageCount, key, itemLabel, navLabel}) {
  const pageButton = (label, target, description, disabled = false, current = false) =>
    `<button type="button" class="secondary page-button" data-${key}-page="${target}" aria-label="${description}"${disabled ? ' disabled' : ''}${current ? ' aria-current="page"' : ''}>${label}</button>`;
  const firstNumber = Math.max(1, Math.min(page - 1, pageCount - 2));
  const pageNumbers = Array.from({length:Math.min(pageCount,3)}, (_,index) => firstNumber + index);
  const controls = pageCount > 1 ? `<nav class="page-controls" aria-label="${navLabel}">
    ${pageButton('«',1,'First page',page === 1)}
    ${pageButton('‹',page - 1,'Previous page',page === 1)}
    ${pageNumbers.map(number => pageButton(number,number,`Page ${number}`,false,number === page)).join('')}
    ${pageButton('›',page + 1,'Next page',page === pageCount)}
    ${pageButton('»',pageCount,'Last page',page === pageCount)}
  </nav>` : '';
  return `<div class="list-pagination">
    <label for="${key}-page-size">${itemLabel} per page<select id="${key}-page-size">${listPageSizes.map(size =>
      `<option value="${size}"${size === pageSize ? ' selected' : ''}>${size}</option>`).join('')}</select></label>
    ${controls}
  </div>`;
}
function renderExplore() {
  const query = normalizeSearchQuery(search.value);
  const paginated = Boolean(query || browsing || region !== 'All regions');
  const list = (paginated ? countries : featured.map(code => byCode.get(code))).filter(country => (region === 'All regions' || country.region === region) && (!query || matches(country,query)));
  const title = query ? 'Search results' : paginated ? 'Explore countries' : 'Popular countries';
  const action = paginated ? `<button class="secondary" data-reset>Show popular countries</button>` : `<button class="secondary" data-browse>View all countries ${icon('arrow')}</button>`;
  const pageCount = Math.max(1, Math.ceil(list.length / countryPageSize));
  countryPage = Math.min(countryPage,pageCount);
  const start = (countryPage - 1) * countryPageSize;
  const visible = paginated ? list.slice(start,start + countryPageSize) : list;
  main.innerHTML = heading(title, query ? `${list.length} ${list.length === 1 ? 'country matches' : 'countries match'} your search.` : 'Choose a country to understand how its tax system works.', action, 'h2') +
    `<div class="filters" aria-label="Filter by region">${['All regions',...Object.keys(groups)].map(name => `<button class="filter" data-region="${name}" aria-pressed="${name === region}">${name}</button>`).join('')}</div>` +
    (list.length ? `${paginated ? `<p class="list-page-status" id="country-page-status" tabindex="-1">Showing ${start + 1}–${start + visible.length} of ${list.length} · Page ${countryPage} of ${pageCount}</p>` : ''}${showGrid(visible)}${paginated ? listPagination({page:countryPage,pageSize:countryPageSize,pageCount,key:'country',itemLabel:'Countries',navLabel:'Country pages'}) : ''}` : '<div class="empty"><h3>No countries found</h3><p>Try another spelling or choose a different region.</p></div>');
}
function renderSaved() {
  const list = countries.filter(country => favorites.has(country.code));
  const subtitle = taxHubAccount.unavailable ? 'Saved records are temporarily unavailable. Reload to try again.' :
    taxHubAccount.user ? 'Only you can access the countries saved to your account.' : 'Your saved countries are stored in this browser.';
  main.innerHTML = heading('Favorites',subtitle) + (list.length ? showGrid(list) : `<div class="empty"><h3>Your favorites will appear here</h3><p>Use the bookmark button on any country to save it.</p><a href="#explore" class="primary">Explore countries</a></div>`);
}
const topics = ['Personal income tax', 'Corporate income tax', 'VAT, GST and sales tax'];
const primers = [
  'Start by checking how the country defines tax residency, which income it taxes, and whether you need to file a return.',
  'Check how the country taxes company profits, whether your business structure changes the rules, and which filing deadlines apply.',
  'Find out which consumption taxes apply, what the standard and reduced rates are, and when a business must register.'
];
const indexed = new Set('AL AO AR AM AT AZ BD BB BE BO BA BW BR BG CV KH CA TD CL CO CR HR CY DK DO EC EG SV GQ EE SZ ET FI FR GA GE GH GR GT GY HN HU IS ID IQ IE IL IT JM JP JO KZ KE XK KW LV LB LY LI LT LU MG MY MT MR MU MX MD MN ME MA MZ MM NL NZ NI NG MK NO OM PK PA PG PY PE PH PL PT QA RO RW LC SA SN RS SG SI ZA ES SE CH TW TZ TH TT TN TR UG UA AE UY VE VN ZM'.split(' '));
const slugOverrides = {JM:'jamaica',TW:'taiwan',MK:'north-macedonia',TR:'turkiye'};
function renderCountry(country) {
  const guide = guides[country.code];
  const model = taxModels[country.code];
  const preset = localTaxPreset(country);
  const slug = guide?.slug || (indexed.has(country.code) ? slugOverrides[country.code] || normalize(country.name).replaceAll(' ','-') : '');
  const source = slug ? taxIndex + slug : taxIndex;
  const links = slug ? [
    [source + '/individual/taxes-on-personal-income','Read income tax rules'],
    [source + '/corporate/taxes-on-corporate-income','Read corporate tax rules'],
    [source + '/corporate/other-taxes','Read consumption tax rules']
  ] : [];
  main.innerHTML = `<a class="text-link back" href="#explore">${icon('back')} Explore countries</a>
    <div class="section-head"><div class="detail-head">${flag(country)}<div><h1>${country.name}</h1><p>${country.region} · Tax guide</p></div></div>
    <div class="actions">${bookmark(country,true)}<a href="#comparison/${country.code}" class="secondary">Compare country ${icon('arrow')}</a><a href="#calculator/${country.code}" class="primary">${icon('calculator')} Estimate tax</a></div></div>
    <section class="country-source-summary panel" aria-label="Income tax estimate provenance">
      <div><span>Local currency</span><strong>${country.currency}</strong></div>
      <div><span>Calculator tax year</span><strong>${model?.year || preset.year || 'Confirm locally'}</strong></div>
      <div><span>Income tax estimate</span><strong class="source-status ${model || preset.verified ? 'source-status-supported' : 'source-status-reference'}">${model ? 'Detailed model' : preset.verified ? 'Official-source schedule' : preset.bands.length ? 'Reference schedule' : 'Manual rates required'}</strong></div>
      <div class="country-source-link">${model?.sources[0] ? ext(...model.sources[0]) : preset.source ? ext(preset.sourceTitle || 'View rate source',preset.source) : ext('Tax reference index',taxIndex)}${preset.reviewed && !model ? `<small>Reference reviewed ${preset.reviewed}</small>` : ''}</div>
    </section>
    <p class="description">${guide ? 'Headline rates for orientation. Your actual rate depends on the tax year and your circumstances.' : slug ? 'Use these starting points to explore the country’s tax rules.' : 'A country-specific summary is pending. Use this checklist when researching local rules or speaking with a tax professional.'}</p>
    <div class="detail-grid">${topics.map((topic,i) => `<article class="panel">${guide ? `<div class="metric">${guide.rates[i]}</div>` : ''}<h3>${topic}</h3><p>${guide?.notes[i] || primers[i]}</p>${links[i] ? `<div class="source-row">${ext(links[i][1], links[i][0])}</div>` : ''}</article>`).join('')}</div>
    <section class="panel"><h2>Tax references</h2><div class="actions source-row">${guide ? ext(...guide.authority) : ''}${ext(slug ? 'PwC country summary' : 'PwC Worldwide Tax Summaries index',source)}<a class="text-link" href="#moving/${country.code}">Moving to this country ${icon('arrow')}</a>${country.code === 'GB' ? ir35Link() : ''}</div></section>`;
}

function countryFeatureNavigation(country, route) {
  const sections = [['country','Overview','globe'],['calculator','Calculator','calculator'],
    ['savings','Tax savings','bookmark'],['deadlines','Deadlines','calendar'],
    ['advisors','Accountants','briefcase'],['planning','Planning','calendar']];
  return `<nav class="country-feature-navigation" aria-label="${country.name} tax guide sections">
    ${sections.map(([target,label,symbol]) => `<a class="country-feature-tab" href="#${target}/${country.code}"${target === route ? ' aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span></a>`).join('')}
  </nav>`;
}
function renderAdvisorDirectories(country) {
  const local = country ? [...(localAccountantDirectories[country.code] || []), ...(guides[country.code]?.directory ? [guides[country.code].directory] : [])] : [];
  const location = country?.name || 'your country';
  const directories = [
    ['globe','IFAC member organizations',`Find the professional accounting body for ${location}, then check its directory or contact it for help.`,'Find a local accounting body',ifac],
    ['search','ICAEW chartered accountants',`Search for ICAEW members and firms by name or location. Enter ${location} or a city to narrow the search.`,'Search ICAEW', 'https://find.icaew.com/'],
    ['briefcase','ACCA accountancy firms','Search for firms by location or name. Check each firm’s certificates and services before contacting it.','Search ACCA firms','https://www.accaglobal.com/gb/en/member/find-an-accountant/find-firm.html'],
    ['globe','BDO global locations','Find the network office serving your country and ask about local tax professionals.','Browse BDO offices','https://www.bdo.global/en-gb/global-locations?locations=global'],
    ['briefcase','PKF Global firms','Find member offices and their published contact names.','Browse PKF firms','https://pkf.com/pkf-firms/'],
    ['search','LinkedIn professionals',`Search for chartered and certified accountants in ${location}. Check current location and practising status on each profile.`,'Search LinkedIn',`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent('chartered accountant ' + (country?.name || ''))}`]
  ];
  return `<section class="advisor-directories" aria-labelledby="advisor-directories-heading">
    <h2 id="advisor-directories-heading">Search professional directories</h2>
    <p class="description">Coverage varies by directory. Contact the professional directly for availability and a quote.</p>
    ${local.length ? `<div class="panel advisor-local"><h3>Directories for ${country.name}</h3><div class="actions source-row">${local.map(directory => ext(...directory)).join('')}</div></div>` : ''}
    <div class="grid directory-grid">${directories.map(([symbol,title,help,link,url]) => `<article class="card directory-card">
      <div class="card-head"><span class="advisor-icon">${icon(symbol)}</span><h3>${title}</h3></div>
      <p>${help}</p><div class="source-row">${ext(link,url)}</div>
    </article>`).join('')}</div>
    <div class="source-row">${ext('Browse Chartered Accountants Worldwide institutes','https://charteredaccountantsworldwide.com/member-institutes/')}</div>
  </section>`;
}
function advisorCard(person) {
  const country = byCode.get(person.country);
  const location = person.kind === 'regional' ? `Serves ${country.name}${person.city ? ' · Based in ' + person.city : ''}` :
    country ? [person.city,country.name].filter(Boolean).join(', ') : 'Remote practice';
  const isIndividual = !person.kind || person.kind === 'network';
  const linkedInSearch = 'https://www.linkedin.com/search/results/people/?keywords=' +
    encodeURIComponent([person.name, person.firm, country?.name].filter(Boolean).join(' '));
  const initials = person.name.split(/\s+/).slice(0,2).map(word => word[0]).join('');
  return `<article class="card advisor-profile"><div class="card-head">
      <span class="advisor-icon" aria-hidden="true">${initials}</span>
      <div><h3>${person.name}</h3><p>${person.title}</p></div>
    </div>
    <p class="advisor-location">${location}${person.firm ? ' · ' + person.firm : ''}</p>
    ${person.note ? `<p class="advisor-note">${person.note}</p>` : ''}
    <div class="advisor-links">${person.email ? `<a class="text-link" href="mailto:${person.email}" aria-label="${person.emailLabel || 'Public email'}: ${person.email}">${icon('mail')} ${person.email}</a>` : '<span class="description">Public email unavailable</span>'}
      ${person.linkedin ? ext('LinkedIn profile', 'https://www.linkedin.com/in/' + person.linkedin) : isIndividual ? ext('Search LinkedIn', linkedInSearch) : ''}
      ${ext(person.sourceLabel || 'Profile source',person.source)}${person.registry ? ext('Professional register',person.registry) : ''}
    </div>
    ${person.email && person.quote !== false ? `<div class="card-foot"><span class="description">Pricing on request</span><button class="secondary" type="button" data-quote="${advisors.indexOf(person)}">Request a quote ${icon('arrow')}</button></div>` :
      `<div class="card-foot"><span class="description">Availability to be confirmed</span>${ext(person.linkedin ? 'View contact profile' : 'Find contact details',person.source)}</div>`}</article>`;
}
function renderAdvisors(country, initialQuery = '') {
  const list = country ? advisors.filter(person => person.country === country.code) :
    [...advisors].sort((a,b) => (byCode.get(a.country)?.name || 'Remote practice').localeCompare(byCode.get(b.country)?.name || 'Remote practice'));
  const coveredCountries = new Set(advisors.map(person => person.country).filter(Boolean)).size;
  main.innerHTML = heading(country ? `Find a CA in ${country.name}` : 'Find a tax professional', `Search individual professional profiles, accounting firms and directory referrals for ${coveredCountries} of ${countries.length} jurisdictions. Check credentials, services and availability before engaging any contact.`, `<a class="secondary" href="#quotes${country ? '/' + country.code : ''}">Compare quotes ${icon('arrow')}</a>`) +
    `<section class="panel advisor-filters" aria-label="Filter professional profiles">
      <label>Country or jurisdiction served<select id="advisor-country"><option value="">All listed countries</option>${countries.map(item => `<option value="${item.code}" ${item === country ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
      <label>Search profiles<input type="search" id="advisor-query" maxlength="${searchInputLimit}" placeholder="Name, city, firm or specialty"></label>
      <label>Location<input type="search" id="advisor-location-filter" maxlength="${searchInputLimit}" placeholder="City or region"></label>
      <label>Reported qualification<select id="advisor-qualification-filter"><option value="">Any qualification or contact</option><option value="chartered">Chartered accountant / CA</option><option value="certified">Certified or public accountant / CPA</option><option value="acca">ACCA / FCCA</option><option value="other">Other individually reported credentials</option><option value="referral">Referral, firm or unconfirmed credential</option></select></label>
      <label>Reported specialty<select id="advisor-specialty-filter"><option value="">Any specialty</option><option value="tax">Tax</option><option value="audit">Audit</option><option value="accounting">Accounting / bookkeeping</option><option value="business">Financial / business advisory</option></select></label>
      <label>Public contact details<select id="advisor-contact-filter"><option value="">Any contact details</option><option value="email">Email listed</option><option value="linkedin">LinkedIn profile listed</option><option value="both">Email and LinkedIn listed</option><option value="quote">Quote request available</option></select></label>
      <div class="advisor-filter-footer"><p class="description">Filters use published descriptions. Confirm qualifications and available services directly.</p><button type="button" class="secondary" id="advisor-reset-filters">Clear filters</button></div>
    </section>` +
    (country?.code === 'GB' ? `<p class="description">Ask whether the adviser handles IR35 status reviews, off-payroll PAYE or limited company filings. ${ir35Link()}</p>` : '') +
    '<section class="advisor-profiles" aria-labelledby="advisor-profiles-heading"><h2 id="advisor-profiles-heading">Professionals and accounting contacts</h2><p id="advisor-profile-count" class="description" role="status" tabindex="-1"></p><div id="advisor-profile-results"></div><div id="advisor-pagination"></div></section>' +
    renderAdvisorDirectories(country);

  const searchProfiles = main.querySelector('#advisor-query');
  searchProfiles.value = initialQuery.slice(0,searchInputLimit);
  const count = main.querySelector('#advisor-profile-count');
  const results = main.querySelector('#advisor-profile-results');
  const pagination = main.querySelector('#advisor-pagination');
  const locationFilter = main.querySelector('#advisor-location-filter');
  const qualificationFilter = main.querySelector('#advisor-qualification-filter');
  const specialtyFilter = main.querySelector('#advisor-specialty-filter');
  const contactFilter = main.querySelector('#advisor-contact-filter');
  const filters = [searchProfiles,locationFilter,qualificationFilter,specialtyFilter,contactFilter];
  const resetFilters = main.querySelector('#advisor-reset-filters');
  let page = 1;
  let pageSize = listPageSizes[0];
  function showProfiles() {
    const words = normalizeSearchQuery(searchProfiles.value).split(/\s+/).filter(Boolean);
    const locationQuery = normalizeSearchQuery(locationFilter.value);
    const matches = list.filter(person => {
      const location = byCode.get(person.country);
      const details = normalize([person.name,person.title,person.city,person.firm,location?.name,location?.aliases].filter(Boolean).join(' '));
      const city = normalize([person.city,location?.name,location?.region].filter(Boolean).join(' '));
      return words.every(word => details.includes(word)) &&
        city.includes(locationQuery) &&
        advisorMatchesQualification(person,qualificationFilter.value) &&
        advisorMatchesSpecialty(person,specialtyFilter.value) &&
        advisorMatchesContact(person,contactFilter.value);
    });
    const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(page,pageCount);
    const start = (page - 1) * pageSize;
    const visible = matches.slice(start,start + pageSize);
    count.textContent = matches.length ? `Showing ${start + 1}–${start + visible.length} of ${matches.length} contacts · Page ${page} of ${pageCount}` : '0 matching contacts';
    pagination.innerHTML = matches.length > 12 ? listPagination({page,pageSize,pageCount,key:'advisor',itemLabel:'Contacts',navLabel:'Advisor pages'}) : '';
    if (!matches.length) {
      results.innerHTML = list.length
        ? '<div class="empty"><h3>No matching profiles</h3><p>Try another search or clear the filters.</p></div>'
        : '<div class="empty"><h3>No TaxHub profiles for this country yet</h3><p>Use the professional directories below to continue your search.</p></div>';
      return;
    }
    if (country) {
      results.innerHTML = `<div class="grid">${visible.map(advisorCard).join('')}</div>`;
      return;
    }
    const practiceCountries = countries.filter(item => visible.some(person => person.country === item.code));
    const groups = practiceCountries.map(item => [item.name,visible.filter(person => person.country === item.code)]);
    const remote = visible.filter(person => !person.country);
    if (remote.length) groups.push(['Remote practice · Location unconfirmed',remote]);
    results.innerHTML = groups.map(([label, people]) => `<section class="advisor-profile-group"><h3>${label}</h3><div class="grid">${people.map(advisorCard).join('')}</div></section>`).join('');
  }
  filters.forEach(field => field.addEventListener(field.tagName === 'SELECT' ? 'change' : 'input', () => { page = 1; showProfiles(); }));
  resetFilters.addEventListener('click', () => {
    filters.forEach(field => { field.value = ''; });
    page = 1;
    showProfiles();
  });
  pagination.addEventListener('click', event => {
    const button = event.target.closest('[data-advisor-page]');
    if (!button) return;
    page = Number(button.dataset.advisorPage);
    showProfiles();
    count.focus();
  });
  pagination.addEventListener('change', event => {
    if (event.target.id !== 'advisor-page-size') return;
    pageSize = Number(event.target.value);
    page = 1;
    showProfiles();
    count.focus();
  });
  showProfiles();
}
const planningRoutes = ['planning','filing','deadlines','scenarios','moving','quotes','ir35'];
const routeFeatures = {
  country:['income','ir35'], advisors:['advisors'], calculator:['calculator'],
  savings:['savings'], glossary:['glossary'], planning:['planning'], filing:['filing'],
  deadlines:['deadlines'], scenarios:['scenarios'], moving:['moving'], quotes:['quotes'],
  ir35:['ir35'], comparison:['comparison'], 'salary-comparator':['salary-comparator'],
  account:['account'], admin:['account']
};
const savedRecordRoutes = new Set(['explore','saved','country','dashboard','scenarios','salary-comparator',
  'quotes','savings','filing','moving','account','admin']);
let routeRender = 0;

function render() {
  const request = ++routeRender;
  const hash = location.hash;
  const [view,code,parameter = ''] = hash.slice(1).split('/',3);
  let initialQuery = '';
  if (parameter.length <= searchInputLimit * 12) {
    try { initialQuery = decodeURIComponent(parameter).slice(0,searchInputLimit); } catch { /* Malformed deep link. */ }
  }
  const country = byCode.get(code);
  const route = (view === 'country' ? country : Object.hasOwn(routeFeatures,view) || ['saved','dashboard'].includes(view)) ? view : 'explore';
  if (taxHubAccount) loadFavorites();
  window.taxHubView = {
    route,
    navigation: route === 'country' ? 'explore' : planningRoutes.includes(route) ? 'planning' : route,
    favorites: favorites.size
  };
  window.dispatchEvent(new Event('taxhub:view'));
  const pending = (routeFeatures[route] || []).filter(name => !taxHubLoadedFeatures.has(name));
  const needsAccount = savedRecordRoutes.has(route) && !taxHubAccount;
  if (!pending.length && !needsAccount) {
    renderRoute(route,country,code,initialQuery);
    return;
  }
  main.innerHTML = '<p class="description" role="status">Loading…</p>';
  const loads = pending.map(loadTaxHubFeature);
  if (needsAccount) loads.push(loadTaxHubAccount().then(loadFavorites));
  Promise.all(loads).then(() => {
    if (request !== routeRender || hash !== location.hash) return;
    window.taxHubView = {...window.taxHubView,favorites:favorites.size};
    window.dispatchEvent(new Event('taxhub:view'));
    renderRoute(route,country,code,initialQuery);
  }, () => {
    if (request !== routeRender || hash !== location.hash) return;
    main.innerHTML = '<section class="panel"><p role="status">This page could not load.</p><button type="button" class="secondary">Try again</button></section>';
    main.querySelector('button').addEventListener('click',render);
  });
}

function renderRoute(route,country,code,initialQuery) {
  if (route === 'calculator') renderCalculator(country?.code || 'GB');
  else if (route === 'savings') renderSavings(country ? code : 'GB');
  else if (route === 'glossary') {
    renderGlossary(code,initialQuery);
    prepareGlossarySearch();
  }
  else if (route === 'planning') renderPlanning(code);
  else if (route === 'ir35') renderIR35();
  else if (route === 'filing') renderFiling(country?.code || 'GB');
  else if (route === 'deadlines') renderDeadlines(country?.code || 'GB');
  else if (route === 'scenarios') renderScenarios();
  else if (route === 'moving') renderMoving(country?.code || 'GB');
  else if (route === 'quotes') renderQuotes(country?.code);
  else if (route === 'account') renderAccount();
  else if (route === 'admin') renderAccountAdmin();
  else if (route === 'saved') renderSaved();
  else if (route === 'dashboard') renderDashboard();
  else if (route === 'comparison') renderCountryComparison(code);
  else if (route === 'salary-comparator') renderSalaryComparator(code);
  else if (route === 'country') renderCountry(country);
  else if (route === 'advisors') renderAdvisors(country,initialQuery);
  else renderExplore();
  if (country && ['country','calculator','savings','deadlines','advisors','planning'].includes(route)) {
    main.insertAdjacentHTML('afterbegin',countryFeatureNavigation(country,route));
  }
}
search.addEventListener('input', () => { countryPage = 1; renderExplore(); });
document.querySelector('#search-form').addEventListener('submit', event => {
  event.preventDefault();
  const query = normalizeSearchQuery(search.value);
  const exact = query && countries.find(country => normalize(country.name) === query ||
    (typeof immediateTranslation === 'function' && normalize(immediateTranslation(translationLocale(),country.name) || country.name) === query) ||
    country.code.toLowerCase() === query || normalize(country.aliases) === query);
  if (exact) location.hash = 'country/' + exact.code;
  else main.scrollIntoView({block:'start'});
});
document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {bookmark:code, quick, region:nextRegion, quote} = button.dataset;
  if (code) {
    if (favoritesSaving || !byCode.has(code)) return;
    favoritesSaving = true;
    button.disabled = true;
    const next = new Set(favorites);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    try {
      await writeTaxHubSaved(favoritesKey,[...next]);
      favorites = next;
      if (button.isConnected) {
        render();
        main.querySelector(`[data-bookmark="${code}"]`)?.focus();
      }
    } catch (error) {
      if (button.isConnected) {
        const status = document.createElement('p');
        status.setAttribute('role','status');
        status.textContent = error.message;
        button.after(status);
      }
    } finally {
      favoritesSaving = false;
      button.disabled = false;
    }
  } else if (quick) {
    location.hash = 'country/' + quick;
  } else if (nextRegion) {
    region = nextRegion;
    countryPage = 1;
    renderExplore();
    [...main.querySelectorAll('[data-region]')].find(item => item.dataset.region === region)?.focus();
  } else if (button.hasAttribute('data-browse')) {
    browsing = true;
    countryPage = 1;
    region = 'All regions';
    renderExplore();
    main.querySelector('#country-page-status')?.focus();
  } else if (button.hasAttribute('data-reset')) {
    browsing = false;
    countryPage = 1;
    region = 'All regions';
    search.value = '';
    renderExplore();
    main.querySelector('[data-browse]')?.focus();
  } else if (button.hasAttribute('data-country-page')) {
    countryPage = Number(button.dataset.countryPage);
    renderExplore();
    main.querySelector('#country-page-status')?.focus();
  } else if (quote !== undefined) {
    activeQuote = advisors[Number(quote)];
    dialog.querySelector('#quote-content').innerHTML = `<div class="card-top"><h2 id="quote-title">Request a quote</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div><p class="description">${activeQuote.name} provides pricing directly. Prepare an email for them to review.</p>
    <form id="quote-form"><label>Your name<input name="name" required maxlength="100" autocomplete="name"></label>
    <label>What do you need help with?<select name="service"><option>Personal tax return</option><option>Business tax</option><option>Cross-border tax</option><option>Other tax advice</option></select></label>
    <label>Brief description<textarea name="details" maxlength="800" placeholder="Include the tax year and a short description of your needs."></textarea></label>
    <button type="submit" class="primary">${icon('mail')} Open email draft</button></form>`;
    dialog.setAttribute('aria-labelledby','quote-title');
    dialog.showModal();
  } else if (button.hasAttribute('data-close')) dialog.close();
});
document.addEventListener('change', event => {
  if (event.target.id === 'advisor-country') location.hash = 'advisors' + (event.target.value ? '/' + event.target.value : '');
  if (event.target.id === 'country-page-size') {
    countryPageSize = Number(event.target.value);
    countryPage = 1;
    renderExplore();
    main.querySelector('#country-page-status')?.focus();
  }
});
dialog.addEventListener('submit', event => {
  if (event.target.id !== 'quote-form') return;
  event.preventDefault();
  const values = new FormData(event.target);
  const subject = 'TaxHub quote request — ' + values.get('service');
  const body = `Hello ${activeQuote.name},\r\n\r\nCould you share a quote and your availability for ${values.get('service').toLowerCase()}?\r\n\r\n${values.get('details')}\r\n\r\nThank you,\r\n${values.get('name')}`;
  location.href = `mailto:${activeQuote.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
window.addEventListener('storage',event => {
  if (event.key === taxHubAccountSignal) location.reload();
});
window.addEventListener('pageshow',event => {
  if (event.persisted) location.reload();
});
window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0,0);
});
render();
initializeGlobalSearch();
const chatToggle = document.querySelector('#chat-toggle');
chatToggle.onclick = async () => {
  chatToggle.disabled = true;
  document.querySelector('#chat-load-status')?.remove();
  try {
    await loadTaxHubFeature('chat');
    initializeTaxHubChat();
  } catch {
    const status = document.createElement('p');
    status.id = 'chat-load-status';
    status.setAttribute('role','status');
    status.textContent = 'Chat could not load. Select Ask TaxHub to try again.';
    chatToggle.after(status);
  } finally {
    chatToggle.disabled = false;
  }
};
main.addEventListener('error', event => {
  if (event.target.matches('.flag img')) event.target.hidden = true;
}, true);
const globe = document.querySelector('#globe-art');
const land = [
  [[-170,65],[-150,70],[-126,72],[-105,76],[-81,72],[-63,61],[-55,50],[-75,45],[-81,28],[-97,17],[-108,25],[-119,34],[-126,48],[-150,57],[-164,53]],
  [[-97,22],[-84,19],[-76,9],[-82,8],[-93,15]],
  [[-80,8],[-69,12],[-52,4],[-34,-7],[-39,-21],[-54,-32],[-65,-55],[-74,-53],[-73,-30],[-81,-12]],
  [[-73,67],[-62,82],[-25,83],[-18,71],[-42,60]],
  [[-11,37],[-10,51],[4,54],[11,60],[20,71],[36,70],[41,61],[58,70],[80,75],[106,77],[126,72],[144,73],[169,67],[179,61],[160,58],[146,49],[137,40],[130,38],[124,27],[113,21],[105,9],[102,18],[91,23],[81,8],[73,15],[69,24],[61,25],[51,14],[42,13],[36,31],[29,38],[21,40],[16,43],[8,44],[1,40]],
  [[-17,32],[-7,36],[10,37],[29,31],[35,22],[43,12],[51,11],[46,1],[40,-13],[34,-25],[22,-35],[16,-32],[11,-17],[11,-5],[1,4],[-11,6],[-17,15]],
  [[44,-13],[51,-12],[48,-24],[44,-26]],
  [[112,-22],[119,-13],[132,-12],[140,-18],[145,-11],[153,-24],[152,-33],[139,-39],[129,-33],[115,-35]],
  [[95,5],[107,1],[117,6],[124,1],[139,-4],[153,-7],[145,-11],[121,-10],[106,-7],[95,-4]],
  [[130,31],[141,43],[146,44],[141,35]],
  [[-11,50],[-7,59],[1,58],[2,51]],
  [[166,-34],[178,-36],[174,-46],[166,-47]]
];
function isLand(lon,lat) {
  return land.some(polygon => {
    let inside = false;
    for (let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
      const [x,y]=polygon[i], [previousX,previousY]=polygon[j];
      if ((y>lat)!==(previousY>lat) && lon<(previousX-x)*(lat-y)/(previousY-y)+x) inside=!inside;
    }
    return inside;
  });
}
const radians = Math.PI / 180;
const dots = [];
for (let lat=-81;lat<=81;lat+=2.7) {
  const step=2.7/Math.cos(lat*radians);
  for(let lon=-180;lon<180;lon+=step) dots.push([lon,lat,isLand(lon,lat)]);
}
function drawGlobe() {
  const {width,height} = globe.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  globe.width = width * scale;
  globe.height = height * scale;
  const ctx = globe.getContext('2d');
  ctx.scale(scale,scale);
  const x = width * .56, y = height * .55, r = Math.min(width * .35,height * .49);
  const halo = ctx.createRadialGradient(x,y,r*.35,x,y,r*1.35);
  halo.addColorStop(0,'rgba(53,127,238,.24)');
  halo.addColorStop(.7,'rgba(42,102,205,.13)');
  halo.addColorStop(1,'rgba(42,102,205,0)');
  ctx.fillStyle=halo;
  ctx.fillRect(0,0,width,height);
  const sphere = ctx.createRadialGradient(x-r*.38,y-r*.45,0,x,y,r);
  sphere.addColorStop(0,'#234d83');
  sphere.addColorStop(.8,'#10294f');
  sphere.addColorStop(1,'#10203e');
  ctx.fillStyle=sphere;
  ctx.strokeStyle='#689aff58';
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  function project(lon,lat) {
    const l=(lon+19)*radians, p=lat*radians, tilt=17*radians;
    const depth=Math.cos(p)*Math.cos(l)*Math.cos(tilt)+Math.sin(p)*Math.sin(tilt);
    return [x+r*Math.cos(p)*Math.sin(l),y-r*(Math.sin(p)*Math.cos(tilt)-Math.cos(p)*Math.cos(l)*Math.sin(tilt)),depth];
  }
  for(const [lon,lat,visibleLand] of dots) {
    const [dx,dy,depth]=project(lon,lat);
    if (depth<=0) continue;
    ctx.fillStyle=visibleLand ? `rgba(124,180,255,${.22+depth*.64})` : `rgba(65,130,233,${.06+depth*.14})`;
    ctx.beginPath();ctx.arc(dx,dy,visibleLand ? .75+depth*.68 : .65,0,Math.PI*2);ctx.fill();
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.34);
  for(const [rx,ry,opacity] of [[1.38,.51,.27],[1.54,.67,.12]]) {
    ctx.strokeStyle=`rgba(118,169,255,${opacity})`;
    ctx.setLineDash([4,7]);
    ctx.beginPath();ctx.ellipse(0,0,r*rx,r*ry,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
  const hubs=[[-74,41],[-.1,51],[13,52],[-46,-23],[36,-1],[73,19]];
  for(const [lon,lat] of hubs) {
    const [dx,dy,depth]=project(lon,lat);
    if(depth<=0) continue;
    ctx.strokeStyle='#79adff88';
    ctx.fillStyle='#c6e7ff';
    ctx.beginPath();ctx.arc(dx,dy,7,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.arc(dx,dy,2.5,0,Math.PI*2);ctx.fill();
  }
}
new ResizeObserver(drawGlobe).observe(globe);
