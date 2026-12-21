// Dashboard and map share the existing country data and hash routes.
const homeMapPoints = [
  ['CA',-105,58], ['US',-100,39], ['MX',-102,22], ['BR',-52,-14], ['AR',-64,-38],
  ['GB',-3,55], ['FR',2,46], ['DE',10,51], ['ES',-4,40], ['SE',17,64], ['PL',20,52],
  ['ZA',24,-29], ['NG',8,9], ['KE',38,0], ['EG',30,27], ['AE',54,24],
  ['IN',79,22], ['CN',103,35], ['JP',138,37], ['KR',128,36], ['TH',101,15],
  ['SG',104,1], ['ID',118,-6], ['AU',134,-25], ['NZ',173,-42]
];

function homeTaxBand(code) {
  const country = byCode.get(code);
  if (!country) return { label:'Unavailable', level:'unknown' };
  const preset = localTaxPreset(country);
  const rates = preset.bands.map(band => Number(band[1])).filter(Number.isFinite);
  const guideRate = guides[code]?.rates[0];
  if (!rates.length && /^\d+(\.\d+)?%$/.test(guideRate || '')) rates.push(parseFloat(guideRate));
  if (!rates.length) return { label:'Unavailable', level:'unknown' };
  const top = Math.max(...rates);
  return { label:`${top}%`, level:top < 15 ? 'low' : top < 35 ? 'mid' : 'high' };
}

