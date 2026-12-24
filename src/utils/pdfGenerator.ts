import { Publication } from '../data/publicationsData';

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '’' || ch === '‘') return "'";
      if (ch === '“' || ch === '”') return '"';
      if (ch === '—' || ch === '–') return '-';
      if (ch === '·') return '-';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid, self-contained PDF 1.4 Blob containing the publication's
 * title, metadata, executive summary, and key takeaways, and triggers download.
 */
export function downloadPublicationPdf(pub: Publication): void {
  const lines: Array<{ text: string; size: number; bold?: boolean; gapAfter?: number }> = [];

  lines.push({
    text: 'OLUWAKEMI OKENYODO  |  PUBLICATIONS & RESEARCH ARCHIVE',
    size: 9,
    bold: true,
    gapAfter: 16,
  });

  for (const titleLine of wrapText(pub.title, 60)) {
    lines.push({ text: titleLine, size: 16, bold: true, gapAfter: 6 });
  }
  lines[lines.length - 1].gapAfter = 12;

  lines.push({
    text: `${pub.category}  |  ${pub.year}  |  ${pub.institution}`,
    size: 10,
    gapAfter: 6,
  });
  lines.push({
    text: `Author / Contributor: ${pub.author}  |  ${pub.pages}`,
    size: 10,
    gapAfter: 18,
  });

  lines.push({ text: 'ABSTRACT & EXECUTIVE SUMMARY', size: 11, bold: true, gapAfter: 8 });
  for (const para of pub.abstract) {
    for (const pLine of wrapText(para, 86)) {
      lines.push({ text: pLine, size: 10, gapAfter: 4 });
    }
    lines[lines.length - 1].gapAfter = 10;
  }

  lines.push({ text: 'KEY TAKEAWAYS & POLICY INSIGHTS', size: 11, bold: true, gapAfter: 8 });
  pub.keyTakeaways.forEach((item, idx) => {
    const wrapped = wrapText(`${idx + 1}. ${item}`, 84);
    wrapped.forEach((wLine, wIdx) => {
      lines.push({
        text: wIdx === 0 ? wLine : `   ${wLine}`,
        size: 10,
        gapAfter: wIdx === wrapped.length - 1 ? 8 : 4,
      });
    });
  });

  lines.push({ text: 'SELECTED DOCUMENT EXCERPT', size: 11, bold: true, gapAfter: 8 });
  for (const section of pub.previewPages) {
    lines.push({ text: section.heading, size: 10, bold: true, gapAfter: 5 });
    for (const pLine of wrapText(section.body, 86)) {
      lines.push({ text: pLine, size: 9.5, gapAfter: 4 });
    }
    lines[lines.length - 1].gapAfter = 10;
  }

  // Paginate onto US Letter (612 x 792 pt)
  const pages: string[][] = [];
  let currentOps: string[] = [];
  let y = 742;

  const pushPage = () => {
    if (currentOps.length > 0) {
      pages.push(currentOps);
      currentOps = [];
    }
    y = 742;
  };

  for (const entry of lines) {
    const lineHeight = entry.size + (entry.gapAfter ?? 5);
    if (y - lineHeight < 58) {
      pushPage();
    }
    const fontKey = entry.bold ? '/F2' : '/F1';
    currentOps.push(`BT ${fontKey} ${entry.size} Tf 54 ${y.toFixed(1)} Td (${escapePdfText(entry.text)}) Tj ET`);
    y -= lineHeight;
  }
  pushPage();

  // Build PDF object table
  const objects: string[] = [];
  const pageObjIds: number[] = [];
  const contentObjIds: number[] = [];

  // Obj 1: Catalog, Obj 2: Pages, Obj 3: Font Regular, Obj 4: Font Bold
  const baseObjCount = 4;
  for (let i = 0; i < pages.length; i++) {
    pageObjIds.push(baseObjCount + 1 + i * 2);
    contentObjIds.push(baseObjCount + 2 + i * 2);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  for (let i = 0; i < pages.length; i++) {
    const footer = `BT /F1 8 Tf 54 30 Td ('Kemi Okenyodo Archive - Page ${i + 1} of ${pages.length}) Tj ET`;
    const stream = `${pages[i].join('\n')}\n${footer}`;
    const pageId = pageObjIds[i];
    const contentId = contentObjIds[i];

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = pub.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

  link.href = url;
  link.download = `${slug}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
