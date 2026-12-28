function initializeTaxHubChat() {
  const panel = document.querySelector('#chat-panel');
  const toggle = document.querySelector('#chat-toggle');
  const log = document.querySelector('#chat-log');
  const form = document.querySelector('#chat-form');
  const input = form.querySelector('input');
  const suggestions = ['What can I do on TaxHub?', 'What is the current financial year?', 'What records do I need to file?', 'Estimate my take-home pay'];
  const topics = [
    [/\b(salary comparator|salary comparison|job offers?|compare salaries|cost of living|break even salary|relocation payback)\b/, 'salary-comparator', 'Job Offer Comparator', 'Compare take-home pay, living costs and one-time relocation expenses for your current job and multiple offers in a common currency.'],
    [/\b(compare quotes|accountant quotes?|accountant fees|tax preparer fees|saved quotes)\b|^quotes?$/, 'quotes', 'Compare accountant quotes', 'Record quotes and compare fees, services and turnaround times.'],
    [/\b(accountants?|ca|cpa|advis[oe]rs?|professional|preparer)\b/, 'advisors', 'Find a CA', 'Choose a country to browse contacts and professional directories.'],
    [/\b(tax deadlines?|filing deadlines?|payment deadlines?|tax calendar|self assessment deadlines?)\b|\b(tax|return|filing|assessment)\b.*\b(due|calendar|deadlines?|dates?)\b|^deadlines?$/, 'deadlines', 'Deadline calendar', 'Choose your filing situation to see relevant payment and filing dates.', deadlineModels],
    [/\b(filing|file|returns?|checklist|documents)\b/, 'filing', 'Filing checklist', 'Select how you earn income to see what to gather and where to file.', filingModels],
    [/\b(move|moving|abroad|relocat\w*|double taxation|dual taxation|overseas)\b/, 'moving', 'Moving abroad', 'Review residence and overseas income with the moving checklist.'],
    [/\b(scenarios?|compare salaries)\b/, 'scenarios', 'Compare scenarios', 'Save estimates in the calculator and compare them here.'],
    [/\b(savings?|save tax|reduce|deductions?|relief|save on tax)\b/, 'savings', 'Tax savings', 'Explore tax-saving options and check the eligibility notes.', savingsGuides],
    [/\b(calculat\w*|estimate|take home|owe|net pay|how much tax|salary|refund)\b/, 'calculator', 'Tax calculator', 'Enter income and tax already paid in the calculator to estimate your balance.', taxModels],
    [/\b(ir35|off payroll)\b/, 'ir35', 'IR35 guide', 'Explore UK off-payroll working rules and who assesses employment status.'],
    [/\b(favou?rites?|bookmarks?|saved)\b/, 'saved', 'Favorites', 'Use the bookmark on a country card to save it here.'],
    [/\bglossary\b/, 'glossary', 'Glossary', 'Search financial terms by name or topic.'],
    [/\bplanning\b/, 'planning', 'Planning', 'Browse checklists, calendars and comparison tools.']
  ];
  const clean = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const content = buildChatIndex(clean);
  let generationEnabled = Boolean(document.querySelector('meta[name="taxhub-chat-api"]'));
  function showGenerationNotice() {
    panel.querySelector('small').textContent = 'Questions may be sent to OpenAI. Keep personal details private.';
  }
  if (generationEnabled) {
    showGenerationNotice();
  } else if (typeof fetch === 'function') {
    fetch('/api/chat', {signal: AbortSignal.timeout(4000)})
      .then(response => response.ok ? response.json() : null)
      .then(status => {
        if (status?.enabled === true) {
          generationEnabled = true;
          showGenerationNotice();
        }
      })
      .catch(() => {});
  }
  const places = countries.map(c => [clean(c.name), c.code]);
  for (const [code, names] of Object.entries({
    GB:['uk','u k','britain','british','england','scotland','wales','northern ireland'],
    US:['us','usa','u s','u s a','america','american'], AE:['uae','dubai'], IN:['bharat','indian'],
    AU:['australian'], CA:['canadian'], FR:['french'],
    CZ:['czech republic'], KR:['republic of korea'], TR:['turkey'], NL:['holland'], DE:['deutschland','german']
  })) names.forEach(name => places.push([name, code]));
  places.sort((a,b) => b[0].length - a[0].length);
  const terms = glossaryTerms.flatMap(entry => entry.term.split(/[()]/).filter(Boolean)
    .map(name => [clean(name), entry])).sort((a,b) => b[0].length - a[0].length);
  let country, pending, lastRate;
  function pageContext() {
    country = byCode.get(location.hash.split('/')[1]);
    pending = lastRate = undefined;
  }
  pageContext();
  window.addEventListener('hashchange', pageContext);

  function fillBubble(bubble, text, links) {
    bubble.textContent = text;
    for (const [label, path] of links) {
      const link = document.createElement('a');
      link.href = '#' + path;
      link.textContent = label + ' →';
      bubble.append(link);
    }
  }

  function message(text, links = [], prompts = [], question = false) {
    const bubble = document.createElement('p');
    fillBubble(bubble, text, links);
    if (question) bubble.className = 'question';
    log.append(bubble);
    for (const label of prompts) {
      const button = document.createElement('button');
      button.dataset.question = label;
      button.textContent = label;
      log.append(button);
    }
    log.scrollTop = log.scrollHeight;
    return bubble;
  }

  async function answerFromSources(question, sources, includeAllInFallback = false) {
    const fallbackSources = includeAllInFallback ? sources : sources.slice(0, 1);
    const fallback = fallbackSources.map(({title, text}) => title + '\n' + text).join('\n\n');
    const fallbackLinks = fallbackSources.map(({title, path}) => [title, path]);
    if (!generationEnabled) return message(fallback, fallbackLinks);

    const bubble = message('Looking through TaxHub…');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({question, country: country?.name, sources, locale:document.documentElement.dataset.locale || 'en'}),
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error('Generation unavailable');
      const {answer, citations} = await response.json();
      const links = [...new Set(citations)].map(index => sources[index])
        .filter(Boolean).map(source => [source.title, source.path]);
      if (!answer || !links.length) throw new Error('Missing grounded answer');
      bubble.dataset.noTranslate = 'true';
      fillBubble(bubble, answer, links);
    } catch {
      fillBubble(bubble, fallback, fallbackLinks);
    }
    log.scrollTop = log.scrollHeight;
  }

  function answer(raw) {
    let q = clean(raw);
    const has = name => (' '+q+' ').includes(' '+name+' ');
    const match = places.find(([name]) => has(name) && (name !== 'us' || /\bUS\b/.test(raw) || /^(us |us$)|\bin (the )?us$/.test(q)));
    if (match) {
      country = byCode.get(match[1]);
      if (pending && (q === match[0] || q === 'the '+match[0])) q = pending;
    } else if (/\bir35\b/.test(q)) {
      country = byCode.get('GB');
    }
    pending = undefined;
    const code = country?.code;
    const guide = guides[code];
    const source = country && [country.name+' tax guide','country/'+code];
    if (/^(taxhub|what (is|s) taxhub)$/.test(q) || /\b(site|website|taxhub|platform)\b/.test(q) &&
        /\b(purpose|use of|used for|about|offer|provides?|features?|start|who is|what can|what does|benefits?|good for)\b/.test(q)) {
      return message(content.overview.text, [['Explore countries','explore'],['Calculator','calculator'],['Planning tools','planning']]);
    }
    // A request for a particular year's dates needs the calculator's data.
    const asksForYearDates = /\b(financial|fiscal|tax) year\b/.test(q) &&
      /^(what (is|s|are)|which|when|current|this)\b/.test(q) &&
      /\b(current|this|starts?|ends?|dates?|covers?)\b/.test(q) &&
      !/\b(rates?|brackets?|thresholds?|deadlines?|next|previous|last)\b/.test(q);
    if (asksForYearDates) {
      if (!match) {
        pending = q;
        return message('Which country’s personal tax year would you like to check?', [],
          Object.keys(taxModels).map(key => byCode.get(key).name).sort());
      }
      const model = taxModels[code];
      if (!model) {
        return message('TaxHub’s calculator doesn’t list tax-year dates for ' + country.name + '.', [source]);
      }
      const localDate = new Intl.DateTimeFormat('en-GB', {
        year: 'numeric', month: '2-digit', day: '2-digit', timeZone: model.taxYearTimeZone
      }).formatToParts(new Date());
      const {year, month, day} = Object.fromEntries(localDate.map(({type, value}) => [type, value]));
      const today = [year, month, day].join('-');
      const current = today >= model.yearStart && today <= model.yearEnd;
      const scope = code === 'US' ? 'U.S. federal individual income tax for calendar-year filers' :
        'personal income tax in ' + country.name;
      const dates = taxYearDateFormatter.format(new Date(model.yearStart)) + ' to ' +
        taxYearDateFormatter.format(new Date(model.yearEnd));
      const text = current ? 'For ' + scope + ', the current tax year runs from ' + dates + '.' :
        'TaxHub’s calculator covers ' + dates + ' for ' + scope + '. It doesn’t yet verify the current year.';
      return answerFromSources('What personal tax year dates does TaxHub show for ' + country.name + '? Specify whether the source confirms they are current.', [{
        title: country.name + ' tax calculator',
        text,
        path: 'calculator/' + code
      }]);
    }
    if (/\b(download|export|import|add)\b/.test(q) && /\b(deadlines?|calendar|ics)\b/.test(q)) {
      const path = country ? 'deadlines/' + code : 'deadlines';
      if (country && !deadlineModels[code]?.entries.length) return message('Add dates confirmed with the local authority on the calendar page, then download them.', [['Tax deadline calendar',path]]);
      return message(deadlineDownloadHelp, [['Tax deadline calendar', path]]);
    }
    const filing = filingModels[code];
    const asksForRecords = /\b(records?|documents?|receipts?|paperwork|forms?)\b/.test(q) &&
      /\b(fil(?:e|ing)|return|gather|collect|keep|lodg\w*)\b/.test(q);
    if (asksForRecords && filing && !/\b(ir35|umbrella|deadline|due)\b/.test(q)) {
      const selfEmployed = /\b(self employed|freelanc\w*|sole trader|gig work|business)\b/.test(q);
      const employed = /\b(employee|salaried|salary|paye)\b/.test(q);
      const audiences = selfEmployed ? ['self'] : employed ? ['employee'] : ['employee', 'self'];
      const path = 'filing/' + code;
      const records = audiences.flatMap(audience => filing[audience]
        .filter(([id]) => id === 'records').map(([, title, description]) => {
          const role = audience === 'employee' ? 'employees' : 'self-employed filers';
          return {title, text: 'For ' + role + '. ' + description, path};
        }));
      const credits = filing.shared.find(([id]) => id === 'credits');
      if (credits) records.push({title: credits[1], text: credits[2], path});
      if (records.length) return answerFromSources(raw, records, true);
    }
    const asksForReturnDeadline = /\b(return|self assessment|lodg\w*|filing)\b/.test(q) &&
      (/^when\b/.test(q) || /\b(due|deadlines?)\b/.test(q)) &&
      !/\b(payments?|instalments?|registration|register)\b/.test(q);
    if (asksForReturnDeadline && deadlineModels[code]) {
      const {scope, entries} = deadlineModels[code];
      let returns = entries.filter(entry => entry.id !== 'prepare-return' &&
        (entry.id.endsWith('-return') || entry.id === 'self-lodge'));
      returns = returns.filter(entry => /\b(extension|extended)\b/.test(q) === (entry.id === 'extended-return'));
      const paperOrOnline = q.match(/\b(paper|online)\b/)?.[1];
      if (code === 'GB' && paperOrOnline) returns = returns.filter(entry => entry.id.startsWith(paperOrOnline));
      const selfEmployed = /\b(self employed|freelanc\w*|sole trader|business)\b/.test(q);
      const employed = /\b(employee|salaried|salary)\b/.test(q);
      if (code === 'IN' && (selfEmployed || employed)) {
        returns = returns.filter(entry => entry.audience === (selfEmployed ? 'self' : 'employee'));
      }
      if (returns.length) {
        const taxYear = planningYear(code);
        const passages = returns.map(({title, date, detail}) => ({
          title,
          text: taxYear + ' tax year. ' + taxYearDateFormatter.format(new Date(date)) + '. ' + detail + ' ' + scope,
          path: 'deadlines/' + code
        }));
        return answerFromSources('What filing deadlines does TaxHub list for ' + country.name +
          '? Include the tax year and which filing situation each date applies to.', passages, true);
      }
    }
    if (/\b(difference|compare|versus|vs)\b/.test(q)) {
      const comparedTerms = [...new Set(terms.filter(([name]) => has(name)).map(([, entry]) => entry))];
      if (comparedTerms.length === 2) {
        return answerFromSources(raw, comparedTerms.map(({term, definition}) => ({
          title: term, text: definition, path: 'glossary'
        })), true);
      }
    }
    const term = terms.find(([name]) => q === name || q === name+'s' ||
      /^(what (is|are|does)|define|explain|meaning of)\b/.test(q) && (has(name) || has(name+'s')))?.[1];
    const calculatorQuestion = /\bcalculator\b/.test(q) || /\b(take home|net pay)\b/.test(q) && /\b(salary|gross|\d+)\b/.test(q);
    const topic = calculatorQuestion ? topics.find(([, path]) => path === 'calculator') :
      topics.find(([pattern]) => pattern.test(q));
    if (calculatorQuestion && /\b(how much|estimate|calculate)\b/.test(q) && /\d/.test(q) && taxModels[code]) {
      return message('Use the calculator to estimate your take-home pay. Select your employment type and income frequency, enter gross pay, and add any applicable deductions or tax already paid.',
        [[country.name + ' tax calculator', 'calculator/' + code]]);
    }
    const rate = /\b(vat|gst|sales tax|value added tax)\b/.test(q) ? 2 :
      /\b(corporate|corporation|company|business tax)\b/.test(q) ? 1 :
      /\b(income tax|personal tax|slabs?|brackets?)\b/.test(q) ? 0 :
      match && q.replace(/^(what about |how about |and |in |the )+(the )?/, '') === match[0] ? lastRate : undefined;
    lastRate = rate;
    if (term && !calculatorQuestion && !(/\b(rate|rates)\b/.test(q) && !clean(term.term).includes('rate')) && (!topic || /^(what (is|are|does)|define|explain)/.test(q)) &&
        (rate === undefined || (!match && !/\b(rates?|percent|how much|brackets?)\b/.test(q) && (!country || /^(define|explain|what is)/.test(q))))) {
      return message(term.term+'\n'+term.definition, [['Browse glossary','glossary']]);
    }
    const query = match ? q.replace(new RegExp('\\b' + match[0] + '\\b'), '').trim() : q;
    const preferredRoute = topic?.[1] || location.hash.slice(1).split('/')[0];
    const matches = content.search(query, code, preferredRoute);
    const specificQuestion = /\b(who|what|when|which|where|can|do|does|how|why)\b/.test(q);
    const relevantMatches = matches.filter(result => (!calculatorQuestion || result.path.startsWith('calculator/')) &&
      (!result.country || code || result.path === 'ir35') &&
      (result.path.split('/')[0] !== 'deadlines' || /\b(paper|online|register|first|second|third|fourth|instalment|extension)\b/.test(q)));
    if (relevantMatches.length && (specificQuestion || !topic) && rate === undefined) {
      return answerFromSources(raw, relevantMatches);
    }
    if (topic) {
      const [,path,label,description,models] = topic;
      if (path === 'calculator' && country && !Object.hasOwn(taxModels,code)) {
        const preset = localTaxPreset(country);
        return message(preset.bands.length ? 'The calculator for '+country.name+' pre-fills a reference tax year and marginal bands. Check that the rates and allowances apply to you before calculating.' : 'The calculator for '+country.name+' needs local annual tax bands. Check the applicable rules before calculating.', [[country.name+' tax calculator','calculator/'+code]]);
      }
      if (models && !Object.hasOwn(models,code)) {
        if (country && ['filing','deadlines'].includes(path)) {
          return message('Country-specific '+label.toLowerCase()+' guidance is pending for '+country.name+'. Check local guidance through its planning page.', [[label+' · '+country.name,path+'/'+code]]);
        }
        pending = q;
        return message((country ? label+' isn’t available for '+country.name+'. ' : '')+'Which country should I use?', country ? [source] : [],
          Object.keys(models).map(key => byCode.get(key)?.name).filter(Boolean));
      }
      const scoped = code && (models || ['moving','quotes','advisors','planning','salary-comparator'].includes(path));
      return message(description, [[label+(scoped ? ' · '+country.name : ''),path+(scoped ? '/'+code : '')]]);
    }
    const countryOnly = match && /^(?:(?:what about|how about|and|in|the) )*$/.test(q.slice(0, q.indexOf(match[0]))) &&
      q.endsWith(match[0]);
    if (countryOnly || rate !== undefined || /\b(tax(?:es)?|tax guide|tax authority)\b/.test(q)) {
      if (!country) {
        pending = q;
        return message('Which country are you interested in?', [], featured.map(key => byCode.get(key).name));
      }
      if (!guide) return message('I don’t have a rate summary for '+country.name+'. Check the resources in its guide.', [source]);
      if (rate !== undefined) return message(country.name+' · '+guide.labels[rate]+' — '+guide.rates[rate]+'\n'+guide.notes[rate], [source]);
      return message(country.name+' · '+guide.authority[0]+'\n'+guide.labels.map((label,i) => label+' — '+guide.rates[i]).join('\n'), [source]);
    }
    message(/^(hi|hello|help|hey)$/.test(q) ? 'What would you like to explore?' :
      'I can help with the topics and tools covered on TaxHub. I couldn’t find that answer here. You can try one of the questions below or ask about a TaxHub page.',
      [['Explore countries','explore'],['Planning tools','planning']], suggestions);
  }

  function ask(text) {
    if (!text) return;
    log.querySelectorAll('button').forEach(button => button.remove());
    message(text, [], [], true);
    answer(text);
    input.value = '';
    input.focus();
  }
  function reset() {
    pageContext();
    log.replaceChildren();
    input.value = '';
    message('Hi! Ask me what TaxHub does, how to use a tool, or about a topic covered on the site.', [], country ? [country.name+' tax rates', ...suggestions] : suggestions);
    input.focus();
  }
  function show(open) {
    panel.hidden = !open;
    toggle.hidden = open;
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) return toggle.focus({preventScroll:true});
    if (!log.children.length) reset();
    input.focus();
    log.scrollTop = log.scrollHeight;
  }
  toggle.onclick = () => show(true);
  document.querySelector('#chat-close').onclick = () => show(false);
  document.querySelector('#chat-reset').onclick = reset;
  panel.onkeydown = event => { if (event.key === 'Escape') show(false); };
  log.onclick = event => {
    if (event.target.closest('a')) show(false);
    if (event.target.matches('button')) ask(event.target.dataset.question || event.target.textContent);
  };
  form.onsubmit = event => { event.preventDefault(); ask(input.value.trim()); };
  show(true);
}