function drawHomeMap() {
  const canvas = document.querySelector('#home-world-map');
  if (!canvas || typeof land === 'undefined') return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = 900, height = 435;
  canvas.width = width * 2;
  canvas.height = height * 2;
  context.scale(2,2);
  const project = ([lon,lat]) => [(lon + 180) / 360 * width, (85 - lat) / 155 * height];
  context.lineWidth = .75;
  context.strokeStyle = '#7b9bb31f';
  for (let x = 0; x < width; x += 75) { context.beginPath(); context.moveTo(x,0); context.lineTo(x,height); context.stroke(); }
  for (let y = 0; y < height; y += 75) { context.beginPath(); context.moveTo(0,y); context.lineTo(width,y); context.stroke(); }
  context.fillStyle = document.documentElement.dataset.theme === 'dark' ? '#244869' : '#c6d9e8';
  context.strokeStyle = context.fillStyle;
  for (const polygon of land) {
    context.beginPath();
    polygon.map(project).forEach(([x,y],i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
    context.closePath(); context.fill();
  }
}

function mountHomeMap() {
  const content = document.querySelector('#home-map-content');
  if (!content || content.dataset.ready || typeof byCode === 'undefined') return;
  content.dataset.ready = 'true';
  content.innerHTML = `<div class="map-scroll"><div class="map-preview">
    <canvas id="home-world-map" aria-hidden="true"></canvas>
    ${homeMapPoints.map(([code,lon,lat]) => {
      const country = byCode.get(code);
      const band = homeTaxBand(code);
      return `<a class="map-point map-${band.level}" href="#country/${code}"
        style="--x:${(lon+180)/360*100}%;--y:${(85-lat)/155*100}%"
        aria-label="${country.name}, top reference tax rate ${band.label}" title="${country.name} · ${band.label}">${band.label === 'Unavailable' ? code : band.label}</a>`;
    }).join('')}
    </div></div>
    <div class="map-legend"><span><i class="map-legend-dot map-low"></i>Under 15%</span><span><i class="map-legend-dot map-mid"></i>15–34.99%</span><span><i class="map-legend-dot map-high"></i>35%+</span><span>Top reference income-tax rate</span></div>
    <div class="map-regions" aria-label="Browse by region">${Object.keys(groups).map(name => `<button type="button" class="secondary" data-region="${name}">${name} <span>${countries.filter(country => country.region === name).length}</span></button>`).join('')}</div>`;
  content.querySelector('.map-regions').addEventListener('click', event => {
    if (event.target.closest('[data-region]')) requestAnimationFrame(() => main.scrollIntoView({block:'start',behavior:'smooth'}));
  });
  drawHomeMap();
  new MutationObserver(drawHomeMap).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}

function dashboardRecentCalculations() {
  try {
    const records = JSON.parse(sessionStorage.getItem('taxhub-recent-calculations') || '[]');
    return Array.isArray(records) ? records.filter(item => item && byCode.has(item.code) &&
      /^[A-Z]{3}$/.test(item.currency) && [item.gross,item.tax,item.afterTax].every(Number.isFinite)).slice(0,6) : [];
  } catch { return []; }
}

function dashboardMoney(amount,currency) {
  return new Intl.NumberFormat(undefined,{style:'currency',currency,currencyDisplay:'narrowSymbol',maximumFractionDigits:0}).format(amount);
}

function renderDashboard() {
  const recent = dashboardRecentCalculations();
  const last = recent[0];
  const savedScenarios = readTaxScenarios();
  const savedCountries = countries.filter(country => favorites.has(country.code));
  main.innerHTML = `<div class="dashboard-header"><div><h1>Your tax dashboard</h1><p class="description">Keep track of your tax research and calculations in this browser.</p></div><a class="primary" href="#calculator">New calculation ${icon('arrow')}</a></div>
    <div class="dashboard-metrics">
      <article class="card"><span>Saved countries</span><strong>${savedCountries.length}</strong><a href="#saved" class="text-link">Open favorites ${icon('arrow')}</a></article>
      <article class="card"><span>Recent calculations</span><strong>${recent.length}</strong><a href="#calculator" class="text-link">Calculate tax ${icon('arrow')}</a></article>
      <article class="card"><span>Latest estimated tax savings</span><strong>${last && Number.isFinite(last.savings) ? dashboardMoney(last.savings,last.currency) : '—'}</strong><a href="#savings${last ? '/' + last.code : ''}" class="text-link">Explore savings ${icon('arrow')}</a></article>
      <article class="card"><span>Saved scenarios</span><strong>${savedScenarios.length}</strong><a href="#scenarios" class="text-link">View scenarios ${icon('arrow')}</a></article>
    </div>
    <div class="dashboard-panels">
      <section class="panel"><div class="dashboard-section-title"><h2>Recent calculations</h2>${recent.length ? '<button class="secondary" id="dashboard-clear-history">Clear</button>' : ''}</div>
      ${recent.length ? recent.map(item => `<a class="dashboard-history-row" href="#calculator/${item.code}">
        <div>${flag(byCode.get(item.code))}<span><strong>${byCode.get(item.code).name}</strong><small>Gross ${dashboardMoney(item.gross,item.currency)}</small></span></div>
        <div><strong>${dashboardMoney(item.afterTax,item.currency)}</strong><small>Est. take-home</small></div>${icon('arrow')}</a>`).join('') : '<p class="description">Complete a salary calculation to see the estimate here during this browser session.</p>'}
      </section>
      <section class="panel"><div class="dashboard-section-title"><h2>Favorites</h2><a href="#saved" class="text-link">View all</a></div>
      ${savedCountries.length ? savedCountries.slice(0,6).map(country => `<a class="dashboard-history-row" href="#country/${country.code}"><div>${flag(country)}<span><strong>${country.name}</strong><small>${country.region}</small></span></div>${icon('arrow')}</a>`).join('') : '<p class="description">Bookmark countries as you explore to keep their guides close at hand.</p><a class="secondary" href="#explore">Explore countries</a>'}
      </section>
    </div>
    <section class="panel dashboard-tools"><h2>Continue planning</h2><div class="dashboard-tool-grid">
      <a href="#comparison"><span>${icon('globe')}</span><div><strong>Compare countries</strong><small>Review tax schedules side by side.</small></div>${icon('arrow')}</a>
      <a href="#salary-comparator"><span>${icon('briefcase')}</span><div><strong>Compare job offers</strong><small>Estimate disposable income before and after relocation.</small></div>${icon('arrow')}</a>
      <a href="#savings"><span>${icon('calculator')}</span><div><strong>Tax savings</strong><small>Find local deductions and allowances.</small></div>${icon('arrow')}</a>
      <a href="#deadlines"><span>${icon('calendar')}</span><div><strong>Tax deadlines</strong><small>Check filing and payment dates.</small></div>${icon('arrow')}</a>
      <a href="#advisors"><span>${icon('briefcase')}</span><div><strong>Find an accountant</strong><small>Contact professionals in your country.</small></div>${icon('arrow')}</a>
    </div></section>`;
  main.querySelector('#dashboard-clear-history')?.addEventListener('click', () => {
    try { sessionStorage.removeItem('taxhub-recent-calculations'); } catch {}
    renderDashboard();
  });
}

// Defer until the classic script has initialised the map's shared land geometry.
queueMicrotask(mountHomeMap);
