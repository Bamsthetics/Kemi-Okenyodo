import React from 'react';
import { slugifyTitle } from '../data/publicationsData';

export interface OutlineHeading {
  id: string;
  label: string;
  level: 2 | 3;
}

export function extractMarkdownHeadings(markdown: string): OutlineHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: OutlineHeading[] = [];
  const usedIds = new Map<string, number>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);
    const match = h2Match || h3Match;
    if (!match) continue;

    const label = match[1].replace(/\*\*|\*/g, '').trim();
    const baseId = `sec-${slugifyTitle(label) || 'section'}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    headings.push({
      id,
      label,
      level: h2Match ? 2 : 3,
    });
  }

  return headings;
}

function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function isSafeImageSrc(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  );
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#17332A]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const external = linkMatch[2].startsWith('http');
        nodes.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#B55D35] hover:text-[#17332A] underline underline-offset-4 decoration-[#C58B64] transition-colors font-medium"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface RichMarkdownContentProps {
  markdown: string;
  proseSizeClass?: string;
}

export const RichMarkdownContent: React.FC<RichMarkdownContentProps> = ({
  markdown,
  proseSizeClass = 'text-base sm:text-[17px] leading-[1.8]',
}) => {
  const lines = markdown.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  const usedIds = new Map<string, number>();

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // H2 Heading
    const h2Match = trimmed.match(/^##\s+(.+)$/);
    if (h2Match) {
      const label = h2Match[1].replace(/\*\*|\*/g, '').trim();
      const baseId = `sec-${slugifyTitle(label) || 'section'}`;
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

      elements.push(
        <h2
          key={`h2-${blockKey++}`}
          id={id}
          className="scroll-mt-28 font-serif text-2xl sm:text-3xl font-semibold text-[#17332A] leading-snug pt-6 first:pt-0"
        >
          {renderInlineMarkdown(h2Match[1])}
        </h2>
      );
      i += 1;
      continue;
    }

    // H3 Heading
    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      const label = h3Match[1].replace(/\*\*|\*/g, '').trim();
      const baseId = `sec-${slugifyTitle(label) || 'section'}`;
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

      elements.push(
        <h3
          key={`h3-${blockKey++}`}
          id={id}
          className="scroll-mt-28 font-serif text-xl sm:text-2xl font-semibold text-[#17332A] leading-snug pt-4"
        >
          {renderInlineMarkdown(h3Match[1])}
        </h3>
      );
      i += 1;
      continue;
    }

    // Standalone Markdown Image: ![Optional caption](https://...)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && isSafeImageSrc(imgMatch[2])) {
      const caption = imgMatch[1].trim();
      const src = imgMatch[2].trim();
      elements.push(
        <figure key={`img-${blockKey++}`} className="my-7 space-y-2.5">
          <div className="rounded-lg overflow-hidden border border-ochre/35 bg-[#EFECE6]">
            <img
              src={src}
              alt={caption || 'Article visual'}
              loading="lazy"
              className="w-full h-auto max-h-[560px] object-cover block"
            />
          </div>
          {caption && (
            <figcaption className="text-xs font-sans text-slate-warm leading-relaxed text-center px-2">
              {caption}
            </figcaption>
          )}
        </figure>
      );
      i += 1;
      continue;
    }

    // Blockquote / Flexible Inline Pull Quote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`bq-${blockKey++}`}
          className="my-7 py-5 px-6 sm:px-7 bg-[#EFECE6]/70 border border-ochre/30 border-l-4 border-l-[#B55D35] rounded-r-lg space-y-1.5"
        >
          <p className="font-serif italic text-xl sm:text-2xl text-[#17332A] leading-snug">
            {renderInlineMarkdown(quoteLines.join(' '))}
          </p>
        </blockquote>
      );
      continue;
    }

    // Markdown Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseRow = (row: string) =>
        row
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(tableLines[0]);
      const dataRows = tableLines.slice(2).map(parseRow);

      elements.push(
        <div
          key={`tbl-${blockKey++}`}
          className="my-6 overflow-x-auto rounded-lg border border-[#C58B64]/35 bg-[#F7F4EE]"
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#EFECE6] border-b border-[#C58B64]/35">
                {headers.map((h, idx) => (
                  <th key={idx} className="py-2.5 px-4 font-semibold text-[#17332A]">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C58B64]/20">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#EFECE6]/45">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-4 text-charcoal/90 tabular-nums">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered List
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      elements.push(
        <ul
          key={`ul-${blockKey++}`}
          className={`space-y-2.5 pl-5 list-disc marker:text-[#B55D35] text-charcoal/90 font-sans ${proseSizeClass}`}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol
          key={`ol-${blockKey++}`}
          className={`space-y-2.5 pl-5 list-decimal marker:text-[#17332A] marker:font-semibold text-charcoal/90 font-sans ${proseSizeClass}`}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(##\s|###\s|>|[-*]\s|\d+\.\s|\||!\[[^\]]*\]\([^)]+\)$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    elements.push(
      <p
        key={`p-${blockKey++}`}
        className={`font-sans text-charcoal/90 ${proseSizeClass}`}
      >
        {renderInlineMarkdown(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-5">{elements}</div>;
};
