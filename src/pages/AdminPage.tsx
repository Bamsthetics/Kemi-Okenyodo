import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PublicationCoverThumbnail } from '../components/PublicationCoverThumbnail';
import { RichTextEditor } from '../components/RichTextEditor';
import { isHtmlContent } from '../utils/contentFormat';
import {
  AdminTransaction,
  BookExperienceType,
  isCompletedTransaction,
} from '../data/adminData';
import {
  PUBLICATION_MONTHS,
  Publication,
  PublicationCategory,
  PublicationStatus,
  formatPublicationDate,
  getPublicationSlug,
  normalizePublicationDay,
  normalizePublicationMonth,
  parseKeyTakeaways,
  slugifyTitle,
} from '../data/publicationsData';
import {
  DEFAULT_AMAZON_KDP_URL,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  formatCurrencyPrice,
  getSiteSettings,
  getStoredOrders,
  getStoredResources,
  sanitizeExternalUrl,
  saveSiteSettings,
  saveStoredOrders,
  saveStoredResources,
} from '../utils/cmsStore';
import {
  D1PricingSettings,
  D1ResourceRow,
  ResourceLead,
  isJsonResponse,
  mapD1OrderToTransaction,
  mapD1RowToPublication,
  mapPublicationToD1Payload,
  sortPublicationsByLatest,
} from '../utils/apiClient';
import {
  CONSULTATION_STATUSES,
  ConsultationRecord,
  ConsultationStatus,
  getStoredConsultations,
  normalizeConsultationRow,
  saveStoredConsultations,
} from '../data/consultationsData';
import {
  AMAZON_ESTIMATED_ROYALTY_USD,
  AMAZON_LIST_PRICE_USD,
  AMAZON_PAPERBACK_URL,
} from '../utils/bookLaunch';

const ADMIN_USER_SESSION_KEY = 'kemi_admin_username';
const ADMIN_TOKEN_SESSION_KEY = 'kemi_admin_password';
const ADMIN_PREVIEW_SESSION_KEY = 'kemi_admin_preview_mode';
const ADMIN_TAB_SESSION_KEY = 'kemi_admin_active_tab';
const ADMIN_DRAFT_SESSION_KEY = 'kemi_admin_editor_draft';
const ADMIN_AMAZON_METRICS_STORAGE_KEY = 'kemi_admin_amazon_metrics_v1';

interface AmazonMetricsState {
  amazonClicks: number;
  unitsSold: number;
  updatedAt: string | null;
}

function readStoredAmazonMetrics(): AmazonMetricsState {
  try {
    const raw = window.localStorage.getItem(ADMIN_AMAZON_METRICS_STORAGE_KEY);
    if (!raw) return { amazonClicks: 0, unitsSold: 0, updatedAt: null };
    const parsed = JSON.parse(raw) as Partial<AmazonMetricsState>;
    return {
      amazonClicks: Math.max(0, Math.floor(Number(parsed.amazonClicks) || 0)),
      unitsSold: Math.max(0, Math.floor(Number(parsed.unitsSold) || 0)),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return { amazonClicks: 0, unitsSold: 0, updatedAt: null };
  }
}

function saveStoredAmazonMetrics(metrics: AmazonMetricsState): void {
  try {
    window.localStorage.setItem(ADMIN_AMAZON_METRICS_STORAGE_KEY, JSON.stringify(metrics));
  } catch {
    // Ignore storage quota restrictions
  }
}

function formatUsdPrecise(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

type AdminTab = 'sales' | 'resources' | 'leads' | 'consultations';

function isAdminTab(value: string | null | undefined): value is AdminTab {
  return (
    value === 'sales' ||
    value === 'resources' ||
    value === 'leads' ||
    value === 'consultations'
  );
}

interface EditorDraft {
  id: string;
  isNew: boolean;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  subtitle: string;
  category: PublicationCategory;
  year: string;
  publicationMonth: string;
  publicationDay: string;
  author: string;
  publisher: string;
  readTime: string;
  excerpt: string;
  keyTakeawaysText: string;
  pullQuote: string;
  bodyMarkdown: string;
  coverImageUrl: string;
  pdfUrl: string;
  pdfFileName: string;
  isPaid: boolean;
  priceNgn: number;
  priceUsd: number;
  privatePdfKey: string;
  amazonKdpUrl: string;
  featured: boolean;
  status: PublicationStatus;
  routeTo?: string;
}

function isBuiltWithThemEntry(entry: { id?: string; slug?: string }): boolean {
  const s = (entry.slug || '').trim().toLowerCase();
  return entry.id === 'book-1' || s === 'built-with-them' || s.startsWith('built-with-them');
}

function createBlankDraft(): EditorDraft {
  return {
    id: `res-${Date.now()}`,
    isNew: true,
    title: '',
    slug: '',
    slugManuallyEdited: false,
    subtitle: '',
    category: 'Research Papers',
    year: String(new Date().getFullYear()),
    publicationMonth: '',
    publicationDay: '',
    author: "Oluwakemi ('Kemi) Okenyodo",
    publisher: 'Partners West Africa Nigeria (PWAN)',
    readTime: '12 min read',
    excerpt: '',
    keyTakeawaysText: '',
    pullQuote: '',
    bodyMarkdown:
      '<h2>Executive Summary</h2><p>Enter the opening analysis for this publication here.</p><h2>Main Findings</h2><ul><li><p>Key institutional finding one</p></li><li><p>Key institutional finding two</p></li></ul><h2>Recommendations</h2><p>Outline actionable recommendations for justice and security sector stakeholders.</p>',
    coverImageUrl: '',
    pdfUrl: '',
    pdfFileName: '',
    isPaid: false,
    priceNgn: 16000,
    priceUsd: 16,
    privatePdfKey: '',
    amazonKdpUrl: '',
    featured: false,
    status: 'Draft',
  };
}

function publicationToDraft(pub: Publication): EditorDraft {
  const fallbackMarkdown = pub.previewPages
    .map((p) => `## ${p.heading}\n\n${p.body}`)
    .join('\n\n');
  const slug = getPublicationSlug(pub);
  const isBookMain = isBuiltWithThemEntry({ id: pub.id, slug });
  const siteSettings = getSiteSettings();

  return {
    id: pub.id,
    isNew: false,
    title: pub.title,
    slug,
    slugManuallyEdited: true,
    subtitle: pub.subtitle || '',
    category: pub.category,
    year: pub.year,
    publicationMonth: normalizePublicationMonth(pub.publicationMonth),
    publicationDay: normalizePublicationDay(pub.publicationDay),
    author: pub.author || "Oluwakemi ('Kemi) Okenyodo",
    publisher: pub.institution,
    readTime: pub.readTime || '10 min read',
    excerpt: pub.abstract.length > 0 ? pub.abstract.join('\n\n') : pub.summary,
    keyTakeawaysText: (pub.keyTakeaways || []).join('\n'),
    pullQuote: pub.pullQuote || '',
    bodyMarkdown: pub.bodyMarkdown || fallbackMarkdown,
    coverImageUrl: pub.coverImageUrl || '',
    pdfUrl: pub.pdfUrl || '',
    pdfFileName:
      pub.pdfFileName ||
      (pub.privatePdfKey
        ? pub.privatePdfKey.split('/').pop() || 'protected.pdf'
        : pub.pdfUrl
        ? pub.pdfUrl.split('/').pop() || 'document.pdf'
        : ''),
    isPaid: isBookMain ? pub.isPaid ?? true : Boolean(pub.isPaid),
    priceNgn:
      typeof pub.priceNgn === 'number' && pub.priceNgn >= 0
        ? pub.priceNgn
        : isBookMain
        ? siteSettings.pricing.NGN.digital
        : 16000,
    priceUsd:
      typeof pub.priceUsd === 'number' && pub.priceUsd >= 0
        ? pub.priceUsd
        : isBookMain
        ? siteSettings.pricing.USD.digital
        : 16,
    privatePdfKey: pub.privatePdfKey || '',
    amazonKdpUrl:
      pub.amazonKdpUrl ||
      (isBookMain ? siteSettings.amazonKdpUrl || DEFAULT_AMAZON_KDP_URL : ''),
    featured: Boolean(pub.featured),
    status: pub.status ?? 'Published',
    routeTo: pub.routeTo,
  };
}

function draftToPublication(draft: EditorDraft, overrideStatus?: PublicationStatus): Publication {
  const cleanTitle = draft.title.trim() || 'Untitled Publication';
  const cleanSlug = slugifyTitle(draft.slug || cleanTitle) || draft.id;
  const excerptParas = draft.excerpt
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sections: { pageNumber: string; heading: string; body: string }[] = [];
  if (isHtmlContent(draft.bodyMarkdown)) {
    const stripTags = (html: string) =>
      html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const parts = draft.bodyMarkdown.split(/<h2\b[^>]*>/i).filter((part) => part.trim());
    parts.forEach((part, idx) => {
      const closeIdx = part.search(/<\/h2>/i);
      if (closeIdx !== -1) {
        const heading = stripTags(part.slice(0, closeIdx)) || `Section ${idx + 1}`;
        const body = stripTags(part.slice(closeIdx + 5)) || excerptParas[0] || cleanTitle;
        sections.push({ pageNumber: `Section ${idx + 1}`, heading, body });
      }
    });
  } else {
    const rawBlocks = draft.bodyMarkdown.split(/^##\s+/m).filter((b) => b.trim());
    rawBlocks.forEach((block, idx) => {
      const [firstLine, ...rest] = block.split(/\r?\n/);
      const heading = firstLine?.trim() || `Section ${idx + 1}`;
      const body = rest.join('\n').trim() || excerptParas[0] || cleanTitle;
      sections.push({ pageNumber: `Section ${idx + 1}`, heading, body });
    });
  }

  const isPaid = Boolean(draft.isPaid);
  const showKdp = draft.category === 'Books' || isBuiltWithThemEntry({ id: draft.id, slug: cleanSlug });
  const cleanedKdpUrl = showKdp && draft.amazonKdpUrl.trim()
    ? sanitizeExternalUrl(draft.amazonKdpUrl.trim(), '')
    : undefined;

  return {
    id: draft.id,
    slug: cleanSlug,
    title: cleanTitle,
    subtitle: draft.subtitle.trim() || undefined,
    category: draft.category,
    formatLabel:
      draft.category === 'Books'
        ? 'Book · First Edition'
        : draft.category === 'Reports'
        ? 'Major Report'
        : 'Research Paper',
    year: draft.year.trim() || String(new Date().getFullYear()),
    publicationMonth: normalizePublicationMonth(draft.publicationMonth) || undefined,
    publicationDay: normalizePublicationDay(draft.publicationDay) || undefined,
    author: draft.author.trim() || "Oluwakemi ('Kemi) Okenyodo",
    institution: draft.publisher.trim() || 'Partners West Africa Nigeria (PWAN)',
    pages: draft.readTime.trim() || 'Full Text',
    readTime: draft.readTime.trim() || '10 min read',
    summary: excerptParas[0] || draft.subtitle.trim() || cleanTitle,
    abstract: excerptParas.length > 0 ? excerptParas : [cleanTitle],
    keyTakeaways: parseKeyTakeaways(draft.keyTakeawaysText),
    pullQuote: draft.pullQuote.trim() || undefined,
    bodyMarkdown: draft.bodyMarkdown.trim(),
    previewPages:
      sections.length > 0
        ? sections
        : [{ pageNumber: 'Section 1', heading: 'Overview', body: excerptParas[0] || cleanTitle }],
    coverImageUrl: draft.coverImageUrl.trim() || undefined,
    pdfUrl: isPaid ? undefined : draft.pdfUrl.trim() || undefined,
    pdfFileName: draft.pdfFileName.trim() || undefined,
    isPaid,
    priceNgn: isPaid ? Number(draft.priceNgn || 0) : undefined,
    priceUsd: isPaid ? Number(draft.priceUsd || 0) : undefined,
    privatePdfKey: isPaid ? draft.privatePdfKey.trim() || undefined : undefined,
    hasPrivatePdf: isPaid ? Boolean(draft.privatePdfKey.trim()) : false,
    amazonKdpUrl: cleanedKdpUrl || undefined,
    featured: draft.featured,
    status: overrideStatus ?? draft.status,
    routeTo: isBuiltWithThemEntry({ id: draft.id, slug: cleanSlug })
      ? '/builtwiththem'
      : draft.routeTo,
  };
}

function readSavedEditorDraft(): EditorDraft | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_DRAFT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EditorDraft> | null;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.id === 'string' &&
      typeof parsed.title === 'string' &&
      typeof parsed.bodyMarkdown === 'string'
    ) {
      return {
        ...createBlankDraft(),
        ...parsed,
      };
    }
  } catch {
    // Ignore malformed draft storage
  }
  return null;
}

