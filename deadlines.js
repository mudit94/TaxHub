const deadlineSources = {
  hmrcRegister: 'https://www.gov.uk/government/publications/submit-your-self-assessment-tax-return-early/top-tips-for-filing-your-tax-return',
  hmrcFiling: 'https://www.gov.uk/government/publications/hmrc-your-guide-to-making-a-disclosure/your-guide-to-making-a-disclosure',
  hmrcPayments: 'https://www.gov.uk/hmrc-internal-manuals/self-assessment-manual/sam60080',
  indiaFiling: 'https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf/ff3d0e10-88a0-b11f-3c27-b58375974227',
  indiaPayments: 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/tax-payments',
  indiaInstalments: 'https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-408-6',
  irsFiling: 'https://www.irs.gov/individual-tax-filing',
  irsEstimates: 'https://www.taxpayeradvocate.irs.gov/news/tax-tips/your-tax-to-do-list-important-tax-dates/2026/03/',
  atoFiling: 'https://www.ato.gov.au/individuals-and-families/your-tax-return/before-you-prepare-your-tax-return/preparing-your-tax-return',
  atoAgent: 'https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodge-your-tax-return-with-a-registered-tax-agent',
  atoStart: 'https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodging-your-first-tax-return',
  atoInstalments: 'https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/instalment-notices-for-gst-and-payg-instalments/activity-statement-generate-dates'
};

