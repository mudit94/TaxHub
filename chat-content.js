/* Index the same public content that TaxHub renders. User-entered tool data stays out of the index. */
function buildChatIndex(normalize) {
  const documents = [];
  function add(title, text, path, country, keywords = '') {
    documents.push({title, text, path, country, keywords});
  }
  const hero = document.querySelector('.hero-copy');
  const overview = [hero.querySelector('p').textContent, ...planningTools('GB').map(tool => tool[0])];
  add('Explore TaxHub', overview[0] + '\n\nUse the calculator to estimate taxes, browse tax savings and glossary terms, or open Planning for tools like the ' +
    overview.slice(1).map(title => title.toLowerCase()).join(', ') + '.', 'explore', undefined,
    'website site taxhub purpose use features help why what can i do get started');

  for (const [title, text, path] of planningTools('GB')) {
    add(title, text, path.split('/')[0]);
  }
  for (const {code, name, region} of countries) {
    const guide = guides[code];
    const path = 'country/' + code;
    const summary = guide ? guide.labels.map((label, index) => label + ' — ' + guide.rates[index]).join('\n') :
      'Explore TaxHub’s directory of tax resources for ' + name + '.';
    add(name + ' tax guide', summary, path, code, region + ' tax rates country guide');
    guide?.notes.forEach((note, index) => add(name + ' · ' + guide.labels[index],
      guide.labels[index] + ' — ' + guide.rates[index] + '. ' + note, path, code));
  }
  for (const {term, definition, example, group} of glossaryTerms) {
    add(term, [definition, example].filter(Boolean).join('\n'), 'glossary', undefined, group);
  }
  for (const country of countries) {
    const {code} = country;
    for (const [audience, title, text, , sourceLabel, limit, period] of savingsGuides[code] || []) {
      const details = limit ? text + '\nApplicable limit or restriction: ' + limit + '\nSource period: ' + period + ' (' + sourceLabel + ').' : text;
      add(title, details, 'savings/' + code, code, 'tax saving deduction ' + (savingsAudiences[audience] || ''));
    }
    if (!savingsGuides[code]?.length) {
      add(country.name + ' tax savings checklist', savingsOptionsFor(country).map(([,title,details]) => title + '. ' + details).join('\n'),
        'savings/' + code, code, 'tax saving deduction relief credit allowance');
    }
  }
  for (const [code, model] of Object.entries(filingModels)) {
    add(model.office, model.note, 'filing/' + code, code, 'file tax return portal');
    for (const audience of ['employee', 'self', 'inside', 'outside', 'umbrella', 'shared']) {
      for (const [, title, text] of model[audience] || []) {
        add(title, text, 'filing/' + code, code, 'filing checklist ' + (audience === 'self' ? 'self employed freelancer freelance gig sole trader' : audience));
      }
    }
  }
  for (const [code, {scope, entries}] of Object.entries(deadlineModels)) {
    if (!entries.length) add("Calendar guidance", scope, "deadlines/" + code, code, "deadline calendar due date");
    for (const {title, date, detail} of entries) {
      add(title, date + '. ' + detail + ' ' + scope, 'deadlines/' + code, code, 'deadline calendar due date');
    }
  }
  add('Download tax deadlines to a calendar', deadlineDownloadHelp, 'deadlines', undefined,
    'export ics import calendar reminder');
  for (const [code, {year, limits, payments}] of Object.entries(taxModels)) {
    add(byCode.get(code).name + ' tax calculator', year + '. ' + limits, 'calculator/' + code, code,
      'salary take home estimate coverage supported');
    add('Tax already paid in the calculator', payments.instructions +
      (payments.selfEmployedInstructions ? '\nFor self-employed filers: ' + payments.selfEmployedInstructions : ''),
      'calculator/' + code, code, 'calculator inputs tax already paid withheld withholding instalments');
  }
  for (const [code,rule] of Object.entries(localTaxReliefs)) {
    add(byCode.get(code).name+' automatic tax reliefs',rule.year+'. '+rule.note,'calculator/'+code,code,'standard deduction personal allowance tax credit rebate employment type');
  }
  add('Automatic marginal tax band','Enter gross income and eligible deductions in the salary calculator. It displays the marginal band based on taxable income and applies the progressive rates to the relevant portions of income.','calculator',undefined,'tax bracket band salary calculation');
  for (const [, title, text] of movingSteps) {
    add(title, text, 'moving', undefined, 'moving abroad relocate checklist');
  }
  for (const {label, input, scope} of Object.values(ukContractProfiles)) {
    add(label, input + ' ' + scope, 'ir35', 'GB', 'off payroll contractor');
  }
  for (const [title, text] of ir35Topics) {
    add(title, text, 'ir35', 'GB', 'IR35 off payroll contractor');
  }

  const ignore = new Set('a an and are as at be can could do does for from have how i in is it me my of on or please should the this to us use was what when where which who why will with would you your'.split(' '));
  const words = value => normalize(value).split(' ').filter(word => word.length > 1 && !ignore.has(word))
    .map(word => {
      if (/^(decid|determin)/.test(word)) return 'determine';
      return word.length > 4 ? word.replace(/s$/, '') : word;
    });
  const index = documents.filter(doc => doc.text).map(doc => ({
    ...doc, heading: new Set(words(doc.title)), body: new Set(words(doc.text)), tags: new Set(words(doc.keywords))
  }));
  const frequency = new Map();
  for (const doc of index) {
    for (const word of new Set([...doc.heading, ...doc.body, ...doc.tags])) {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    }
  }

  return {
    overview: documents[0],
    search(query, code, preferredRoute) {
      const queryWords = [...new Set(words(query))];
      const queryTokens = words(query);
      if (!queryWords.length) return [];
      return index.filter(doc => !doc.country || !code || doc.country === code)
        .map(doc => {
          let score = 0;
          let matches = 0;
          let titleMatches = 0;
          for (const word of queryWords) {
            const inTitle = doc.heading.has(word);
            const weight = inTitle ? 3 : doc.body.has(word) ? 1.5 : doc.tags.has(word) ? 0.5 : 0;
            if (!weight) continue;
            score += weight * Math.log(1 + index.length / frequency.get(word));
            matches++;
            if (inTitle) titleMatches++;
          }
          if (matches < Math.min(queryWords.length, 2)) score = 0;
          if (queryWords.length === 1 && (!titleMatches || doc.heading.size !== 1)) score = 0;
          if (score && code && doc.country === code) score *= 1.2;
          if (score && preferredRoute && doc.path.split('/')[0] === preferredRoute) score *= 1.3;
          const heading = ' ' + [...doc.heading].join(' ') + ' ';
          if (score && queryTokens.some((word, index) => index > 0 &&
              heading.includes(' ' + queryTokens[index - 1] + ' ' + word + ' '))) score *= 1.5;
          return {doc, score};
        })
        .filter(result => result.score >= 5)
        .sort((a,b) => b.score - a.score)
        .slice(0, 5)
        .map(({doc}) => ({title: doc.title, text: doc.text, path: doc.path, country: doc.country}));
    }
  };
}
