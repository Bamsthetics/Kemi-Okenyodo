import { BOOK_PRICING, BookPriceTier, CurrencyCode } from '../config/pricing';
import {
  PUBLICATIONS,
  Publication,
  getPublicationSlug,
} from '../data/publicationsData';
import { AdminTransaction, INITIAL_TRANSACTIONS } from '../data/adminData';
import {
  AMAZON_LIST_PRICE_USD,
  isEarlyAccessDiscountActive,
} from './bookLaunch';

const RESOURCES_STORAGE_KEY = 'kemi_cms_resources_v1';
const ORDERS_STORAGE_KEY = 'kemi_cms_orders_v1';
const SETTINGS_STORAGE_KEY = 'kemi_cms_settings_v1';

export const CMS_UPDATE_EVENT = 'kemi-cms-updated';

export interface SiteSettings {
  pricing: {
    NGN: {
      digital: number;
      paperback: number;
    };
    USD: {
      digital: number;
      paperback: number;
    };
  };
  amazonKdpUrl: string;
  contactEmail: string;
  supportEmail: string;
  contactPhone: string;
}

export const DEFAULT_AMAZON_KDP_URL =
  'https://www.amazon.com/s?k=Built+With+Them+Kemi+Okenyodo';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  pricing: {
    NGN: {
      digital: BOOK_PRICING.NGN.digital,
      paperback: BOOK_PRICING.NGN.paperback,
    },
    USD: {
      digital: BOOK_PRICING.USD.digital,
      paperback: BOOK_PRICING.USD.paperback,
    },
  },
  amazonKdpUrl: DEFAULT_AMAZON_KDP_URL,
  contactEmail: 'contact@kemiokenyodo.com',
  supportEmail: 'tech@kemiokenyodo.com',
  contactPhone: '+234 809 125 7245',
};

export function sanitizeExternalUrl(url: string | undefined | null, fallback = DEFAULT_AMAZON_KDP_URL): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore malformed URL
  }
  return fallback;
}

export function isLiveAmazonProductUrl(url: string | undefined | null): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed === DEFAULT_AMAZON_KDP_URL) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    // Generic Amazon search URLs are placeholders, not live product pages
    if (parsed.pathname === '/s' || parsed.search.includes('k=')) return false;
    return true;
  } catch {
    return false;
  }
}

function notifyCmsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CMS_UPDATE_EVENT));
  }
}

export function hydratePublication(pub: Publication): Publication {
  const slug = getPublicationSlug(pub);
  const defaultBody =
    pub.bodyMarkdown ||
    pub.previewPages
      .map((section) => `## ${section.heading}\n\n${section.body}`)
      .join('\n\n');

  const defaultReadTime =
    pub.readTime ||
    (pub.pages.toLowerCase().includes('min')
      ? pub.pages
      : `${Math.max(5, Math.round(pub.previewPages.length * 4))} min read`);

  const normalizedPullQuote = pub.pullQuote?.trim() || undefined;

  // Migrate legacy combined "Books & Reports" category from older localStorage snapshots
  let normalizedCategory: Publication['category'] = pub.category;
  if ((pub.category as string) === 'Books & Reports') {
    normalizedCategory =
      pub.routeTo || pub.formatLabel.toLowerCase().includes('book') ? 'Books' : 'Reports';
  }

  const normalizedInstitution =
    pub.institution === 'Official Monograph & Practical Playbook'
      ? 'Official Autobiography'
      : pub.institution;

  const isBuiltWithThem =
    pub.id === 'book-1' ||
    slug === 'built-with-them' ||
    slug.startsWith('built-with-them');

  const normalizedSlug = isBuiltWithThem ? 'built-with-them' : slug;

  const normalizedCoverImageUrl =
    isBuiltWithThem &&
    pub.coverImageUrl === 'https://assets.kemiokenyodo.com/images/isometric%20mockup.png'
      ? 'https://assets.kemiokenyodo.com/images/Kemi%20Okenyodo%20Built%20With%20Them%20Cover%20Design.png'
      : pub.coverImageUrl;

  const normalizedAmazonKdpUrl = pub.amazonKdpUrl
    ? sanitizeExternalUrl(pub.amazonKdpUrl, DEFAULT_AMAZON_KDP_URL)
    : isBuiltWithThem
    ? DEFAULT_AMAZON_KDP_URL
    : undefined;

  return {
    ...pub,
    category: normalizedCategory,
    institution: normalizedInstitution,
    coverImageUrl: normalizedCoverImageUrl,
    slug: normalizedSlug,
    isPaid: isBuiltWithThem ? pub.isPaid ?? true : pub.isPaid,
    priceNgn: isBuiltWithThem
      ? typeof pub.priceNgn === 'number' && pub.priceNgn >= 0 && pub.priceNgn !== 10000
        ? pub.priceNgn
        : BOOK_PRICING.NGN.digital
      : pub.priceNgn,
    priceUsd: isBuiltWithThem
      ? typeof pub.priceUsd === 'number' && pub.priceUsd >= 0 && pub.priceUsd !== 14.99
        ? pub.priceUsd
        : BOOK_PRICING.USD.digital
      : pub.priceUsd,
    amazonKdpUrl: normalizedAmazonKdpUrl,
    routeTo: isBuiltWithThem ? '/builtwiththem' : pub.routeTo,
    status: pub.status ?? 'Published',
    readTime: defaultReadTime,
    pullQuote: normalizedPullQuote,
    bodyMarkdown: defaultBody,
  };
}

