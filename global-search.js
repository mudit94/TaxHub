// Search across the public site index. No user-entered calculator or quote data is indexed.
const searchInputLimit = 160;

function normalizeSearchQuery(value) {
  return normalize(value.slice(0,searchInputLimit));
}

const searchableFeatures = [
  ['Personal dashboard','dashboard','recent calculations favorites overview'],
  ['Explore countries','explore','tax rates map country guides'],
  ['Salary tax calculator','calculator','income gross take home salary'],
  ['Compare countries','comparison','comparison tax rates take home'],
  ['Job Offer Comparator','salary-comparator','compare job offers salary and relocation comparator take-home living costs rent expenses relocation payback break-even moving international local'],
  ['Tax savings','savings','deductions credits allowances tax relief'],
  ['Tax calendar','deadlines','filing deadlines payment calendar'],
  ['Filing checklist','filing','documents tax return'],
  ['Compare scenarios','scenarios','saved income scenarios'],
  ['Moving abroad','moving','relocation residency double taxation'],
  ['Find a CA','advisors','accountant chartered accountant CPA tax professional'],
  ['Compare accountant quotes','quotes','pricing service professional fee'],
  ['Financial glossary','glossary','terms definitions valuation investing'],
  ['UK contractor guide','ir35','inside outside IR35 umbrella'],
  ['Favorites','saved','saved countries bookmark']
];

function globalSearchEntries(includeFeatureData = true) {
  return [
    ...countries.map(country => ({title:country.name, category:'Country', description:country.region,
      path:'country/' + country.code, terms:country.code + ' ' + country.aliases})),
    ...searchableFeatures.map(([title,path,terms]) => ({title, category:'Tool', description:'TaxHub tool',path,terms})),
    ...(includeFeatureData ? glossaryTerms : []).map(entry => ({title:entry.term,category:'Glossary',description:entry.group,
      path:'glossary/search/' + encodeURIComponent(entry.term),terms:entry.definition})),
    ...(includeFeatureData ? advisors : []).map(person => ({title:person.name,category:'Accountant',description:[person.firm,person.city,countries.find(country => country.code === person.country)?.name].filter(Boolean).join(' · '),
      path:'advisors/' + (person.country || 'all') + '/' + encodeURIComponent(person.name),terms:[person.title,person.firm,person.city].filter(Boolean).join(' ')}))
  ];
}

