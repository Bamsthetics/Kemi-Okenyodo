import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bold,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FileUp,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  KeyRound,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Quote,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { PublicationCoverThumbnail } from '../components/PublicationCoverThumbnail';
import { RichMarkdownContent } from '../components/RichMarkdownContent';
import { AdminTransaction, BookExperienceType } from '../data/adminData';
import {
  Publication,
  PublicationCategory,
  PublicationStatus,
  getPublicationSlug,
  slugifyTitle,
} from '../data/publicationsData';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  formatCurrencyPrice,
  getSiteSettings,
  getStoredOrders,
  getStoredResources,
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
} from '../utils/apiClient';

const ADMIN_TOKEN_SESSION_KEY = 'kemi_admin_password';

type AdminTab = 'sales' | 'resources' | 'leads' | 'settings';

interface EditorDraft {
  id: string;
  isNew: boolean;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  subtitle: string;
  category: PublicationCategory;
  year: string;
  publisher: string;
  readTime: string;
  excerpt: string;
  pullQuote: string;
  bodyMarkdown: string;
  coverImageUrl: string;
  pdfUrl: string;
  pdfFileName: string;
  featured: boolean;
  status: PublicationStatus;
  routeTo?: string;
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
    publisher: 'Partners West Africa Nigeria (PWAN)',
    readTime: '12 min read',
    excerpt: '',
    pullQuote: '',
    bodyMarkdown:
      '## Executive Summary\n\nEnter the opening analysis for this publication here.\n\n## Main Findings\n\n- Key institutional finding one\n- Key institutional finding two\n\n## Recommendations\n\nOutline actionable recommendations for justice and security sector stakeholders.',
    coverImageUrl: '',
    pdfUrl: '',
    pdfFileName: '',
    featured: false,
    status: 'Draft',
  };
}

