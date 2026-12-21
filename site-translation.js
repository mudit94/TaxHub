// Translate rendered public content without replacing forms, routes or calculator values.
const translationLocale = () => document.documentElement.dataset.locale || 'en';
const translationCache = new Map();
const translationPending = new Map();
const translationTextState = new WeakMap();
const translationAttributeState = new WeakMap();
const translationCountries = new Map(countries.map(country => [country.name,country.code]));
const translationLabels = {
  'Country': ['País','Pays','देश'], 'Employment type': ['Tipo de empleo','Type d’emploi','रोज़गार का प्रकार'],
  'Employee': ['Empleado','Salarié','कर्मचारी'], 'Self-employed': ['Autónomo','Travailleur indépendant','स्वरोज़गार'],
  'Tax year': ['Año fiscal','Année fiscale','कर वर्ष'], 'Currency': ['Moneda','Devise','मुद्रा'],
  'Salary tax calculator': ['Calculadora de impuestos salariales','Calculateur d’impôt sur le salaire','वेतन कर कैलकुलेटर'],
  'Calculate tax and savings': ['Calcular impuestos y ahorros','Calculer les impôts et les économies','कर और बचत की गणना करें'],
  'Income details': ['Datos de ingresos','Détails des revenus','आय का विवरण'],
  'Income tax': ['Impuesto sobre la renta','Impôt sur le revenu','आयकर'],
  'Annual': ['Anual','Annuel','वार्षिक'], 'Monthly': ['Mensual','Mensuel','मासिक'],
  'Your estimate': ['Tu estimación','Votre estimation','आपका अनुमान'],
  'Income breakdown': ['Desglose de ingresos','Répartition des revenus','आय का विभाजन'],
  'Tax savings': ['Ahorro fiscal','Économies fiscales','कर बचत'],
  'Calculator': ['Calculadora','Calculateur','कैलकुलेटर'],
  'Overview': ['Resumen','Aperçu','अवलोकन'], 'Deadlines': ['Plazos','Échéances','समय सीमाएँ'],
  'Accountants': ['Contables','Experts-comptables','लेखाकार'], 'Planning': ['Planificación','Planification','योजना'],
  'Financial glossary': ['Glosario financiero','Glossaire financier','वित्तीय शब्दावली'],
  'Search terms': ['Buscar términos','Rechercher des termes','शब्द खोजें'], 'Topic': ['Tema','Sujet','विषय'],
  'All topics': ['Todos los temas','Tous les sujets','सभी विषय'], 'Further reading': ['Lecturas adicionales','Pour aller plus loin','अधिक जानकारी'],
  'Valuation': ['Valoración','Évaluation','मूल्यांकन'], 'Category': ['Categoría','Catégorie','श्रेणी'],
  'My savings checklist': ['Mi lista de ahorro fiscal','Ma liste d’économies fiscales','मेरी कर बचत सूची'],
  'Clear filters': ['Borrar filtros','Effacer les filtres','फ़िल्टर हटाएँ'],
  'Search TaxHub': ['Buscar en TaxHub','Rechercher dans TaxHub','TaxHub में खोजें'],
  'Previous': ['Anterior','Précédent','पिछला'], 'Next': ['Siguiente','Suivant','अगला'],
  'Compare countries': ['Comparar países','Comparer les pays','देशों की तुलना करें'],
  'Popular countries': ['Países populares','Pays populaires','लोकप्रिय देश'],
  'View all countries': ['Ver todos los países','Voir tous les pays','सभी देश देखें'],
  'View tax guide': ['Ver guía fiscal','Voir le guide fiscal','कर गाइड देखें'],
  'Find a CA': ['Buscar asesor','Trouver un expert','सीए खोजें'],
  'Save country': ['Guardar país','Enregistrer le pays','देश सहेजें'],
  'Saved': ['Guardado','Enregistré','सहेजा गया'],
  'Your tax dashboard': ['Tu panel fiscal','Votre tableau de bord fiscal','आपका कर डैशबोर्ड']
};
const translationLabelIndex = {es:0,fr:1,hi:2};
const translationRoots = '#main, #home-map-content, #quote, .global-search-dialog, .global-search-popup, footer, #chat-toggle, #chat-panel .chat-head, #chat-form, #chat-panel > small, #chat-log button, #chat-log p:not(.question)';
const translationExcluded = 'script,style,svg,canvas,textarea,[data-no-translate],.advisor-profile h3,.advisor-location,.scenario-card h3,#scenario-a option[value]:not([value=""]),#scenario-b option[value]:not([value=""]),.quote-compare-card h3,.quote-compare-card [data-field=services],.quote-compare-card [data-field=turnaround],.quote-compare-card [data-field=notes]';
const translationStatusCopy = {
  es: ['Traduciendo el contenido…','Algunos textos siguen en inglés.','Reintentar'],
  fr: ['Traduction du contenu…','Certains textes restent en anglais.','Réessayer'],
  hi: ['सामग्री का अनुवाद हो रहा है…','कुछ पाठ अंग्रेज़ी में है।','फिर प्रयास करें']
};