const deadlineModels = {
  GB: {
    scope: 'These dates are for individuals who need to complete a Self Assessment return. Check any deadline in your HMRC notice and whether Making Tax Digital adds reporting obligations.',
    entries: [
      {id:'first-payment', date:'2027-01-31', title:'First Self Assessment payment on account', audience:'both', source:'hmrcPayments', detail:'Pay the first instalment toward the 2026–27 tax bill if HMRC requires payments on account.'},
      {id:'second-payment', date:'2027-07-31', title:'Second Self Assessment payment on account', audience:'both', source:'hmrcPayments', detail:'Pay the second instalment toward the 2026–27 tax bill if HMRC requires payments on account.'},
      {id:'register', date:'2027-10-05', title:'Register for Self Assessment', audience:'both', source:'hmrcRegister', detail:'Register or reactivate your account if you need to file and have never filed before or did not file last year.'},
      {id:'paper-return', date:'2027-10-31', title:'File a paper Self Assessment return', audience:'both', source:'hmrcFiling', detail:'HMRC must receive your paper return by the paper-file deadline, if this is the filing method you are using.'},
      {id:'online-return', date:'2028-01-31', title:'File online and pay the Self Assessment balance', audience:'both', source:'hmrcPayments', detail:'File the online return and pay any remaining amount due for 2026–27. A separate first payment on account for the next year can also fall due on this date.'}
    ]
  },
  US: {
    scope: 'These dates are for federal individual calendar-year returns. State deadlines may differ. Check for any IRS postponement or special deadline that applies to you.',
    entries: [
      {id:'estimated-first', date:'2026-04-15', title:'First federal estimated tax payment', audience:'both', source:'irsEstimates', detail:'If you are required to pay federal estimated tax, pay the first instalment by this date.'},
      {id:'estimated-second', date:'2026-06-15', title:'Second federal estimated tax payment', audience:'both', source:'irsEstimates', detail:'If you are required to pay federal estimated tax, pay the second instalment by this date.'},
      {id:'estimated-third', date:'2026-09-15', title:'Third federal estimated tax payment', audience:'both', source:'irsEstimates', detail:'If you are required to pay federal estimated tax, pay the third instalment by this date.'},
      {id:'estimated-fourth', date:'2027-01-15', title:'Final federal estimated tax payment', audience:'both', source:'irsEstimates', detail:'If you are required to pay federal estimated tax, the final instalment for 2026 normally falls due on this date.'},
      {id:'federal-return', date:'2027-04-15', title:'File the federal return and pay any balance', audience:'both', source:'irsFiling', detail:'File Form 1040 and pay any balance by this date. If you need a filing extension, request it by the filing deadline. The payment deadline still applies.'},
      {id:'extended-return', date:'2027-10-15', title:'File the federal return if you obtained an extension', audience:'both', source:'irsFiling', detail:'This filing date applies if you obtained an extension. Any tax owed was due by the April payment deadline.'}
    ]
  },
  IN: {
    scope: 'These dates are for income earned from April 2026 to March 2027 under the Income-tax Act, 2025. The filing dates shown cover salaried individuals and business or professional filers without an audit requirement. Check current notices for extensions and separate audit or transfer pricing dates.',
    entries: [
      {id:'advance-first', date:'2026-06-15', title:'First advance tax instalment', audience:'both', source:'indiaInstalments', detail:'If you owe advance tax under the regular instalment schedule, pay at least 15% of the assessed advance tax by this date.'},
      {id:'advance-second', date:'2026-09-15', title:'Second advance tax instalment', audience:'both', source:'indiaInstalments', detail:'Under the regular schedule, bring your cumulative advance tax payments to at least 45% by this date if required.'},
      {id:'advance-third', date:'2026-12-15', title:'Third advance tax instalment', audience:'both', source:'indiaInstalments', detail:'Under the regular schedule, bring your cumulative advance tax payments to at least 75% by this date if required.'},
      {id:'advance-final', date:'2027-03-15', title:'Final advance tax instalment', audience:'both', source:'indiaPayments', detail:'If you owe advance tax, pay the remaining amount by this date under the regular schedule. Eligible presumptive-tax filers generally pay the full required advance tax on this date.'},
      {id:'salaried-return', date:'2027-07-31', title:'File an individual income tax return', audience:'employee', source:'indiaFiling', detail:'The standard deadline for salaried filers without business or professional income who are required to file.'},
      {id:'non-audit-return', date:'2027-08-31', title:'File a non-audit business or professional return', audience:'self', source:'indiaFiling', detail:'The standard deadline for filers with business or professional income whose accounts are not required to be audited and who do not have a transfer pricing reporting obligation.'}
    ]
  },
  AU: {
    scope: 'These dates cover individuals and sole traders on a standard Australian income year. Registered tax agents may have a different lodgment schedule, and any tax payment date appears on your notice of assessment.',
    entries: [
      {id:'payg-first', date:'2026-10-28', title:'First quarterly PAYG instalment', audience:'self', source:'atoInstalments', detail:'If the ATO requires quarterly PAYG instalments, check the amount and payment date on your instalment notice or activity statement.'},
      {id:'payg-second', date:'2027-02-28', title:'Second quarterly PAYG instalment', audience:'self', source:'atoInstalments', detail:'This is the published legislative date and falls on a Sunday. The next working day rule applies. Check the payment date on your ATO instalment notice or activity statement.'},
      {id:'payg-third', date:'2027-04-28', title:'Third quarterly PAYG instalment', audience:'self', source:'atoInstalments', detail:'If the ATO requires quarterly PAYG instalments, check the amount and payment date on your instalment notice or activity statement.'},
      {id:'prepare-return', date:'2027-07-01', title:'Self-lodgment period opens', audience:'both', source:'atoStart', detail:'You can prepare your own individual income tax return after the income year ends. Check that your income statements are tax ready and verify any pre-filled information before lodging.'},
      {id:'payg-fourth', date:'2027-07-28', title:'Fourth quarterly PAYG instalment', audience:'self', source:'atoInstalments', detail:'If the ATO requires quarterly PAYG instalments, check the amount and payment date on your instalment notice or activity statement.'},
      {id:'tax-agent', date:'2027-10-30', title:'Contact a new registered tax agent', audience:'both', source:'atoAgent', detail:'The ATO advises contacting a new or different agent before 31 October to be included in their lodgment program. This is a planning date. Your agent can confirm the date that applies to your return.'},
      {id:'self-lodge', date:'2027-11-01', title:'Lodge your own individual tax return', audience:'both', source:'atoFiling', detail:'The usual 31 October date falls on a Sunday in 2027. The next business day is 1 November under the ATO weekend rule. Check separately with your agent or check any ATO notice if it gives a different date.'}
    ]
  }
};