export function getStoredResources(): Publication[] {
  const defaults = PUBLICATIONS.map(hydratePublication);
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(RESOURCES_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Publication[];
    if (!Array.isArray(parsed) || parsed.length === 0) return defaults;
    return parsed.map(hydratePublication);
  } catch {
    return defaults;
  }
}

export function saveStoredResources(resources: Publication[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      RESOURCES_STORAGE_KEY,
      JSON.stringify(resources.map(hydratePublication))
    );
    notifyCmsUpdated();
  } catch (err) {
    console.warn('Unable to persist resources to localStorage:', err);
  }
}

export function getPublishedResources(): Publication[] {
  return getStoredResources().filter((item) => (item.status ?? 'Published') === 'Published');
}

export function getStoredOrders(): AdminTransaction[] {
  if (typeof window === 'undefined') return INITIAL_TRANSACTIONS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_TRANSACTIONS;
    const parsed = JSON.parse(raw) as AdminTransaction[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_TRANSACTIONS;
    return parsed.map((row) => ({
      ...row,
      itemTitle: row.itemTitle || 'Built With Them',
      channel:
        row.channel ||
        (row.experience === 'Paperback Experience' ? 'amazon_kdp' : 'paystack'),
    }));
  } catch {
    return INITIAL_TRANSACTIONS;
  }
}

export function saveStoredOrders(orders: AdminTransaction[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    notifyCmsUpdated();
  } catch (err) {
    console.warn('Unable to persist orders to localStorage:', err);
  }
}

export function getSiteSettings(): SiteSettings {
  if (typeof window === 'undefined') return DEFAULT_SITE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      pricing: {
        NGN: {
          digital:
            typeof parsed.pricing?.NGN?.digital === 'number' &&
            parsed.pricing.NGN.digital !== 10000
              ? parsed.pricing.NGN.digital
              : DEFAULT_SITE_SETTINGS.pricing.NGN.digital,
          paperback:
            typeof parsed.pricing?.NGN?.paperback === 'number' &&
            parsed.pricing.NGN.paperback !== 20000
              ? parsed.pricing.NGN.paperback
              : DEFAULT_SITE_SETTINGS.pricing.NGN.paperback,
        },
        USD: {
          digital:
            typeof parsed.pricing?.USD?.digital === 'number' &&
            parsed.pricing.USD.digital !== 14.99
              ? parsed.pricing.USD.digital
              : DEFAULT_SITE_SETTINGS.pricing.USD.digital,
          paperback:
            typeof parsed.pricing?.USD?.paperback === 'number' &&
            parsed.pricing.USD.paperback !== 24.99
              ? parsed.pricing.USD.paperback
              : DEFAULT_SITE_SETTINGS.pricing.USD.paperback,
        },
      },
      amazonKdpUrl: sanitizeExternalUrl(
        parsed.amazonKdpUrl,
        DEFAULT_SITE_SETTINGS.amazonKdpUrl
      ),
      contactEmail: parsed.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
      supportEmail: parsed.supportEmail || DEFAULT_SITE_SETTINGS.supportEmail,
      contactPhone: parsed.contactPhone || DEFAULT_SITE_SETTINGS.contactPhone,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSiteSettings(settings: SiteSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    notifyCmsUpdated();
  } catch (err) {
    console.warn('Unable to persist site settings to localStorage:', err);
  }
}

