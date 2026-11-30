import React from 'react';
import { slugifyTitle } from '../data/publicationsData';
import { isHtmlContent, isSafeHref, isSafeImageSrc } from '../utils/contentFormat';

export interface OutlineHeading {
  id: string;
  label: string;
  level: 2 | 3;
}

export function extractMarkdownHeadings(content: string): OutlineHeading[] {
  const headings: OutlineHeading[] = [];
  const usedIds = new Map<string, number>();

  const pushHeading = (rawLabel: string, level: 2 | 3) => {
    const label = rawLabel.replace(/\*\*|\*/g, '').trim();
    if (!label) return;
    const baseId = `sec-${slugifyTitle(label) || 'section'}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    headings.push({ id, label, level });
  };

  if (isHtmlContent(content)) {
    if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
      const parser = new DOMParser();
      const doc = parser.parseFromString(content, 'text/html');
      doc.body.querySelectorAll('h2, h3').forEach((el) => {
        const tag = el.tagName.toLowerCase();
        pushHeading(el.textContent || '', tag === 'h2' ? 2 : 3);
      });
      return headings;
    }

    const regex = /<(h2|h3)[^>]*>([\s\S]*?)<\/\1>/gi;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(content)) !== null) {
      const plain = match[2].replace(/<[^>]+>/g, '');
      pushHeading(plain, match[1].toLowerCase() === 'h2' ? 2 : 3);
    }
    return headings;
  }

  const lines = (content || '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);
    const match = h2Match || h3Match;
    if (!match) continue;
    pushHeading(match[1], h2Match ? 2 : 3);
  }

  return headings;
}

// ===========================================================================
// Safe React-Native HTML Renderer (Strict Allowlist — Zero innerHTML)
// ===========================================================================
function renderSanitizedHtmlNodes(
  html: string,
  proseSizeClass: string
): React.ReactNode[] {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return [];
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  const usedIds = new Map<string, number>();
  let nodeKey = 0;

  const makeHeadingId = (text: string) => {
    const baseId = `sec-${slugifyTitle(text.trim()) || 'section'}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    return count === 0 ? baseId : `${baseId}-${count + 1}`;
  };

  const renderNode = (domNode: globalThis.Node, inBlockquote = false): React.ReactNode => {
    if (domNode.nodeType === globalThis.Node.TEXT_NODE) {
      return domNode.textContent;
    }
    if (domNode.nodeType !== globalThis.Node.ELEMENT_NODE) {
      return null;
    }

    const el = domNode as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const key = `html-${nodeKey++}`;

    const renderChildren = (nextInBlockquote = inBlockquote) =>
      Array.from(el.childNodes).map((child) => renderNode(child, nextInBlockquote));

    switch (tag) {
      case 'h2': {
        const id = makeHeadingId(el.textContent || '');
        return (
          <h2
            key={key}
            id={id}
            className="scroll-mt-28 font-serif text-2xl sm:text-3xl font-semibold text-[#17332A] leading-snug pt-6 first:pt-0"
          >
            {renderChildren()}
          </h2>
        );
      }

      case 'h3': {
        const id = makeHeadingId(el.textContent || '');
        return (
          <h3
            key={key}
            id={id}
            className="scroll-mt-28 font-serif text-xl sm:text-2xl font-semibold text-[#17332A] leading-snug pt-4"
          >
            {renderChildren()}
          </h3>
        );
      }

      case 'p': {
        const isEmpty =
          (el.textContent || '').trim() === '' && !el.querySelector('img, br');
        if (isEmpty) return null;
        if (inBlockquote) {
          return (
            <p
              key={key}
              className="font-serif italic text-xl sm:text-2xl text-[#17332A] leading-snug"
            >
              {renderChildren(true)}
            </p>
          );
        }
        return (
          <p key={key} className={`font-sans text-charcoal/90 ${proseSizeClass}`}>
            {renderChildren()}
          </p>
        );
      }

      case 'blockquote':
        return (
          <blockquote
            key={key}
            className="my-7 py-5 px-6 sm:px-7 bg-[#EFECE6]/70 border border-ochre/30 border-l-4 border-l-[#B55D35] rounded-r-lg space-y-2"
          >
            {renderChildren(true)}
          </blockquote>
        );

      case 'ul':
        return (
          <ul
            key={key}
            className={`space-y-2.5 pl-5 list-disc marker:text-[#B55D35] text-charcoal/90 font-sans ${proseSizeClass}`}
          >
            {renderChildren()}
          </ul>
        );

      case 'ol':
        return (
          <ol
            key={key}
            className={`space-y-2.5 pl-5 list-decimal marker:text-[#17332A] marker:font-semibold text-charcoal/90 font-sans ${proseSizeClass}`}
          >
            {renderChildren()}
          </ol>
        );

      case 'li':
        return (
          <li key={key} className="[&>p]:my-0">
            {renderChildren()}
          </li>
        );

      case 'strong':
      case 'b':
        return (
          <strong key={key} className="font-semibold text-[#17332A]">
            {renderChildren()}
          </strong>
        );

      case 'em':
      case 'i':
        return (
          <em key={key} className="italic">
            {renderChildren()}
          </em>
        );

      case 'br':
        return <br key={key} />;

      case 'a': {
        const href = (el.getAttribute('href') || '').trim();
        if (!isSafeHref(href)) {
          return <React.Fragment key={key}>{renderChildren()}</React.Fragment>;
        }
        const external = href.startsWith('http');
        return (
          <a
            key={key}
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#B55D35] hover:text-[#17332A] underline underline-offset-4 decoration-[#C58B64] transition-colors font-medium"
          >
            {renderChildren()}
          </a>
        );
      }

      case 'figure': {
        const img = el.querySelector('img');
        const src = img?.getAttribute('src')?.trim() || '';
        if (!src || !isSafeImageSrc(src)) return null;
        const caption =
          el.querySelector('figcaption')?.textContent?.trim() ||
          img?.getAttribute('alt')?.trim() ||
          '';
        return (
          <figure key={key} className="my-7 space-y-2.5">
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
      }

      case 'img': {
        const src = (el.getAttribute('src') || '').trim();
        if (!src || !isSafeImageSrc(src)) return null;
        const caption = (el.getAttribute('alt') || '').trim();
        return (
          <figure key={key} className="my-7 space-y-2.5">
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
      }

      case 'hr':
        return <hr key={key} className="my-8 border-ochre/30" />;

      case 'div':
      case 'section':
      case 'span':
        return <React.Fragment key={key}>{renderChildren()}</React.Fragment>;

      default:
        // Strip disallowed tags (<script>, <style>, <iframe>, etc.) cleanly
        if (['script', 'style', 'iframe', 'object', 'embed'].includes(tag)) {
          return null;
        }
        return <React.Fragment key={key}>{renderChildren()}</React.Fragment>;
    }
  };

  return Array.from(parsed.body.childNodes)
    .map((child) => renderNode(child))
    .filter((item) => item !== null && item !== undefined);
}

// ===========================================================================
// Legacy Markdown Inline & Block Renderer
// ===========================================================================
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
  if (isHtmlContent(markdown)) {
    return (
      <div className="space-y-5">
        {renderSanitizedHtmlNodes(markdown, proseSizeClass)}
      </div>
    );
  }

  const lines = (markdown || '').split(/\r?\n/);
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