for (const {code} of countries) {
  if (deadlineModels[code]) continue;
  const schedule = worldwidePlanningSchedules[code];
  const source = planningSource(code);
  const entries = (schedule?.[3] || []).map(([date,title,audience,detail,url], index) => ({
    id: `official-${index}-${/return|declaration|filing|reconciliation/i.test(title) ? 'return' : 'event'}`,
    date, title, audience, detail, source: url || source.guidance
  }));
  deadlineModels[code] = {scope: source.scope + (entries.length
    ? ' Check current notices, holidays and extensions before relying on these dates.'
    : ' TaxHub has no verified fixed date for this jurisdiction. Add dates confirmed with the competent authority.'), entries};
}

function deadlineSourceUrl(source) {
  return deadlineSources[source] || source;
}

function deadlineCalendarText(code, entries) {
  const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const encoder = new TextEncoder();
  const fold = line => {
    const chunks = [];
    let part = '';
    for (const char of line) {
      if (encoder.encode(part + char).length > 75) {
        chunks.push(part);
        part = ' ';
      }
      part += char;
    }
    chunks.push(part);
    return chunks.join('\r\n');
  };
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TaxHub//Tax Deadline Calendar//EN', 'CALSCALE:GREGORIAN',
    ...entries.flatMap(({id,date,title,detail,source}) => [
      'BEGIN:VEVENT',
      `UID:${code.toLowerCase()}-${date}-${id}@taxhub.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${date.replaceAll('-', '')}`,
      `SUMMARY:${escapeText(`${code} – ${title}`)}`,
      `DESCRIPTION:${escapeText(detail)}`,
      `URL:${deadlineSourceUrl(source)}`,
      'END:VEVENT'
    ]),
    'END:VCALENDAR', ''
  ].map(fold).join('\r\n');
}

const deadlineDownloadHelp = 'Choose a country and employment type. Select the deadlines that apply and click “Download selected dates”, or click “Download all dates shown”. Import the downloaded .ics file into your calendar.';
const personalDeadlineTypes = ['Filing deadline','Payment deadline','Advance tax instalment','Other tax obligation'];

function deadlineCalendarDays(year, month) {
  const first = new Date(Date.UTC(year,month,1));
  const offset = (first.getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(year,month + 1,0)).getUTCDate();
  return [...Array(offset).fill(null), ...Array.from({length:total}, (_,index) =>
    new Date(Date.UTC(year,month,index + 1)).toISOString().slice(0,10))];
}

