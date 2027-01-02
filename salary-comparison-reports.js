const salaryReportStorageKey = 'taxhub-job-offer-comparisons-v1';

function salaryReportText(comparisons,baseCurrency) {
  const overall = salaryOverallVerdict(comparisons);
  const baseAmount = value => salaryChartMoney(value,baseCurrency);
  const lines = [`Comparison currency: ${baseCurrency}`];
  if (overall) lines.push(`Overall financial verdict: ${overall.message}`);
  for (const result of comparisons) {
    const {salary,relocation,decision,verdict,negotiation} = result;
    const amount = value => salaryChartMoney(value,relocation.currency);
    const location = [result.city,result.country.name].filter(Boolean).join(', ');
    lines.push('',`${result.label} — ${location}`,
      `Annual gross pay: ${amount(salary.grossAnnual)}`,
      `Annual income tax: ${amount(salary.incomeTax)}`,
      `Annual modeled social contributions: ${amount(salary.contribution)}`,
      `Monthly take-home pay: ${amount(relocation.takeHomeMonthly)}`,
      `Monthly living expenses: ${amount(relocation.monthlyExpenses)}`,
      `Monthly disposable income: ${baseAmount(relocation.baseMonthlyDisposable)}`,
      `Annual disposable income: ${baseAmount(relocation.baseAnnualDisposable)}`,
      `One-time moving costs: ${amount(relocation.oneTimeCost)}`,
      `First-year disposable income after moving costs: ${baseAmount(relocation.baseAnnualDisposable-relocation.baseOneTimeCost)}`,
      `Exchange rate: 1 ${relocation.currency} = ${relocation.exchangeRate} ${baseCurrency}`);
    if (verdict) {
      lines.push(`Financial verdict: ${salaryVerdictTitle(verdict.outcome)}`,salaryVerdictReason(result,baseAmount),
        `Monthly gain or loss: ${baseAmount(decision.monthlyDifference)}`,
        `Annual gain or loss before moving costs: ${baseAmount(decision.annualDifference)}`,
        `First-year gain or loss: ${baseAmount(decision.firstYearDifference)}`,
        `Relocation payback: ${Number.isFinite(decision.paybackMonths) ? `${decision.paybackMonths.toFixed(1)} months` : 'No payback from higher monthly disposable income'}`);
    }
    if (negotiation) {
      if (salaryNegotiationIsProvisional(verdict)) lines.push('Provisional target. Update incomplete inputs before relying on this figure.');
      if (Number.isFinite(negotiation.grossAnnual)) {
        lines.push(`Minimum salary to negotiate: ${amount(negotiation.grossAnnual)} annual gross (${amount(negotiation.grossAnnual/12)} per month)`,
          `Additional annual gross salary required: ${amount(negotiation.raiseAnnual)}`,
          `Estimated monthly take-home at target: ${amount(negotiation.expectedTakeHome)}`);
      } else {
        lines.push(`Minimum take-home to negotiate: ${amount(negotiation.takeHomeMonthly)} per month (${amount(negotiation.takeHomeMonthly*12)} annually)`,
          'A gross salary target requires an applicable complete tax calculation.');
      }
      lines.push(`Sensitivity allowance: ${negotiation.percentage}% where applicable.`);
    }
    lines.push('Monthly expense breakdown',...salaryExpenseCategories.map(([key,label]) => `  ${label}: ${amount(result.expenses[key])}${result.autoExpenseFields.includes(key) ? ' (public estimate)' : ''}`));
    if (result.costEstimate && result.autoExpenseFields.length) {
      lines.push(`Public cost benchmark: ${result.costEstimate.location} · ${result.costEstimate.period}`);
    }
    if (salary.year) lines.push(`Tax year: ${salary.year}`);
    if (salary.scope) lines.push(salary.scope);
  }
  lines.push('','Estimates reflect the inputs at the time of comparison. Consider career growth, benefits, job security and personal priorities too.');
  return lines.join('\n');
}

function salaryReportFilename(report,extension) {
  const slug = report.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);
  return `${slug || 'taxhub-job-offer-comparison'}.${extension}`;
}

