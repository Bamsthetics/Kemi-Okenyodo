export function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

export function isSafeImageSrc(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  );
}

export function isHtmlContent(content: string): boolean {
  const trimmed = (content || '').trim();
  if (!trimmed) return false;
  return /^<(p|h[1-6]|blockquote|ul|ol|figure|img|div|section|table|hr)\b/i.test(trimmed) ||
    /<\/(p|h2|h3|blockquote|ul|ol|figure|li)>/i.test(trimmed);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMarkdownToHtml(text: string): string {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      result += `<strong>${escapeHtml(token.slice(2, -2))}</strong>`;
    } else if (token.startsWith('*') && token.endsWith('*')) {
      result += `<em>${escapeHtml(token.slice(1, -1))}</em>`;
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const href = escapeHtml(linkMatch[2].trim());
        const label = escapeHtml(linkMatch[1]);
        result += `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      } else {
        result += escapeHtml(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    result += escapeHtml(text.slice(lastIndex));
  }
  return result;
}

/**
 * Converts legacy Markdown body content into semantic HTML so existing publications
 * open cleanly in the visual WYSIWYG editor without exposing raw Markdown syntax.
 */
export function markdownToHtml(markdown: string): string {
  const lines = (markdown || '').split(/\r?\n/);
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    const h2Match = trimmed.match(/^##\s+(.+)$/);
    if (h2Match) {
      blocks.push(`<h2>${inlineMarkdownToHtml(h2Match[1])}</h2>`);
      i += 1;
      continue;
    }

    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      blocks.push(`<h3>${inlineMarkdownToHtml(h3Match[1])}</h3>`);
      i += 1;
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && isSafeImageSrc(imgMatch[2])) {
      const caption = imgMatch[1].trim();
      const src = escapeHtml(imgMatch[2].trim());
      const alt = escapeHtml(caption);
      blocks.push(
        caption
          ? `<figure data-editorial-image="true"><img src="${src}" alt="${alt}" /><figcaption>${alt}</figcaption></figure>`
          : `<figure data-editorial-image="true"><img src="${src}" alt="" /></figure>`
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
      blocks.push(`<blockquote><p>${inlineMarkdownToHtml(quoteLines.join(' '))}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(
          `<li><p>${inlineMarkdownToHtml(lines[i].trim().replace(/^[-*]\s+/, ''))}</p></li>`
        );
        i += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          `<li><p>${inlineMarkdownToHtml(lines[i].trim().replace(/^\d+\.\s+/, ''))}</p></li>`
        );
        i += 1;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(##\s|###\s|>|[-*]\s|\d+\.\s|!\[[^\]]*\]\([^)]+\)$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${inlineMarkdownToHtml(paraLines.join(' '))}</p>`);
    }
  }

  return blocks.join('');
}

export function ensureEditorHtml(content: string): string {
  const trimmed = (content || '').trim();
  if (!trimmed) return '<p></p>';
  return isHtmlContent(trimmed) ? trimmed : markdownToHtml(trimmed);
}