function globalSearchResults(query, index = globalSearchEntries()) {
  const words = normalizeSearchQuery(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const exact = words.join(' ');
  return index.map(entry => {
    const localized = typeof translatedSearchText === 'function' ? translatedSearchText(entry.title) : entry.title;
    const title = normalize(entry.title);
    const content = normalize([localized,entry.description,entry.terms].join(' '));
    if (!words.every(word => content.includes(word))) return null;
    const score = title === exact ? 100 : title.startsWith(exact) ? 70 : title.includes(exact) ? 50 : 20;
    return {entry,score};
  }).filter(Boolean).sort((a,b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title)).slice(0,10).map(item => item.entry);
}

function initializeGlobalSearch() {
  let index = globalSearchEntries(false);
  let featureIndex;
  const popup = document.createElement('div');
  popup.className = 'global-search-popup';
  popup.id = 'search-suggestions';
  popup.hidden = true;
  document.body.append(popup);
  const searchDialog = document.createElement('dialog');
  searchDialog.className = 'global-search-dialog';
  searchDialog.setAttribute('aria-labelledby','global-search-title');
  searchDialog.innerHTML = '<div class="global-search-heading"><h2 id="global-search-title">Search TaxHub</h2><button type="button" id="global-search-close" class="icon-btn" aria-label="Close search">×</button></div><label>Countries, tools, glossary and accountants<input id="global-search-query" type="search" placeholder="Try Malaysia, income tax or EBITDA" autocomplete="off"></label><div id="global-search-results"></div>';
  document.body.append(searchDialog);
  const dialogInput = searchDialog.querySelector('#global-search-query');

  function connect(input, results, floating) {
    input.maxLength = searchInputLimit;
    const listId = results.id;
    input.setAttribute('autocomplete','off');
    input.setAttribute('role','combobox');
    input.setAttribute('aria-autocomplete','list');
    input.setAttribute('aria-controls',listId);
    input.setAttribute('aria-expanded','false');
    results.setAttribute('role','listbox');
    let entries = [];
    let active = -1;
    let waitingForIndex = false;
    function close() {
      results.hidden = true;
      input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    }
    function position() {
      if (!floating || results.hidden) return;
      const rect = input.closest('form').getBoundingClientRect();
      results.style.setProperty('--search-left',rect.left + 'px');
      results.style.setProperty('--search-width',rect.width + 'px');
      const below = window.innerHeight - rect.bottom;
      const openAbove = below < 240 && rect.top > below;
      results.style.setProperty('--search-top',openAbove ? 'auto' : rect.bottom + 6 + 'px');
      results.style.setProperty('--search-bottom',openAbove ? window.innerHeight - rect.top + 6 + 'px' : 'auto');
      results.style.setProperty('--search-height',Math.max(100,Math.min(420,(openAbove ? rect.top : below) - 12)) + 'px');
    }
    function choose(entry) {
      close();
      if (searchDialog.open) searchDialog.close();
      input.value = '';
      const target = '#' + entry.path;
      if (location.hash === target) render();
      else location.hash = target;
    }
    function update() {
      if (!input.value.slice(0,searchInputLimit).trim()) { close(); return; }
      if (!featureIndex) {
        featureIndex = Promise.all(['glossary','advisors'].map(loadTaxHubFeature))
          .then(() => {
            index = globalSearchEntries();
            return true;
          }, () => {
            featureIndex = undefined;
            return false;
          });
      }
      if (!waitingForIndex) {
        waitingForIndex = true;
        featureIndex.then(ready => {
          if (!ready) waitingForIndex = false;
          if (ready && input === document.activeElement) update();
        });
      }
      entries = globalSearchResults(input.value,index);
      active = -1;
      results.replaceChildren();
      if (!entries.length) {
        const empty = document.createElement('p');
        empty.className = 'description search-empty';
        empty.textContent = 'No matches. Try a different country, tool or financial term.';
        results.append(empty);
      }
      entries.forEach((entry,index) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.id = listId + '-' + index;
        option.className = 'global-search-option';
        option.setAttribute('role','option');
        option.setAttribute('aria-selected','false');
        option.tabIndex = -1;
        const content = document.createElement('span');
        const title = document.createElement('strong');
        title.textContent = entry.title;
        const description = document.createElement('small');
        description.textContent = entry.description;
        content.append(title,description);
        const category = document.createElement('span');
        category.className = 'search-category';
        category.textContent = entry.category;
        option.append(content,category);
        option.addEventListener('mousedown',event => event.preventDefault());
        option.addEventListener('click',() => choose(entry));
        results.append(option);
      });
      results.hidden = false;
      input.setAttribute('aria-expanded','true');
      position();
    }
    function selectActive(next) {
      active = next;
      const nodes = [...results.querySelectorAll('[role=option]')];
      nodes.forEach((node,index) => node.setAttribute('aria-selected',String(index === active)));
      if (active >= 0) {
        input.setAttribute('aria-activedescendant',nodes[active].id);
        nodes[active].scrollIntoView({block:'nearest'});
      }
    }
    input.addEventListener('input',update);
    input.addEventListener('focus',update);
    input.addEventListener('keydown',event => {
      if (event.key === 'Escape') { close(); return; }
      if (!entries.length || results.hidden) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        selectActive(event.key === 'ArrowDown' ? (active + 1) % entries.length : (active <= 0 ? entries.length - 1 : active - 1));
      } else if (event.key === 'Enter' && (active >= 0 || !floating || entries[0].category !== 'Country')) {
        event.preventDefault();
        event.stopPropagation();
        choose(entries[Math.max(0,active)]);
      }
    });
    if (floating) {
      window.addEventListener('resize',position);
      window.addEventListener('scroll',position,{passive:true});
      document.addEventListener('pointerdown',event => {
        if (!results.contains(event.target) && !input.closest('form').contains(event.target)) close();
      });
      window.addEventListener('hashchange',close);
    }
    return {close,update};
  }

  connect(search,popup,true);
  const dialogSearch = connect(dialogInput,searchDialog.querySelector('#global-search-results'),false);
  function open() {
    if (searchDialog.open) return;
    searchDialog.showModal();
    dialogInput.value = '';
    dialogSearch.update();
    dialogInput.focus();
  }
  document.addEventListener('click',event => {
    if (event.target.closest('#global-search-open')) open();
  });
  document.addEventListener('keydown',event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
        !event.target.matches('input,textarea,select,[contenteditable=true]') && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      open();
    }
  });
  searchDialog.querySelector('#global-search-close').addEventListener('click',() => searchDialog.close());
}