export function formatCurrencyPrice(amount: number, currency: CurrencyCode): string {
  if (currency === 'NGN') {
    return `₦${Math.round(amount).toLocaleString('en-NG')}`;
  }
  const isWholeDollar = Math.abs(amount - Math.round(amount)) < 0.001;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: isWholeDollar ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getBuiltWithThemPublication(
  resources: Publication[] = getStoredResources()
): Publication | undefined {
  return resources.find(
    (item) =>
      item.id === 'book-1' ||
      getPublicationSlug(item) === 'built-with-them' ||
      getPublicationSlug(item).startsWith('built-with-them')
  );
}

export function getLiveAmazonKdpUrl(
  builtWithThemPub?: Publication | null,
  settings: SiteSettings = getSiteSettings()
): string {
  const pub = builtWithThemPub ?? getBuiltWithThemPublication();
  return sanitizeExternalUrl(
    pub?.amazonKdpUrl || settings.amazonKdpUrl,
    DEFAULT_AMAZON_KDP_URL
  );
}

export function getLiveBookPricing(
  settings: SiteSettings = getSiteSettings(),
  builtWithThemPub?: Publication | null,
  now: number = Date.now()
): Record<CurrencyCode, BookPriceTier> {
  const pub = builtWithThemPub ?? getBuiltWithThemPublication();
  const rawDigitalNgn =
    typeof pub?.priceNgn === 'number' && Number.isFinite(pub.priceNgn) && pub.priceNgn >= 0
      ? pub.priceNgn
      : settings.pricing.NGN.digital ?? BOOK_PRICING.NGN.digital;
  const rawDigitalUsd =
    typeof pub?.priceUsd === 'number' && Number.isFinite(pub.priceUsd) && pub.priceUsd >= 0
      ? pub.priceUsd
      : settings.pricing.USD.digital ?? BOOK_PRICING.USD.digital;

  const digitalStandardNgn = BOOK_PRICING.NGN.digitalStandard;
  const digitalStandardUsd = BOOK_PRICING.USD.digitalStandard;
  const discountActive = isEarlyAccessDiscountActive(now);

  // Starting 6:00 AM WAT on Dec 17, 2026, automatically transition to standard retail pricing (₦20,000 / $20)
  const digitalNgn = discountActive
    ? rawDigitalNgn
    : Math.max(rawDigitalNgn, digitalStandardNgn);
  const digitalUsd = discountActive
    ? rawDigitalUsd
    : Math.max(rawDigitalUsd, digitalStandardUsd);

  // Amazon print edition is displayed as $35 for both Nigeria and international visitors
  const paperbackUsd = AMAZON_LIST_PRICE_USD;
  const paperbackFormatted = formatCurrencyPrice(paperbackUsd, 'USD');

  return {
    NGN: {
      symbol: '₦',
      digital: digitalNgn,
      digitalFormatted: formatCurrencyPrice(digitalNgn, 'NGN'),
      digitalStandard: digitalStandardNgn,
      digitalStandardFormatted: formatCurrencyPrice(digitalStandardNgn, 'NGN'),
      paperback: paperbackUsd,
      paperbackFormatted,
    },
    USD: {
      symbol: '$',
      digital: digitalUsd,
      digitalFormatted: formatCurrencyPrice(digitalUsd, 'USD'),
      digitalStandard: digitalStandardUsd,
      digitalStandardFormatted: formatCurrencyPrice(digitalStandardUsd, 'USD'),
      paperback: paperbackUsd,
      paperbackFormatted,
    },
  };
}