function downloadSalaryReport(report) {
  const content = `TaxHub Job Offer Comparator\n${report.name}\nCalculated: ${new Date(report.createdAt).toLocaleString()}\n\n${report.text}\n`;
  const url = URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = salaryReportFilename(report,'txt');
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

let salaryPdfLibrary;

function loadSalaryPdf() {
  if (!salaryPdfLibrary) {
    salaryPdfLibrary = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = '/taxhub-pdf.js';
      script.onload = () => window.jspdf?.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error('PDF library unavailable'));
      script.onerror = reject;
      document.head.append(script);
    }).catch(error => {
      salaryPdfLibrary = undefined;
      throw error;
    });
  }
  return salaryPdfLibrary;
}

function mountSalaryPdfDownload(button,getReport,status) {
  button.addEventListener('click',async () => {
    const report = getReport();
    button.disabled = true;
    status.textContent = 'Preparing PDF…';
    try {
      const Pdf = await loadSalaryPdf();
      const pdf = createSalaryReportPdf(Pdf,report);
      pdf.save(salaryReportFilename(report,'pdf'));
      status.textContent = 'PDF download started.';
    } catch {
      status.textContent = 'The PDF could not be created. Try again or download the text report.';
    } finally { button.disabled = false; }
  });
}

function mountSalarySavedReports(container) {
  const list = container.querySelector('[data-salary-report-list]');
  const status = container.querySelector('[data-salary-report-status]');
  function read() {
    const stored = readTaxHubSaved(salaryReportStorageKey);
    return Array.isArray(stored) ? stored.filter(report => typeof report?.id === 'string' && typeof report.name === 'string' && typeof report.text === 'string' && Number.isFinite(report.createdAt)) : [];
  }

  async function store(next) {
    await writeTaxHubSaved(salaryReportStorageKey,next);
    render(next);
  }

  function render(reports) {
    list.replaceChildren();
    if (!reports.length) list.textContent = 'No saved comparisons yet.';
    for (const report of reports) {
      const item = document.createElement('details');
      item.className = 'salary-saved-report';
      item.innerHTML = '<summary data-no-translate></summary><pre data-no-translate></pre><div class="actions"><button type="button" class="primary" data-pdf>Download PDF</button><button type="button" class="secondary" data-download>Download report</button><button type="button" class="secondary" data-remove>Remove saved comparison</button></div>';
      item.querySelector('summary').textContent = `${report.name} · ${new Date(report.createdAt).toLocaleString()}`;
      item.querySelector('pre').textContent = report.text;
      item.querySelector('[data-download]').addEventListener('click',() => downloadSalaryReport(report));
      mountSalaryPdfDownload(item.querySelector('[data-pdf]'),() => report,status);
      const remove = item.querySelector('[data-remove]');
      remove.addEventListener('click',async () => {
        remove.disabled = true;
        try {
          await store(read().filter(item => item.id !== report.id));
          status.textContent = 'Saved comparison removed.';
        } catch (error) {
          status.textContent = error.message || 'The comparison could not be removed.';
        } finally {
          remove.disabled = false;
        }
      });
      list.append(item);
    }
  }

  try { render(read()); }
  catch { status.textContent = 'Saved comparisons could not be read.'; }
  return report => store([{...report,id:crypto.randomUUID()},...read()]);
}

function mountSalaryReportActions(results,comparisons,baseCurrency,save) {
  const panel = document.createElement('section');
  panel.className = 'panel salary-report-actions';
  panel.innerHTML = '<h3>Keep this comparison</h3><label>Comparison name<input type="text" maxlength="80" placeholder="Job offer comparison"></label><div class="actions"><button type="button" class="primary" data-save>Save comparison</button><button type="button" class="secondary" data-pdf>Download PDF</button><button type="button" class="secondary" data-download>Download report</button></div><p class="description" role="status"></p>';
  results.querySelector('h2').after(panel);
  const input = panel.querySelector('input');
  const status = panel.querySelector('[role=status]');
  const snapshot = {createdAt:Date.now(),text:salaryReportText(comparisons,baseCurrency)};
  const report = () => ({...snapshot,name:input.value.trim() || 'Job offer comparison'});
  const saveButton = panel.querySelector('[data-save]');
  saveButton.addEventListener('click',async () => {
    saveButton.disabled = true;
    try {
      await save(report());
      status.textContent = taxHubAccount.user ? 'Comparison saved to your account.' : 'Comparison saved in this browser.';
    } catch (error) {
      status.textContent = error.message || 'The comparison could not be saved. Download a copy to keep it.';
    } finally {
      saveButton.disabled = false;
    }
  });
  panel.querySelector('[data-download]').addEventListener('click',() => downloadSalaryReport(report()));
  mountSalaryPdfDownload(panel.querySelector('[data-pdf]'),report,status);
}