function readInitialEditorDraft(): EditorDraft | null {
  const savedDraft = readSavedEditorDraft();
  if (savedDraft) return savedDraft;

  try {
    const params = new URLSearchParams(window.location.search);
    const editParam = params.get('edit')?.trim();
    if (!editParam) return null;
    if (editParam === 'new') return createBlankDraft();

    const stored = getStoredResources();
    const match = stored.find(
      (pub) => pub.id === editParam || getPublicationSlug(pub) === editParam
    );
    if (match) return publicationToDraft(match);
  } catch {
    // Ignore URL parsing errors
  }
  return null;
}

function readInitialAdminTab(): AdminTab {
  if (readSavedEditorDraft()) return 'resources';
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit')?.trim()) return 'resources';
    const urlTab = params.get('tab');
    if (isAdminTab(urlTab)) return urlTab;
  } catch {
    // Ignore URL parsing errors
  }
  try {
    const storedTab = sessionStorage.getItem(ADMIN_TAB_SESSION_KEY);
    if (isAdminTab(storedTab)) return storedTab;
  } catch {
    // Ignore storage errors
  }
  return 'sales';
}

export const AdminPage: React.FC = () => {
  const [adminUsername, setAdminUsername] = useState<string>(() => {
    try {
      return sessionStorage.getItem(ADMIN_USER_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [previewSandboxMode, setPreviewSandboxMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_PREVIEW_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem(ADMIN_PREVIEW_SESSION_KEY) === '1' &&
        Boolean(sessionStorage.getItem(ADMIN_USER_SESSION_KEY)) &&
        Boolean(sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY))
      );
    } catch {
      return false;
    }
  });
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(() => {
    try {
      const hasCreds =
        Boolean(sessionStorage.getItem(ADMIN_USER_SESSION_KEY)) &&
        Boolean(sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY));
      const isSandbox = sessionStorage.getItem(ADMIN_PREVIEW_SESSION_KEY) === '1';
      return hasCreds && !isSandbox;
    } catch {
      return false;
    }
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>(() => readInitialAdminTab());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Inject <meta name="robots" content="noindex, nofollow" /> while on /admin
  useEffect(() => {
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousContent = existing?.getAttribute('content') ?? null;
    let created = false;
    let meta = existing;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
      created = true;
    }
    meta.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (created && meta?.parentNode) {
        meta.parentNode.removeChild(meta);
      } else if (meta && previousContent !== null) {
        meta.setAttribute('content', previousContent);
      } else if (meta) {
        meta.removeAttribute('content');
      }
    };
  }, []);

  // Tab 1: Sales & Orders
  const [transactions, setTransactions] = useState<AdminTransaction[]>(() => getStoredOrders());
  const [kdpClickCount, setKdpClickCount] = useState<number>(0);
  const [amazonMetrics, setAmazonMetrics] = useState<AmazonMetricsState>(() =>
    readStoredAmazonMetrics()
  );
  const [isEditingAmazonMetrics, setIsEditingAmazonMetrics] = useState<boolean>(false);
  const [amazonUnitsInput, setAmazonUnitsInput] = useState<string>(() =>
    String(readStoredAmazonMetrics().unitsSold)
  );
  const [isSavingAmazonMetrics, setIsSavingAmazonMetrics] = useState<boolean>(false);
  const [amazonMetricsError, setAmazonMetricsError] = useState<string | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [experienceFilter, setExperienceFilter] = useState<'ALL' | BookExperienceType>('ALL');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [resettingOrderId, setResettingOrderId] = useState<string | null>(null);
  const [isLogKdpModalOpen, setIsLogKdpModalOpen] = useState<boolean>(false);
  const [isSubmittingKdpSale, setIsSubmittingKdpSale] = useState<boolean>(false);
  const [kdpSaleForm, setKdpSaleForm] = useState({
    itemTitle: 'Built With Them',
    buyerName: '',
    copies: 1,
    currency: 'USD' as 'USD' | 'NGN',
    amount: 35,
    date: new Date().toISOString().slice(0, 10),
  });

  // Tab 2: Publications CMS
  const [resources, setResources] = useState<Publication[]>(() =>
    sortPublicationsByLatest(getStoredResources())
  );
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceCategoryFilter, setResourceCategoryFilter] = useState<'All' | PublicationCategory>(
    'All'
  );
  const [editorDraft, setEditorDraft] = useState<EditorDraft | null>(() => readInitialEditorDraft());
  const pendingEditSlugRef = useRef<string | null>(
    (() => {
      if (readSavedEditorDraft()) return null;
      try {
        const param = new URLSearchParams(window.location.search).get('edit')?.trim() || null;
        return param && param !== 'new' ? param : null;
      } catch {
        return null;
      }
    })()
  );
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSavingResource, setIsSavingResource] = useState<boolean>(false);
  const [uploadingCover, setUploadingCover] = useState<boolean>(false);
  const [uploadingPdf, setUploadingPdf] = useState<boolean>(false);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const [pdfDragOver, setPdfDragOver] = useState(false);

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  // Persist active admin tab, open publication draft (including unsaved edits), and URL params
  useEffect(() => {
    if (!isAuthenticated) return;

    const effectiveTab: AdminTab = editorDraft ? 'resources' : activeTab;
    try {
      sessionStorage.setItem(ADMIN_TAB_SESSION_KEY, effectiveTab);
      if (editorDraft) {
        sessionStorage.setItem(ADMIN_DRAFT_SESSION_KEY, JSON.stringify(editorDraft));
      } else {
        sessionStorage.removeItem(ADMIN_DRAFT_SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', effectiveTab);
      if (editorDraft) {
        url.searchParams.set(
          'edit',
          editorDraft.isNew ? 'new' : editorDraft.slug || editorDraft.id
        );
      } else {
        url.searchParams.delete('edit');
      }
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history API restrictions
    }
  }, [isAuthenticated, activeTab, editorDraft]);

  // Tab 3: Researcher Leads
  const [leads, setLeads] = useState<ResourceLead[]>([]);
  const [leadSearch, setLeadSearch] = useState('');

  // Tab 4: Executive Consultations
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(() =>
    getStoredConsultations()
  );
  const [consultationSearch, setConsultationSearch] = useState('');
  const [consultationStatusFilter, setConsultationStatusFilter] = useState<
    'All' | ConsultationStatus
  >('All');
  const [updatingConsultationId, setUpdatingConsultationId] = useState<number | null>(null);

  // Mirror of site_settings for KDP paperback reference defaults
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => getSiteSettings());

  const showFeedback = useCallback((msg: string, durationMs = 4500) => {
    setActionFeedback(msg);
    window.setTimeout(() => {
      setActionFeedback((prev) => (prev === msg ? null : prev));
    }, durationMs);
  }, []);

  const authHeaders = useCallback(
    (username: string, token: string) => ({
      'X-Admin-User': username,
      Authorization: `Bearer ${token}`,
    }),
    []
  );

  // Fetch dashboard (orders, leads, settings) + admin resources from Cloudflare D1
  const loadDashboardFromApi = useCallback(
    async (
      username: string,
      token: string
    ): Promise<'ok' | 'unauthorized' | 'preview'> => {
      setIsSyncing(true);
      try {
        const dashRes = await fetch('/api/admin/dashboard', {
          headers: authHeaders(username, token),
        });

        const isJson = await isJsonResponse(dashRes);

        // Inside AI Studio / Vite preview without Cloudflare Pages Functions,
        // /api/* returns 404 or falls back to non-JSON HTML (index.html).
        if (dashRes.status === 404 || !isJson) {
          setIsSyncing(false);
          return 'preview';
        }

        if (dashRes.status === 401 || dashRes.status === 403) {
          setIsSyncing(false);
          return 'unauthorized';
        }

        if (!dashRes.ok) {
          setIsSyncing(false);
          return 'preview';
        }

        const dashData = (await dashRes.json()) as {
          ok?: boolean;
          orders?: Record<string, unknown>[];
          leads?: ResourceLead[];
          settings?: Partial<D1PricingSettings>;
          kdpClickCount?: number;
        };

        setPreviewSandboxMode(false);
        try {
          sessionStorage.removeItem(ADMIN_PREVIEW_SESSION_KEY);
        } catch {}

        if (typeof dashData.kdpClickCount === 'number') {
          setKdpClickCount(dashData.kdpClickCount);
        }

        if (Array.isArray(dashData.orders)) {
          const mappedOrders = dashData.orders.map(mapD1OrderToTransaction);
          setTransactions(mappedOrders);
          if (mappedOrders.length > 0) saveStoredOrders(mappedOrders);
        }

        if (Array.isArray(dashData.leads)) {
          setLeads(dashData.leads);
        }

        if (dashData.settings) {
          const current = getSiteSettings();
          const nextSettings: SiteSettings = {
            ...current,
            pricing: {
              NGN: {
                digital:
                  typeof dashData.settings.digital_ngn === 'number'
                    ? dashData.settings.digital_ngn
                    : DEFAULT_SITE_SETTINGS.pricing.NGN.digital,
                paperback:
                  typeof dashData.settings.paperback_ngn === 'number'
                    ? dashData.settings.paperback_ngn
                    : DEFAULT_SITE_SETTINGS.pricing.NGN.paperback,
              },
              USD: {
                digital:
                  typeof dashData.settings.digital_usd === 'number'
                    ? dashData.settings.digital_usd
                    : DEFAULT_SITE_SETTINGS.pricing.USD.digital,
                paperback:
                  typeof dashData.settings.paperback_usd === 'number'
                    ? dashData.settings.paperback_usd
                    : DEFAULT_SITE_SETTINGS.pricing.USD.paperback,
              },
            },
            amazonKdpUrl: sanitizeExternalUrl(
              dashData.settings.amazon_kdp_url,
              current.amazonKdpUrl || DEFAULT_AMAZON_KDP_URL
            ),
          };
          setSiteSettings(nextSettings);
          saveSiteSettings(nextSettings);
        }

        // Also fetch all resources (published + draft) with X-Admin-User + Bearer headers
        const resResponse = await fetch('/api/resources', {
          headers: authHeaders(username, token),
        });
        if (resResponse.ok && (await isJsonResponse(resResponse))) {
          const resData = (await resResponse.json()) as {
            ok?: boolean;
            resources?: D1ResourceRow[];
          };
          const rows = Array.isArray(resData.resources) ? resData.resources : [];
          if (rows.length > 0) {
            const mapped = rows.map(mapD1RowToPublication);
            const fallback = getStoredResources();
            const seenSlugs = new Set(mapped.map((p) => getPublicationSlug(p)));
            const seenIds = new Set(mapped.map((p) => p.id));
            const merged = sortPublicationsByLatest([
              ...mapped,
              ...fallback.filter(
                (p) => !seenSlugs.has(getPublicationSlug(p)) && !seenIds.has(p.id)
              ),
            ]);
            setResources(merged);
            if (pendingEditSlugRef.current) {
              const targetKey = pendingEditSlugRef.current;
              const match = merged.find(
                (p) => p.id === targetKey || getPublicationSlug(p) === targetKey
              );
              if (match) {
                setEditorDraft((prev) => prev ?? publicationToDraft(match));
                setActiveTab('resources');
              }
              pendingEditSlugRef.current = null;
            }
          }
        }

        // Also fetch Amazon Paperback outbound clicks & confirmed KDP unit sales from D1
        try {
          const amazonRes = await fetch('/api/admin/amazon-metrics', {
            headers: authHeaders(username, token),
          });
          if (amazonRes.ok && (await isJsonResponse(amazonRes))) {
            const amazonData = (await amazonRes.json()) as {
              ok?: boolean;
              amazon_clicks?: number;
              units_sold?: number;
              updated_at?: string | null;
            };
            if (amazonData.ok) {
              const nextAmazon: AmazonMetricsState = {
                amazonClicks: Math.max(0, Math.floor(Number(amazonData.amazon_clicks ?? 0) || 0)),
                unitsSold: Math.max(0, Math.floor(Number(amazonData.units_sold ?? 0) || 0)),
                updatedAt: typeof amazonData.updated_at === 'string' ? amazonData.updated_at : null,
              };
              setAmazonMetrics(nextAmazon);
              setAmazonUnitsInput(String(nextAmazon.unitsSold));
              saveStoredAmazonMetrics(nextAmazon);
            }
          }
        } catch {
          // Keep current Amazon metrics if optional fetch fails
        }

        // Also fetch executive consultation inquiries from D1
        try {
          const consultResponse = await fetch('/api/admin/consultations', {
            headers: authHeaders(username, token),
          });
          if (consultResponse.ok && (await isJsonResponse(consultResponse))) {
            const consultData = (await consultResponse.json()) as {
              ok?: boolean;
              consultations?: Record<string, unknown>[];
            };
            if (Array.isArray(consultData.consultations)) {
              const normalized = consultData.consultations.map(normalizeConsultationRow);
              setConsultations(normalized);
              saveStoredConsultations(normalized);
            }
          }
        } catch {
          // Keep current consultation records if optional fetch fails
        }

        setIsSyncing(false);
        return 'ok';
      } catch {
        setIsSyncing(false);
        return 'preview';
      }
    },
    [authHeaders]
  );

  // Auto-verify saved sessionStorage credentials on mount
  useEffect(() => {
    if (!adminUsername || !adminToken) return;
    if (previewSandboxMode) {
      setIsAuthenticated(true);
      return;
    }

    let active = true;
    setIsVerifyingAuth(true);
    void loadDashboardFromApi(adminUsername, adminToken).then((status) => {
      if (!active) return;
      if (status === 'ok') {
        setPreviewSandboxMode(false);
        setIsAuthenticated(true);
      } else if (status === 'preview') {
        try {
          sessionStorage.setItem(ADMIN_PREVIEW_SESSION_KEY, '1');
        } catch {}
        setPreviewSandboxMode(true);
        setIsAuthenticated(true);
      } else {
        try {
          sessionStorage.removeItem(ADMIN_USER_SESSION_KEY);
          sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
          sessionStorage.removeItem(ADMIN_PREVIEW_SESSION_KEY);
        } catch {}
        setAdminUsername('');
        setAdminToken('');
        setPreviewSandboxMode(false);
        setIsAuthenticated(false);
      }
      setIsVerifyingAuth(false);
    });
    return () => {
      active = false;
    };
  }, [adminUsername, adminToken, previewSandboxMode, loadDashboardFromApi]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidateUser = usernameInput.trim();
    const candidatePassword = passwordInput.trim();
    if (!candidateUser || !candidatePassword) {
      setAuthError('Please enter both your admin username and password.');
      return;
    }

    setAuthError(null);
    setIsVerifyingAuth(true);

    const status = await loadDashboardFromApi(candidateUser, candidatePassword);
    setIsVerifyingAuth(false);

    if (status === 'ok') {
      try {
        sessionStorage.setItem(ADMIN_USER_SESSION_KEY, candidateUser);
        sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, candidatePassword);
        sessionStorage.removeItem(ADMIN_PREVIEW_SESSION_KEY);
      } catch {}
      setAdminUsername(candidateUser);
      setAdminToken(candidatePassword);
      setPreviewSandboxMode(false);
      setIsAuthenticated(true);
      setUsernameInput('');
      setPasswordInput('');
      return;
    }

    if (status === 'unauthorized') {
      setAuthError('Invalid admin username or password.');
      return;
    }

    // Preview Sandbox Mode (404 or non-JSON HTML when Cloudflare Functions are not mounted)
    try {
      sessionStorage.setItem(ADMIN_USER_SESSION_KEY, candidateUser);
      sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, candidatePassword);
      sessionStorage.setItem(ADMIN_PREVIEW_SESSION_KEY, '1');
    } catch {}
    setAdminUsername(candidateUser);
    setAdminToken(candidatePassword);
    setPreviewSandboxMode(true);
    setIsAuthenticated(true);
    setUsernameInput('');
    setPasswordInput('');
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_USER_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_PREVIEW_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_TAB_SESSION_KEY);
      sessionStorage.removeItem(ADMIN_DRAFT_SESSION_KEY);
    } catch {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tab');
      url.searchParams.delete('edit');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {}
    setAdminUsername('');
    setAdminToken('');
    setPreviewSandboxMode(false);
    setIsAuthenticated(false);
    setUsernameInput('');
    setPasswordInput('');
    setAuthError(null);
    setActiveTab('sales');
    setEditorDraft(null);
  };

  // =========================================================================
  // Tab 1: Sales & Orders Computations & Actions
  // =========================================================================
  const salesMetrics = useMemo(() => {
    const completedOrders = transactions.filter(isCompletedTransaction);
    const incompleteCount = transactions.length - completedOrders.length;
    const ngnTotal = completedOrders
      .filter((t) => t.currency === 'NGN')
      .reduce((acc, t) => acc + t.amount, 0);
    const usdTotal = completedOrders
      .filter((t) => t.currency === 'USD')
      .reduce((acc, t) => acc + t.amount, 0);
    const digitalOrders = completedOrders.filter((t) => t.experience === 'Digital Experience');
    const paperbackOrders = completedOrders.filter((t) => t.experience === 'Paperback Experience');

    return {
      ngnTotal,
      usdTotal,
      completedCount: completedOrders.length,
      incompleteCount,
      digitalCount: digitalOrders.length,
      digitalCopies: digitalOrders.reduce((acc, t) => acc + t.copies, 0),
      paperbackCount: paperbackOrders.length,
      paperbackCopies: paperbackOrders.reduce((acc, t) => acc + t.copies, 0),
    };
  }, [transactions]);

  const handleOpenAmazonMetricsEditor = () => {
    setAmazonUnitsInput(String(amazonMetrics.unitsSold));
    setAmazonMetricsError(null);
    setIsEditingAmazonMetrics(true);
  };

  const handleSaveAmazonMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = amazonUnitsInput.trim();
    const parsed = Number(trimmed);
    if (!trimmed || !Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0 || parsed > 1_000_000) {
      setAmazonMetricsError('Please enter a valid whole number of confirmed units sold (0 – 1,000,000).');
      return;
    }

    setAmazonMetricsError(null);
    setIsSavingAmazonMetrics(true);

    const applyLocalSave = (clicks = amazonMetrics.amazonClicks, updatedAt = new Date().toISOString()) => {
      const next: AmazonMetricsState = {
        amazonClicks: clicks,
        unitsSold: parsed,
        updatedAt,
      };
      setAmazonMetrics(next);
      setAmazonUnitsInput(String(parsed));
      saveStoredAmazonMetrics(next);
      setIsEditingAmazonMetrics(false);
    };

    try {
      if (previewSandboxMode) {
        applyLocalSave();
        showFeedback(`Updated confirmed Amazon Paperback sales to ${parsed} units (local preview).`);
        return;
      }

      const res = await fetch('/api/admin/amazon-metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminUsername, adminToken),
        },
        body: JSON.stringify({ units_sold: parsed }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        applyLocalSave();
        showFeedback(`Updated confirmed Amazon Paperback sales to ${parsed} units (local preview).`);
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        amazon_clicks?: number;
        units_sold?: number;
        updated_at?: string | null;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setAmazonMetricsError(data.error || 'Could not save Amazon Paperback sales to D1.');
        return;
      }

      const next: AmazonMetricsState = {
        amazonClicks: Math.max(0, Math.floor(Number(data.amazon_clicks ?? amazonMetrics.amazonClicks) || 0)),
        unitsSold: Math.max(0, Math.floor(Number(data.units_sold ?? parsed) || 0)),
        updatedAt: typeof data.updated_at === 'string' ? data.updated_at : new Date().toISOString(),
      };
      setAmazonMetrics(next);
      setAmazonUnitsInput(String(next.unitsSold));
      saveStoredAmazonMetrics(next);
      setIsEditingAmazonMetrics(false);
      showFeedback(
        `Saved ${next.unitsSold} confirmed Amazon Paperback ${next.unitsSold === 1 ? 'unit' : 'units'} to Cloudflare D1.`
      );
    } catch {
      setAmazonMetricsError('Network error saving Amazon Paperback metrics. Please try again.');
    } finally {
      setIsSavingAmazonMetrics(false);
    }
  };

  const amazonGrossRevenueUsd = amazonMetrics.unitsSold * AMAZON_LIST_PRICE_USD;
  const amazonEstimatedRoyaltyUsd = amazonMetrics.unitsSold * AMAZON_ESTIMATED_ROYALTY_USD;
  const displayAmazonClicks = Math.max(amazonMetrics.amazonClicks, kdpClickCount);
  const parsedAmazonDraftUnits = Number(amazonUnitsInput.trim());
  const hasValidAmazonDraft =
    amazonUnitsInput.trim().length > 0 &&
    Number.isFinite(parsedAmazonDraftUnits) &&
    Number.isInteger(parsedAmazonDraftUnits) &&
    parsedAmazonDraftUnits >= 0 &&
    parsedAmazonDraftUnits <= 1_000_000;

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesExperience = experienceFilter === 'ALL' || tx.experience === experienceFilter;
      if (!matchesExperience) return false;
      if (!q) return true;
      return (
        tx.itemTitle.toLowerCase().includes(q) ||
        tx.buyerName.toLowerCase().includes(q) ||
        tx.buyerEmail.toLowerCase().includes(q) ||
        tx.paystackRef.toLowerCase().includes(q) ||
        tx.experience.toLowerCase().includes(q) ||
        tx.status.toLowerCase().includes(q) ||
        (tx.shippingAddress || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, orderSearch, experienceFilter]);

  const handleLogKdpSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const itemTitle = kdpSaleForm.itemTitle.trim() || 'Built With Them';
    const buyerName = kdpSaleForm.buyerName.trim() || 'Amazon KDP Royalty Batch';
    const copies = Math.max(1, Math.round(Number(kdpSaleForm.copies) || 1));
    const amount = Number(kdpSaleForm.amount);
    if (!Number.isFinite(amount) || amount < 0) {
      showFeedback('Please enter a valid revenue amount.');
      return;
    }

    const buildLocalTx = (): AdminTransaction => ({
      id: `kdp-${Date.now()}`,
      itemTitle,
      channel: 'amazon_kdp',
      buyerName,
      buyerEmail: 'kdp-payout@amazon.com',
      experience: 'Paperback Experience',
      copies,
      amount,
      currency: kdpSaleForm.currency,
      paystackRef: `AMZ_KDP_${Date.now().toString().slice(-6)}`,
      downloadsUsed: 0,
      downloadLimit: 0,
      shippingAddress: 'Fulfilled globally in print via Amazon KDP',
      date: kdpSaleForm.date,
      status: 'Paid',
    });

    const finalizeSale = (newTx: AdminTransaction, isLocal: boolean) => {
      const updated = [newTx, ...transactions];
      setTransactions(updated);
      saveStoredOrders(updated);
      setIsLogKdpModalOpen(false);
      setKdpSaleForm({
        itemTitle: 'Built With Them',
        buyerName: '',
        copies: 1,
        currency: 'USD',
        amount: siteSettings.pricing.USD.paperback,
        date: new Date().toISOString().slice(0, 10),
      });
      showFeedback(
        isLocal
          ? `Logged ${copies} Amazon KDP paperback ${copies === 1 ? 'copy' : 'copies'} locally (Preview Sandbox Mode).`
          : `Logged ${copies} Amazon KDP paperback ${copies === 1 ? 'copy' : 'copies'}.`
      );
    };

    if (previewSandboxMode) {
      finalizeSale(buildLocalTx(), true);
      return;
    }

    setIsSubmittingKdpSale(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminUsername, adminToken),
        },
        body: JSON.stringify({
          action: 'log_external_sale',
          item_title: itemTitle,
          buyer_name: buyerName,
          quantity: copies,
          copies,
          currency: kdpSaleForm.currency,
          amount,
          date: kdpSaleForm.date,
        }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        finalizeSale(buildLocalTx(), true);
        return;
      }

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        showFeedback(errBody.error || 'Failed to log Amazon KDP sale in D1.');
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        order?: Record<string, unknown>;
      };

      finalizeSale(data.order ? mapD1OrderToTransaction(data.order) : buildLocalTx(), false);
    } catch {
      showFeedback('Network error while logging Amazon KDP sale.');
    } finally {
      setIsSubmittingKdpSale(false);
    }
  };

  const handleResetDownloads = async (tx: AdminTransaction) => {
    if (tx.experience !== 'Digital Experience') return;

    const applyLocalReset = (isLocal: boolean) => {
      const updated = transactions.map((item) =>
        item.id === tx.id ? { ...item, downloadsUsed: 0, status: 'Paid' as const } : item
      );
      setTransactions(updated);
      saveStoredOrders(updated);
      showFeedback(
        isLocal
          ? `Download counter reset to 0 / 5 for ${tx.buyerName} (saved locally).`
          : `Download counter reset to 0 / 5 for ${tx.buyerName}.`
      );
    };

    if (previewSandboxMode) {
      applyLocalReset(true);
      return;
    }

    setResettingOrderId(tx.id);
    try {
      const res = await fetch('/api/admin/dashboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminUsername, adminToken),
        },
        body: JSON.stringify({
          action: 'reset_downloads',
          orderId: tx.id,
        }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        applyLocalReset(true);
        return;
      }

      if (!res.ok) {
        showFeedback('Failed to reset download count on server.');
        return;
      }

      applyLocalReset(false);
    } catch {
      showFeedback('Network error while resetting download limit.');
    } finally {
      setResettingOrderId(null);
    }
  };

  const handleCopyRef = (ref: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ref).catch(() => {});
    }
    setCopiedRef(ref);
    window.setTimeout(() => {
      setCopiedRef((prev) => (prev === ref ? null : prev));
    }, 1800);
  };

  // =========================================================================
  // Tab 2: Publications CMS Actions (D1 + R2, with Preview Sandbox fallback)
  // =========================================================================
  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();
    const matched = resources.filter((pub) => {
      const matchesCat =
        resourceCategoryFilter === 'All' || pub.category === resourceCategoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        (pub.author || '').toLowerCase().includes(q) ||
        pub.institution.toLowerCase().includes(q) ||
        pub.year.includes(q) ||
        (pub.slug || '').toLowerCase().includes(q)
      );
    });
    return sortPublicationsByLatest(matched);
  }, [resources, resourceSearch, resourceCategoryFilter]);

  const handleOpenNewResource = () => {
    setActiveTab('resources');
    setEditorDraft(createBlankDraft());
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditResource = (pub: Publication) => {
    setActiveTab('resources');
    setEditorDraft(publicationToDraft(pub));
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteResource = async (id: string) => {
    const target = resources.find((r) => r.id === id);

    const finalizeDelete = (isLocal: boolean) => {
      const updated = resources.filter((r) => r.id !== id);
      setResources(updated);
      saveStoredResources(updated);
      setDeleteConfirmId(null);
      showFeedback(
        isLocal
          ? `Deleted "${target?.title || 'publication'}" locally (Preview Sandbox Mode).`
          : `Deleted "${target?.title || 'publication'}" from D1.`
      );
    };

    if (previewSandboxMode) {
      finalizeDelete(true);
      return;
    }

    try {
      const slugParam = target ? `&slug=${encodeURIComponent(getPublicationSlug(target))}` : '';
      const res = await fetch(`/api/resources?id=${encodeURIComponent(id)}${slugParam}`, {
        method: 'DELETE',
        headers: authHeaders(adminUsername, adminToken),
      });
      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        finalizeDelete(true);
        return;
      }
      if (!res.ok) {
        showFeedback('Failed to delete publication from D1.');
        return;
      }

      finalizeDelete(false);
    } catch {
      showFeedback('Network error while deleting publication.');
    }
  };

  const handleSaveResource = async (overrideStatus?: PublicationStatus) => {
    if (!editorDraft) return;
    if (!editorDraft.title.trim()) {
      showFeedback('Please enter a publication title before saving.');
      return;
    }

    const showKdp =
      editorDraft.category === 'Books' ||
      isBuiltWithThemEntry({ id: editorDraft.id, slug: editorDraft.slug });

    if (showKdp && editorDraft.amazonKdpUrl.trim()) {
      const validUrl = sanitizeExternalUrl(editorDraft.amazonKdpUrl.trim(), '');
      if (!validUrl) {
        showFeedback('Please enter a valid https:// Amazon Paperback URL.');
        return;
      }
    }

    const nextPub = draftToPublication(editorDraft, overrideStatus);
    const payload = mapPublicationToD1Payload(nextPub);

    // Local preview simulation of Paid <-> Free R2 bucket migration
    const applyLocalPdfMigration = (pub: Publication): { pub: Publication; migrated: boolean } => {
      if (!pub.isPaid && !pub.pdfUrl && editorDraft.privatePdfKey.trim()) {
        const cleanName =
          editorDraft.privatePdfKey
            .split('/')
            .pop()
            ?.replace(/^\d+-/, '') || `${getPublicationSlug(pub)}.pdf`;
        return {
          pub: {
            ...pub,
            pdfUrl: `https://assets.kemiokenyodo.com/pdfs/${Date.now()}-${cleanName}`,
            privatePdfKey: undefined,
            hasPrivatePdf: false,
            pdfFileName: cleanName,
          },
          migrated: true,
        };
      }
      if (pub.isPaid && !pub.privatePdfKey && editorDraft.pdfUrl.trim()) {
        const cleanName =
          editorDraft.pdfUrl
            .split('/')
            .pop()
            ?.replace(/^\d+-/, '') || `${getPublicationSlug(pub)}.pdf`;
        return {
          pub: {
            ...pub,
            pdfUrl: undefined,
            privatePdfKey: `private/pdfs/${Date.now()}-${cleanName}`,
            hasPrivatePdf: true,
            pdfFileName: cleanName,
          },
          migrated: true,
        };
      }
      return { pub, migrated: false };
    };

    const finalizeSave = (savedPub: Publication, isLocal: boolean, migrated = false) => {
      const draftPrevId = editorDraft.id;
      const savedSlug = getPublicationSlug(savedPub);
      const matchesTarget = (r: Publication) =>
        r.id === savedPub.id ||
        r.id === draftPrevId ||
        getPublicationSlug(r) === savedSlug;
      const exists = resources.some(matchesTarget);
      const updated = sortPublicationsByLatest(
        exists
          ? resources.map((r) => (matchesTarget(r) ? savedPub : r))
          : [savedPub, ...resources]
      );

      setResources(updated);
      saveStoredResources(updated);

      // Keep local site_settings synced whenever Built With Them is saved
      if (isBuiltWithThemEntry({ id: savedPub.id, slug: getPublicationSlug(savedPub) })) {
        const currentSettings = getSiteSettings();
        const syncedSettings: SiteSettings = {
          ...currentSettings,
          pricing: {
            NGN: {
              ...currentSettings.pricing.NGN,
              digital:
                typeof savedPub.priceNgn === 'number'
                  ? savedPub.priceNgn
                  : currentSettings.pricing.NGN.digital,
            },
            USD: {
              ...currentSettings.pricing.USD,
              digital:
                typeof savedPub.priceUsd === 'number'
                  ? savedPub.priceUsd
                  : currentSettings.pricing.USD.digital,
            },
          },
          amazonKdpUrl: savedPub.amazonKdpUrl
            ? sanitizeExternalUrl(savedPub.amazonKdpUrl, currentSettings.amazonKdpUrl)
            : currentSettings.amazonKdpUrl,
        };
        setSiteSettings(syncedSettings);
        saveSiteSettings(syncedSettings);
      }

      setEditorDraft(publicationToDraft(savedPub));
      const migrationSuffix = migrated
        ? savedPub.isPaid
          ? ' PDF migrated to private storage.'
          : ' PDF migrated to public storage.'
        : '';
      showFeedback(
        isLocal
          ? savedPub.status === 'Published'
            ? `Published "${savedPub.title}" locally (Preview Sandbox Mode).${migrationSuffix}`
            : `Saved "${savedPub.title}" as Draft locally (Preview Sandbox Mode).${migrationSuffix}`
          : savedPub.status === 'Published'
          ? `Published "${savedPub.title}" to the live library.${migrationSuffix}`
          : `Saved "${savedPub.title}" as Draft.${migrationSuffix}`
      );
    };

    if (previewSandboxMode) {
      const localResult = applyLocalPdfMigration(nextPub);
      finalizeSave(localResult.pub, true, localResult.migrated);
      return;
    }

    setIsSavingResource(true);
    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminUsername, adminToken),
        },
        body: JSON.stringify({
          ...payload,
          pdf_url: payload.pdf_url || editorDraft.pdfUrl.trim() || null,
          private_pdf_key: payload.private_pdf_key || editorDraft.privatePdfKey.trim() || null,
        }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        const localResult = applyLocalPdfMigration(nextPub);
        finalizeSave(localResult.pub, true, localResult.migrated);
        return;
      }

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        showFeedback(
          errData.error
            ? `Save failed: ${errData.error}`
            : `Failed to save publication (HTTP ${res.status}).`,
          7000
        );
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        resource?: D1ResourceRow;
        migratedPdf?: string | null;
      };

      const persistedPub = data.resource
        ? {
            ...nextPub,
            ...mapD1RowToPublication(data.resource),
          }
        : nextPub;

      finalizeSave(persistedPub, false, Boolean(data.migratedPdf));
    } catch {
      showFeedback('Network error while saving publication.');
    } finally {
      setIsSavingResource(false);
    }
  };

  const uploadBinaryToR2 = async (
    file: File,
    folder: 'covers' | 'pdfs' | 'inline',
    visibility: 'public' | 'private' = 'public'
  ): Promise<{ url?: string; key?: string; localPreview?: boolean } | null> => {
    const buildLocalPreview = () => {
      const safeName = file.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .slice(0, 80);
      const key = `${folder}/${Date.now()}-${safeName}`;
      if (visibility === 'private') {
        return { key, localPreview: true };
      }
      return {
        key,
        url: URL.createObjectURL(file),
        localPreview: true,
      };
    };

    if (previewSandboxMode) {
      return buildLocalPreview();
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    formData.append('visibility', visibility);

    const endpoint =
      visibility === 'private' ? '/api/upload?visibility=private' : '/api/upload';

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: authHeaders(adminUsername, adminToken),
      body: formData,
    });

    const isJson = await isJsonResponse(res);
    if (res.status === 404 || !isJson) {
      return buildLocalPreview();
    }

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      showFeedback(
        errBody.error ||
          `Failed to upload ${folder === 'pdfs' ? 'PDF' : 'image'} to R2.`,
        6000
      );
      return null;
    }

    const data = (await res.json()) as { url?: string; key?: string };
    return data;
  };

  const handleCoverFile = async (file: File | undefined) => {
    if (!file || !editorDraft) return;
    if (!file.type.startsWith('image/')) {
      showFeedback('Please select a PNG, JPG, or WebP cover image.');
      return;
    }

    setUploadingCover(true);
    try {
      const result = await uploadBinaryToR2(file, 'covers', 'public');
      if (result?.url) {
        setEditorDraft((prev) => (prev ? { ...prev, coverImageUrl: result.url! } : prev));
        showFeedback(
          result.localPreview
            ? `Cover preview attached locally: ${file.name}`
            : `Uploaded cover to R2: ${file.name}`
        );
      }
    } finally {
      setUploadingCover(false);
    }
  };

  const handlePdfFile = async (file: File | undefined) => {
    if (!file || !editorDraft) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showFeedback('Please select a valid PDF document (.pdf).');
      return;
    }

    const visibility = editorDraft.isPaid ? 'private' : 'public';
    setUploadingPdf(true);
    try {
      const result = await uploadBinaryToR2(file, 'pdfs', visibility);
      if (visibility === 'private' && result?.key) {
        setEditorDraft((prev) =>
          prev
            ? {
                ...prev,
                privatePdfKey: result.key!,
                pdfUrl: '',
                pdfFileName: file.name,
              }
            : prev
        );
        showFeedback(
          result.localPreview
            ? `Protected PDF staged locally (PRIVATE_BUCKET preview): ${file.name}`
            : `Uploaded protected PDF to PRIVATE_BUCKET: ${file.name}`
        );
      } else if (visibility === 'public' && result?.url) {
        setEditorDraft((prev) =>
          prev
            ? {
                ...prev,
                pdfUrl: result.url!,
                privatePdfKey: '',
                pdfFileName: file.name,
              }
            : prev
        );
        showFeedback(
          result.localPreview
            ? `PDF attached locally for preview: ${file.name}`
            : `Uploaded open-access PDF to PUBLIC_BUCKET: ${file.name}`
        );
      }
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleUploadEditorImage = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith('image/')) {
      showFeedback('Please select a PNG, JPG, WebP, or GIF image to insert.');
      return null;
    }

    const result = await uploadBinaryToR2(file, 'inline', 'public');
    if (result?.url) {
      showFeedback(
        result.localPreview
          ? `Inserted preview image: ${file.name}`
          : `Uploaded image: ${file.name}`
      );
      return result.url;
    }

    return null;
  };

  // =========================================================================
  // Tab 3: Researcher Leads Computations & CSV Export
  // =========================================================================
  const leadMetrics = useMemo(() => {
    const totalDownloads = leads.reduce((sum, l) => sum + (Number(l.download_count) || 0), 0);
    return {
      uniqueReaders: leads.length,
      totalDownloads,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (lead) =>
        lead.email.toLowerCase().includes(q) ||
        (lead.last_resource_slug || '').toLowerCase().includes(q)
    );
  }, [leads, leadSearch]);

  const handleExportLeadsCsv = () => {
    const headers = ['Email', 'Download Count', 'Last Resource Slug', 'Updated At'];
    const rows = filteredLeads.map((lead) => [
      `"${lead.email.replace(/"/g, '""')}"`,
      String(lead.download_count ?? 1),
      `"${(lead.last_resource_slug || '').replace(/"/g, '""')}"`,
      `"${(lead.updated_at || '').replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kemi-researcher-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showFeedback(`Exported ${filteredLeads.length} researcher leads to CSV.`);
  };

  // =========================================================================
  // Tab 4: Executive Consultations Computations & Status Update
  // =========================================================================
  const consultationMetrics = useMemo(() => {
    const newCount = consultations.filter((c) => c.status === 'New').length;
    const inReviewCount = consultations.filter((c) => c.status === 'In Review').length;
    const scheduledCount = consultations.filter((c) => c.status === 'Scheduled').length;
    return {
      total: consultations.length,
      newCount,
      inReviewCount,
      scheduledCount,
    };
  }, [consultations]);

  const filteredConsultations = useMemo(() => {
    const q = consultationSearch.trim().toLowerCase();
    return consultations.filter((item) => {
      const matchesStatus =
        consultationStatusFilter === 'All' || item.status === consultationStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.full_name.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.work_email.toLowerCase().includes(q) ||
        item.engagement_type.toLowerCase().includes(q) ||
        item.timeline_region.toLowerCase().includes(q) ||
        item.mandate_overview.toLowerCase().includes(q)
      );
    });
  }, [consultations, consultationSearch, consultationStatusFilter]);

  const handleUpdateConsultationStatus = async (
    id: number,
    nextStatus: ConsultationStatus
  ) => {
    const applyLocalUpdate = () => {
      setConsultations((prev) => {
        const updated = prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item
        );
        saveStoredConsultations(updated);
        return updated;
      });
    };

    if (previewSandboxMode) {
      applyLocalUpdate();
      showFeedback(`Updated inquiry status to "${nextStatus}" (Preview Sandbox Mode).`);
      return;
    }

    setUpdatingConsultationId(id);
    try {
      const res = await fetch('/api/admin/consultations', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminUsername, adminToken),
        },
        body: JSON.stringify({ id, status: nextStatus }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        applyLocalUpdate();
        showFeedback(`Updated inquiry status to "${nextStatus}" locally.`);
        return;
      }

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        showFeedback(errData.error || 'Failed to update consultation status.', 6000);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        consultation?: Record<string, unknown>;
      };

      if (data.consultation) {
        const normalized = normalizeConsultationRow(data.consultation);
        setConsultations((prev) => {
          const updated = prev.map((item) => (item.id === id ? normalized : item));
          saveStoredConsultations(updated);
          return updated;
        });
      } else {
        applyLocalUpdate();
      }
      showFeedback(`Consultation marked as "${nextStatus}".`);
    } catch {
      showFeedback('Network error while updating consultation status.');
    } finally {
      setUpdatingConsultationId(null);
    }
  };

  const handleSync = () => {
    if (previewSandboxMode) {
      setTransactions(getStoredOrders());
      setResources(sortPublicationsByLatest(getStoredResources()));
      setConsultations(getStoredConsultations());
      setSiteSettings(getSiteSettings());
      showFeedback('Synced local sandbox data.');
    } else {
      void loadDashboardFromApi(adminUsername, adminToken).then((status) => {
        if (status === 'ok') {
          showFeedback('Synced latest records.');
        }
      });
    }
  };

  // =========================================================================
  // Render: Minimalist Editorial Login Gate (No Public Navbar / Footer)
  // =========================================================================
  if (!isAuthenticated && isVerifyingAuth && adminUsername && adminToken) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col items-center justify-center px-4 py-12">
        <div className="flex items-center gap-3 text-sm font-medium text-[#17332A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#B55D35]" />
          <span>Restoring admin workspace…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-[#EFECE6] border border-[#17332A]/15 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-[#17332A] text-[#F7F4EE] px-8 py-6">
              <div className="w-10 h-10 rounded-lg bg-[#F7F4EE]/10 border border-[#C58B64]/40 text-[#C58B64] flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-serif text-3xl text-[#F7F4EE] font-medium">
                Admin &amp; CMS Login
              </h1>
            </div>

            <div className="p-8 space-y-5">
              <p className="text-sm text-[#5C5852] leading-relaxed">
                Sign in with your admin username and password.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#17332A] mb-2"
                  >
                    Admin Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-username"
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="Enter admin username"
                      autoComplete="username"
                      disabled={isVerifyingAuth}
                      className="w-full pl-10 pr-4 py-3 bg-[#F7F4EE] border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] placeholder:text-[#5C5852]/60 focus:outline-none focus:border-[#17332A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#17332A] mb-2"
                  >
                    Admin Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-password"
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter admin password"
                      autoComplete="current-password"
                      disabled={isVerifyingAuth}
                      className="w-full pl-10 pr-4 py-3 bg-[#F7F4EE] border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] placeholder:text-[#5C5852]/60 focus:outline-none focus:border-[#17332A]"
                    />
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-[#B55D35] font-medium leading-relaxed">{authError}</p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isVerifyingAuth}
                  className="w-full"
                >
                  {isVerifyingAuth ? 'Signing in…' : 'Sign In to Dashboard'}
                </Button>
              </form>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852] hover:text-[#17332A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // Render: WordPress-Style Left Sidebar Admin Workspace (No Public Header/Footer)
  // =========================================================================
  const navTabs: Array<{
    id: AdminTab;
    label: string;
    count: number;
    unreadBadge?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'sales',
      label: 'Sales & Orders',
      count: salesMetrics.completedCount,
      icon: <ShoppingBag className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'resources',
      label: 'Publications CMS',
      count: resources.length,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'leads',
      label: 'Researcher Leads',
      count: leads.length,
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'consultations',
      label: 'Consultations',
      count: consultations.length,
      unreadBadge: consultationMetrics.newCount,
      icon: <Briefcase className="w-4 h-4 shrink-0" />,
    },
  ];

  const pageTitle =
    activeTab === 'sales'
      ? 'Sales & Orders'
      : activeTab === 'leads'
      ? 'Researcher Leads'
      : activeTab === 'consultations'
      ? 'Consultations'
      : editorDraft
      ? editorDraft.isNew
        ? 'New Publication'
        : 'Edit Publication'
      : 'Publications CMS';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#17332A] text-[#F7F4EE]">
      {/* Top Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-[#F7F4EE]/10 flex items-start justify-between gap-2">
        <div>
          <div className="font-serif text-xl font-medium tracking-tight text-[#F7F4EE] leading-tight">
            'Kemi Okenyodo
          </div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C58B64]">
            CMS &amp; SALES
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close menu"
          className="lg:hidden p-1.5 text-[#F7F4EE]/70 hover:text-[#F7F4EE] rounded-md cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Vertical Nav Items */}
      <nav aria-label="Admin sections" className="px-3 pt-4 space-y-1 flex-1 overflow-y-auto">
        {navTabs.map((tab) => {
          const active = activeTab === tab.id;
          const hasUnread = Boolean(tab.unreadBadge && tab.unreadBadge > 0);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'resources') setEditorDraft(null);
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#F7F4EE]/14 text-[#F7F4EE]'
                  : 'text-[#F7F4EE]/72 hover:bg-[#F7F4EE]/7 hover:text-[#F7F4EE]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className={active ? 'text-[#C58B64]' : 'text-[#F7F4EE]/60'}>{tab.icon}</span>
                <span className="truncate">{tab.label}</span>
              </span>
              {hasUnread ? (
                <span
                  title={`${tab.unreadBadge} new consultation ${tab.unreadBadge === 1 ? 'inquiry' : 'inquiries'}`}
                  className="text-[10px] font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded bg-[#B55D35] text-white"
                >
                  {tab.unreadBadge} new
                </span>
              ) : (
                <span
                  className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-[#C58B64]/20 text-[#F7F4EE]'
                      : 'text-[#F7F4EE]/55'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Sidebar Utilities */}
      <div className="mt-auto px-3 py-4 border-t border-[#F7F4EE]/12 space-y-1">
        <button
          type="button"
          onClick={handleSync}
          disabled={isSyncing}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F7F4EE]/80 hover:bg-[#F7F4EE]/8 hover:text-[#F7F4EE] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>Sync</span>
        </button>

        <Link
          to="/"
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#F7F4EE]/80 hover:bg-[#F7F4EE]/8 hover:text-[#F7F4EE] transition-colors whitespace-nowrap"
        >
          <span className="flex items-center gap-2.5">
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>View Website</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F7F4EE]/70 hover:bg-[#F7F4EE]/8 hover:text-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex">
      {/* Desktop Persistent Left Sidebar (240px) */}
      <aside className="hidden lg:flex lg:flex-col w-[240px] shrink-0 sticky top-0 h-screen border-r border-[#17332A]/15">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-[240px] max-w-[82vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Right Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Workspace Top Header */}
        <header className="bg-[#F7F4EE] border-b border-[#17332A]/12 px-4 sm:px-6 lg:px-8 py-4 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#17332A] hover:bg-[#EFECE6] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-baseline gap-3 min-w-0">
                <h1 className="font-serif text-2xl sm:text-[26px] font-medium text-[#17332A] truncate">
                  {pageTitle}
                </h1>
                <span className="hidden sm:inline text-xs font-medium text-[#5C5852] whitespace-nowrap shrink-0">
                  · {previewSandboxMode ? 'Preview Sandbox' : 'Live'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {activeTab === 'sales' && (
                <>
                  <Button
                    type="button"
                    tone="forest"
                    variant="outline"
                    size="sm"
                    onClick={handleOpenNewResource}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    New Publication
                  </Button>
                  <Button
                    type="button"
                    tone="terracotta"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setKdpSaleForm({
                        itemTitle: 'Built With Them',
                        buyerName: '',
                        copies: 1,
                        currency: 'USD',
                        amount: siteSettings.pricing.USD.paperback,
                        date: new Date().toISOString().slice(0, 10),
                      });
                      setIsLogKdpModalOpen(true);
                    }}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Log KDP Sale
                  </Button>
                </>
              )}

              {activeTab === 'resources' && !editorDraft && (
                <Button
                  type="button"
                  tone="terracotta"
                  variant="primary"
                  size="sm"
                  onClick={handleOpenNewResource}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  New Publication
                </Button>
              )}

              {activeTab === 'resources' && editorDraft && (
                <button
                  type="button"
                  onClick={() => setEditorDraft(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#17332A]/18 bg-[#EFECE6] text-xs font-semibold text-[#17332A] hover:border-[#17332A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All Publications</span>
                </button>
              )}

              {activeTab === 'leads' && (
                <button
                  type="button"
                  onClick={handleExportLeadsCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17332A] text-[#F7F4EE] text-xs font-semibold hover:bg-forest-hover transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Subtle Preview Sandbox Mode Banner */}
        {previewSandboxMode && (
          <div className="bg-[#EFECE6] border-b border-[#B55D35]/30 text-[#17332A] px-4 sm:px-6 lg:px-8 py-2.5">
            <div className="max-w-6xl mx-auto text-xs font-medium">
              Preview Sandbox Mode — Changes are saved locally in browser storage until deployed to Cloudflare.
            </div>
          </div>
        )}

        {/* Live Action Feedback */}
        {actionFeedback && (
          <div className="bg-[#17332A] border-b border-[#C58B64]/40 text-[#F7F4EE] px-4 sm:px-6 lg:px-8 py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C58B64] shrink-0" />
                <span>{actionFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionFeedback(null)}
                aria-label="Dismiss notification"
                className="text-[#F7F4EE]/70 hover:text-[#F7F4EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content Container */}
        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 flex-1">

        {/* ================================================================ */}
        {/* TAB 1: SALES & ORDERS (orders)                                   */}
        {/* ================================================================ */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Total NGN Revenue
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {formatCurrencyPrice(salesMetrics.ngnTotal, 'NGN')}
                </p>
              </div>

              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Total USD Revenue
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {formatCurrencyPrice(salesMetrics.usdTotal, 'USD')}
                </p>
              </div>

              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Digital Experience Orders
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {salesMetrics.digitalCount}
                </p>
                <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                  {salesMetrics.digitalCopies} total copies
                </p>
              </div>

              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                    Amazon Paperback
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#B55D35]/12 border border-[#B55D35]/30 text-[10px] font-semibold text-[#B55D35] tabular-nums shrink-0">
                    {displayAmazonClicks} Clicks
                  </span>
                </div>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#B55D35] tabular-nums">
                  {amazonMetrics.unitsSold}
                </p>
                <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                  {formatUsdPrecise(amazonGrossRevenueUsd)} list · {formatUsdPrecise(amazonEstimatedRoyaltyUsd)} royalty
                </p>
              </div>
            </div>

            {/* Amazon Paperback — Auto Clicks & Manual KDP Sales Analytics Card */}
            <div className="bg-[#EFECE6] border border-[#17332A]/14 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#17332A]">
                      Amazon Paperback Analytics
                    </h2>
                    <a
                      href={AMAZON_PAPERBACK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F7F4EE] border border-[#17332A]/15 text-[11px] font-medium text-[#17332A] hover:border-[#B55D35] hover:text-[#B55D35] transition-colors"
                    >
                      <span>ASIN B0HW5S7J7B</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-[#5C5852]">
                    Outbound referral clicks are tracked automatically; enter confirmed units sold from your Amazon KDP Reports.
                  </p>
                </div>

                {!isEditingAmazonMetrics && (
                  <Button
                    type="button"
                    tone="forest"
                    variant="outline"
                    size="sm"
                    leftIcon={<Pencil className="w-3.5 h-3.5" />}
                    onClick={handleOpenAmazonMetricsEditor}
                    className="w-full sm:w-auto"
                  >
                    Update KDP Sales
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-lg bg-[#F7F4EE] border border-[#17332A]/10 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                    Outbound Amazon Clicks
                  </p>
                  <p className="mt-1.5 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                    {displayAmazonClicks}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5852]">
                    Auto-tracked via D1 beacon
                  </p>
                </div>

                <div className="rounded-lg bg-[#F7F4EE] border border-[#17332A]/10 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                    Confirmed Units Sold
                  </p>
                  <p className="mt-1.5 font-serif text-2xl font-semibold text-[#B55D35] tabular-nums">
                    {amazonMetrics.unitsSold}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5852]">
                    Manual KDP Reports entry
                  </p>
                </div>

                <div className="rounded-lg bg-[#F7F4EE] border border-[#17332A]/10 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                    Amazon Revenue (List)
                  </p>
                  <p className="mt-1.5 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                    {formatUsdPrecise(amazonGrossRevenueUsd)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5852] tabular-nums">
                    ${AMAZON_LIST_PRICE_USD.toFixed(2)} list price / unit
                  </p>
                </div>

                <div className="rounded-lg bg-[#F7F4EE] border border-[#17332A]/10 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                    Est. KDP Royalty
                  </p>
                  <p className="mt-1.5 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                    {formatUsdPrecise(amazonEstimatedRoyaltyUsd)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C5852] tabular-nums">
                    ${AMAZON_ESTIMATED_ROYALTY_USD.toFixed(2)} est. royalty / unit
                  </p>
                </div>
              </div>

              {isEditingAmazonMetrics && (
                <form
                  onSubmit={handleSaveAmazonMetrics}
                  className="rounded-lg bg-[#F7F4EE] border border-[#17332A]/20 p-4 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                    <div className="flex-1 max-w-xs">
                      <label
                        htmlFor="amazon-units-sold-input"
                        className="block text-xs font-semibold text-[#17332A] mb-1"
                      >
                        Confirmed Amazon Units Sold (from KDP Reports)
                      </label>
                      <input
                        id="amazon-units-sold-input"
                        type="number"
                        min={0}
                        max={1000000}
                        step={1}
                        required
                        value={amazonUnitsInput}
                        onChange={(e) => {
                          setAmazonUnitsInput(e.target.value);
                          if (amazonMetricsError) setAmazonMetricsError(null);
                        }}
                        className="w-full px-3 py-2 bg-paper border border-[#17332A]/25 rounded-md text-sm font-medium text-[#17332A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#17332A] focus:border-[#17332A]"
                      />
                    </div>

                    {hasValidAmazonDraft && (
                      <div className="text-xs text-[#5C5852] tabular-nums md:pb-2">
                        Preview:{' '}
                        <span className="font-semibold text-[#17332A]">
                          {formatUsdPrecise(parsedAmazonDraftUnits * AMAZON_LIST_PRICE_USD)}
                        </span>{' '}
                        list revenue ·{' '}
                        <span className="font-semibold text-[#B55D35]">
                          {formatUsdPrecise(parsedAmazonDraftUnits * AMAZON_ESTIMATED_ROYALTY_USD)}
                        </span>{' '}
                        est. royalty
                      </div>
                    )}

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        tone="forest"
                        variant="secondary"
                        size="sm"
                        disabled={isSavingAmazonMetrics}
                        onClick={() => {
                          setIsEditingAmazonMetrics(false);
                          setAmazonMetricsError(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        tone="terracotta"
                        variant="primary"
                        size="sm"
                        disabled={isSavingAmazonMetrics}
                        leftIcon={
                          isSavingAmazonMetrics ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {isSavingAmazonMetrics ? 'Saving…' : 'Save Sales'}
                      </Button>
                    </div>
                  </div>

                  {amazonMetricsError && (
                    <p className="text-xs font-medium text-[#B55D35]">{amazonMetricsError}</p>
                  )}
                </form>
              )}

              {amazonMetrics.updatedAt && (
                <p className="text-[11px] text-[#5C5852]">
                  Last synced/updated: {amazonMetrics.updatedAt}
                </p>
              )}
            </div>

            {/* Filter, Search & Log KDP Sale Bar */}
            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'Digital Experience', 'Paperback Experience'] as const).map((option) => {
                  const active = experienceFilter === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setExperienceFilter(option)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#17332A] text-[#F7F4EE]'
                          : 'bg-[#F7F4EE] text-[#17332A] border border-[#17332A]/12 hover:border-[#17332A]/35'
                      }`}
                    >
                      {option === 'ALL' ? 'All' : option}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search item, ref, buyer, status..."
                    className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[#17332A]"
                  />
                </div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-3.5 px-3.5">Buyer Info</th>
                      <th className="py-3.5 px-3.5">Reference</th>
                      <th className="py-3.5 px-3.5">Item</th>
                      <th className="py-3.5 px-3.5">Experience</th>
                      <th className="py-3.5 px-3.5">Status</th>
                      <th className="py-3.5 px-3.5">Amount</th>
                      <th className="py-3.5 px-3.5">Downloads</th>
                      <th className="py-3.5 px-3.5 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#17332A]/10 text-sm">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-[#5C5852] text-sm">
                          No orders found matching this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((tx) => {
                        const isDigital = tx.experience === 'Digital Experience';
                        const isCompleted = isCompletedTransaction(tx);
                        const atLimit = isCompleted && isDigital && tx.downloadsUsed >= 5;
                        const isResetting = resettingOrderId === tx.id;
                        const rawChannel = (tx.channel || '').toLowerCase();
                        const channelLabel =
                          rawChannel.includes('flutterwave') || rawChannel.includes('flw')
                            ? 'Flutterwave'
                            : rawChannel.includes('kdp') ||
                              rawChannel.includes('amazon') ||
                              !isDigital
                            ? 'Amazon KDP'
                            : 'Paystack';

                        const statusLabel =
                          tx.status === 'Verified' ? 'Paid' : tx.status;
                        const statusStyle =
                          tx.status === 'Paid' || tx.status === 'Verified'
                            ? 'bg-[#17332A]/10 text-[#17332A] border-[#17332A]/20'
                            : tx.status === 'Limit Reached'
                            ? 'bg-[#B55D35]/12 text-[#B55D35] border-[#B55D35]/25'
                            : tx.status === 'Failed'
                            ? 'bg-[#B55D35]/8 text-[#9C4C28] border-[#B55D35]/30'
                            : 'bg-[#C58B64]/15 text-[#7A5233] border-[#C58B64]/35';

                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-[#EFECE6]/45 transition-colors align-top"
                          >
                            <td className="py-4 px-3.5">
                              <p className="font-medium text-[#17332A] leading-snug">
                                {tx.buyerName}
                              </p>
                              <p className="text-xs text-[#5C5852] mt-0.5 break-all">
                                {tx.buyerEmail}
                              </p>
                            </td>

                            <td className="py-4 px-3.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleCopyRef(tx.paystackRef)}
                                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#17332A] hover:text-[#B55D35] transition-colors cursor-pointer"
                                title="Copy reference"
                              >
                                <span>{tx.paystackRef}</span>
                                {copiedRef === tx.paystackRef ? (
                                  <Check className="w-3 h-3 text-[#17332A]" />
                                ) : (
                                  <Copy className="w-3 h-3 opacity-60" />
                                )}
                              </button>
                            </td>

                            <td className="py-4 px-3.5 max-w-[200px]">
                              <p className="font-serif font-semibold text-[#17332A] leading-snug line-clamp-2">
                                {tx.itemTitle || 'Built With Them'}
                              </p>
                            </td>

                            <td className="py-4 px-3.5">
                              <p
                                className={`text-xs font-semibold whitespace-nowrap ${
                                  isDigital ? 'text-[#17332A]' : 'text-[#B55D35]'
                                }`}
                              >
                                {tx.experience}
                              </p>
                              <p className="text-[11px] text-[#5C5852] mt-0.5 tabular-nums whitespace-nowrap">
                                {channelLabel}
                                {tx.copies > 1 ? ` · ${tx.copies} copies` : ''}
                              </p>
                            </td>

                            <td className="py-4 px-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${statusStyle}`}
                              >
                                {statusLabel}
                              </span>
                            </td>

                            <td
                              className={`py-4 px-3.5 font-semibold tabular-nums whitespace-nowrap ${
                                isCompleted ? 'text-[#17332A]' : 'text-[#5C5852]/75'
                              }`}
                            >
                              {formatCurrencyPrice(tx.amount, tx.currency)}
                            </td>

                            <td className="py-4 px-3.5 whitespace-nowrap">
                              {!isCompleted ? (
                                <span className="text-xs text-[#5C5852]/80">Unpaid</span>
                              ) : isDigital ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-xs font-mono font-semibold tabular-nums ${
                                        atLimit ? 'text-[#B55D35]' : 'text-[#17332A]'
                                      }`}
                                    >
                                      {tx.downloadsUsed} / 5
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => void handleResetDownloads(tx)}
                                    disabled={tx.downloadsUsed === 0 || isResetting}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#17332A]/20 bg-[#F7F4EE] text-[11px] font-semibold text-[#17332A] hover:border-[#B55D35] hover:text-[#B55D35] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    {isResetting ? 'Resetting…' : 'Reset 0/5'}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-[#5C5852]">—</span>
                              )}
                            </td>

                            <td className="py-4 px-3.5 text-xs text-[#5C5852] tabular-nums whitespace-nowrap text-right">
                              {tx.date}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2A: PUBLICATIONS CMS — LIST VIEW (resources)                 */}
        {/* ================================================================ */}
        {activeTab === 'resources' && !editorDraft && (
          <div className="space-y-6">
            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Research Papers', 'Reports', 'Books'] as const).map((cat) => {
                  const active = resourceCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setResourceCategoryFilter(cat)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#17332A] text-[#F7F4EE]'
                          : 'bg-[#F7F4EE] text-[#17332A] border border-[#17332A]/12 hover:border-[#17332A]/35'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64">
                <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={resourceSearch}
                  onChange={(e) => setResourceSearch(e.target.value)}
                  placeholder="Search publications..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[#17332A]"
                />
              </div>
            </div>

            <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-3.5 px-3.5">Publication</th>
                      <th className="py-3.5 px-3.5">Category</th>
                      <th className="py-3.5 px-3.5">Date</th>
                      <th className="py-3.5 px-3.5">Status</th>
                      <th className="py-3.5 px-3.5">PDF</th>
                      <th className="py-3.5 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#17332A]/10 text-sm">
                    {filteredResources.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#5C5852]">
                          No publications match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredResources.map((pub) => {
                        const isPublished = (pub.status ?? 'Published') === 'Published';
                        const isConfirming = deleteConfirmId === pub.id;
                        return (
                          <tr
                            key={pub.id}
                            className="hover:bg-[#EFECE6]/45 transition-colors align-middle"
                          >
                            <td className="py-3.5 px-3.5">
                              <div className="flex items-center gap-3.5">
                                <PublicationCoverThumbnail publication={pub} size="xs" />
                                <div className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => handleEditResource(pub)}
                                    className="text-left font-serif text-base font-semibold text-[#17332A] hover:text-[#B55D35] transition-colors line-clamp-2 cursor-pointer"
                                  >
                                    {pub.title}
                                  </button>
                                  {pub.author && (
                                    <p className="text-[11px] text-[#5C5852] mt-0.5 truncate">
                                      {pub.author}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-xs font-medium text-[#17332A]">
                              {pub.category}
                            </td>

                            <td className="py-3.5 px-4 text-xs font-semibold text-[#17332A] tabular-nums whitespace-nowrap">
                              {formatPublicationDate(pub, 'short')}
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={`text-xs font-semibold ${
                                  isPublished ? 'text-[#17332A]' : 'text-[#B55D35]'
                                }`}
                              >
                                {isPublished ? 'Published' : 'Draft'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              {pub.isPaid ? (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B55D35] tabular-nums">
                                    <Lock className="w-3 h-3 shrink-0" />
                                    {formatCurrencyPrice(pub.priceNgn ?? 0, 'NGN')} /{' '}
                                    {formatCurrencyPrice(pub.priceUsd ?? 0, 'USD')}
                                  </span>
                                  {(pub.privatePdfKey || pub.hasPrivatePdf) && (
                                    <p className="text-[10px] font-mono text-[#5C5852]">
                                      Private R2 PDF
                                    </p>
                                  )}
                                  {pub.amazonKdpUrl && (
                                    <p className="text-[10px] font-medium text-[#17332A]/75">
                                      + Amazon KDP Print
                                    </p>
                                  )}
                                </div>
                              ) : pub.pdfUrl ? (
                                <a
                                  href={pub.pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#17332A] hover:text-[#B55D35]"
                                >
                                  <FileText className="w-3 h-3 text-[#B55D35]" />
                                  Open PDF
                                </a>
                              ) : (
                                <span className="text-xs text-[#5C5852]/70">Free</span>
                              )}
                            </td>

                            <td className="py-3.5 px-3.5 text-right whitespace-nowrap">
                              {isConfirming ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteResource(pub.id)}
                                    className="px-2.5 py-1 rounded bg-[#B55D35] text-[#F7F4EE] text-xs font-semibold hover:bg-[#9C4C28] cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-1 text-xs text-[#5C5852] hover:text-[#17332A] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleEditResource(pub)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#17332A]/15 bg-[#F7F4EE] text-xs font-semibold text-[#17332A] hover:bg-[#17332A] hover:text-[#F7F4EE] transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(pub.id)}
                                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs text-[#5C5852] hover:text-[#B55D35] cursor-pointer"
                                    title="Delete publication"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2B: WORDPRESS-STYLE TWO-COLUMN EDITOR                        */}
        {/* ================================================================ */}
        {activeTab === 'resources' && editorDraft && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 text-xs text-[#5C5852]">
              <span className="font-mono">
                {editorDraft.routeTo || `/resources/${editorDraft.slug || 'draft'}`}
              </span>
              <span className="font-mono">ID: {editorDraft.id}</span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Main Column */}
              <div className="xl:col-span-8 space-y-5">
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 sm:p-6 space-y-4">
                  <div>
                    <label
                      htmlFor="cms-title"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                    >
                      Title *
                    </label>
                    <input
                      id="cms-title"
                      type="text"
                      value={editorDraft.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditorDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                title: val,
                                slug: prev.slugManuallyEdited ? prev.slug : slugifyTitle(val),
                              }
                            : prev
                        );
                      }}
                      placeholder="Enter publication title"
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg font-serif text-lg text-[#17332A] focus:outline-none focus:border-[#17332A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="cms-slug"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                      >
                        Slug
                      </label>
                      <div className="flex items-center bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg overflow-hidden focus-within:border-[#17332A]">
                        <span className="px-2.5 text-[11px] font-mono text-[#5C5852] bg-[#EFECE6] py-2.5 border-r border-[#17332A]/12">
                          /resources/
                        </span>
                        <input
                          id="cms-slug"
                          type="text"
                          value={editorDraft.slug}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    slug: slugifyTitle(e.target.value),
                                    slugManuallyEdited: true,
                                  }
                                : prev
                            )
                          }
                          placeholder="auto-generated-slug"
                          className="w-full px-2.5 py-2 text-xs font-mono text-[#17332A] bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cms-subtitle"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                      >
                        Subtitle
                      </label>
                      <input
                        id="cms-subtitle"
                        type="text"
                        value={editorDraft.subtitle}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, subtitle: e.target.value } : prev
                          )
                        }
                        placeholder="Optional subtitle"
                        className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cms-excerpt"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                    >
                      Excerpt
                    </label>
                    <textarea
                      id="cms-excerpt"
                      rows={4}
                      value={editorDraft.excerpt}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, excerpt: e.target.value } : prev
                        )
                      }
                      placeholder="Excerpt shown on the Resources Library card and Reader overview..."
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] leading-relaxed focus:outline-none focus:border-[#17332A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-key-takeaways"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                    >
                      Key Takeaways (Optional — one per line)
                    </label>
                    <textarea
                      id="cms-key-takeaways"
                      rows={3}
                      value={editorDraft.keyTakeawaysText}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, keyTakeawaysText: e.target.value } : prev
                        )
                      }
                      placeholder="Leave blank to hide Key Takeaways on the reader page, or enter one takeaway per line..."
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] leading-relaxed focus:outline-none focus:border-[#17332A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-pullquote"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                    >
                      Top Pull Quote (Optional)
                    </label>
                    <textarea
                      id="cms-pullquote"
                      rows={2}
                      value={editorDraft.pullQuote}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, pullQuote: e.target.value } : prev
                        )
                      }
                      placeholder="Optional featured pull quote below the Excerpt (leave blank to hide, or use the Pull Quote toolbar button to place quotes anywhere in the body)."
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg font-serif italic text-base text-[#17332A] focus:outline-none focus:border-[#17332A]"
                    />
                  </div>
                </div>

                {/* Visual WYSIWYG Editorial Content Editor */}
                <RichTextEditor
                  editorKey={editorDraft.id}
                  value={editorDraft.bodyMarkdown}
                  onChange={(html) =>
                    setEditorDraft((prev) =>
                      prev ? { ...prev, bodyMarkdown: html } : prev
                    )
                  }
                  onUploadImage={handleUploadEditorImage}
                />
              </div>

              {/* Right Settings Sidebar */}
              <div className="xl:col-span-4 space-y-5">
                {/* Publish Box */}
                <div className="bg-[#EFECE6] border border-[#17332A]/15 rounded-xl p-5 space-y-4">
                  <h2 className="font-serif text-lg font-semibold text-[#17332A]">Publish</h2>

                  <div>
                    <label
                      htmlFor="cms-status"
                      className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1.5"
                    >
                      Status
                    </label>
                    <select
                      id="cms-status"
                      value={editorDraft.status}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, status: e.target.value as PublicationStatus } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-medium text-[#17332A]"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      disabled={isSavingResource}
                      className="w-full"
                      onClick={() => void handleSaveResource('Published')}
                    >
                      {isSavingResource ? 'Saving…' : 'Save & Publish'}
                    </Button>
                    <button
                      type="button"
                      disabled={isSavingResource}
                      onClick={() => void handleSaveResource('Draft')}
                      className="w-full py-2.5 px-4 rounded-lg border border-[#17332A]/20 bg-[#F7F4EE] text-xs font-semibold text-[#17332A] hover:bg-[#17332A]/5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Save as Draft
                    </button>
                  </div>
                </div>

                {/* Metadata Box */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                  <h2 className="font-serif text-lg font-semibold text-[#17332A]">Metadata</h2>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                      Category
                    </label>
                    <select
                      value={editorDraft.category}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, category: e.target.value as PublicationCategory } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A]"
                    >
                      <option value="Research Papers">Research Papers</option>
                      <option value="Reports">Reports</option>
                      <option value="Books">Books</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                        Year
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={editorDraft.year}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, year: e.target.value } : prev
                          )
                        }
                        placeholder="2026"
                        className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                        Month
                      </label>
                      <select
                        value={editorDraft.publicationMonth}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, publicationMonth: e.target.value } : prev
                          )
                        }
                        className="w-full px-2.5 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                      >
                        <option value="">Optional</option>
                        {PUBLICATION_MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                        Date (Day)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={editorDraft.publicationDay}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') {
                            setEditorDraft((prev) =>
                              prev ? { ...prev, publicationDay: '' } : prev
                            );
                            return;
                          }
                          const num = Number.parseInt(raw, 10);
                          if (!Number.isNaN(num) && num >= 1 && num <= 31) {
                            setEditorDraft((prev) =>
                              prev ? { ...prev, publicationDay: String(num) } : prev
                            );
                          }
                        }}
                        placeholder="e.g. 15"
                        className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                        Read Time
                      </label>
                      <input
                        type="text"
                        value={editorDraft.readTime}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, readTime: e.target.value } : prev
                          )
                        }
                        placeholder="12 min read"
                        className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                      Author(s)
                    </label>
                    <input
                      type="text"
                      value={editorDraft.author}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, author: e.target.value } : prev
                        )
                      }
                      placeholder="e.g. Oluwakemi ('Kemi) Okenyodo, Co-Author"
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                    />
                    <p className="mt-1 text-[11px] text-[#5C5852]">
                      Separate multiple authors with commas.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                      Publisher
                    </label>
                    <input
                      type="text"
                      value={editorDraft.publisher}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, publisher: e.target.value } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editorDraft.featured}
                      onChange={(e) =>
                        setEditorDraft((prev) =>
                          prev ? { ...prev, featured: e.target.checked } : prev
                        )
                      }
                      className="w-4 h-4 accent-[#17332A] rounded"
                    />
                    <span className="text-xs font-semibold text-[#17332A]">
                      Featured Publication
                    </span>
                  </label>
                </div>

                {/* Cover Image Uploader */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                  <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                    Cover Image
                  </h2>

                  <div className="flex items-start gap-4">
                    <PublicationCoverThumbnail
                      publication={{
                        title: editorDraft.title || 'Preview',
                        category: editorDraft.category,
                        year: editorDraft.year || '2026',
                        institution: editorDraft.publisher || 'PWAN',
                        formatLabel: editorDraft.category,
                        coverImageUrl: editorDraft.coverImageUrl || undefined,
                      }}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setCoverDragOver(true);
                        }}
                        onDragLeave={() => setCoverDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setCoverDragOver(false);
                          void handleCoverFile(e.dataTransfer.files?.[0]);
                        }}
                        onClick={() => !uploadingCover && coverInputRef.current?.click()}
                        className={`border border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
                          coverDragOver
                            ? 'border-[#B55D35] bg-[#B55D35]/10'
                            : 'border-[#17332A]/25 bg-[#F7F4EE] hover:border-[#17332A]'
                        }`}
                      >
                        {uploadingCover ? (
                          <Loader2 className="w-4 h-4 mx-auto text-[#B55D35] animate-spin mb-1" />
                        ) : (
                          <ImagePlus className="w-4 h-4 mx-auto text-[#17332A] mb-1" />
                        )}
                        <p className="text-[11px] font-semibold text-[#17332A]">
                          {uploadingCover ? 'Uploading…' : 'Upload Cover Image'}
                        </p>
                      </div>

                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handleCoverFile(e.target.files?.[0])}
                      />

                      {editorDraft.coverImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, coverImageUrl: '' } : prev
                            )
                          }
                          className="text-[11px] font-semibold text-[#B55D35] hover:underline cursor-pointer"
                        >
                          Remove cover
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    type="url"
                    value={editorDraft.coverImageUrl}
                    onChange={(e) =>
                      setEditorDraft((prev) =>
                        prev ? { ...prev, coverImageUrl: e.target.value } : prev
                      )
                    }
                    placeholder="https://assets.kemiokenyodo.com/covers/..."
                    className="w-full px-3 py-1.5 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                  />
                </div>

                {/* Access & Pricing Card (Free Open-Access vs Paid Digital Experience + Amazon KDP for Books) */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-4">
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                      Access &amp; Pricing
                    </h2>
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      Manage free open-access delivery, paid digital pricing, and book print links.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditorDraft((prev) => (prev ? { ...prev, isPaid: false } : prev))
                      }
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        !editorDraft.isPaid
                          ? 'bg-[#EFECE6] border-[#17332A] ring-1 ring-[#17332A]/25'
                          : 'bg-[#F7F4EE] border-[#17332A]/15 hover:border-[#17332A]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#17332A]">
                          Free Open-Access
                        </span>
                        {!editorDraft.isPaid && <Check className="w-3.5 h-3.5 text-[#17332A]" />}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEditorDraft((prev) => (prev ? { ...prev, isPaid: true } : prev))
                      }
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        editorDraft.isPaid
                          ? 'bg-[#EFECE6] border-[#B55D35] ring-1 ring-[#B55D35]/30'
                          : 'bg-[#F7F4EE] border-[#17332A]/15 hover:border-[#B55D35]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#B55D35]">
                          Paid Digital Experience
                        </span>
                        {editorDraft.isPaid && <Check className="w-3.5 h-3.5 text-[#B55D35]" />}
                      </div>
                    </button>
                  </div>

                  {editorDraft.isPaid && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="cms-price-ngn"
                            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5852] mb-1"
                          >
                            Price (NGN ₦)
                          </label>
                          <input
                            id="cms-price-ngn"
                            type="number"
                            min={0}
                            step={100}
                            value={editorDraft.priceNgn}
                            onChange={(e) =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, priceNgn: Number(e.target.value) || 0 } : prev
                              )
                            }
                            className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs font-semibold text-[#17332A] tabular-nums"
                          />
                          <p className="mt-1 text-[10px] text-[#5C5852] tabular-nums">
                            {formatCurrencyPrice(editorDraft.priceNgn, 'NGN')}
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="cms-price-usd"
                            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5852] mb-1"
                          >
                            Price (USD $)
                          </label>
                          <input
                            id="cms-price-usd"
                            type="number"
                            min={0}
                            step={0.01}
                            value={editorDraft.priceUsd}
                            onChange={(e) =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, priceUsd: Number(e.target.value) || 0 } : prev
                              )
                            }
                            className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs font-semibold text-[#17332A] tabular-nums"
                          />
                          <p className="mt-1 text-[10px] text-[#5C5852] tabular-nums">
                            {formatCurrencyPrice(editorDraft.priceUsd, 'USD')}
                          </p>
                        </div>
                      </div>

                      {isBuiltWithThemEntry({ id: editorDraft.id, slug: editorDraft.slug }) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, priceNgn: 16000, priceUsd: 16 } : prev
                              )
                            }
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                              editorDraft.priceNgn === 16000 && editorDraft.priceUsd === 16
                                ? 'bg-[#B55D35]/12 border-[#B55D35] text-[#B55D35]'
                                : 'bg-[#F7F4EE] border-[#17332A]/15 text-[#5C5852] hover:border-[#B55D35]/60'
                            }`}
                          >
                            Early Access · ₦16,000 / $16
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, priceNgn: 20000, priceUsd: 20 } : prev
                              )
                            }
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                              editorDraft.priceNgn === 20000 && editorDraft.priceUsd === 20
                                ? 'bg-[#17332A]/10 border-[#17332A] text-[#17332A]'
                                : 'bg-[#F7F4EE] border-[#17332A]/15 text-[#5C5852] hover:border-[#17332A]/50'
                            }`}
                          >
                            Standard Retail · ₦20,000 / $20
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {(editorDraft.category === 'Books' ||
                    isBuiltWithThemEntry({ id: editorDraft.id, slug: editorDraft.slug })) && (
                    <div className="pt-3 border-t border-[#17332A]/10 space-y-1.5">
                      <label
                        htmlFor="cms-amazon-kdp-url"
                        className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#17332A]"
                      >
                        Amazon Paperback URL
                      </label>
                      <input
                        id="cms-amazon-kdp-url"
                        type="url"
                        value={editorDraft.amazonKdpUrl}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, amazonKdpUrl: e.target.value } : prev
                          )
                        }
                        placeholder="https://www.amazon.com/dp/..."
                        className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A] focus:outline-none focus:border-[#17332A]"
                      />
                      <p className="text-[11px] text-[#5C5852] leading-relaxed">
                        Used for Paperback Experience checkout links and outbound Amazon KDP click tracking.
                      </p>
                    </div>
                  )}
                </div>

                {/* Downloadable PDF Uploader */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                      {editorDraft.isPaid ? 'Protected PDF' : 'Downloadable PDF'}
                    </h2>
                    {editorDraft.isPaid && (
                      <Lock className="w-3.5 h-3.5 text-[#B55D35]" />
                    )}
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setPdfDragOver(true);
                    }}
                    onDragLeave={() => setPdfDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setPdfDragOver(false);
                      void handlePdfFile(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => !uploadingPdf && pdfInputRef.current?.click()}
                    className={`border border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                      pdfDragOver
                        ? 'border-[#B55D35] bg-[#B55D35]/10'
                        : 'border-[#17332A]/25 bg-[#F7F4EE] hover:border-[#17332A]'
                    }`}
                  >
                    {uploadingPdf ? (
                      <Loader2 className="w-5 h-5 mx-auto text-[#B55D35] animate-spin mb-1.5" />
                    ) : (
                      <FileUp className="w-5 h-5 mx-auto text-[#17332A] mb-1.5" />
                    )}
                    <p className="text-xs font-semibold text-[#17332A]">
                      {uploadingPdf ? 'Uploading PDF…' : 'Drop PDF or click to upload'}
                    </p>
                  </div>

                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => void handlePdfFile(e.target.files?.[0])}
                  />

                  {editorDraft.isPaid ? (
                    editorDraft.privatePdfKey ? (
                      <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#EFECE6] border border-[#B55D35]/30">
                        <div className="min-w-0 flex items-center gap-2 text-xs font-mono text-[#17332A] truncate">
                          <Lock className="w-4 h-4 text-[#B55D35] shrink-0" />
                          <span className="truncate">{editorDraft.privatePdfKey}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, privatePdfKey: '', pdfFileName: '' } : prev
                            )
                          }
                          aria-label="Remove private PDF"
                          className="p-1 text-[#5C5852] hover:text-[#B55D35] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : editorDraft.pdfUrl ? (
                      <p className="text-[11px] text-[#17332A] bg-[#EFECE6] border border-[#17332A]/15 rounded-lg p-3 leading-relaxed">
                        Existing public PDF detected — saving will automatically migrate it into{' '}
                        <span className="font-mono">PRIVATE_BUCKET</span> and revoke its public URL.
                      </p>
                    ) : (
                      <p className="text-[11px] text-[#5C5852]">
                        No protected PDF uploaded yet. Upload a PDF above to store its private R2 object key.
                      </p>
                    )
                  ) : (
                    <>
                      {!editorDraft.pdfUrl && editorDraft.privatePdfKey && (
                        <p className="text-[11px] text-[#17332A] bg-[#EFECE6] border border-[#17332A]/15 rounded-lg p-3 leading-relaxed">
                          Existing private PDF detected — saving will automatically migrate it into{' '}
                          <span className="font-mono">PUBLIC_BUCKET</span> for open-access download.
                        </p>
                      )}
                      {editorDraft.pdfUrl && (
                        <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#EFECE6] border border-[#17332A]/12">
                          <a
                            href={editorDraft.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-w-0 flex items-center gap-2 text-xs font-semibold text-[#17332A] hover:text-[#B55D35] truncate"
                          >
                            <FileText className="w-4 h-4 text-[#B55D35] shrink-0" />
                            <span className="truncate">{editorDraft.pdfUrl}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, pdfUrl: '', pdfFileName: '' } : prev
                              )
                            }
                            aria-label="Remove PDF"
                            className="p-1 text-[#5C5852] hover:text-[#B55D35] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <input
                        type="url"
                        value={editorDraft.pdfUrl}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, pdfUrl: e.target.value } : prev
                          )
                        }
                        placeholder="https://assets.kemiokenyodo.com/pdfs/..."
                        className="w-full px-3 py-1.5 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: RESEARCHER LEADS (resource_leads)                         */}
        {/* ================================================================ */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Total Unique Readers
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {leadMetrics.uniqueReaders}
                </p>
              </div>

              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Total PDF Downloads
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#B55D35] tabular-nums">
                  {leadMetrics.totalDownloads}
                </p>
              </div>
            </div>

            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search reader email or resource slug..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                />
              </div>
              <span className="text-xs text-[#5C5852] tabular-nums">
                Showing {filteredLeads.length} of {leads.length} readers
              </span>
            </div>

            <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-3.5 px-4">Reader Email</th>
                      <th className="py-3.5 px-4">Downloads</th>
                      <th className="py-3.5 px-4">Last Resource Slug</th>
                      <th className="py-3.5 px-4">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#17332A]/10 text-sm">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-[#5C5852]">
                          No researcher leads captured yet.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => (
                        <tr key={lead.email} className="hover:bg-[#EFECE6]/45 transition-colors">
                          <td className="py-3.5 px-4 font-medium text-[#17332A]">{lead.email}</td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#B55D35] tabular-nums">
                            {lead.download_count}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#5C5852]">
                            {lead.last_resource_slug}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#5C5852] tabular-nums">
                            {lead.updated_at ? String(lead.updated_at).slice(0, 16) : '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: EXECUTIVE CONSULTATIONS (consultations)                   */}
        {/* ================================================================ */}
        {activeTab === 'consultations' && (
          <div className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Total Inquiries
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {consultationMetrics.total}
                </p>
              </div>
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  New / Unreviewed
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#B55D35] tabular-nums">
                  {consultationMetrics.newCount}
                </p>
              </div>
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  In Review
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {consultationMetrics.inReviewCount}
                </p>
              </div>
              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Scheduled
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#17332A] tabular-nums">
                  {consultationMetrics.scheduledCount}
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...CONSULTATION_STATUSES] as const).map((statusOption) => {
                  const active = consultationStatusFilter === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => setConsultationStatusFilter(statusOption)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#17332A] text-[#F7F4EE]'
                          : 'bg-[#F7F4EE] text-[#5C5852] hover:text-[#17332A] border border-[#17332A]/12'
                      }`}
                    >
                      {statusOption}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={consultationSearch}
                  onChange={(e) => setConsultationSearch(e.target.value)}
                  placeholder="Search requester, institution, mandate..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                />
              </div>
            </div>

            {/* Consultations List */}
            {filteredConsultations.length === 0 ? (
              <div className="bg-paper border border-[#17332A]/12 rounded-xl py-14 px-6 text-center space-y-2">
                <p className="font-serif text-xl text-[#17332A]">
                  No consultation inquiries found
                </p>
                <p className="text-xs sm:text-sm text-[#5C5852]">
                  {consultations.length === 0
                    ? 'Submitted requests from /consult will appear here automatically.'
                    : 'Try adjusting your status filter or search query.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredConsultations.map((inquiry) => {
                  const isSafeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inquiry.work_email);
                  const dateLabel = inquiry.created_at
                    ? String(inquiry.created_at).replace('T', ' ').slice(0, 16)
                    : '—';
                  const isUpdating = updatingConsultationId === inquiry.id;
                  const statusToneClass =
                    inquiry.status === 'New'
                      ? 'border-[#B55D35]/45 bg-[#B55D35]/10 text-[#B55D35]'
                      : inquiry.status === 'Scheduled'
                      ? 'border-[#17332A]/35 bg-[#17332A]/10 text-[#17332A]'
                      : inquiry.status === 'In Review'
                      ? 'border-[#C58B64]/50 bg-[#C58B64]/12 text-[#7A4B2A]'
                      : 'border-[#5C5852]/25 bg-[#EFECE6] text-[#5C5852]';

                  return (
                    <article
                      key={inquiry.id}
                      className="bg-paper border border-[#17332A]/12 rounded-xl p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-[#17332A]/10">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.1em] px-2.5 py-1 rounded-md bg-[#EFECE6] text-[#17332A] border border-[#17332A]/12">
                              {inquiry.engagement_type}
                            </span>
                            <span className="text-xs font-mono text-[#5C5852] tabular-nums">
                              {dateLabel}
                            </span>
                          </div>

                          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#17332A] leading-snug">
                            {inquiry.full_name}
                            <span className="font-sans text-sm font-normal text-[#5C5852]">
                              {' '}
                              · {inquiry.organization}
                            </span>
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#5C5852]">
                            {isSafeEmail ? (
                              <a
                                href={`mailto:${inquiry.work_email}?subject=${encodeURIComponent(
                                  `Re: ${inquiry.engagement_type} — ${inquiry.organization}`
                                )}`}
                                className="inline-flex items-center gap-1.5 font-medium text-[#B55D35] hover:text-[#17332A] underline underline-offset-2 transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5 shrink-0" />
                                <span>{inquiry.work_email}</span>
                              </a>
                            ) : (
                              <span>{inquiry.work_email}</span>
                            )}
                            <span>
                              <strong className="font-semibold text-[#17332A]">
                                Timeline / Region:
                              </strong>{' '}
                              {inquiry.timeline_region || '—'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label
                            htmlFor={`consult-status-${inquiry.id}`}
                            className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C5852]"
                          >
                            Status
                          </label>
                          <select
                            id={`consult-status-${inquiry.id}`}
                            value={inquiry.status}
                            disabled={isUpdating}
                            onChange={(e) =>
                              void handleUpdateConsultationStatus(
                                inquiry.id,
                                e.target.value as ConsultationStatus
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#17332A]/25 disabled:opacity-60 ${statusToneClass}`}
                          >
                            {CONSULTATION_STATUSES.map((statusOpt) => (
                              <option
                                key={statusOpt}
                                value={statusOpt}
                                className="bg-white text-[#17332A]"
                              >
                                {statusOpt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5852] mb-1.5">
                          Mandate Overview
                        </p>
                        <p className="text-sm text-[#2B2B2B] leading-relaxed whitespace-pre-line">
                          {inquiry.mandate_overview}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        </main>
      </div>

      {/* Compact Modal: Log Amazon KDP / External Paperback Sale */}
      {isLogKdpModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsLogKdpModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#F7F4EE] border border-[#17332A]/20 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#17332A] text-[#F7F4EE] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C58B64]">
                  Amazon KDP / External Print Batch
                </p>
                <h3 className="font-serif text-xl font-medium text-[#F7F4EE]">
                  Log KDP / External Sale
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLogKdpModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#F7F4EE]/75 hover:text-[#F7F4EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogKdpSale} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17332A] mb-1">
                  Item / Publication
                </label>
                <input
                  type="text"
                  required
                  value={kdpSaleForm.itemTitle}
                  onChange={(e) =>
                    setKdpSaleForm((prev) => ({ ...prev, itemTitle: e.target.value }))
                  }
                  placeholder="Built With Them"
                  className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17332A] mb-1">
                  Buyer / Batch Note
                </label>
                <input
                  type="text"
                  required
                  value={kdpSaleForm.buyerName}
                  onChange={(e) =>
                    setKdpSaleForm((prev) => ({ ...prev, buyerName: e.target.value }))
                  }
                  placeholder="e.g. Amazon KDP US/UK Nov Payout Batch"
                  className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17332A] mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={kdpSaleForm.copies}
                    onChange={(e) =>
                      setKdpSaleForm((prev) => ({
                        ...prev,
                        copies: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17332A] mb-1">
                    Currency
                  </label>
                  <select
                    value={kdpSaleForm.currency}
                    onChange={(e) =>
                      setKdpSaleForm((prev) => ({
                        ...prev,
                        currency: e.target.value === 'NGN' ? 'NGN' : 'USD',
                      }))
                    }
                    className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="NGN">NGN (₦)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17332A] mb-1">
                    Revenue
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={kdpSaleForm.currency === 'USD' ? 0.01 : 100}
                    required
                    value={kdpSaleForm.amount}
                    onChange={(e) =>
                      setKdpSaleForm((prev) => ({
                        ...prev,
                        amount: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17332A] mb-1">
                  Sale / Payout Date
                </label>
                <input
                  type="date"
                  required
                  value={kdpSaleForm.date}
                  onChange={(e) =>
                    setKdpSaleForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-paper border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] tabular-nums"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsLogKdpModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-[#5C5852] hover:text-[#17332A] cursor-pointer"
                >
                  Cancel
                </button>
                <Button
                  type="submit"
                  tone="terracotta"
                  variant="primary"
                  size="sm"
                  disabled={isSubmittingKdpSale}
                >
                  {isSubmittingKdpSale ? 'Logging…' : 'Save KDP Sale'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