function renderDeadlines(code) {
  const {scope,entries} = deadlineModels[code];
  const country = byCode.get(code).name;
  const dateFormat = new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const sorted = [...entries].sort((a,b) => a.date.localeCompare(b.date));
  main.innerHTML = heading(`Tax deadline calendar for ${country}`, `Individual income tax dates for ${planningYear(code)}.`) +
    `<section class="panel deadline-controls" aria-label="Filter deadlines">
      <label>Country<select id="deadline-country">${planningCountryOptions(code)}</select></label>
      <label>Employment type<select id="deadline-employment"><option value="both">All individuals</option><option value="employee">Employee</option><option value="self">Self-employed</option>${code === 'GB' ? ukContractOptions() : ''}</select></label>
      <p class="description">${scope}</p>
      <div class="actions">${ext(planningSource(code).office,planningSource(code).guidance)}</div>
      <form id="personal-deadline-form" class="actions"><label>Confirmed date<input required type="date" name="date"></label><label>Event<select name="event">${personalDeadlineTypes.map(title => `<option>${title}</option>`).join('')}</select></label><button class="secondary" type="submit">Add confirmed date</button></form>
    </section>
    ${code === 'GB' ? `<section class="panel directory" id="uk-contract-deadlines" hidden>
      <h2>Contractor deadlines</h2><p id="uk-contract-deadline-note"></p>
      <div class="actions">${ir35Link()}${ext('Company accounts and tax deadlines',ir35Sources.company)}</div>
    </section>` : ''}
    <section aria-label="Tax dates">
      <section class="panel deadline-calendar" aria-label="Interactive calendar">
        <div class="deadline-calendar-toolbar">
          <div><h2 id="deadline-month-heading" aria-live="polite"></h2><p class="description">Select a date to see its deadlines.</p></div>
          <div class="actions">
            <button type="button" class="secondary" id="deadline-prev-month" aria-label="Previous month">←</button>
            <button type="button" class="secondary" id="deadline-next-month" aria-label="Next month">→</button>
            <button type="button" class="secondary" id="deadline-today">Today</button>
            <button type="button" class="secondary" id="deadline-show-all" aria-pressed="false">All dates</button>
          </div>
        </div>
        <div class="deadline-calendar-grid" id="deadline-calendar-grid"></div>
        <p class="description" id="deadline-calendar-summary" role="status"></p>
      </section>
      <div id="deadline-events" class="deadline-events"></div>
      <div class="actions deadline-downloads">
        <button type="button" class="primary" id="download-selected-deadlines" disabled>Download selected dates</button>
        <button type="button" class="secondary" id="download-all-deadlines">Download all dates shown</button>
      </div>
      <p class="description" id="deadline-download-status" role="status">Import the .ics file into your calendar. Select only the dates that apply to you.</p>
    </section>`;
  const employment = main.querySelector('#deadline-employment');
  const list = main.querySelector('#deadline-events');
  const status = main.querySelector('#deadline-download-status');
  const selectedButton = main.querySelector('#download-selected-deadlines');
  const today = new Date().toISOString().slice(0,10);
  const initialDate = sorted.find(event => event.date >= today)?.date || sorted.at(-1)?.date || today;
  let monthDate = new Date(initialDate.slice(0,7) + '-01T00:00:00Z');
  let selectedDate = '';
  let allDates = false;
  const filteredEntries = () => sorted.filter(event => employment.value === 'both' || event.audience === 'both' || event.audience === employment.value);
  const monthKey = () => monthDate.toISOString().slice(0,7);
  const getVisible = () => filteredEntries().filter(event => allDates ||
    (selectedDate ? event.date === selectedDate : event.date.startsWith(monthKey())));
  const allButton = main.querySelector('#download-all-deadlines');
  const calendarGrid = main.querySelector('#deadline-calendar-grid');
  const calendarSummary = main.querySelector('#deadline-calendar-summary');
  const allDatesToggle = main.querySelector('#deadline-show-all');
  const monthFormat = new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
  function showCalendar() {
    main.querySelector('#deadline-month-heading').textContent = monthFormat.format(monthDate);
    const days = deadlineCalendarDays(monthDate.getUTCFullYear(),monthDate.getUTCMonth());
    const events = filteredEntries();
    const amounts = new Map();
    for (const event of events) amounts.set(event.date,(amounts.get(event.date) || 0) + 1);
    calendarGrid.innerHTML = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day =>
      `<span class="deadline-weekday" aria-hidden="true">${day}</span>`).join('') +
      days.map(date => {
        if (!date) return '<span aria-hidden="true"></span>';
        const count = amounts.get(date) || 0;
        return `<button type="button" data-deadline-day="${date}" class="deadline-day${count ? ' has-deadline' : ''}${date === today ? ' is-today' : ''}" aria-pressed="${!allDates && date === selectedDate}" aria-label="${dateFormat.format(new Date(date))}, ${count} ${count === 1 ? 'deadline' : 'deadlines'}"><span>${Number(date.slice(-2))}</span>${count ? `<small>${count}</small>` : ''}</button>`;
      }).join('');
    allDatesToggle.setAttribute('aria-pressed',String(allDates));
    const scopeLabel = allDates ? 'all dates' : selectedDate ? dateFormat.format(new Date(selectedDate)) : monthFormat.format(monthDate);
    const count = getVisible().length;
    calendarSummary.textContent = `${count} ${count === 1 ? 'deadline' : 'deadlines'} shown for ${scopeLabel}.`;
  }
  function changeMonth(offset) {
    monthDate = new Date(Date.UTC(monthDate.getUTCFullYear(),monthDate.getUTCMonth() + offset,1));
    selectedDate = '';
    allDates = false;
    showDates();
  }
  main.querySelector('#deadline-prev-month').addEventListener('click',() => changeMonth(-1));
  main.querySelector('#deadline-next-month').addEventListener('click',() => changeMonth(1));
  main.querySelector('#deadline-today').addEventListener('click',() => {
    monthDate = new Date(today.slice(0,7) + '-01T00:00:00Z');
    selectedDate = '';
    allDates = false;
    showDates();
  });
  allDatesToggle.addEventListener('click',() => {
    allDates = !allDates;
    selectedDate = '';
    showDates();
  });
  calendarGrid.addEventListener('click',event => {
    const button = event.target.closest('[data-deadline-day]');
    if (!button) return;
    selectedDate = selectedDate === button.dataset.deadlineDay ? '' : button.dataset.deadlineDay;
    allDates = false;
    showDates();
    calendarGrid.querySelector(`[data-deadline-day="${button.dataset.deadlineDay}"]`)?.focus();
  });
  main.querySelector('#personal-deadline-form').addEventListener('submit', event => {
    event.preventDefault();
    const {date, event: kind} = event.currentTarget.elements;
    const type = personalDeadlineTypes.indexOf(kind.value);
    if (type < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date.value)) return;
    const id = `personal-${date.value}-${type}`;
    if (!sorted.some(entry => entry.id === id)) sorted.push({id,date:date.value,title:personalDeadlineTypes[type],audience:'both',detail:'Date entered by you. Confirm it with the tax authority.',source:planningSource(code).guidance});
    sorted.sort((a,b) => a.date.localeCompare(b.date));
    monthDate = new Date(date.value.slice(0,7) + '-01T00:00:00Z');
    selectedDate = date.value;
    allDates = false;
    showDates();
  });
  function showDates() {
    showCalendar();
    if (code === 'GB') {
      const contract = Object.hasOwn(ukContractProfiles, employment.value);
      main.querySelector('#uk-contract-deadlines').hidden = !contract;
      main.querySelector('#uk-contract-deadline-note').textContent = employment.value === 'umbrella'
        ? 'Check whether you need Self Assessment in addition to umbrella payroll. The dates below apply only if you have that obligation.'
        : 'These calendar dates apply to your personal Self Assessment if required. An intermediary’s company accounts, Corporation Tax payment, and Company Tax Return have separate deadlines based on its accounting period and circumstances. Check those dates before adding them to your calendar.';
    }
    const visible = getVisible();
    list.replaceChildren(...visible.map(({id,date,title,detail,source}) => {
      const card = document.createElement('article');
      card.className = 'card deadline-event';
      card.innerHTML = '<time class="deadline-date savings-audience"></time><div><h3></h3><p></p><div class="source-row"></div></div><label class="deadline-checkbox"><input type="checkbox"><span>Select</span></label>';
      const time = card.querySelector('time');
      time.dateTime = date;
      time.textContent = dateFormat.format(new Date(date));
      card.querySelector('h3').textContent = title;
      card.querySelector('p').textContent = detail;
      card.querySelector('.source-row').innerHTML = ext('Official guidance',deadlineSourceUrl(source));
      const checkbox = card.querySelector('input');
      checkbox.value = id;
      checkbox.setAttribute('aria-label',`Select ${title}`);
      return card;
    }));
    if (!visible.length) list.innerHTML = '<p class="description">No dates are listed for this selection. Choose another month, show all dates, or add a confirmed date.</p>';
    allButton.disabled = !visible.length;
    selectedButton.disabled = true;
    status.textContent = 'Import the .ics file into your calendar. Select only the dates that apply to you.';
  }
  function download(events) {
    if (!events.length) return;
    const file = new Blob([deadlineCalendarText(code,events)], {type:'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taxhub-${code.toLowerCase()}-deadlines.ics`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    status.textContent = `Calendar download started for ${events.length} ${events.length === 1 ? 'date' : 'dates'}.`;
  }
  employment.addEventListener('change',showDates);
  main.querySelector('#deadline-country').addEventListener('change', event => location.hash = 'deadlines/' + event.target.value);
  list.addEventListener('change', () => { selectedButton.disabled = !list.querySelector('input:checked'); });
  selectedButton.addEventListener('click', () => {
    const checked = new Set([...list.querySelectorAll('input:checked')].map(box => box.value));
    download(getVisible().filter(event => checked.has(event.id)));
  });
  main.querySelector('#download-all-deadlines').addEventListener('click', () => download(getVisible()));
  showDates();
}
