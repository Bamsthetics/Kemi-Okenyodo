import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bold,
  BookOpen,
  Check,
  Copy,
  Database,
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
  Lock,
  LogOut,
  Pencil,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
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

const ADMIN_SESSION_KEY = 'kemi_admin_unlocked';
const DEMO_PASSCODE = 'kemi-admin-2026';

type AdminTab = 'sales' | 'resources' | 'settings';

interface EditorDraft {
  id: string;
  isNew: boolean;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  subtitle: string;
  category: PublicationCategory;
  formatLabel: string;
  year: string;
  author: string;
  institution: string;
  pages: string;
  readTime: string;
  summary: string;
  abstractText: string;
  keyTakeaways: string[];
  pullQuote: string;
  bodyMarkdown: string;
  referencesText: string;
  coverImageUrl: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfFileSize: string;
  status: PublicationStatus;
  routeTo?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
    formatLabel: 'Research Paper',
    year: String(new Date().getFullYear()),
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution: 'Rule of Law and Empowerment Initiative (PWAN)',
    pages: '18 pages',
    readTime: '12 min read',
    summary: '',
    abstractText: '',
    keyTakeaways: [''],
    pullQuote: '',
    bodyMarkdown:
      '## Executive Summary\n\nEnter the opening analysis for this publication here.\n\n## Main Findings\n\n- Key institutional finding one\n- Key institutional finding two\n\n## Recommendations\n\nOutline actionable recommendations for justice and security sector stakeholders.',
    referencesText: '',
    coverImageUrl: '',
    pdfUrl: '',
    pdfFileName: '',
    pdfFileSize: '',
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
    formatLabel: pub.formatLabel,
    year: pub.year,
    author: pub.author,
    institution: pub.institution,
    pages: pub.pages,
    readTime: pub.readTime || '10 min read',
    summary: pub.summary,
    abstractText: pub.abstract.join('\n\n'),
    keyTakeaways: pub.keyTakeaways.length > 0 ? [...pub.keyTakeaways] : [''],
    pullQuote: pub.pullQuote || '',
    bodyMarkdown: pub.bodyMarkdown || fallbackMarkdown,
    referencesText: (pub.references || []).join('\n'),
    coverImageUrl: pub.coverImageUrl || '',
    pdfUrl: pub.pdfUrl || '',
    pdfFileName: pub.pdfFileName || '',
    pdfFileSize: pub.pdfFileSize || '',
    status: pub.status ?? 'Published',
    routeTo: pub.routeTo,
  };
}

function draftToPublication(draft: EditorDraft, overrideStatus?: PublicationStatus): Publication {
  const cleanTitle = draft.title.trim() || 'Untitled Publication';
  const cleanSlug = slugifyTitle(draft.slug || cleanTitle) || draft.id;
  const abstractParas = draft.abstractText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const takeaways = draft.keyTakeaways.map((t) => t.trim()).filter(Boolean);
  const refs = draft.referencesText
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);

  // Derive previewPages from markdown headings for backward compatibility
  const sections: { pageNumber: string; heading: string; body: string }[] = [];
  const rawBlocks = draft.bodyMarkdown.split(/^##\s+/m).filter((b) => b.trim());
  rawBlocks.forEach((block, idx) => {
    const [firstLine, ...rest] = block.split(/\r?\n/);
    const heading = firstLine?.trim() || `Section ${idx + 1}`;
    const body = rest.join('\n').trim() || draft.summary;
    sections.push({
      pageNumber: `Section ${idx + 1}`,
      heading,
      body,
    });
  });

  return {
    id: draft.id,
    slug: cleanSlug,
    title: cleanTitle,
    subtitle: draft.subtitle.trim() || undefined,
    category: draft.category,
    formatLabel: draft.formatLabel.trim() || 'Research Paper',
    year: draft.year.trim() || String(new Date().getFullYear()),
    author: draft.author.trim() || "Oluwakemi ('Kemi) Okenyodo",
    institution: draft.institution.trim() || 'Independent Research',
    pages: draft.pages.trim() || 'Full Text',
    readTime: draft.readTime.trim() || '10 min read',
    summary: draft.summary.trim() || abstractParas[0] || cleanTitle,
    abstract: abstractParas.length > 0 ? abstractParas : [draft.summary.trim() || cleanTitle],
    keyTakeaways: takeaways.length > 0 ? takeaways : ['Key insights available in the full text.'],
    pullQuote: draft.pullQuote.trim() || undefined,
    bodyMarkdown: draft.bodyMarkdown.trim(),
    previewPages:
      sections.length > 0
        ? sections
        : [{ pageNumber: 'Section 1', heading: 'Overview', body: draft.summary.trim() || cleanTitle }],
    references: refs.length > 0 ? refs : undefined,
    coverImageUrl: draft.coverImageUrl.trim() || undefined,
    pdfUrl: draft.pdfUrl.trim() || undefined,
    pdfFileName: draft.pdfFileName.trim() || undefined,
    pdfFileSize: draft.pdfFileSize.trim() || undefined,
    status: overrideStatus ?? draft.status,
    routeTo: draft.routeTo,
  };
}

