function planningTools(selected) {
  return [
    ['Filing checklist', 'See what to gather and where to file based on where you pay tax and how you earn income.', 'filing/' + selected, 'Open checklist', 'bookmark'],
    ['Tax deadline calendar', 'Find relevant filing and payment dates and download them to your calendar.', 'deadlines/' + selected, 'See deadlines', 'calendar'],
    ['Tax balance estimate', 'Enter tax already paid to estimate what you may still owe or have overpaid.', 'calculator/' + selected, 'Open calculator', 'calculator'],
    ['Compare tax scenarios', 'Save estimates from the calculator and compare the impact of different salaries or tax-saving choices.', 'scenarios', 'Compare scenarios', 'calculator'],
    ['Moving abroad checklist', 'Review tax residence, income from overseas, and double taxation before or after a move.', 'moving/' + selected, 'Plan a move', 'globe'],
    ['Compare accountant quotes', 'Record quotes you’ve received and compare fees, what’s included, and turnaround time.', 'quotes', 'Compare quotes', 'briefcase']
  ];
}

function renderPlanning(code) {
  const selected = byCode.has(code) ? code : 'GB';
  const tools = planningTools(selected).filter(([, ,route]) =>
    !route.startsWith('filing/') && !route.startsWith('deadlines/') || Object.hasOwn(filingModels,selected));
  main.innerHTML = heading('Tax planning tools', 'Prepare to file, compare estimates and organize the information you need to make a decision.') +
    `<label class="advisor-select">Tax country<select id="planning-country">${countries.map(({code:key,name}) => `<option value="${key}"${key === selected ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
    ${selected === 'GB' ? `<p class="back">${ir35Link()}</p>` : ''}
    <div class="grid">${tools.map(([title,description,route,action,symbol]) => `<article class="card planning-card">
      <div class="card-head"><span class="advisor-icon">${icon(symbol)}</span><h3>${title}</h3></div>
      <p>${description}</p>
      <a class="text-link" href="#${route}">${action} ${icon('arrow')}</a>
    </article>`).join('')}</div>`;
  main.querySelector('#planning-country').addEventListener('change', event => location.hash = 'planning/' + event.target.value);
}
