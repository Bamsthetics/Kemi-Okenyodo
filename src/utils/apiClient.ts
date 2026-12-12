import { AdminTransaction, BookExperienceType } from '../data/adminData';
import {
  Publication,
  PublicationCategory,
  getPublicationSlug,
  normalizePublicationDay,
  normalizePublicationMonth,
  parseKeyTakeaways,
} from '../data/publicationsData';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  getPublishedResources,
  getSiteSettings,
  hydratePublication,
  sanitizeExternalUrl,
  saveSiteSettings,
} from './cmsStore';

export interface D1ResourceRow {
  id: number | string;
  slug: string;
  title: string;
  subtitle?: string | null;
  category?: string | null;
  publication_year?: number | string | null;
  publication_month?: string | number | null;
  publication_day?: number | string | null;
  author?: string | null;
  publisher?: string | null;
  read_time?: string | null;
  cover_image_url?: string | null;
  pdf_url?: string | null;
  is_paid?: number | boolean | null;
  price_ngn?: number | null;
  price_usd?: number | null;
  private_pdf_key?: string | null;
  has_private_pdf?: boolean | null;
  amazon_kdp_url?: string | null;
  key_takeaways?: string | string[] | null;
  pull_quote?: string | null;
  excerpt?: string | null;
  body_content?: string | null;
  featured?: number | boolean | null;
  status?: string | null;
  created_at?: string | null;
}

export interface ResourceLead {
  email: string;
  last_resource_slug: string;
  download_count: number;
  updated_at?: string;
}

export interface D1PricingSettings {
  digital_ngn: number;
  paperback_ngn: number;
  digital_usd: number;
  paperback_usd: number;
  amazon_kdp_url?: string;
}