export const AdminPage: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('sales');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Tab 1: Sales & Orders State
  const [transactions, setTransactions] = useState<AdminTransaction[]>(() => getStoredOrders());
  const [orderSearch, setOrderSearch] = useState('');
  const [experienceFilter, setExperienceFilter] = useState<'ALL' | BookExperienceType>('ALL');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  // Tab 2: Publications & Resources CMS State
  const [resources, setResources] = useState<Publication[]>(() => getStoredResources());
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceCategoryFilter, setResourceCategoryFilter] = useState<'All' | PublicationCategory>('All');
  const [editorDraft, setEditorDraft] = useState<EditorDraft | null>(null);
  const [editorPreviewMode, setEditorPreviewMode] = useState<'write' | 'preview'>('write');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const [pdfDragOver, setPdfDragOver] = useState(false);

  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  // Tab 3: Pricing & Site Settings State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(() => getSiteSettings());

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    window.setTimeout(() => {
      setActionFeedback((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === DEMO_PASSCODE) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {}
      setIsAuthenticated(true);
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('Incorrect access passcode. Use the demo passcode below to sign in.');
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError(null);
  };

  // =========================================================================
  // Tab 1: Sales & Orders Computations & Handlers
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

    const digitalCopies = digitalOrders.reduce((acc, t) => acc + t.copies, 0);
    const paperbackCopies = paperbackOrders.reduce((acc, t) => acc + t.copies, 0);

    const activeDownloads = digitalOrders.reduce((acc, t) => acc + t.downloadsUsed, 0);
    const limitReachedCount = digitalOrders.filter((t) => t.downloadsUsed >= t.downloadLimit).length;

    return {
      ngnTotal,
      usdTotal,
      digitalCount: digitalOrders.length,
      digitalCopies,
      paperbackCount: paperbackOrders.length,
      paperbackCopies,
      activeDownloads,
      limitReachedCount,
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

  const handleResetDownloadLimit = (txId: string) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target || target.experience !== 'Digital Experience') return;

    const updated = transactions.map((tx) =>
      tx.id === txId
        ? {
            ...tx,
            downloadsUsed: 0,
            status: 'Verified' as const,
          }
        : tx
    );
    setTransactions(updated);
    saveStoredOrders(updated);
    showFeedback(`Download counter reset to 0 / ${target.downloadLimit} for ${target.buyerName}.`);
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

  const handleExportCsv = () => {
    const headers = [
      'Buyer Name',
      'Email',
      'Experience',
      'Copies',
      'Currency',
      'Amount',
      'Downloads Used',
      'Download Limit',
      'Shipping Address',
      'Reference',
      'Date',
    ];
    const rows = filteredOrders.map((tx) => [
      `"${tx.buyerName.replace(/"/g, '""')}"`,
      tx.buyerEmail,
      `"${tx.experience}"`,
      String(tx.copies),
      tx.currency,
      String(tx.amount),
      tx.experience === 'Digital Experience' ? String(tx.downloadsUsed) : 'N/A',
      tx.experience === 'Digital Experience' ? String(tx.downloadLimit) : 'N/A',
      `"${(tx.shippingAddress || 'Digital delivery').replace(/"/g, '""')}"`,
      tx.paystackRef,
      tx.date,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `built-with-them-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showFeedback(`Exported ${filteredOrders.length} order records to CSV.`);
  };

  // =========================================================================
  // Tab 2: Publications & Resources CMS Handlers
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

  const handleDeleteResource = (id: string) => {
    const target = resources.find((r) => r.id === id);
    const updated = resources.filter((r) => r.id !== id);
    setResources(updated);
    saveStoredResources(updated);
    setDeleteConfirmId(null);
    showFeedback(`Removed "${target?.title || 'resource'}" from the library.`);
  };

  const handleSaveResource = (overrideStatus?: PublicationStatus) => {
    if (!editorDraft) return;
    if (!editorDraft.title.trim()) {
      showFeedback('Please enter a title before saving this resource.');
      return;
    }

    const nextPub = draftToPublication(editorDraft, overrideStatus);
    const exists = resources.some((r) => r.id === nextPub.id);
    const updated = exists
      ? resources.map((r) => (r.id === nextPub.id ? nextPub : r))
      : [nextPub, ...resources];

    setResources(updated);
    saveStoredResources(updated);
    setEditorDraft(null);
    showFeedback(
      nextPub.status === 'Published'
        ? `Published "${nextPub.title}" to the live Resources Library.`
        : `Saved "${nextPub.title}" as Draft.`
    );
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
    let cursorOffset = 0;

    switch (type) {
      case 'bold': {
        const inner = selected || 'bold text';
        insertion = `**${inner}**`;
        cursorOffset = insertion.length;
        break;
      }
      case 'italic': {
        const inner = selected || 'italic text';
        insertion = `*${inner}*`;
        cursorOffset = insertion.length;
        break;
      }
      case 'h2': {
        const inner = selected || 'Section Heading';
        insertion = `\n## ${inner}\n`;
        cursorOffset = insertion.length;
        break;
      }
      case 'h3': {
        const inner = selected || 'Subsection Heading';
        insertion = `\n### ${inner}\n`;
        cursorOffset = insertion.length;
        break;
      }
      case 'quote': {
        const inner = selected || 'Key insight or institutional quote';
        insertion = `\n> ${inner}\n`;
        cursorOffset = insertion.length;
        break;
      }
      case 'ul': {
        const inner = selected || 'First bullet point\n- Second bullet point';
        insertion = `\n- ${inner}\n`;
        cursorOffset = insertion.length;
        break;
      }
      case 'ol': {
        const inner = selected || 'First numbered point\n2. Second numbered point';
        insertion = `\n1. ${inner}\n`;
        cursorOffset = insertion.length;
        break;
      }
      case 'link': {
        const inner = selected || 'Reference Link';
        insertion = `[${inner}](https://kemiokenyodo.com)`;
        cursorOffset = insertion.length;
        break;
      }
    }

    const updatedText = current.slice(0, start) + insertion + current.slice(end);
    setEditorDraft((prev) => (prev ? { ...prev, bodyMarkdown: updatedText } : prev));

    window.requestAnimationFrame(() => {
      if (textarea) {
        textarea.focus();
        const nextPos = start + cursorOffset;
        textarea.setSelectionRange(nextPos, nextPos);
      }
    });
  };

  const handleCoverFile = (file: File | undefined) => {
    if (!file || !editorDraft) return;
    if (!file.type.startsWith('image/')) {
      showFeedback('Please upload a PNG, JPG, or WebP cover image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setEditorDraft((prev) => (prev ? { ...prev, coverImageUrl: result } : prev));
        showFeedback(`Loaded cover thumbnail "${file.name}".`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePdfFile = (file: File | undefined) => {
    if (!file || !editorDraft) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showFeedback('Please select a valid PDF document (.pdf).');
      return;
    }

    const formattedSize = formatBytes(file.size);
    if (file.size > 3.5 * 1024 * 1024) {
      // Too large for localStorage DataURL: attach metadata and notify user about Cloudflare R2 URL option
      setEditorDraft((prev) =>
        prev
          ? {
              ...prev,
              pdfFileName: file.name,
              pdfFileSize: formattedSize,
              pdfUrl: URL.createObjectURL(file),
            }
          : prev
      );
      showFeedback(
        `Attached "${file.name}" (${formattedSize}) for this session. For permanent files > 3.5 MB, connect Cloudflare R2.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setEditorDraft((prev) =>
          prev
            ? {
                ...prev,
                pdfUrl: result,
                pdfFileName: file.name,
                pdfFileSize: formattedSize,
              }
            : prev
        );
        showFeedback(`Attached PDF "${file.name}" (${formattedSize}).`);
      }
    };
    reader.readAsDataURL(file);
  };

  // =========================================================================
  // Tab 3: Pricing & Site Settings Handlers
  // =========================================================================
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSiteSettings(settingsForm);
    showFeedback(
      'Pricing and site settings saved. Live prices on /builtwiththem have been updated.'
    );
  };

  const handleResetSettings = () => {
    setSettingsForm(DEFAULT_SITE_SETTINGS);
    saveSiteSettings(DEFAULT_SITE_SETTINGS);
    showFeedback('Restored default NGN/USD pricing and official contact emails.');
  };

  // =========================================================================
  // Render: Password Login Gate
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="w-full max-w-md bg-[#EFECE6] border border-[#17332A]/15 rounded-xl p-8 sm:p-10 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-[#17332A] text-[#F7F4EE] flex items-center justify-center mb-6">
              <Lock className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B55D35] mb-2">
              Protected Workspace
            </p>
            <h1 className="font-serif text-3xl text-[#17332A] font-medium mb-2">
              Admin &amp; Publishing Portal
            </h1>
            <p className="text-sm text-[#5C5852] leading-relaxed mb-6">
              Sign in to manage <em>Built With Them</em> orders, publish research papers to the
              Resources Library, and configure regional pricing.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#17332A] mb-2"
                >
                  Admin Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-passcode"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter passcode"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-3 bg-[#F7F4EE] border border-[#17332A]/20 rounded-lg text-sm text-[#17332A] placeholder:text-[#5C5852]/60 focus:outline-none focus:border-[#17332A]"
                  />
                </div>
              </div>

              {authError && (
                <p className="text-xs text-[#B55D35] font-medium">{authError}</p>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Unlock Admin Dashboard
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#17332A]/12 flex items-center justify-between text-xs text-[#5C5852]">
              <span>Demo passcode:</span>
              <button
                type="button"
                onClick={() => setPasswordInput(DEMO_PASSCODE)}
                className="font-mono font-semibold text-[#17332A] underline decoration-[#B55D35] underline-offset-4 hover:text-[#B55D35] transition-colors cursor-pointer"
              >
                {DEMO_PASSCODE}
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // =========================================================================
  // Render: Unified Admin & CMS Dashboard
  // =========================================================================
  const navItems: { id: AdminTab; label: string; count?: string; icon: React.ReactNode }[] = [
    {
      id: 'sales',
      label: 'Sales & Orders',
      count: String(transactions.length),
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      id: 'resources',
      label: 'Publications & CMS',
      count: String(resources.length),
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Pricing & Site Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-charcoal font-sans flex flex-col">
      <Navbar />

      {/* Top Admin Header Strip */}
      <div className="bg-[#17332A] text-[#F7F4EE] border-b border-[#F7F4EE]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C58B64] mb-1">
              Oluwakemi Okenyodo · Unified Operations &amp; CMS
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F7F4EE]">
              {activeTab === 'sales' && 'Sales & Orders Tracker'}
              {activeTab === 'resources' &&
                (editorDraft
                  ? editorDraft.isNew
                    ? 'Add New Resource'
                    : 'Edit Publication'
                  : 'Publications & Resources Library')}
              {activeTab === 'settings' && 'Regional Pricing & Site Settings'}
            </h1>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <Link
              to="/resources"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F4EE]/85 hover:text-[#F7F4EE] border border-[#F7F4EE]/20 px-3.5 py-2 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Library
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

      {/* Main Workspace: Sidebar + Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden overflow-x-auto gap-2 pb-4 mb-6 border-b border-[#17332A]/12">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'resources') setEditorDraft(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#17332A] text-[#F7F4EE]'
                    : 'bg-[#EFECE6] text-[#17332A] hover:bg-[#17332A]/10'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.count && (
                  <span className="text-xs opacity-75 tabular-nums">({item.count})</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-5">
            <nav className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-2.5 space-y-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'resources') setEditorDraft(null);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#17332A] text-[#F7F4EE]'
                        : 'text-[#17332A] hover:bg-[#F7F4EE]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.count && (
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          isActive ? 'text-[#C58B64]' : 'text-[#5C5852]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Summary Card */}
            <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 space-y-3 text-xs text-[#5C5852]">
              <p className="font-semibold uppercase tracking-[0.14em] text-[#17332A]">
                Publishing Sync
              </p>
              <p className="leading-relaxed">
                Changes saved in <strong>Publications &amp; CMS</strong> and{' '}
                <strong>Pricing &amp; Site Settings</strong> propagate immediately to{' '}
                <Link to="/resources" className="text-[#17332A] underline underline-offset-2">
                  /resources
                </Link>{' '}
                and{' '}
                <Link to="/builtwiththem" className="text-[#17332A] underline underline-offset-2">
                  /builtwiththem
                </Link>
                .
              </p>
              <div className="pt-2 border-t border-[#17332A]/10 space-y-1">
                <div className="flex justify-between">
                  <span>Published Works</span>
                  <span className="font-semibold text-[#17332A] tabular-nums">
                    {resources.filter((r) => (r.status ?? 'Published') === 'Published').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Drafts</span>
                  <span className="font-semibold text-[#B55D35] tabular-nums">
                    {resources.filter((r) => r.status === 'Draft').length}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Tab Content Column */}
          <div className="lg:col-span-9 min-w-0">
            {/* ============================================================== */}
            {/* TAB 1: SALES & ORDERS TRACKER                                  */}
            {/* ============================================================== */}
            {activeTab === 'sales' && (
              <div className="space-y-6">
                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                      Total Revenue
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                      {formatCurrencyPrice(salesMetrics.ngnTotal, 'NGN')}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#B55D35] tabular-nums">
                      + {formatCurrencyPrice(salesMetrics.usdTotal, 'USD')} USD
                    </p>
                  </div>

                  <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                      Digital Experience Sales
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                      {salesMetrics.digitalCount} orders
                    </p>
                    <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                      {salesMetrics.digitalCopies} digital copies fulfilled
                    </p>
                  </div>

                  <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                      Paperback Experience Sales
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                      {salesMetrics.paperbackCount} orders
                    </p>
                    <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                      {salesMetrics.paperbackCopies} print copies shipped
                    </p>
                  </div>

                  <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                      Active Downloads
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-[#17332A] tabular-nums">
                      {salesMetrics.activeDownloads}
                    </p>
                    <p className="mt-1 text-xs text-[#5C5852] tabular-nums">
                      {salesMetrics.limitReachedCount} order
                      {salesMetrics.limitReachedCount === 1 ? '' : 's'} at 5/5 limit
                    </p>
                  </div>
                </div>

                {/* Filter & Search Toolbar */}
                <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['ALL', 'Digital Experience', 'Paperback Experience'] as const).map(
                      (option) => {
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
                            {option === 'ALL' ? 'All Experiences' : option}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search buyer, email, ref..."
                        className="w-full pl-9 pr-3 py-2 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A] placeholder:text-[#5C5852]/70 focus:outline-none focus:border-[#17332A]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#17332A]/20 bg-[#F7F4EE] text-xs font-semibold text-[#17332A] hover:bg-[#17332A] hover:text-[#F7F4EE] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>
                </div>

                {/* Orders Table */}
                <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[820px]">
                      <thead>
                        <tr className="bg-[#EFECE6] border-b border-[#17332A]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
                          <th className="py-3.5 px-4">Buyer</th>
                          <th className="py-3.5 px-4">Experience</th>
                          <th className="py-3.5 px-4">Currency / Amount</th>
                          <th className="py-3.5 px-4">Download Counter</th>
                          <th className="py-3.5 px-4">Shipping Address</th>
                          <th className="py-3.5 px-4">Ref &amp; Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#17332A]/10 text-sm">
                        {filteredOrders.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-[#5C5852] text-sm">
                              No orders match your current filter.
                            </td>
                          </tr>
                        ) : (
                          filteredOrders.map((tx) => {
                            const isDigital = tx.experience === 'Digital Experience';
                            const atLimit = isDigital && tx.downloadsUsed >= tx.downloadLimit;
                            return (
                              <tr
                                key={tx.id}
                                className="hover:bg-[#EFECE6]/45 transition-colors align-top"
                              >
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
                                  <p className="text-[11px] text-[#5C5852] mt-0.5 tabular-nums">
                                    {tx.copies} {tx.copies === 1 ? 'copy' : 'copies'}
                                  </p>
                                </td>

                                <td className="py-4 px-4 tabular-nums">
                                  <p className="font-semibold text-[#17332A]">
                                    {formatCurrencyPrice(tx.amount, tx.currency)}
                                  </p>
                                  <p className="text-[11px] text-[#5C5852] mt-0.5">
                                    {tx.currency === 'NGN' ? '₦ NGN' : '$ USD'}
                                  </p>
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
                                          {tx.downloadsUsed} / {tx.downloadLimit}
                                        </span>
                                        {atLimit && (
                                          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B55D35]">
                                            Limit Reached
                                          </span>
                                        )}
                                      </div>
                                      <div className="w-24 h-1.5 bg-[#17332A]/12 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full transition-all ${
                                            atLimit ? 'bg-[#B55D35]' : 'bg-[#17332A]'
                                          }`}
                                          style={{
                                            width: `${Math.min(
                                              100,
                                              (tx.downloadsUsed / Math.max(1, tx.downloadLimit)) *
                                                100
                                            )}%`,
                                          }}
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleResetDownloadLimit(tx.id)}
                                        disabled={tx.downloadsUsed === 0}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#17332A] hover:text-[#B55D35] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                        Reset Limit
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-[#5C5852]">— Print fulfillment</span>
                                  )}
                                </td>

                                <td className="py-4 px-4 max-w-[210px]">
                                  {isDigital ? (
                                    <span className="text-xs text-[#5C5852]">
                                      Digital PDF delivery
                                    </span>
                                  ) : (
                                    <p className="text-xs text-[#17332A] leading-relaxed">
                                      {tx.shippingAddress || 'Address pending confirmation'}
                                    </p>
                                  )}
                                </td>

                                <td className="py-4 px-4">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyRef(tx.paystackRef)}
                                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#17332A] hover:text-[#B55D35] transition-colors cursor-pointer"
                                    title="Copy reference"
                                  >
                                    <span>{tx.paystackRef}</span>
                                    {copiedRef === tx.paystackRef ? (
                                      <Check className="w-3 h-3 text-[#17332A]" />
                                    ) : (
                                      <Copy className="w-3 h-3 opacity-60" />
                                    )}
                                  </button>
                                  <p className="text-[11px] text-[#5C5852] mt-1 tabular-nums">
                                    {tx.date}
                                  </p>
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

            {/* ============================================================== */}
            {/* TAB 2: PUBLICATIONS & RESOURCES CMS (LIST OR WP-STYLE EDITOR)  */}
            {/* ============================================================== */}
            {activeTab === 'resources' && !editorDraft && (
              <div className="space-y-6">
                {/* Top Action & Filter Bar */}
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
                    <div className="relative flex-1 sm:w-56">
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
                      className="inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Add New Resource
                    </Button>
                  </div>
                </div>

                {/* All Resources Table */}
                <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl overflow-hidden">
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
                              No publications found. Click <strong>Add New Resource</strong> to
                              publish one.
                            </td>
                          </tr>
                        ) : (
                          filteredResources.map((pub) => {
                            const slug = getPublicationSlug(pub);
                            const isPublished = (pub.status ?? 'Published') === 'Published';
                            const isConfirmingDelete = deleteConfirmId === pub.id;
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

                                <td className="py-3.5 px-4">
                                  <p className="text-xs font-medium text-[#17332A]">
                                    {pub.category}
                                  </p>
                                  <p className="text-[11px] text-[#5C5852] mt-0.5">
                                    {pub.formatLabel}
                                  </p>
                                </td>

                                <td className="py-3.5 px-4 text-xs font-semibold text-[#17332A] tabular-nums">
                                  {pub.year}
                                </td>

                                <td className="py-3.5 px-4">
                                  <span
                                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                      isPublished ? 'text-[#17332A]' : 'text-[#B55D35]'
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
                                    <div className="text-xs text-[#17332A]">
                                      <span className="inline-flex items-center gap-1 font-semibold">
                                        <FileText className="w-3.5 h-3.5 text-[#B55D35]" />
                                        Attached
                                      </span>
                                      {pub.pdfFileSize && (
                                        <p className="text-[11px] text-[#5C5852] mt-0.5 tabular-nums">
                                          {pub.pdfFileSize}
                                        </p>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-[#5C5852]/75">— None</span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  {isConfirmingDelete ? (
                                    <div className="inline-flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteResource(pub.id)}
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
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#17332A]/15 bg-[#F7F4EE] text-xs font-medium text-[#5C5852] hover:text-[#17332A] transition-colors"
                                        title="Open in Reader"
                                      >
                                        <Eye className="w-3 h-3" />
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteConfirmId(pub.id)}
                                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-transparent text-xs text-[#5C5852] hover:text-[#B55D35] hover:border-[#B55D35]/25 transition-colors cursor-pointer"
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

            {/* ============================================================== */}
            {/* TAB 2B: WORDPRESS-STYLE TWO-COLUMN POST EDITOR                 */}
            {/* ============================================================== */}
            {activeTab === 'resources' && editorDraft && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setEditorDraft(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] hover:text-[#B55D35] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to All Resources
                  </button>
                  <span className="text-xs text-[#5C5852]">
                    {editorDraft.isNew ? 'Creating new publication' : `Editing ID: ${editorDraft.id}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Main Left Column (8 cols) */}
                  <div className="xl:col-span-8 space-y-5">
                    {/* Title, Slug & Subtitle */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 sm:p-6 space-y-4">
                      <div>
                        <label
                          htmlFor="cms-title"
                          className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                        >
                          Publication Title *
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
                          placeholder="e.g., Policing Accountability and Civic Trust in West Africa"
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg font-serif text-lg text-[#17332A] placeholder:text-[#5C5852]/55 focus:outline-none focus:border-[#17332A]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="cms-slug"
                            className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                          >
                            URL Slug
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
                            Subtitle (Optional)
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
                            placeholder="Subheading displayed below the title"
                            className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="cms-summary"
                          className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                        >
                          Card Excerpt / Short Summary
                        </label>
                        <textarea
                          id="cms-summary"
                          rows={2}
                          value={editorDraft.summary}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, summary: e.target.value } : prev
                            )
                          }
                          placeholder="Two-sentence overview displayed on the Resources Library card."
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        />
                      </div>
                    </div>

                    {/* Abstract, Key Takeaways & Editorial Pull Quote */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 sm:p-6 space-y-5">
                      <div>
                        <label
                          htmlFor="cms-abstract"
                          className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                        >
                          Abstract (separate paragraphs with a blank line)
                        </label>
                        <textarea
                          id="cms-abstract"
                          rows={4}
                          value={editorDraft.abstractText}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, abstractText: e.target.value } : prev
                            )
                          }
                          placeholder="Write the full research abstract displayed inside the highlighted Abstract box..."
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] leading-relaxed focus:outline-none focus:border-[#17332A]"
                        />
                      </div>

                      {/* Key Takeaways List Builder */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A]">
                            Key Takeaways
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setEditorDraft((prev) =>
                                prev
                                  ? { ...prev, keyTakeaways: [...prev.keyTakeaways, ''] }
                                  : prev
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B55D35] hover:text-[#17332A] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Takeaway
                          </button>
                        </div>

                        <div className="space-y-2">
                          {editorDraft.keyTakeaways.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-xs font-mono text-[#5C5852] w-5 text-right shrink-0">
                                {idx + 1}.
                              </span>
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => {
                                  const nextVal = e.target.value;
                                  setEditorDraft((prev) => {
                                    if (!prev) return prev;
                                    const copy = [...prev.keyTakeaways];
                                    copy[idx] = nextVal;
                                    return { ...prev, keyTakeaways: copy };
                                  });
                                }}
                                placeholder="Key policy or governance takeaway..."
                                className="flex-1 px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setEditorDraft((prev) => {
                                    if (!prev) return prev;
                                    const filtered = prev.keyTakeaways.filter((_, i) => i !== idx);
                                    return {
                                      ...prev,
                                      keyTakeaways: filtered.length > 0 ? filtered : [''],
                                    };
                                  })
                                }
                                aria-label="Remove takeaway"
                                className="p-2 text-[#5C5852] hover:text-[#B55D35] cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Editorial Pull Quote */}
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
                          placeholder="Standout sentence featured with burnt terracotta quotation styling in the reader."
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg font-serif italic text-base text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        />
                      </div>
                    </div>

                    {/* Rich Text Content Editor with Toolbar & Write/Preview Toggle */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl overflow-hidden">
                      <div className="bg-[#EFECE6] border-b border-[#17332A]/12 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        {/* Formatting Toolbar */}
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
                            title="Heading 2 (adds Outline Rail anchor)"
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
                            title="Insert Link"
                            className="p-1.5 rounded hover:bg-[#17332A]/10 text-[#17332A] cursor-pointer"
                          >
                            <Link2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Write / Preview Toggle */}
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
                            placeholder="Write long-form structured Markdown content. Use ## Heading for sections to populate the reader's left sticky outline rail."
                            className="w-full px-3.5 py-3 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg font-mono text-[13px] leading-relaxed text-[#17332A] focus:outline-none focus:border-[#17332A]"
                          />
                          <p className="mt-2 text-[11px] text-[#5C5852]">
                            Tip: Every <code className="font-mono text-[#17332A]">## Heading</code>{' '}
                            automatically creates a section anchor in the Academia-style reader&apos;s
                            left outline rail.
                          </p>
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

                    {/* References / Citations */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 sm:p-6">
                      <label
                        htmlFor="cms-references"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A] mb-1.5"
                      >
                        References &amp; Bibliography (one citation per line, optional)
                      </label>
                      <textarea
                        id="cms-references"
                        rows={3}
                        value={editorDraft.referencesText}
                        onChange={(e) =>
                          setEditorDraft((prev) =>
                            prev ? { ...prev, referencesText: e.target.value } : prev
                          )
                        }
                        placeholder="Okenyodo, O. (2024). Institutional Governance and Policing Reform in Nigeria."
                        className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A] leading-relaxed focus:outline-none focus:border-[#17332A]"
                      />
                    </div>
                  </div>

                  {/* Right Settings Sidebar (4 cols) */}
                  <div className="xl:col-span-4 space-y-5">
                    {/* Publish Box */}
                    <div className="bg-[#EFECE6] border border-[#17332A]/15 rounded-xl p-5 space-y-4">
                      <h2 className="font-serif text-lg font-semibold text-[#17332A]">Publish</h2>

                      <div>
                        <label
                          htmlFor="cms-status"
                          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1.5"
                        >
                          Visibility Status
                        </label>
                        <select
                          id="cms-status"
                          value={editorDraft.status}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev
                                ? { ...prev, status: e.target.value as PublicationStatus }
                                : prev
                            )
                          }
                          className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-medium text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        >
                          <option value="Published">Published (Visible on /resources)</option>
                          <option value="Draft">Draft (Hidden from public library)</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        <Button
                          type="button"
                          variant="primary"
                          size="md"
                          className="w-full"
                          onClick={() => handleSaveResource('Published')}
                        >
                          {editorDraft.isNew ? 'Publish Resource' : 'Update & Publish'}
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleSaveResource('Draft')}
                          className="w-full py-2.5 px-4 rounded-lg border border-[#17332A]/20 bg-[#F7F4EE] text-xs font-semibold text-[#17332A] hover:bg-[#17332A]/5 transition-colors cursor-pointer"
                        >
                          Save as Draft
                        </button>
                      </div>
                    </div>

                    {/* Category & Metadata Box */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                      <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                        Category &amp; Metadata
                      </h2>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                          Category
                        </label>
                        <select
                          value={editorDraft.category}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev
                                ? { ...prev, category: e.target.value as PublicationCategory }
                                : prev
                            )
                          }
                          className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        >
                          <option value="Research Papers">Research Papers</option>
                          <option value="Reports">Reports</option>
                          <option value="Books">Books</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                            Format Label
                          </label>
                          <input
                            type="text"
                            value={editorDraft.formatLabel}
                            onChange={(e) =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, formatLabel: e.target.value } : prev
                              )
                            }
                            placeholder="Research Paper"
                            className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                            Year
                          </label>
                          <input
                            type="text"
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
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                          Publisher / Institution
                        </label>
                        <input
                          type="text"
                          value={editorDraft.institution}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, institution: e.target.value } : prev
                            )
                          }
                          placeholder="Africa Center for Strategic Studies"
                          className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                          Author / Co-Authors
                        </label>
                        <input
                          type="text"
                          value={editorDraft.author}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, author: e.target.value } : prev
                            )
                          }
                          className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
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
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                            Length / Pages
                          </label>
                          <input
                            type="text"
                            value={editorDraft.pages}
                            onChange={(e) =>
                              setEditorDraft((prev) =>
                                prev ? { ...prev, pages: e.target.value } : prev
                              )
                            }
                            placeholder="24 pages"
                            className="w-full px-3 py-2 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-xs text-[#17332A]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Cover / Document Thumbnail Uploader */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                      <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                        Cover Thumbnail
                      </h2>

                      <div className="flex items-start gap-4">
                        <PublicationCoverThumbnail
                          publication={{
                            title: editorDraft.title || 'Publication Preview',
                            category: editorDraft.category,
                            year: editorDraft.year || '2026',
                            institution: editorDraft.institution || 'Institutional Publication',
                            formatLabel: editorDraft.formatLabel || 'Paper',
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
                              handleCoverFile(e.dataTransfer.files?.[0]);
                            }}
                            onClick={() => coverInputRef.current?.click()}
                            className={`border border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
                              coverDragOver
                                ? 'border-[#B55D35] bg-[#B55D35]/10'
                                : 'border-[#17332A]/25 bg-[#F7F4EE] hover:border-[#17332A]'
                            }`}
                          >
                            <ImagePlus className="w-4 h-4 mx-auto text-[#17332A] mb-1" />
                            <p className="text-[11px] font-semibold text-[#17332A]">
                              Drop cover or click
                            </p>
                            <p className="text-[10px] text-[#5C5852]">3:4 Portrait PNG/JPG</p>
                          </div>

                          <input
                            ref={coverInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleCoverFile(e.target.files?.[0])}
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
                              Use academic cover fallback
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                          Or paste Cover Image URL
                        </label>
                        <input
                          type="url"
                          value={
                            editorDraft.coverImageUrl.startsWith('data:')
                              ? ''
                              : editorDraft.coverImageUrl
                          }
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev ? { ...prev, coverImageUrl: e.target.value } : prev
                            )
                          }
                          placeholder="https://assets.kemiokenyodo.com/..."
                          className="w-full px-3 py-1.5 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                        />
                      </div>
                    </div>

                    {/* Downloadable PDF Uploader */}
                    <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-5 space-y-3.5">
                      <h2 className="font-serif text-lg font-semibold text-[#17332A]">
                        Downloadable PDF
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
                          handlePdfFile(e.dataTransfer.files?.[0]);
                        }}
                        onClick={() => pdfInputRef.current?.click()}
                        className={`border border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                          pdfDragOver
                            ? 'border-[#B55D35] bg-[#B55D35]/10'
                            : 'border-[#17332A]/25 bg-[#F7F4EE] hover:border-[#17332A]'
                        }`}
                      >
                        <FileUp className="w-5 h-5 mx-auto text-[#17332A] mb-1.5" />
                        <p className="text-xs font-semibold text-[#17332A]">
                          Drop PDF file here or browse
                        </p>
                        <p className="text-[11px] text-[#5C5852] mt-0.5">
                          Enables direct Download PDF &amp; Embedded Reader Preview
                        </p>
                      </div>

                      <input
                        ref={pdfInputRef}
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => handlePdfFile(e.target.files?.[0])}
                      />

                      {editorDraft.pdfUrl && (
                        <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#EFECE6] border border-[#17332A]/12">
                          <div className="min-w-0 flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-[#B55D35] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#17332A] truncate">
                                {editorDraft.pdfFileName || 'Attached PDF Document'}
                              </p>
                              <p className="text-[11px] text-[#5C5852] tabular-nums">
                                {editorDraft.pdfFileSize || 'Ready for download'}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setEditorDraft((prev) =>
                                prev
                                  ? { ...prev, pdfUrl: '', pdfFileName: '', pdfFileSize: '' }
                                  : prev
                              )
                            }
                            aria-label="Remove PDF"
                            className="p-1.5 text-[#5C5852] hover:text-[#B55D35] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] mb-1">
                          Or paste Hosted PDF URL (Cloudflare R2)
                        </label>
                        <input
                          type="url"
                          value={editorDraft.pdfUrl.startsWith('data:') ? '' : editorDraft.pdfUrl}
                          onChange={(e) =>
                            setEditorDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    pdfUrl: e.target.value,
                                    pdfFileName: e.target.value
                                      ? e.target.value.split('/').pop() || 'publication.pdf'
                                      : '',
                                  }
                                : prev
                            )
                          }
                          placeholder="https://assets.kemiokenyodo.com/pdfs/paper.pdf"
                          className="w-full px-3 py-1.5 bg-[#F7F4EE] border border-[#17332A]/15 rounded-lg text-xs text-[#17332A]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: PRICING & SITE SETTINGS                                 */}
            {/* ============================================================== */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  {/* Live Regional Book Pricing */}
                  <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-6 space-y-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B55D35] mb-1">
                        Automatic Geolocation Currency
                      </p>
                      <h2 className="font-serif text-2xl font-medium text-[#17332A]">
                        Built With Them — Experience Pricing
                      </h2>
                      <p className="text-sm text-[#5C5852] mt-1">
                        Visitors in Africa automatically see Naira (₦) prices; international
                        visitors outside Africa automatically see US Dollar ($) prices via{' '}
                        <code className="font-mono text-xs text-[#17332A]">/api/geo</code>.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Africa / NGN */}
                      <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-[#17332A]/10 pb-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A]">
                              Africa Region (NGN ₦)
                            </p>
                            <p className="text-[11px] text-[#5C5852]">
                              Displayed automatically across African countries
                            </p>
                          </div>
                          <span className="font-serif text-xl font-semibold text-[#17332A]">₦</span>
                        </div>

                        <div>
                          <label
                            htmlFor="price-ngn-digital"
                            className="block text-xs font-semibold text-[#17332A] mb-1.5"
                          >
                            Digital Experience (NGN)
                          </label>
                          <input
                            id="price-ngn-digital"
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
                            className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums focus:outline-none focus:border-[#17332A]"
                          />
                          <p className="mt-1 text-[11px] text-[#5C5852]">
                            Live display:{' '}
                            <strong className="text-[#17332A]">
                              {formatCurrencyPrice(settingsForm.pricing.NGN.digital, 'NGN')}
                            </strong>
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="price-ngn-paperback"
                            className="block text-xs font-semibold text-[#17332A] mb-1.5"
                          >
                            Paperback Experience (NGN)
                          </label>
                          <input
                            id="price-ngn-paperback"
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
                            className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums focus:outline-none focus:border-[#17332A]"
                          />
                          <p className="mt-1 text-[11px] text-[#5C5852]">
                            Live display:{' '}
                            <strong className="text-[#17332A]">
                              {formatCurrencyPrice(settingsForm.pricing.NGN.paperback, 'NGN')}
                            </strong>
                          </p>
                        </div>
                      </div>

                      {/* International / USD */}
                      <div className="bg-[#EFECE6] border border-[#17332A]/12 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-[#17332A]/10 pb-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#17332A]">
                              International (USD $)
                            </p>
                            <p className="text-[11px] text-[#5C5852]">
                              Displayed automatically outside Africa
                            </p>
                          </div>
                          <span className="font-serif text-xl font-semibold text-[#17332A]">$</span>
                        </div>

                        <div>
                          <label
                            htmlFor="price-usd-digital"
                            className="block text-xs font-semibold text-[#17332A] mb-1.5"
                          >
                            Digital Experience (USD)
                          </label>
                          <input
                            id="price-usd-digital"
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
                            className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums focus:outline-none focus:border-[#17332A]"
                          />
                          <p className="mt-1 text-[11px] text-[#5C5852]">
                            Live display:{' '}
                            <strong className="text-[#17332A]">
                              {formatCurrencyPrice(settingsForm.pricing.USD.digital, 'USD')}
                            </strong>
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="price-usd-paperback"
                            className="block text-xs font-semibold text-[#17332A] mb-1.5"
                          >
                            Paperback Experience (USD)
                          </label>
                          <input
                            id="price-usd-paperback"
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
                            className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm font-semibold text-[#17332A] tabular-nums focus:outline-none focus:border-[#17332A]"
                          />
                          <p className="mt-1 text-[11px] text-[#5C5852]">
                            Live display:{' '}
                            <strong className="text-[#17332A]">
                              {formatCurrencyPrice(settingsForm.pricing.USD.paperback, 'USD')}
                            </strong>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact & Support Emails */}
                  <div className="bg-[#FDFBF7] border border-[#17332A]/12 rounded-xl p-6 space-y-4">
                    <h2 className="font-serif text-2xl font-medium text-[#17332A]">
                      Official Contact &amp; Support Routing
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="settings-contact-email"
                          className="block text-xs font-semibold text-[#17332A] mb-1.5"
                        >
                          Consultation &amp; Speaking Email
                        </label>
                        <input
                          id="settings-contact-email"
                          type="email"
                          value={settingsForm.contactEmail}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({ ...prev, contactEmail: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="settings-support-email"
                          className="block text-xs font-semibold text-[#17332A] mb-1.5"
                        >
                          Book &amp; Website Support Email
                        </label>
                        <input
                          id="settings-support-email"
                          type="email"
                          value={settingsForm.supportEmail}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({ ...prev, supportEmail: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="settings-phone"
                          className="block text-xs font-semibold text-[#17332A] mb-1.5"
                        >
                          Office Phone
                        </label>
                        <input
                          id="settings-phone"
                          type="text"
                          value={settingsForm.contactPhone}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({ ...prev, contactPhone: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#17332A]/18 rounded-lg text-sm text-[#17332A] focus:outline-none focus:border-[#17332A]"
                        />
                      </div>
                    </div>

                    <div className="pt-3 flex flex-wrap items-center gap-3">
                      <Button type="submit" variant="primary" size="md">
                        Save Pricing &amp; Settings
                      </Button>
                      <button
                        type="button"
                        onClick={handleResetSettings}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#17332A]/20 text-xs font-semibold text-[#17332A] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset to Defaults
                      </button>
                    </div>
                  </div>
                </form>

                {/* Cloudflare D1 + R2 Integration Architecture Card */}
                <div className="bg-[#EFECE6] border border-[#17332A]/15 rounded-xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[#17332A]">
                    <Database className="w-4 h-4 text-[#B55D35]" />
                    <h3 className="font-serif text-lg font-semibold">
                      Cloudflare Pages, D1 &amp; R2 Ready Endpoints
                    </h3>
                  </div>
                  <p className="text-xs text-[#5C5852] leading-relaxed">
                    This workspace currently persists edits locally via browser storage so you can
                    manage publications and live pricing immediately. When binding Cloudflare D1 and
                    R2 in your repository, connect the CMS store to these Pages Functions:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-mono text-[11px]">
                    <div className="bg-[#F7F4EE] border border-[#17332A]/12 rounded-lg p-3">
                      <p className="font-semibold text-[#17332A]">/api/resources</p>
                      <p className="text-[#5C5852] mt-1 font-sans">
                        GET / POST / PUT / DELETE publications in Cloudflare D1.
                      </p>
                    </div>
                    <div className="bg-[#F7F4EE] border border-[#17332A]/12 rounded-lg p-3">
                      <p className="font-semibold text-[#17332A]">/api/upload</p>
                      <p className="text-[#5C5852] mt-1 font-sans">
                        Streams cover images and PDF manuscripts directly to Cloudflare R2.
                      </p>
                    </div>
                    <div className="bg-[#F7F4EE] border border-[#17332A]/12 rounded-lg p-3">
                      <p className="font-semibold text-[#17332A]">/api/admin/orders</p>
                      <p className="text-[#5C5852] mt-1 font-sans">
                        Verified Paystack transactions and download limit resets in D1.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
