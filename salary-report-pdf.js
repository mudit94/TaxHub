function createSalaryReportPdf(Pdf,report) {
  const pdf = new Pdf({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
  const margin = 17;
  const width = 210 - 2 * margin;
  const bottom = 278;
  const navy = '#162841';
  const teal = '#096450';
  const muted = '#4c5d6f';
  let y;
  let canvas;
  pdf.setProperties({title:'TaxHub Job Offer Comparison',author:'TaxHub',subject:'Financial verdict and negotiation target'});

  function header() {
    pdf.setFillColor(navy);
    pdf.rect(0,0,210,27,'F');
    pdf.setTextColor('#ffffff');
    pdf.setFont('helvetica','bold').setFontSize(16);
    pdf.text('TaxHub',margin,17);
    pdf.setFont('helvetica','normal').setFontSize(10);
    pdf.text('JOB OFFER COMPARISON',210-margin,17,{align:'right'});
    y = 36;
  }

  function ensureSpace(height) {
    if (y + height <= bottom) return;
    pdf.addPage();
    header();
  }

  function write(text,{size = 10,bold = false,color = navy,callout = false} = {}) {
    const inset = callout ? 3 : 0;
    const usable = width - inset * 2;
    const step = size * 0.46;
    pdf.setFont('helvetica',bold ? 'bold' : 'normal').setFontSize(size);
    // Use the browser's fonts for characters outside the PDF standard font's coverage.
    const useCanvas = /[^\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018-\u201d]/u.test(text);
    const pixelsPerMm = 9;
    const font = `${bold ? 'bold ' : ''}${size * pixelsPerMm * 25.4 / 72}px sans-serif`;
    let lines;
    if (useCanvas) {
      canvas ||= document.createElement('canvas');
      const context = canvas.getContext('2d');
      context.font = font;
      lines = [];
      let line = '';
      for (const character of text) {
        if (line && context.measureText(line+character).width > usable*pixelsPerMm) {
          lines.push(line.trimEnd());
          line = '';
        }
        line += character;
      }
      if (line) lines.push(line.trimEnd());
    } else {
      lines = pdf.splitTextToSize(text,usable);
    }
    for (const line of lines) {
      ensureSpace(step);
      if (callout) {
        pdf.setFillColor('#e7f4f0');
        pdf.rect(margin,y-0.5,width,step+0.5,'F');
      }
      if (useCanvas) {
        canvas.width = Math.ceil(usable*pixelsPerMm);
        canvas.height = Math.ceil(step*pixelsPerMm);
        const context = canvas.getContext('2d');
        context.font = font;
        context.textBaseline = 'middle';
        context.fillStyle = color;
        context.fillText(line,0,canvas.height/2);
        pdf.addImage(canvas.toDataURL('image/png'),'PNG',margin+inset,y,usable,step);
      } else {
        pdf.setFont('helvetica',bold ? 'bold' : 'normal').setFontSize(size).setTextColor(color);
        pdf.text(line,margin+inset,y+step*0.72);
      }
      y += step;
    }
    y += callout ? 2 : 0.7;
  }

  const highlight = /^(?:Overall financial verdict|Financial verdict|Minimum salary to negotiate|Minimum take-home to negotiate):/;
  header();
  write(report.name,{size:20,bold:true});
  write(`Calculated ${new Date(report.createdAt).toISOString().slice(0,10)}`,{color:muted});
  y += 3;
  let jobStarted = false;
  for (const block of report.text.split(/\n\s*\n/).filter(Boolean)) {
    const lines = block.split('\n');
    if (/^(Current job|Offer \d+) — /.test(lines[0])) {
      // Start each job on its own page to keep its key figures together.
      if (jobStarted) {
        pdf.addPage();
        header();
      }
      jobStarted = true;
      write(lines.shift().replace(' — ',' - '),{size:15,bold:true});
      y += 2;
    }
    const [keyFigures,details] = lines.reduce(([key,rest],line) => {
      (highlight.test(line) ? key : rest).push(line);
      return [key,rest];
    },[[],[]]);
    for (const line of keyFigures) write(line,{size:11,bold:true,color:teal,callout:true});
    for (const line of details) {
      if (line === 'Monthly expense breakdown') ensureSpace(15);
      write(line,{bold:line === 'Monthly expense breakdown',color:line.startsWith('Provisional target') ? teal : navy});
    }
    y += 4;
  }
  const count = pdf.getNumberOfPages();
  for (let page = 1; page <= count; page++) {
    pdf.setPage(page);
    pdf.setDrawColor('#cad6df');
    pdf.line(margin,284,210-margin,284);
    pdf.setFont('helvetica','normal').setFontSize(8).setTextColor(muted);
    pdf.text('TaxHub | Financial estimates',margin,289);
    pdf.text(`${page} / ${count}`,210-margin,289,{align:'right'});
  }
  return pdf;
}