function publicationToDraft(pub: Publication): EditorDraft {
  const fallbackMarkdown = pub.previewPages
    .map((p) => `## ${p.heading}\n\n${p.body}`)
    .join('\n\n');

  return {
    id: pub.id,
    isNew: false,
    title: pub.title,
    slug: getPublicationSlug(pub),
    slugManuallyEdited: true,
    subtitle: pub.subtitle || '',
    category: pub.category,
    year: pub.year,
    publisher: pub.institution,
    readTime: pub.readTime || '10 min read',
    excerpt: pub.abstract.length > 0 ? pub.abstract.join('\n\n') : pub.summary,
    pullQuote: pub.pullQuote || '',
    bodyMarkdown: pub.bodyMarkdown || fallbackMarkdown,
    coverImageUrl: pub.coverImageUrl || '',
    pdfUrl: pub.pdfUrl || '',
    pdfFileName:
      pub.pdfFileName || (pub.pdfUrl ? pub.pdfUrl.split('/').pop() || 'document.pdf' : ''),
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
  const rawBlocks = draft.bodyMarkdown.split(/^##\s+/m).filter((b) => b.trim());
  rawBlocks.forEach((block, idx) => {
    const [firstLine, ...rest] = block.split(/\r?\n/);
    const heading = firstLine?.trim() || `Section ${idx + 1}`;
    const body = rest.join('\n').trim() || excerptParas[0] || cleanTitle;
    sections.push({ pageNumber: `Section ${idx + 1}`, heading, body });
  });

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
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution: draft.publisher.trim() || 'Partners West Africa Nigeria (PWAN)',
    pages: draft.readTime.trim() || 'Full Text',
    readTime: draft.readTime.trim() || '10 min read',
    summary: excerptParas[0] || draft.subtitle.trim() || cleanTitle,
    abstract: excerptParas.length > 0 ? excerptParas : [cleanTitle],
    keyTakeaways: [],
    pullQuote: draft.pullQuote.trim() || undefined,
    bodyMarkdown: draft.bodyMarkdown.trim(),
    previewPages:
      sections.length > 0
        ? sections
        : [{ pageNumber: 'Section 1', heading: 'Overview', body: excerptParas[0] || cleanTitle }],
    coverImageUrl: draft.coverImageUrl.trim() || undefined,
    pdfUrl: draft.pdfUrl.trim() || undefined,
    pdfFileName: draft.pdfFileName.trim() || undefined,
    featured: draft.featured,
    status: overrideStatus ?? draft.status,
    routeTo: draft.routeTo,
  };
}

export const AdminPage: React.FC = () => {
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState<boolean>(true);

  const [activeTab, setActiveTab] = useState<AdminTab>('sales');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Tab 1: Sales & Orders
  const [transactions, setTransactions] = useState<AdminTransaction[]>(() => getStoredOrders());
  const [orderSearch, setOrderSearch] = useState('');
  const [experienceFilter, setExperienceFilter] = useState<'ALL' | BookExperienceType>('ALL');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [resettingOrderId, setResettingOrderId] = useState<string | null>(null);

  // Tab 2: Publications CMS
  const [resources, setResources] = useState<Publication[]>(() => getStoredResources());
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceCategoryFilter, setResourceCategoryFilter] = useState<'All' | PublicationCategory>(
    'All'
  );
  const [editorDraft, setEditorDraft] = useState<EditorDraft | null>(null);
  const [editorPreviewMode, setEditorPreviewMode] = useState<'write' | 'preview'>('write');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSavingResource, setIsSavingResource] = useState<boolean>(false);
  const [uploadingCover, setUploadingCover] = useState<boolean>(false);
  const [uploadingPdf, setUploadingPdf] = useState<boolean>(false);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const [pdfDragOver, setPdfDragOver] = useState(false);

  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  // Tab 3: Researcher Leads
  const [leads, setLeads] = useState<ResourceLead[]>([]);
  const [leadSearch, setLeadSearch] = useState('');

  // Tab 4: Pricing & Site Settings
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(() => getSiteSettings());
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);

  const showFeedback = useCallback((msg: string) => {
    setActionFeedback(msg);
    window.setTimeout(() => {
      setActionFeedback((prev) => (prev === msg ? null : prev));
    }, 3800);
  }, []);

  const authHeaders = useCallback(
    (token: string) => ({
      Authorization: `Bearer ${token}`,
    }),
    []
  );

  // Fetch dashboard (orders, leads, settings) + admin resources from Cloudflare D1
  const loadDashboardFromApi = useCallback(
    async (token: string): Promise<'ok' | 'unauthorized' | 'offline'> => {
      setIsSyncing(true);
      try {
        const dashRes = await fetch('/api/admin/dashboard', {
          headers: authHeaders(token),
        });

        // If running inside Vite local dev preview without Wrangler, /api/* serves index.html
        if (!(await isJsonResponse(dashRes))) {
          setBackendConnected(false);
          setIsSyncing(false);
          return 'offline';
        }

        if (dashRes.status === 401 || dashRes.status === 403 || dashRes.status === 503) {
          setBackendConnected(true);
          setIsSyncing(false);
          return 'unauthorized';
        }

        if (!dashRes.ok) {
          setIsSyncing(false);
          return 'offline';
        }

        const dashData = (await dashRes.json()) as {
          ok?: boolean;
          orders?: Record<string, unknown>[];
          leads?: ResourceLead[];
          settings?: Partial<D1PricingSettings>;
        };

        setBackendConnected(true);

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
          };
          setSettingsForm(nextSettings);
          saveSiteSettings(nextSettings);
        }

        // Also fetch all resources (published + draft) with Bearer token
        const resResponse = await fetch('/api/resources', {
          headers: authHeaders(token),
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
            const merged = [
              ...mapped,
              ...fallback.filter(
                (p) => !seenSlugs.has(getPublicationSlug(p)) && !seenIds.has(p.id)
              ),
            ];
            setResources(merged);
          }
        }

        setIsSyncing(false);
        return 'ok';
      } catch {
        setBackendConnected(false);
        setIsSyncing(false);
        return 'offline';
      }
    },
    [authHeaders]
  );

  // Auto-verify saved sessionStorage token on mount
  useEffect(() => {
    if (!adminToken) return;
    let active = true;
    setIsVerifyingAuth(true);
    void loadDashboardFromApi(adminToken).then((status) => {
      if (!active) return;
      if (status === 'ok') {
        setIsAuthenticated(true);
      } else {
        try {
          sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
        } catch {}
        setAdminToken('');
        setIsAuthenticated(false);
      }
      setIsVerifyingAuth(false);
    });
    return () => {
      active = false;
    };
  }, [adminToken, loadDashboardFromApi]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = passwordInput.trim();
    if (!candidate) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setAuthError(null);
    setIsVerifyingAuth(true);

    const status = await loadDashboardFromApi(candidate);
    setIsVerifyingAuth(false);

    if (status === 'ok') {
      try {
        sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, candidate);
      } catch {}
      setAdminToken(candidate);
      setIsAuthenticated(true);
      setPasswordInput('');
      return;
    }

    if (status === 'unauthorized') {
      setAuthError('Incorrect admin password or ADMIN_PASSWORD is not configured on Cloudflare Pages.');
      return;
    }

    setAuthError(
      'Unable to reach /api/admin/dashboard. Deploy to Cloudflare Pages (or run with wrangler pages dev) with DB, PUBLIC_BUCKET, and ADMIN_PASSWORD configured.'
    );
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
    } catch {}
    setAdminToken('');
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError(null);
    setEditorDraft(null);
  };

  // =========================================================================
  // Tab 1: Sales & Orders Computations & Actions
  // =========================================================================
  const salesMetrics = useMemo(() => {
    const ngnTotal = transactions
      .filter((t) => t.currency === 'NGN')
      .reduce((acc, t) => acc + t.amount, 0);
    const usdTotal = transactions
      .filter((t) => t.currency === 'USD')
      .reduce((acc, t) => acc + t.amount, 0);
    const digitalOrders = transactions.filter((t) => t.experience === 'Digital Experience');
    const paperbackOrders = transactions.filter((t) => t.experience === 'Paperback Experience');

    return {
      ngnTotal,
      usdTotal,
      digitalCount: digitalOrders.length,
      digitalCopies: digitalOrders.reduce((acc, t) => acc + t.copies, 0),
      paperbackCount: paperbackOrders.length,
      paperbackCopies: paperbackOrders.reduce((acc, t) => acc + t.copies, 0),
    };
  }, [transactions]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesExperience = experienceFilter === 'ALL' || tx.experience === experienceFilter;
      if (!matchesExperience) return false;
      if (!q) return true;
      return (
        tx.buyerName.toLowerCase().includes(q) ||
        tx.buyerEmail.toLowerCase().includes(q) ||
        tx.paystackRef.toLowerCase().includes(q) ||
        tx.experience.toLowerCase().includes(q) ||
        (tx.shippingAddress || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, orderSearch, experienceFilter]);

  const handleResetDownloads = async (tx: AdminTransaction) => {
    if (tx.experience !== 'Digital Experience') return;
    setResettingOrderId(tx.id);
    try {
      const res = await fetch('/api/admin/dashboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          action: 'reset_downloads',
          orderId: tx.id,
        }),
      });

      if (!res.ok) {
        showFeedback('Failed to reset download count on server.');
        setResettingOrderId(null);
        return;
      }

      const updated = transactions.map((item) =>
        item.id === tx.id ? { ...item, downloadsUsed: 0, status: 'Verified' as const } : item
      );
      setTransactions(updated);
      saveStoredOrders(updated);
      showFeedback(`Download counter reset to 0 / 5 for ${tx.buyerName}.`);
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
  // Tab 2: Publications CMS Actions (D1 + R2)
  // =========================================================================
  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();
    return resources.filter((pub) => {
      const matchesCat =
        resourceCategoryFilter === 'All' || pub.category === resourceCategoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        pub.institution.toLowerCase().includes(q) ||
        pub.year.includes(q) ||
        (pub.slug || '').toLowerCase().includes(q)
      );
    });
  }, [resources, resourceSearch, resourceCategoryFilter]);

  const handleOpenNewResource = () => {
    setEditorDraft(createBlankDraft());
    setEditorPreviewMode('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditResource = (pub: Publication) => {
    setEditorDraft(publicationToDraft(pub));
    setEditorPreviewMode('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteResource = async (id: string) => {
    const target = resources.find((r) => r.id === id);
    try {
      const res = await fetch(`/api/resources?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      });
      if (!res.ok) {
        showFeedback('Failed to delete publication from D1.');
        return;
      }

      const updated = resources.filter((r) => r.id !== id);
      setResources(updated);
      saveStoredResources(updated);
      setDeleteConfirmId(null);
      showFeedback(`Deleted "${target?.title || 'publication'}" from D1.`);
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

    setIsSavingResource(true);
    const nextPub = draftToPublication(editorDraft, overrideStatus);
    const payload = mapPublicationToD1Payload(nextPub);

    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        showFeedback(errData.error || 'Failed to save publication to D1.');
        setIsSavingResource(false);
        return;
      }

      const exists = resources.some((r) => r.id === nextPub.id);
      const updated = exists
        ? resources.map((r) => (r.id === nextPub.id ? nextPub : r))
        : [nextPub, ...resources];

      setResources(updated);
      saveStoredResources(updated);
      setEditorDraft(null);
      showFeedback(
        nextPub.status === 'Published'
          ? `Published "${nextPub.title}" to D1 and the live Resources Library.`
          : `Saved "${nextPub.title}" as Draft in D1.`
      );
    } catch {
      showFeedback('Network error while saving publication.');
    } finally {
      setIsSavingResource(false);
    }
  };

  const uploadBinaryToR2 = async (
    file: File,
    folder: 'covers' | 'pdfs'
  ): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: formData,
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      showFeedback(errBody.error || `Failed to upload ${folder === 'covers' ? 'cover image' : 'PDF'} to R2.`);
      return null;
    }

    const data = (await res.json()) as { url?: string };
    return data.url || null;
  };

  const handleCoverFile = async (file: File | undefined) => {
    if (!file || !editorDraft) return;
    if (!file.type.startsWith('image/')) {
      showFeedback('Please select a PNG, JPG, or WebP cover image.');
      return;
    }

    setUploadingCover(true);
    try {
      const uploadedUrl = await uploadBinaryToR2(file, 'covers');
      if (uploadedUrl) {
        setEditorDraft((prev) => (prev ? { ...prev, coverImageUrl: uploadedUrl } : prev));
        showFeedback(`Uploaded cover to R2: ${file.name}`);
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

    setUploadingPdf(true);
    try {
      const uploadedUrl = await uploadBinaryToR2(file, 'pdfs');
      if (uploadedUrl) {
        setEditorDraft((prev) =>
          prev ? { ...prev, pdfUrl: uploadedUrl, pdfFileName: file.name } : prev
        );
        showFeedback(`Uploaded PDF to R2: ${file.name}`);
      }
    } finally {
      setUploadingPdf(false);
    }
  };

  const applyMarkdownFormatting = (
    type: 'bold' | 'italic' | 'h2' | 'h3' | 'quote' | 'ul' | 'ol' | 'link'
  ) => {
    if (!editorDraft) return;
    const textarea = bodyTextareaRef.current;
    const current = editorDraft.bodyMarkdown;
    const start = textarea ? textarea.selectionStart : current.length;
    const end = textarea ? textarea.selectionEnd : current.length;
    const selected = current.slice(start, end);

    let insertion = '';
    switch (type) {
      case 'bold':
        insertion = `**${selected || 'bold text'}**`;
        break;
      case 'italic':
        insertion = `*${selected || 'italic text'}*`;
        break;
      case 'h2':
        insertion = `\n## ${selected || 'Section Heading'}\n`;
        break;
      case 'h3':
        insertion = `\n### ${selected || 'Subsection Heading'}\n`;
        break;
      case 'quote':
        insertion = `\n> ${selected || 'Key insight or institutional quote'}\n`;
        break;
      case 'ul':
        insertion = `\n- ${selected || 'First point\n- Second point'}\n`;
        break;
      case 'ol':
        insertion = `\n1. ${selected || 'First point\n2. Second point'}\n`;
        break;
      case 'link':
        insertion = `[${selected || 'Reference Link'}](https://kemiokenyodo.com)`;
        break;
    }

    const updatedText = current.slice(0, start) + insertion + current.slice(end);
    setEditorDraft((prev) => (prev ? { ...prev, bodyMarkdown: updatedText } : prev));

    window.requestAnimationFrame(() => {
      if (textarea) {
        textarea.focus();
        const nextPos = start + insertion.length;
        textarea.setSelectionRange(nextPos, nextPos);
      }
    });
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
  // Tab 4: Pricing & Site Settings Save (D1)
  // =========================================================================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          action: 'update_settings',
          settings: {
            digital_ngn: settingsForm.pricing.NGN.digital,
            paperback_ngn: settingsForm.pricing.NGN.paperback,
            digital_usd: settingsForm.pricing.USD.digital,
            paperback_usd: settingsForm.pricing.USD.paperback,
          },
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        showFeedback(errBody.error || 'Failed to save site_settings to D1.');
        setIsSavingSettings(false);
        return;
      }

      saveSiteSettings(settingsForm);
      showFeedback('Saved live NGN and USD pricing to D1 site_settings.');
    } catch {
      showFeedback('Network error while updating site_settings.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // =========================================================================
  // Render: Minimalist Editorial Login Gate
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="w-full max-w-md bg-[#EFECE6] border border-[#17332A]/15 rounded-xl overflow-hidden shadow-sm">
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
                Sign in with your admin password.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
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
        </main>
        <Footer />
      </div>
    );
  }

  // =========================================================================
  // Render: 4-Tab Unified Command Center
  // =========================================================================
  const navTabs: Array<{ id: AdminTab; label: string; count?: string; icon: React.ReactNode }> = [
    {
      id: 'sales',
      label: 'Sales & Orders',
      count: String(transactions.length),
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      id: 'resources',
      label: 'Publications CMS',
      count: String(resources.length),
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'leads',
      label: 'Researcher Leads',
      count: String(leads.length),
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Pricing & Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col">
      <Navbar />

      {/* Top Admin Command Header */}
      <div className="bg-[#17332A] text-[#F7F4EE] border-b border-[#F7F4EE]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C58B64] mb-1">
                Oluwakemi Okenyodo · Cloudflare D1 &amp; R2 Command Center
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F7F4EE]">
                {activeTab === 'sales' && 'Sales & Orders'}
                {activeTab === 'resources' &&
                  (editorDraft
                    ? editorDraft.isNew
                      ? 'New Publication'
                      : 'Edit Publication'
                    : 'Publications CMS')}
                {activeTab === 'leads' && 'Researcher Leads'}
                {activeTab === 'settings' && 'Pricing & Settings'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => void loadDashboardFromApi(adminToken)}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F4EE]/85 hover:text-[#F7F4EE] border border-[#F7F4EE]/20 px-3 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                Sync D1
              </button>
              <Link
                to="/resources"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F4EE]/85 hover:text-[#F7F4EE] border border-[#F7F4EE]/20 px-3 py-2 rounded-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Library
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F4EE] bg-[#F7F4EE]/10 hover:bg-[#F7F4EE]/20 px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* 4-Tab Horizontal Navigation Bar */}
          <nav
            aria-label="Admin sections"
            className="flex items-center gap-2 overflow-x-auto pt-1 -mb-6 pb-0"
          >
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'resources') setEditorDraft(null);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C58B64] text-[#F7F4EE]'
                      : 'border-transparent text-[#F7F4EE]/70 hover:text-[#F7F4EE]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        active ? 'text-[#C58B64]' : 'text-[#F7F4EE]/55'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Live Toast Feedback */}
      {actionFeedback && (
        <div className="bg-[#17332A]/95 border-b border-[#C58B64]/40 text-[#F7F4EE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 text-sm">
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
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {!backendConnected && (
          <div className="mb-6 bg-[#EFECE6] border border-[#B55D35]/40 rounded-lg px-4 py-3 text-xs text-[#17332A]">
            Cloudflare Pages Functions are not active on this origin. Deploy or run{' '}
            <code className="font-mono">wrangler pages dev</code> to connect live D1 and R2 bindings.
          </div>
        )}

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

              <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                  Paperback Experience Orders
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#B55D35] tabular-nums">
                  {salesMetrics.paperbackCount}
                </p>
                <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                  {salesMetrics.paperbackCopies} total copies
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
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

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search reference, buyer, email..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[#17332A]"
                />
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[880px]">
                  <thead>
                    <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-3.5 px-4">Reference</th>
                      <th className="py-3.5 px-4">Buyer Name &amp; Email</th>
                      <th className="py-3.5 px-4">Experience</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Downloads</th>
                      <th className="py-3.5 px-4">Shipping Address</th>
                      <th className="py-3.5 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#17332A]/10 text-sm">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-[#5C5852] text-sm">
                          No orders found in D1 matching this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((tx) => {
                        const isDigital = tx.experience === 'Digital Experience';
                        const atLimit = isDigital && tx.downloadsUsed >= 5;
                        const isResetting = resettingOrderId === tx.id;
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-[#EFECE6]/45 transition-colors align-top"
                          >
                            <td className="py-4 px-4">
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

                            <td className="py-4 px-4">
                              <p className="font-medium text-[#17332A]">{tx.buyerName}</p>
                              <p className="text-xs text-[#5C5852] mt-0.5">{tx.buyerEmail}</p>
                            </td>

                            <td className="py-4 px-4">
                              <p
                                className={`text-xs font-semibold ${
                                  isDigital ? 'text-[#17332A]' : 'text-[#B55D35]'
                                }`}
                              >
                                {tx.experience}
                              </p>
                              {tx.copies > 1 && (
                                <p className="text-[11px] text-[#5C5852] mt-0.5 tabular-nums">
                                  {tx.copies} copies
                                </p>
                              )}
                            </td>

                            <td className="py-4 px-4 font-semibold text-[#17332A] tabular-nums">
                              {formatCurrencyPrice(tx.amount, tx.currency)}
                            </td>

                            <td className="py-4 px-4">
                              {isDigital ? (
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

                            <td className="py-4 px-4 max-w-[220px]">
                              {isDigital ? (
                                <span className="text-xs text-[#5C5852]">Digital delivery</span>
                              ) : (
                                <p className="text-xs text-[#17332A] leading-relaxed">
                                  {tx.shippingAddress || 'Pending address'}
                                </p>
                              )}
                            </td>

                            <td className="py-4 px-4 text-xs text-[#5C5852] tabular-nums whitespace-nowrap">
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

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={resourceSearch}
                    onChange={(e) => setResourceSearch(e.target.value)}
                    placeholder="Search publications..."
                    className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[#17332A]"
                  />
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleOpenNewResource}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  New Publication
                </Button>
              </div>
            </div>

            <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-3.5 px-4">Publication</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Year</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">PDF</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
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
                        const slug = getPublicationSlug(pub);
                        const isPublished = (pub.status ?? 'Published') === 'Published';
                        const isConfirming = deleteConfirmId === pub.id;
                        return (
                          <tr
                            key={pub.id}
                            className="hover:bg-[#EFECE6]/45 transition-colors align-middle"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-start gap-3.5">
                                <PublicationCoverThumbnail publication={pub} size="xs" />
                                <div className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => handleEditResource(pub)}
                                    className="text-left font-serif text-base font-semibold text-[#17332A] hover:text-[#B55D35] transition-colors line-clamp-2 cursor-pointer"
                                  >
                                    {pub.title}
                                  </button>
                                  <p className="text-[11px] font-mono text-[#5C5852] mt-0.5 truncate max-w-sm">
                                    /resources/{slug}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-xs font-medium text-[#17332A]">
                              {pub.category}
                            </td>

                            <td className="py-3.5 px-4 text-xs font-semibold text-[#17332A] tabular-nums">
                              {pub.year}
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  isPublished
                                    ? 'bg-[#17332A]/10 text-[#17332A]'
                                    : 'bg-[#B55D35]/15 text-[#B55D35]'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isPublished ? 'bg-[#17332A]' : 'bg-[#B55D35]'
                                  }`}
                                />
                                {isPublished ? 'Published' : 'Draft'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              {pub.pdfUrl ? (
                                <a
                                  href={pub.pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFECE6] border border-ochre/40 text-[11px] font-semibold text-[#17332A] hover:border-[#B55D35]"
                                >
                                  <FileText className="w-3 h-3 text-[#B55D35]" />
                                  PDF
                                </a>
                              ) : (
                                <span className="text-xs text-[#5C5852]/70">—</span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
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
                                  <Link
                                    to={`/resources/${slug}`}
                                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#17332A]/15 bg-[#F7F4EE] text-xs text-[#5C5852] hover:text-[#17332A]"
                                    title="View live page"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </Link>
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
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setEditorDraft(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] hover:text-[#B55D35] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to All Publications
              </button>
              <span className="text-xs font-mono text-[#5C5852]">ID: {editorDraft.id}</span>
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
                      Excerpt / Abstract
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
                      placeholder="Summary and abstract shown on the Resources Library card and Reader overview..."
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] leading-relaxed focus:outline-none focus:border-[#17332A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-pullquote"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                    >
                      Editorial Pull Quote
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
                      placeholder="Standout sentence styled with burnt terracotta quotation marks."
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg font-serif italic text-base text-[#17332A] focus:outline-none focus:border-[#17332A]"
                    />
                  </div>
                </div>

                {/* Rich Text / Markdown Content Editor */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
                  <div className="bg-[#EFECE6] border-b border-[#17332A]/12 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('bold')}
                        title="Bold"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Bold className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('italic')}
                        title="Italic"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Italic className="w-4 h-4" />
                      </button>
                      <span className="w-px h-4 bg-[#17332A]/15 mx-1" />
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('h2')}
                        title="Heading 2"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Heading2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('h3')}
                        title="Heading 3"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Heading3 className="w-4 h-4" />
                      </button>
                      <span className="w-px h-4 bg-[#17332A]/15 mx-1" />
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('quote')}
                        title="Blockquote"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Quote className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('ul')}
                        title="Bullet List"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <List className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('ol')}
                        title="Numbered List"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <ListOrdered className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMarkdownFormatting('link')}
                        title="Link"
                        className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                      >
                        <Link2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="inline-flex rounded-lg border border-[#17332A]/15 bg-[#F7F4EE] p-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setEditorPreviewMode('write')}
                        className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                          editorPreviewMode === 'write'
                            ? 'bg-[#17332A] text-[#F7F4EE]'
                            : 'text-[#5C5852] hover:text-[#17332A]'
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorPreviewMode('preview')}
                        className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                          editorPreviewMode === 'preview'
                            ? 'bg-[#17332A] text-[#F7F4EE]'
                            : 'text-[#5C5852] hover:text-[#17332A]'
                        }`}
                      >
                        Preview
                      </button>
                    </div>
                  </div>

                  {editorPreviewMode === 'write' ? (
                    <div className="p-4">
                      <textarea
                        ref={bodyTextareaRef}
                        rows={16}
                        value={editorDraft.bodyMarkdown}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, bodyMarkdown: e.target.value } : prev
                          )
                        }
                        placeholder="Write Markdown body content. Use ## Heading for sections to populate the reader outline."
                        className="w-full px-3.5 py-3 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg font-mono text-[13px] leading-relaxed text-[#17332A] focus:outline-none focus:border-[#17332A]"
                      />
                    </div>
                  ) : (
                    <div className="p-6 sm:p-8 bg-[#F7F4EE]/60 min-h-[340px]">
                      <RichMarkdownContent
                        markdown={editorDraft.bodyMarkdown || '*No content written yet.*'}
                        proseSizeClass="text-sm sm:text-base leading-[1.75]"
                      />
                    </div>
                  )}
                </div>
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
                      {isSavingResource ? 'Saving to D1…' : 'Save & Publish'}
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
                        Publication Year
                      </label>
                      <input
                        type="text"
                        value={editorDraft.year}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, year: e.target.value } : prev
                          )
                        }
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

                {/* Cover Image Uploader (R2 folder=covers) */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                  <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                    Cover Image (R2)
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
                          {uploadingCover ? 'Uploading to R2…' : 'Upload Cover Image'}
                        </p>
                        <p className="text-[10px] text-[#5C5852]">POST /api/upload · covers/</p>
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

                {/* Downloadable PDF Uploader (R2 folder=pdfs) */}
                <div className="bg-paper border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                  <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                    Downloadable PDF (R2)
                  </h2>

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
                      {uploadingPdf ? 'Uploading PDF to R2…' : 'Drop PDF or click to upload'}
                    </p>
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      Uploads to assets.kemiokenyodo.com/pdfs/
                    </p>
                  </div>

                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => void handlePdfFile(e.target.files?.[0])}
                  />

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
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search reader email or resource slug..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                />
              </div>

              <button
                type="button"
                onClick={handleExportLeadsCsv}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#17332A] text-[#F7F4EE] text-xs font-semibold hover:bg-forest-hover transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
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
        {/* TAB 4: PRICING & SETTINGS (site_settings)                        */}
        {/* ================================================================ */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
            <div className="bg-paper border border-[#17332A]/12 rounded-xl p-6 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B55D35] mb-1">
                  Automatic Geolocation Pricing · D1 site_settings
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#17332A]">
                  Built With Them — Regional Experience Pricing
                </h2>
                <p className="text-sm text-[#5C5852] mt-1">
                  African visitors automatically see Naira (₦) prices; international visitors outside
                  Africa automatically see US Dollar ($) prices.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Africa / NGN */}
                <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#17332A]/10 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A]">
                      Africa Region (NGN ₦)
                    </span>
                    <span className="font-serif text-xl font-semibold text-[#17332A]">₦</span>
                  </div>

                  <div>
                    <label
                      htmlFor="digital_ngn"
                      className="block text-xs font-semibold text-[#17332A] mb-1.5"
                    >
                      Digital Experience (NGN)
                    </label>
                    <input
                      id="digital_ngn"
                      type="number"
                      min={0}
                      step={100}
                      value={settingsForm.pricing.NGN.digital}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            NGN: {
                              ...prev.pricing.NGN,
                              digital: Number(e.target.value) || 0,
                            },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#5C5852]">
                      Preview:{' '}
                      <strong className="text-[#17332A]">
                        {formatCurrencyPrice(settingsForm.pricing.NGN.digital, 'NGN')}
                      </strong>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="paperback_ngn"
                      className="block text-xs font-semibold text-[#17332A] mb-1.5"
                    >
                      Paperback Experience (NGN)
                    </label>
                    <input
                      id="paperback_ngn"
                      type="number"
                      min={0}
                      step={100}
                      value={settingsForm.pricing.NGN.paperback}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            NGN: {
                              ...prev.pricing.NGN,
                              paperback: Number(e.target.value) || 0,
                            },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#5C5852]">
                      Preview:{' '}
                      <strong className="text-[#17332A]">
                        {formatCurrencyPrice(settingsForm.pricing.NGN.paperback, 'NGN')}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* International / USD */}
                <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#17332A]/10 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A]">
                      International (USD $)
                    </span>
                    <span className="font-serif text-xl font-semibold text-[#17332A]">$</span>
                  </div>

                  <div>
                    <label
                      htmlFor="digital_usd"
                      className="block text-xs font-semibold text-[#17332A] mb-1.5"
                    >
                      Digital Experience (USD)
                    </label>
                    <input
                      id="digital_usd"
                      type="number"
                      min={0}
                      step={0.01}
                      value={settingsForm.pricing.USD.digital}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            USD: {
                              ...prev.pricing.USD,
                              digital: Number(e.target.value) || 0,
                            },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#5C5852]">
                      Preview:{' '}
                      <strong className="text-[#17332A]">
                        {formatCurrencyPrice(settingsForm.pricing.USD.digital, 'USD')}
                      </strong>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="paperback_usd"
                      className="block text-xs font-semibold text-[#17332A] mb-1.5"
                    >
                      Paperback Experience (USD)
                    </label>
                    <input
                      id="paperback_usd"
                      type="number"
                      min={0}
                      step={0.01}
                      value={settingsForm.pricing.USD.paperback}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            USD: {
                              ...prev.pricing.USD,
                              paperback: Number(e.target.value) || 0,
                            },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums"
                    />
                    <p className="mt-1 text-[11px] text-[#5C5852]">
                      Preview:{' '}
                      <strong className="text-[#17332A]">
                        {formatCurrencyPrice(settingsForm.pricing.USD.paperback, 'USD')}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" size="md" disabled={isSavingSettings}>
                  {isSavingSettings ? 'Saving to D1…' : 'Save Live Pricing'}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>

      <Footer />
    </div>
  );
};
