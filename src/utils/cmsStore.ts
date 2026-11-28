import { BOOK_PRICING, BookPriceTier, CurrencyCode } from '../config/pricing';
import {
  PUBLICATIONS,
  Publication,
  getPublicationSlug,
} from '../data/publicationsData';
import { AdminTransaction, INITIAL_TRANSACTIONS } from '../data/adminData';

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
  contactEmail: string;
  supportEmail: string;
  contactPhone: string;
}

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
  contactEmail: 'contact@kemiokenyodo.com',
  supportEmail: 'tech@kemiokenyodo.com',
  contactPhone: '+234 809 125 7245',
};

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

  const defaultPullQuote =
    pub.pullQuote ||
    pub.keyTakeaways[0] ||
    pub.summary;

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

  const normalizedCoverImageUrl =
    pub.id === 'book-1' &&
    pub.coverImageUrl === 'https://assets.kemiokenyodo.com/images/isometric%20mockup.png'
      ? 'https://assets.kemiokenyodo.com/images/Kemi%20Okenyodo%20Built%20With%20Them%20Cover%20Design.png'
      : pub.coverImageUrl;

  return {
    ...pub,
    category: normalizedCategory,
    institution: normalizedInstitution,
    coverImageUrl: normalizedCoverImageUrl,
    slug,
    status: pub.status ?? 'Published',
    readTime: defaultReadTime,
    pullQuote: defaultPullQuote,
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
    return parsed;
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
            typeof parsed.pricing?.NGN?.digital === 'number'
              ? parsed.pricing.NGN.digital
              : DEFAULT_SITE_SETTINGS.pricing.NGN.digital,
          paperback:
            typeof parsed.pricing?.NGN?.paperback === 'number'
              ? parsed.pricing.NGN.paperback
              : DEFAULT_SITE_SETTINGS.pricing.NGN.paperback,
        },
        USD: {
          digital:
            typeof parsed.pricing?.USD?.digital === 'number'
              ? parsed.pricing.USD.digital
              : DEFAULT_SITE_SETTINGS.pricing.USD.digital,
          paperback:
            typeof parsed.pricing?.USD?.paperback === 'number'
              ? parsed.pricing.USD.paperback
              : DEFAULT_SITE_SETTINGS.pricing.USD.paperback,
        },
      },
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
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getLiveBookPricing(settings: SiteSettings = getSiteSettings()): Record<CurrencyCode, BookPriceTier> {
  return {
    NGN: {
      symbol: '₦',
      digital: settings.pricing.NGN.digital,
      digitalFormatted: formatCurrencyPrice(settings.pricing.NGN.digital, 'NGN'),
      paperback: settings.pricing.NGN.paperback,
      paperbackFormatted: formatCurrencyPrice(settings.pricing.NGN.paperback, 'NGN'),
    },
    USD: {
      symbol: '$',
      digital: settings.pricing.USD.digital,
      digitalFormatted: formatCurrencyPrice(settings.pricing.USD.digital, 'USD'),
      paperback: settings.pricing.USD.paperback,
      paperbackFormatted: formatCurrencyPrice(settings.pricing.USD.paperback, 'USD'),
    },
  };
}