function translationTemplate(text) {
  const protectedParts = [];
  const template = text.replace(/https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:[£$€₹¥]\s*)?\d[\d.,:/–-]*(?:\s?%)?|\b[A-Z]{2,}[A-Z0-9]*\b/g, part => {
    const token = `⟦${protectedParts.length}⟧`;
    protectedParts.push(part);
    return token;
  });
  return {template, protectedParts};
}

function restoreTranslation(text, parts) {
  const tokens = [...text.matchAll(/⟦(\d+)⟧/g)].map(match => Number(match[1]));
  if (tokens.length !== parts.length || new Set(tokens).size !== parts.length || tokens.some(index => index >= parts.length)) return null;
  return text.replace(/⟦(\d+)⟧/g, (_,index) => parts[Number(index)]);
}

function translationKey(locale,text) { return locale + '\u0000' + text; }

function immediateTranslation(locale,text) {
  if (locale === 'en' || !/[A-Za-z]{2}/.test(text) || /^\s*(?:[A-Z]{2,5}|[\d,.%£$€₹¥]+)\s*$/.test(text)) return text;
  const label = translationLabels[text]?.[translationLabelIndex[locale]];
  if (label) return label;
  const suffix = text.match(/ \((reference rates|enter local rates)\)$/);
  const countryName = suffix ? text.slice(0,-suffix[0].length) : text;
  const countryCode = translationCountries.get(countryName);
  if (countryCode) {
    try {
      const name = new Intl.DisplayNames(locale,{type:'region',fallback:'none'}).of(countryCode) || countryName;
      const suffixLabels = {'reference rates':['tasas de referencia','taux de référence','संदर्भ दरें'],'enter local rates':['introducir tasas locales','saisir les taux locaux','स्थानीय दरें दर्ज करें']};
      return suffix ? `${name} (${suffixLabels[suffix[1]][translationLabelIndex[locale]]})` : name;
    } catch { return text; }
  }
  const {template,protectedParts} = translationTemplate(text);
  const result = translationCache.get(translationKey(locale,template));
  return result === undefined ? undefined : restoreTranslation(result,protectedParts) || text;
}

function translatedSearchText(text) {
  return [text, immediateTranslation(translationLocale(),text)].filter(Boolean).join(' ');
}

let translationQueue = [];
let translationTimer;
let translationWorkers = 0;
let translationFailure = false;
let translationStatus;

function showTranslationStatus() {
  if (!translationStatus) return;
  const copy = translationStatusCopy[translationLocale()];
  const busy = translationQueue.some(item => item.locale === translationLocale()) ||
    [...translationPending.keys()].some(key => key.startsWith(translationLocale() + '\u0000'));
  const hidden = !copy || (!busy && !translationFailure);
  if (translationStatus.hidden !== hidden) translationStatus.hidden = hidden;
  const message = translationStatus.querySelector('span');
  const label = copy ? (busy ? copy[0] : copy[1]) : '';
  if (message.textContent !== label) message.textContent = label;
  const retry = translationStatus.querySelector('button');
  if (retry.hidden !== (busy || !translationFailure)) retry.hidden = busy || !translationFailure;
  if (retry.textContent !== (copy?.[2] || '')) retry.textContent = copy?.[2] || '';
}

function requestSiteTranslation(locale,text) {
  const ready = immediateTranslation(locale,text);
  if (ready !== undefined) return Promise.resolve(ready);
  const {template,protectedParts} = translationTemplate(text);
  if (template.length > 2400) return Promise.resolve(undefined);
  const key = translationKey(locale,template);
  let pending = translationPending.get(key);
  if (!pending) {
    pending = new Promise(resolve => translationQueue.push({locale,template,key,resolve}));
    translationPending.set(key,pending);
    clearTimeout(translationTimer);
    translationTimer = setTimeout(processTranslationQueue,60);
    showTranslationStatus();
  }
  return pending.then(result => result === undefined ? undefined : restoreTranslation(result,protectedParts) || text);
}