function parseYearNumeric(year?: string | number | null): number {
  const match = String(year ?? '').match(/\d{4}/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

function parseMonthNumeric(month?: string | number | null): number {
  const normalized = normalizePublicationMonth(month);
  return normalized ? Number.parseInt(normalized, 10) : 0;
}

function parseDayNumeric(day?: string | number | null): number {
  const normalized = normalizePublicationDay(day);
  return normalized ? Number.parseInt(normalized, 10) : 0;
}

/**
 * Sorts publications strictly from latest publication date (year, month, day) to earliest.
 * Ties preserve featured works first and then alphabetical order.
 */
export function sortPublicationsByLatest(items: Publication[]): Publication[] {
  return [...items].sort((a, b) => {
    const yearDiff = parseYearNumeric(b.year) - parseYearNumeric(a.year);
    if (yearDiff !== 0) return yearDiff;
    const monthDiff =
      parseMonthNumeric(b.publicationMonth) - parseMonthNumeric(a.publicationMonth);
    if (monthDiff !== 0) return monthDiff;
    const dayDiff =
      parseDayNumeric(b.publicationDay) - parseDayNumeric(a.publicationDay);
    if (dayDiff !== 0) return dayDiff;
    const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featDiff !== 0) return featDiff;
    return a.title.localeCompare(b.title);
  });
}

function normalizeCategory(raw?: string | null, slug?: string): PublicationCategory {
  const val = (raw || '').trim();
  if (val === 'Research Papers' || val === 'Reports' || val === 'Books') {
    return val;
  }
  if (val.toLowerCase().includes('book') || slug === 'built-with-them') {
    return 'Books';
  }
  if (val.toLowerCase().includes('report')) {
    return 'Reports';
  }
  return 'Research Papers';
}

export function mapD1RowToPublication(row: D1ResourceRow): Publication {
  const idStr = String(row.id);
  const slug = (row.slug || '').trim() || idStr;
  const category = normalizeCategory(row.category, slug);
  const excerpt = (row.excerpt || '').trim();
  const bodyMarkdown = (row.body_content || '').trim();
  const isBuiltWithThem =
    idStr === 'book-1' || slug.includes('built-with-them');
  const isPaid = Boolean(row.is_paid);

  const paragraphs = excerpt
    ? excerpt
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return hydratePublication({
    id: idStr,
    slug,
    title: row.title || 'Untitled Publication',
    subtitle: row.subtitle || undefined,
    category,
    formatLabel:
      category === 'Books'
        ? 'Book · First Edition'
        : category === 'Reports'
        ? 'Major Report'
        : 'Research Paper',
    year: String(row.publication_year || new Date().getFullYear()),
    publicationMonth: normalizePublicationMonth(row.publication_month) || undefined,
    publicationDay: normalizePublicationDay(row.publication_day) || undefined,
    author:
      (typeof row.author === 'string' && row.author.trim()) ||
      "Oluwakemi ('Kemi) Okenyodo",
    institution:
      row.publisher ||
      (isBuiltWithThem ? 'Official Autobiography' : 'Partners West Africa Nigeria (PWAN)'),
    pages: row.read_time || 'Full Text',
    readTime: row.read_time || '10 min read',
    summary: paragraphs[0] || row.subtitle || row.title,
    abstract: paragraphs.length > 0 ? paragraphs : [row.subtitle || row.title],
    keyTakeaways: parseKeyTakeaways(row.key_takeaways),
    pullQuote: (row.pull_quote || '').trim() || undefined,
    bodyMarkdown,
    previewPages: [
      {
        pageNumber: 'Section 1',
        heading: 'Overview',
        body: excerpt || bodyMarkdown.slice(0, 320) || row.title,
      },
    ],
    coverImageUrl: row.cover_image_url || undefined,
    pdfUrl: isPaid ? undefined : row.pdf_url || undefined,
    pdfFileName: isPaid
      ? row.private_pdf_key
        ? row.private_pdf_key.split('/').pop()
        : undefined
      : row.pdf_url
      ? row.pdf_url.split('/').pop() || `${slug}.pdf`
      : undefined,
    isPaid,
    priceNgn: typeof row.price_ngn === 'number' ? row.price_ngn : undefined,
    priceUsd: typeof row.price_usd === 'number' ? row.price_usd : undefined,
    privatePdfKey: row.private_pdf_key || undefined,
    hasPrivatePdf: Boolean(row.has_private_pdf || row.private_pdf_key),
    amazonKdpUrl: row.amazon_kdp_url || undefined,
    featured: Boolean(row.featured),
    status:
      String(row.status || 'published').toLowerCase() === 'draft'
        ? 'Draft'
        : 'Published',
    routeTo: isBuiltWithThem ? '/builtwiththem' : undefined,
  });
}

export function mapPublicationToD1Payload(pub: Publication) {
  const isPaid = Boolean(pub.isPaid);
  const numericId = /^\d+$/.test(String(pub.id || '').trim())
    ? Number.parseInt(String(pub.id).trim(), 10)
    : undefined;
  const normalizedDay = normalizePublicationDay(pub.publicationDay);
  const parsedDay = normalizedDay ? Number.parseInt(normalizedDay, 10) : null;
  const parsedYear = Number.parseInt(pub.year, 10);

  return {
    ...(numericId !== undefined ? { id: numericId } : {}),
    slug: getPublicationSlug(pub),
    title: pub.title,
    subtitle: pub.subtitle?.trim() || null,
    category: pub.category,
    publication_year: Number.isFinite(parsedYear) ? parsedYear : new Date().getFullYear(),
    publication_month: normalizePublicationMonth(pub.publicationMonth) || null,
    publication_day: parsedDay !== null && Number.isFinite(parsedDay) ? parsedDay : null,
    author: pub.author?.trim() || null,
    publisher: pub.institution?.trim() || null,
    read_time: pub.readTime?.trim() || pub.pages?.trim() || null,
    cover_image_url: pub.coverImageUrl?.trim() || null,
    pdf_url: isPaid ? null : pub.pdfUrl?.trim() || null,
    is_paid: isPaid ? 1 : 0,
    price_ngn: isPaid ? Number(pub.priceNgn ?? 0) || 0 : 0,
    price_usd: isPaid ? Number(pub.priceUsd ?? 0) || 0 : 0,
    private_pdf_key: isPaid ? pub.privatePdfKey?.trim() || null : null,
    amazon_kdp_url: pub.amazonKdpUrl?.trim() || null,
    key_takeaways:
      pub.keyTakeaways && pub.keyTakeaways.length > 0
        ? JSON.stringify(pub.keyTakeaways)
        : null,
    pull_quote: pub.pullQuote?.trim() || null,
    excerpt: pub.abstract.length > 0 ? pub.abstract.join('\n\n') : pub.summary,
    body_content: pub.bodyMarkdown ?? '',
    featured: pub.featured ? 1 : 0,
    status: (pub.status ?? 'Published') === 'Published' ? 'published' : 'draft',
  };
}

export function mapD1OrderToTransaction(row: Record<string, unknown>): AdminTransaction {
  const rawExp = String(row.experience || row.edition || 'Digital Experience');
  const experience: BookExperienceType = rawExp.toLowerCase().includes('paperback')
    ? 'Paperback Experience'
    : 'Digital Experience';

  const rawCurrency = String(row.currency || 'NGN').toUpperCase();
  const currency = rawCurrency === 'USD' ? 'USD' : 'NGN';

  const downloadsUsed = Number(row.downloads_used ?? row.downloadsUsed ?? 0) || 0;
  const downloadLimit = experience === 'Digital Experience' ? 5 : 0;

  const rawSlug = String(row.item_slug ?? '').trim();
  const formattedSlugTitle = rawSlug
    ? rawSlug === 'built-with-them'
      ? 'Built With Them'
      : rawSlug
          .split('-')
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
    : 'Built With Them';

  const rawStatus = String(row.status ?? '').trim().toLowerCase();
  const status: AdminTransaction['status'] =
    rawStatus === 'pending' ||
    rawStatus === 'initialized' ||
    rawStatus === 'abandoned' ||
    rawStatus === 'unpaid'
      ? 'Pending'
      : rawStatus === 'failed' ||
        rawStatus === 'cancelled' ||
        rawStatus === 'canceled' ||
        rawStatus === 'reversed'
      ? 'Failed'
      : experience === 'Digital Experience' && downloadsUsed >= downloadLimit
      ? 'Limit Reached'
      : 'Paid';

  return {
    id: String(row.id ?? row.reference ?? `ord-${Date.now()}`),
    itemTitle: String(row.item_title ?? row.itemTitle ?? formattedSlugTitle),
    channel: String(
      row.channel ??
        (experience === 'Paperback Experience' ? 'amazon_kdp' : 'paystack')
    ),
    buyerName: String(row.buyer_name ?? row.buyerName ?? 'Reader'),
    buyerEmail: String(row.buyer_email ?? row.buyerEmail ?? ''),
    experience,
    copies: Number(row.copies ?? 1) || 1,
    amount: Number(row.amount ?? 0) || 0,
    currency,
    paystackRef: String(row.reference ?? row.paystack_ref ?? row.paystackRef ?? '—'),
    downloadsUsed,
    downloadLimit,
    shippingAddress: row.shipping_address
      ? String(row.shipping_address)
      : row.shippingAddress
      ? String(row.shippingAddress)
      : undefined,
    date: String(row.created_at ?? row.date ?? '').slice(0, 10) || new Date().toISOString().slice(0, 10),
    status,
  };
}

export async function isJsonResponse(res: Response): Promise<boolean> {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

/**
 * Fires a lightweight background click beacon to POST /api/track-kdp when a reader
 * clicks through to the Amazon KDP Paperback Experience.
 */
export function trackKdpClick(bookSlug = 'built-with-them'): void {
  try {
    void fetch('/api/track-kdp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ book_slug: bookSlug }),
      keepalive: true,
    }).catch(() => {
      // Non-blocking analytics beacon
    });
  } catch {
    // Non-blocking analytics beacon
  }
}

/**
 * Loads published resources dynamically from GET /api/resources, merges with
 * local verified fallback works, and sorts latest date to earliest date.
 */
export async function fetchPublicResources(): Promise<Publication[]> {
  const fallback = sortPublicationsByLatest(getPublishedResources());
  try {
    const res = await fetch('/api/resources');
    if (!res.ok || !(await isJsonResponse(res))) {
      return fallback;
    }
    const data = (await res.json()) as { ok?: boolean; resources?: D1ResourceRow[] };
    const rows = Array.isArray(data?.resources) ? data.resources : [];
    if (rows.length === 0) {
      return fallback;
    }

    const mapped = rows.map(mapD1RowToPublication);
    const seenSlugs = new Set(mapped.map((p) => getPublicationSlug(p)));
    const seenIds = new Set(mapped.map((p) => p.id));

    const mergedFallback = fallback.filter(
      (pub) => !seenSlugs.has(getPublicationSlug(pub)) && !seenIds.has(pub.id)
    );

    return sortPublicationsByLatest([...mapped, ...mergedFallback]);
  } catch {
    return fallback;
  }
}

export async function fetchPublicResourceBySlug(slug: string): Promise<Publication | null> {
  try {
    const res = await fetch(`/api/resources?slug=${encodeURIComponent(slug)}`);
    if (!res.ok || !(await isJsonResponse(res))) {
      return null;
    }
    const data = (await res.json()) as { ok?: boolean; resource?: D1ResourceRow };
    if (data?.resource) {
      return mapD1RowToPublication(data.resource);
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchLiveSiteSettings(): Promise<SiteSettings | null> {
  try {
    const res = await fetch('/api/settings');
    if (!res.ok || !(await isJsonResponse(res))) {
      return null;
    }
    const data = (await res.json()) as { ok?: boolean; settings?: Partial<D1PricingSettings> };
    if (!data?.settings) return null;

    const current = getSiteSettings();
    const next: SiteSettings = {
      ...current,
      pricing: {
        NGN: {
          digital:
            typeof data.settings.digital_ngn === 'number'
              ? data.settings.digital_ngn
              : DEFAULT_SITE_SETTINGS.pricing.NGN.digital,
          paperback:
            typeof data.settings.paperback_ngn === 'number'
              ? data.settings.paperback_ngn
              : DEFAULT_SITE_SETTINGS.pricing.NGN.paperback,
        },
        USD: {
          digital:
            typeof data.settings.digital_usd === 'number'
              ? data.settings.digital_usd
              : DEFAULT_SITE_SETTINGS.pricing.USD.digital,
          paperback:
            typeof data.settings.paperback_usd === 'number'
              ? data.settings.paperback_usd
              : DEFAULT_SITE_SETTINGS.pricing.USD.paperback,
        },
      },
      amazonKdpUrl: sanitizeExternalUrl(
        data.settings.amazon_kdp_url,
        current.amazonKdpUrl || DEFAULT_SITE_SETTINGS.amazonKdpUrl
      ),
    };
    saveSiteSettings(next);
    return next;
  } catch {
    return null;
  }
}
