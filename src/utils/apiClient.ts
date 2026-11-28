import { AdminTransaction, BookExperienceType } from '../data/adminData';
import {
  Publication,
  PublicationCategory,
  getPublicationSlug,
} from '../data/publicationsData';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  getPublishedResources,
  getSiteSettings,
  hydratePublication,
  saveSiteSettings,
} from './cmsStore';

export interface D1ResourceRow {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  category?: string | null;
  publication_year?: number | string | null;
  publisher?: string | null;
  read_time?: string | null;
  cover_image_url?: string | null;
  pdf_url?: string | null;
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
  const slug = (row.slug || '').trim() || row.id;
  const category = normalizeCategory(row.category, slug);
  const excerpt = (row.excerpt || '').trim();
  const bodyMarkdown = (row.body_content || '').trim();
  const isBuiltWithThem =
    row.id === 'book-1' || slug.includes('built-with-them');

  const paragraphs = excerpt
    ? excerpt
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return hydratePublication({
    id: String(row.id),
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
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution:
      row.publisher ||
      (isBuiltWithThem ? 'Official Autobiography' : 'Partners West Africa Nigeria (PWAN)'),
    pages: row.read_time || 'Full Text',
    readTime: row.read_time || '10 min read',
    summary: paragraphs[0] || row.subtitle || row.title,
    abstract: paragraphs.length > 0 ? paragraphs : [row.subtitle || row.title],
    keyTakeaways: [],
    pullQuote: row.pull_quote || undefined,
    bodyMarkdown,
    previewPages: [
      {
        pageNumber: 'Section 1',
        heading: 'Overview',
        body: excerpt || bodyMarkdown.slice(0, 320) || row.title,
      },
    ],
    coverImageUrl: row.cover_image_url || undefined,
    pdfUrl: row.pdf_url || undefined,
    pdfFileName: row.pdf_url ? row.pdf_url.split('/').pop() || `${slug}.pdf` : undefined,
    featured: Boolean(row.featured),
    status:
      String(row.status || 'published').toLowerCase() === 'draft'
        ? 'Draft'
        : 'Published',
    routeTo: isBuiltWithThem ? '/builtwiththem' : undefined,
  });
}

export function mapPublicationToD1Payload(pub: Publication) {
  return {
    id: pub.id,
    slug: getPublicationSlug(pub),
    title: pub.title,
    subtitle: pub.subtitle || null,
    category: pub.category,
    publication_year: Number.parseInt(pub.year, 10) || new Date().getFullYear(),
    publisher: pub.institution || null,
    read_time: pub.readTime || pub.pages || null,
    cover_image_url: pub.coverImageUrl || null,
    pdf_url: pub.pdfUrl || null,
    pull_quote: pub.pullQuote || null,
    excerpt: pub.abstract.length > 0 ? pub.abstract.join('\n\n') : pub.summary,
    body_content: pub.bodyMarkdown || '',
    featured: Boolean(pub.featured),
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

  return {
    id: String(row.id ?? row.reference ?? `ord-${Date.now()}`),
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
    status:
      experience === 'Digital Experience' && downloadsUsed >= downloadLimit
        ? 'Limit Reached'
        : 'Verified',
  };
}

export async function isJsonResponse(res: Response): Promise<boolean> {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

/**
 * Loads published resources dynamically from GET /api/resources and merges
 * gracefully with local verified fallback works so all 12 initial works always display.
 */
export async function fetchPublicResources(): Promise<Publication[]> {
  const fallback = getPublishedResources();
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

    return [...mapped, ...mergedFallback];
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
    };
    saveSiteSettings(next);
    return next;
  } catch {
    return null;
  }
}