function processTranslationQueue() {
  while (translationWorkers < 3 && translationQueue.length) {
    const locale = translationQueue[0].locale;
    const batch = [];
    let length = 0;
    translationQueue = translationQueue.filter(item => {
      if (item.locale !== locale || batch.length >= 55 || length + item.template.length > 7000) return true;
      batch.push(item);
      length += item.template.length;
      return false;
    });
    translationWorkers++;
    fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({locale,texts:batch.map(item => item.template)}),signal:AbortSignal.timeout(32000)})
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Translation unavailable')))
      .then(({translations}) => {
        if (!Array.isArray(translations) || translations.length !== batch.length) throw new Error('Incomplete translation');
        batch.forEach((item,index) => {
          const value = translations[index];
          const tokenCount = [...item.template.matchAll(/⟦\d+⟧/g)].length;
          if (typeof value !== 'string' || !value.trim() || restoreTranslation(value,Array.from({length:tokenCount},(_,i) => i)) === null) {
            if (locale === translationLocale()) translationFailure = true;
            item.resolve(undefined);
          } else {
            translationCache.set(item.key,value);
            item.resolve(value);
          }
        });
        try { localStorage.setItem('taxhub-translations-v1',JSON.stringify([...translationCache].slice(-2500))); } catch {}
      })
      .catch(() => {
        if (locale === translationLocale()) translationFailure = true;
        batch.forEach(item => item.resolve(undefined));
      })
      .finally(() => {
        batch.forEach(item => translationPending.delete(item.key));
        translationWorkers--;
        showTranslationStatus();
        processTranslationQueue();
      });
  }
}

function translateRenderedValue(record,value,locale,write,read) {
  if (value !== record.applied) {
    record.original = value;
    record.applied = value;
    record.locale = undefined;
  }
  if (record.locale === locale) return;
  record.locale = locale;
  const original = record.original;
  const text = original.trim();
  if (!text) return;
  const leading = original.slice(0,original.indexOf(text));
  const trailing = original.slice(original.indexOf(text) + text.length);
  function apply(result) {
    if (result === undefined || record.locale !== locale || translationLocale() !== locale || read() !== record.applied) return;
    const next = leading + result + trailing;
    if (next !== record.applied) {
      record.applied = next;
      write(next);
    }
  }
  const immediate = immediateTranslation(locale,text);
  if (immediate !== undefined) apply(immediate);
  else {
    apply(text);
    requestSiteTranslation(locale,text).then(apply);
  }
}

function translateRenderedSite(force = false) {
  const locale = translationLocale();
  for (const root of document.querySelectorAll(translationRoots)) {
    if (root.closest('[hidden]') || (root.tagName === 'DIALOG' && !root.open)) continue;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent || parent.closest(translationExcluded) || !node.nodeValue.trim()) continue;
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.value;
      let record = translationTextState.get(node);
      if (!record) { record = {}; translationTextState.set(node,record); }
      if (force) record.locale = undefined;
      translateRenderedValue(record,node.nodeValue,locale,value => { node.nodeValue = value; },() => node.nodeValue);
    }
    for (const element of [root,...root.querySelectorAll('[aria-label],[placeholder],[title]')]) {
      if (element.closest(translationExcluded) && element.tagName !== 'TEXTAREA') continue;
      let records = translationAttributeState.get(element);
      if (!records) { records = {}; translationAttributeState.set(element,records); }
      for (const attribute of ['aria-label','placeholder','title']) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        const record = records[attribute] ||= {};
        if (force) record.locale = undefined;
        translateRenderedValue(record,value,locale,next => element.setAttribute(attribute,next),() => element.getAttribute(attribute));
      }
    }
  }
  showTranslationStatus();
}

function prepareGlossarySearch() {
  const locale = translationLocale();
  const input = document.querySelector('#glossary-query');
  if (!input || locale === 'en') return;
  Promise.all(glossaryTerms.map(entry => requestSiteTranslation(locale,entry.term))).then(() => {
    if (input.isConnected && translationLocale() === locale && input.value.trim()) input.dispatchEvent(new Event('input'));
  });
}

function initializeSiteTranslation() {
  try {
    const saved = JSON.parse(localStorage.getItem('taxhub-translations-v1') || '[]');
    for (const entry of saved) if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string') translationCache.set(...entry);
  } catch {}
  translationStatus = document.createElement('div');
  translationStatus.className = 'translation-progress';
  translationStatus.hidden = true;
  translationStatus.innerHTML = '<span role="status"></span><button type="button" class="secondary"></button>';
  document.querySelector('.site-header').after(translationStatus);
  translationStatus.querySelector('button').addEventListener('click', () => {
    translationFailure = false;
    translateRenderedSite(true);
  });
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; translateRenderedSite(); });
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['aria-label','placeholder','title','hidden','open']});
  window.addEventListener('taxhub:locale', () => {
    translationFailure = false;
    schedule();
    setTimeout(prepareGlossarySearch,200);
  });
  window.addEventListener('hashchange', () => setTimeout(prepareGlossarySearch,200));
  setTimeout(prepareGlossarySearch,200);
  schedule();
}

queueMicrotask(initializeSiteTranslation);
