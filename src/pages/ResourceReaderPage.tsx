import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Library,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { PublicationCoverThumbnail } from '../components/PublicationCoverThumbnail';
import {
  PaidResourceCheckout,
  PreOrderModal,
} from '../components/PreOrderModal';
import {
  RichMarkdownContent,
  extractMarkdownHeadings,
} from '../components/RichMarkdownContent';
import { PRESS_ARTICLES, PressArticle } from '../data/pressData';
import { Publication, getPublicationSlug } from '../data/publicationsData';
import {
  CMS_UPDATE_EVENT,
  formatCurrencyPrice,
  getStoredResources,
} from '../utils/cmsStore';
import {
  fetchPublicResourceBySlug,
  fetchPublicResources,
  sortPublicationsByLatest,
} from '../utils/apiClient';
import { useGeoPricing } from '../hooks/useGeoPricing';
import {
  ResourceDownloadModal,
  getSavedReaderEmail,
  recordResourceDownload,
  triggerPublicationDownload,
} from '../components/ResourceDownloadModal';

interface UnifiedDocument {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  formatLabel: string;
  year: string;
  author: string;
  institution: string;
  readTime: string;
  pages: string;
  abstract: string[];
  keyTakeaways: string[];
  pullQuote: string;
  bodyMarkdown: string;
  references: string[];
  coverImageUrl?: string;
  heroImage?: string;
  heroImageAlt?: string;
  pdfUrl?: string;
  pdfFileName?: string;
  pdfFileSize?: string;
  isPaid?: boolean;
  priceNgn?: number;
  priceUsd?: number;
  routeTo?: string;
  externalUrl?: string;
  externalLabel?: string;
  sourcePublication: Publication;
}

function publicationToUnified(pub: Publication): UnifiedDocument {
  const slug = getPublicationSlug(pub);
  const bodyMarkdown =
    pub.bodyMarkdown?.trim() ||
    pub.previewPages
      .map((s) => `## ${s.heading}\n\n${s.body}`)
      .join('\n\n');

  const apaCitation = `${pub.author} (${pub.year}). ${pub.title}. ${pub.institution}.`;
  const chicagoCitation = `${pub.author}. "${pub.title}." ${pub.institution}, ${pub.year}.`;

  return {
    id: pub.id,
    slug,
    title: pub.title,
    subtitle: pub.subtitle || pub.summary,
    category: pub.category,
    formatLabel: pub.formatLabel,
    year: pub.year,
    author: pub.author,
    institution: pub.institution,
    readTime: pub.readTime || '12 min read',
    pages: pub.pages,
    abstract: pub.abstract.length > 0 ? pub.abstract : [pub.summary],
    keyTakeaways: pub.keyTakeaways,
    pullQuote: pub.pullQuote || pub.keyTakeaways[0] || pub.summary,
    bodyMarkdown,
    references:
      pub.references && pub.references.length > 0
        ? pub.references
        : [apaCitation, chicagoCitation],
    coverImageUrl: pub.coverImageUrl,
    pdfUrl: pub.isPaid ? undefined : pub.pdfUrl,
    pdfFileName: pub.pdfFileName,
    pdfFileSize: pub.pdfFileSize,
    isPaid: Boolean(pub.isPaid),
    priceNgn: pub.priceNgn,
    priceUsd: pub.priceUsd,
    routeTo: pub.routeTo,
    sourcePublication: pub,
  };
}

function pressArticleToUnified(article: PressArticle): UnifiedDocument {
  const bodyMarkdown = article.sections
    .map((sec) => `## ${sec.heading}\n\n${sec.paragraphs.join('\n\n')}`)
    .join('\n\n');

  const sourcePub: Publication = {
    id: article.id,
    slug: article.slug,
    title: article.title,
    category: 'Research Papers',
    year: article.date,
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution: article.outlet,
    pages: article.readTime,
    formatLabel: article.tag,
    summary: article.summary,
    abstract: [article.summary],
    keyTakeaways: article.keyTakeaways,
    pullQuote: article.pullQuote,
    bodyMarkdown,
    previewPages: article.sections.map((section, idx) => ({
      pageNumber: `Section 0${idx + 1}`,
      heading: section.heading,
      body: section.paragraphs.join(' '),
    })),
  };

  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    subtitle: article.summary,
    category: article.category,
    formatLabel: article.tag,
    year: article.date,
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution: article.outlet,
    readTime: article.readTime,
    pages: article.readTime,
    abstract: [article.summary],
    keyTakeaways: article.keyTakeaways,
    pullQuote: article.pullQuote,
    bodyMarkdown,
    references: [article.citation],
    heroImage: article.image,
    heroImageAlt: article.imageAlt,
    externalUrl: article.externalUrl,
    externalLabel: article.externalLabel,
    sourcePublication: sourcePub,
  };
}

export const ResourceReaderPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { currency, amazonKdpUrl } = useGeoPricing();
  const [resources, setResources] = useState<Publication[]>(() =>
    sortPublicationsByLatest(getStoredResources())
  );
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [pendingDownloadPub, setPendingDownloadPub] = useState<Publication | null>(null);
  const [checkoutResource, setCheckoutResource] = useState<PaidResourceCheckout | null>(null);
  const [activeAnchorId, setActiveAnchorId] = useState<string>('doc-title');
  const [scrollProgress, setScrollProgress] = useState(0);

  const [remoteDoc, setRemoteDoc] = useState<Publication | null>(null);
  const [loadingRemote, setLoadingRemote] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const syncResources = () => setResources(getStoredResources());
    window.addEventListener(CMS_UPDATE_EVENT, syncResources);
    window.addEventListener('storage', syncResources);

    void fetchPublicResources().then((items) => {
      if (active) setResources(items);
    });

    if (slug) {
      setLoadingRemote(true);
      void fetchPublicResourceBySlug(slug).then((item) => {
        if (active) {
          setRemoteDoc(item);
          setLoadingRemote(false);
        }
      });
    }

    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATE_EVENT, syncResources);
      window.removeEventListener('storage', syncResources);
    };
  }, [slug]);

  const doc = useMemo<UnifiedDocument | null>(() => {
    if (!slug) return null;

    if (remoteDoc && (getPublicationSlug(remoteDoc) === slug || remoteDoc.id === slug)) {
      return publicationToUnified(remoteDoc);
    }

    const matchedPub = resources.find(
      (p) => getPublicationSlug(p) === slug || p.id === slug
    );
    if (matchedPub) return publicationToUnified(matchedPub);

    const matchedPress = PRESS_ARTICLES.find((a) => a.slug === slug);
    if (matchedPress) return pressArticleToUnified(matchedPress);

    return null;
  }, [slug, resources, remoteDoc]);

  const outlineItems = useMemo(() => {
    if (!doc) return [];
    const baseItems: Array<{ id: string; label: string; indent?: boolean }> = [
      { id: 'doc-title', label: 'Title & Overview' },
      { id: 'doc-abstract', label: 'Abstract' },
    ];

    if (doc.keyTakeaways.length > 0) {
      baseItems.push({ id: 'doc-takeaways', label: 'Key Takeaways' });
    }

    const dynamicHeadings = extractMarkdownHeadings(doc.bodyMarkdown);
    for (const h of dynamicHeadings) {
      baseItems.push({
        id: h.id,
        label: h.label,
        indent: h.level === 3,
      });
    }

    if (doc.pdfUrl && !doc.isPaid) {
      baseItems.push({ id: 'doc-pdf-preview', label: 'PDF Preview' });
    }

    baseItems.push({ id: 'doc-references', label: 'References' });
    return baseItems;
  }, [doc]);

  // Active section highlight & reading depth progress
  useEffect(() => {
    if (!doc || outlineItems.length === 0) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(pct);

      let current = outlineItems[0].id;
      for (const item of outlineItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 165) {
            current = item.id;
          }
        }
      }
      setActiveAnchorId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [doc, outlineItems]);

  if (!doc && loadingRemote) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] text-charcoal flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-24">
          <p className="text-sm font-sans text-slate-warm">Loading publication…</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!doc) {
    return <Navigate to="/resources" replace />;
  }

  const isPaidBook = Boolean(doc.routeTo);
  const isPaidResource = Boolean(doc.isPaid) && !isPaidBook;
  const formattedResourcePrice = isPaidResource
    ? formatCurrencyPrice(
        currency === 'NGN' ? Number(doc.priceNgn ?? 0) : Number(doc.priceUsd ?? 0),
        currency
      )
    : null;

  const openResourceCheckout = () => {
    setCheckoutResource({
      slug: doc.slug,
      title: doc.title,
      priceNgn: Number(doc.priceNgn ?? 0),
      priceUsd: Number(doc.priceUsd ?? 0),
      publisher: doc.institution,
      category: doc.category,
    });
  };

  const apaCitation = `${doc.author} (${doc.year}). ${doc.title}. ${doc.institution}.`;
  const chicagoCitation = `${doc.author}. "${doc.title}." ${doc.institution}, ${doc.year}.`;

  const handleCopyCitation = () => {
    const formatted = `APA:\n${apaCitation}\n\nChicago:\n${chicagoCitation}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2600);
  };

  const executeDownload = (pub: Publication) => {
    triggerPublicationDownload(pub);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const handleDownloadPdf = () => {
    if (isPaidResource) {
      openResourceCheckout();
      return;
    }
    const savedEmail = getSavedReaderEmail();
    if (!savedEmail) {
      setPendingDownloadPub(doc.sourcePublication);
      return;
    }

    void recordResourceDownload(savedEmail, doc.sourcePublication);
    executeDownload(doc.sourcePublication);
  };

  const handleUnlockedDownload = (pub: Publication) => {
    setPendingDownloadPub(null);
    executeDownload(pub);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const relatedResources = sortPublicationsByLatest(
    resources.filter(
      (p) => getPublicationSlug(p) !== doc.slug && (p.status ?? 'Published') === 'Published'
    )
  ).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-charcoal flex flex-col font-sans">
      <Navbar />

      {/* Copied Toast Notification */}
      {copiedCitation && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#17332A] text-[#F7F4EE] px-4 py-3 rounded-md shadow-xl border border-ochre/40 text-xs sm:text-sm font-sans flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#C58B64]" />
          <span>APA &amp; Chicago citation copied to clipboard.</span>
        </div>
      )}

      {/* Academia-Style Sticky Top Action Bar */}
      <div className="sticky top-0 z-30 bg-[#F7F4EE]/95 backdrop-blur-md border-b border-ochre/30">
        {/* Hairline scroll depth bar */}
        <div className="h-[2px] w-full bg-[#EFECE6]">
          <div
            className="h-full bg-[#B55D35] transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Breadcrumb & Document Metadata */}
          <div className="min-w-0 flex-1 flex items-center gap-3">
            <Link
              to="/resources"
              className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#17332A] hover:text-[#B55D35] transition-colors shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Resources</span>
            </Link>

            <span aria-hidden="true" className="text-ochre/70 hidden sm:inline">/</span>

            <div className="min-w-0 hidden sm:block">
              <p className="font-serif text-sm sm:text-base font-semibold text-[#17332A] truncate">
                {doc.title}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-warm font-sans tabular-nums">
                <span className="font-semibold text-[#B55D35]">{doc.category}</span>
                <span aria-hidden="true" className="text-ochre">·</span>
                <span>{doc.pages}</span>
                <span aria-hidden="true" className="text-ochre">·</span>
                <span>{doc.readTime}</span>
              </div>
            </div>
          </div>

          {/* Right: Copy Citation & Primary Download / Order Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyCitation}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-sans font-semibold border border-[#17332A]/30 text-[#17332A] hover:bg-[#EFECE6] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedCitation ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#17332A]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#B55D35]" />
                  <span>Copy Citation</span>
                </>
              )}
            </button>

            {isPaidBook && doc.routeTo ? (
              <Link
                to={doc.routeTo}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Order Book</span>
              </Link>
            ) : isPaidResource ? (
              <button
                type="button"
                onClick={openResourceCheckout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Purchase Digital Copy ({formattedResourcePrice})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-sans font-semibold bg-[#17332A] hover:bg-forest-hover text-[#F7F4EE] transition-colors whitespace-nowrap cursor-pointer"
              >
                {downloaded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>PDF Ready</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Free PDF</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Column Academia-Style Reading Canvas */}
      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Sticky Outline Rail (Desktop) */}
            <aside
              aria-label="Document outline"
              className="hidden lg:block lg:col-span-3 sticky top-24 space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-sans font-semibold uppercase tracking-[0.12em] text-slate-warm">
                  <span>Document Outline</span>
                  <span className="tabular-nums text-[#17332A]">
                    {Math.round(scrollProgress)}%
                  </span>
                </div>

                <nav className="relative border-l border-ochre/35 pl-4 space-y-2.5">
                  {outlineItems.map((item) => {
                    const isActive = activeAnchorId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={`block w-full text-left text-xs font-sans leading-snug transition-colors relative cursor-pointer ${
                          item.indent ? 'pl-3' : ''
                        } ${
                          isActive
                            ? 'font-semibold text-[#17332A]'
                            : 'text-slate-warm hover:text-[#17332A]'
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute -left-[17px] top-0.5 bottom-0.5 w-[2px] bg-[#B55D35]"
                          />
                        )}
                        <span className="line-clamp-2">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Right Main Long-Form Reading Column */}
            <article className="lg:col-span-9 max-w-3xl space-y-10">
              {/* Editorial Document Header */}
              <header
                id="doc-title"
                className="scroll-mt-28 pb-8 border-b border-ochre/30 space-y-6"
              >
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <PublicationCoverThumbnail
                    publication={doc.sourcePublication}
                    size="lg"
                    className="hidden sm:flex"
                  />

                  <div className="min-w-0 flex-1 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans text-slate-warm">
                      <span className="font-semibold text-[#B55D35] uppercase tracking-[0.08em]">
                        {doc.category}
                      </span>
                      <span aria-hidden="true" className="text-ochre">·</span>
                      <span className="font-semibold text-[#17332A]">{doc.formatLabel}</span>
                      <span aria-hidden="true" className="text-ochre">·</span>
                      <span className="tabular-nums">{doc.year}</span>
                      <span aria-hidden="true" className="text-ochre">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-ochre" />
                        {doc.readTime}
                      </span>
                      {formattedResourcePrice && (
                        <>
                          <span aria-hidden="true" className="text-ochre">·</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#B55D35]/12 border border-[#B55D35]/30 text-[11px] font-semibold text-[#B55D35] tabular-nums">
                            <Lock className="w-3 h-3" />
                            <span>Paid Digital Copy · {formattedResourcePrice}</span>
                          </span>
                        </>
                      )}
                    </div>

                    <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#17332A] leading-[1.12] tracking-tight text-balance">
                      {doc.title}
                    </h1>

                    {doc.subtitle && (
                      <p className="font-sans text-base text-slate-warm leading-relaxed">
                        {doc.subtitle}
                      </p>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-sans text-charcoal/85">
                      <span>
                        <strong className="font-semibold text-[#17332A]">Author:</strong> {doc.author}
                      </span>
                      <span aria-hidden="true" className="text-ochre hidden sm:inline">·</span>
                      <span>
                        <strong className="font-semibold text-[#17332A]">Publisher:</strong> {doc.institution}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Embedded PDF / External Source Row */}
                {(doc.pdfUrl || doc.externalUrl) && (
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    {doc.pdfUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPdfPreview((prev) => !prev);
                          setTimeout(() => scrollToSection('doc-pdf-preview'), 80);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-sans font-semibold bg-[#EFECE6] hover:bg-[#17332A] hover:text-[#F7F4EE] text-[#17332A] border border-ochre/40 transition-colors cursor-pointer"
                      >
                        {showPdfPreview ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide PDF Preview</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Embedded PDF</span>
                          </>
                        )}
                      </button>
                    )}

                    {doc.externalUrl && (
                      <Button
                        tone="forest"
                        variant="outline"
                        size="sm"
                        href={doc.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
                      >
                        {doc.externalLabel || 'Original Source'}
                      </Button>
                    )}
                  </div>
                )}
              </header>

              {/* Optional Press Hero Image */}
              {doc.heroImage && (
                <figure className="space-y-2">
                  <div className="aspect-[16/9] w-full rounded-lg overflow-hidden border border-ochre/35 bg-[#EFECE6]">
                    <img
                      src={doc.heroImage}
                      alt={doc.heroImageAlt || doc.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs font-sans text-slate-warm flex items-center justify-between gap-2">
                    <span>{doc.institution}</span>
                    <span className="tabular-nums">{doc.year}</span>
                  </figcaption>
                </figure>
              )}

              {/* Highlighted Abstract & Key Takeaways Callout Box (#EFECE6 surface with #17332A left border) */}
              <section
                id="doc-abstract"
                className="scroll-mt-28 bg-[#EFECE6] border border-ochre/35 border-l-4 border-l-[#17332A] rounded-r-lg p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-3">
                  <p className="text-xs font-sans font-semibold text-[#17332A] uppercase tracking-[0.12em]">
                    Abstract
                  </p>
                  <div className="space-y-3 text-sm sm:text-base font-sans text-charcoal/90 leading-relaxed">
                    {doc.abstract.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </div>

                {doc.keyTakeaways.length > 0 && (
                  <div
                    id="doc-takeaways"
                    className="scroll-mt-28 pt-5 border-t border-[#17332A]/15 space-y-3.5"
                  >
                    <p className="text-xs font-sans font-semibold text-[#B55D35] uppercase tracking-[0.12em]">
                      Key Takeaways
                    </p>
                    <ul className="space-y-3 text-sm sm:text-base font-sans text-charcoal/90 leading-relaxed">
                      {doc.keyTakeaways.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="font-serif text-lg font-semibold text-[#B55D35] leading-none mt-0.5 tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Styled Editorial Pull Quote Block (#B55D35 accent quote mark) */}
              {doc.pullQuote && (
                <blockquote className="py-6 px-6 sm:px-8 border-y border-ochre/40 bg-[#F7F4EE] space-y-2">
                  <span
                    aria-hidden="true"
                    className="font-serif text-5xl leading-none text-[#B55D35] block -mb-2 select-none"
                  >
                    “
                  </span>
                  <p className="font-serif italic text-xl sm:text-2xl text-[#17332A] leading-snug">
                    {doc.pullQuote}
                  </p>
                  <footer className="text-xs font-sans text-slate-warm pt-1">
                    — {doc.author}, <span className="italic">{doc.institution}</span> ({doc.year})
                  </footer>
                </blockquote>
              )}

              {/* Long-Form Structured Body Content */}
              <div className="space-y-6">
                <RichMarkdownContent markdown={doc.bodyMarkdown} />
              </div>

              {/* Paid Digital Resource Purchase Callout */}
              {isPaidResource && formattedResourcePrice && (
                <section className="bg-[#EFECE6] border border-[#B55D35]/40 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-[0.12em] text-[#B55D35]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Full Digital Edition · {formattedResourcePrice}</span>
                    </div>
                    <h2 className="font-serif text-2xl font-semibold text-[#17332A]">
                      Purchase the Complete Protected PDF
                    </h2>
                    <p className="text-sm text-slate-warm leading-relaxed">
                      Receive instant tokenized delivery of the complete PDF document directly to your inbox, valid for up to 5 secure downloads.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openResourceCheckout}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-xs sm:text-sm font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Purchase Digital Copy ({formattedResourcePrice})</span>
                  </button>
                </section>
              )}

              {/* Embedded PDF Document Preview Viewer (only for free open-access PDFs) */}
              {doc.pdfUrl && !isPaidResource && (
                <section
                  id="doc-pdf-preview"
                  className="scroll-mt-28 bg-[#EFECE6] border border-ochre/35 rounded-lg p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-[#B55D35] shrink-0" />
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-[#17332A]">
                          Embedded PDF Document Preview
                        </h2>
                        <p className="text-xs text-slate-warm">
                          {doc.pdfFileName || `${doc.slug}.pdf`}
                          {doc.pdfFileSize ? ` · ${doc.pdfFileSize}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPdfPreview((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-[#17332A]/35 text-[#17332A] hover:bg-paper transition-colors cursor-pointer"
                      >
                        {showPdfPreview ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Collapse Viewer</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open Inline Viewer</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#17332A] text-[#F7F4EE] hover:bg-forest-hover transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  {showPdfPreview && (
                    <div className="rounded-md overflow-hidden border border-ochre/40 bg-paper">
                      <iframe
                        src={doc.pdfUrl}
                        title={`PDF preview of ${doc.title}`}
                        className="w-full h-[540px] block"
                      />
                    </div>
                  )}
                </section>
              )}

              {/* References & Formatted Citations */}
              <section
                id="doc-references"
                className="scroll-mt-28 pt-8 border-t border-ochre/30 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl font-semibold text-[#17332A]">
                    References &amp; Citation
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyCitation}
                    className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#B55D35] hover:text-[#17332A] underline underline-offset-4 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCitation ? 'Citation Copied' : 'Copy Citation'}</span>
                  </button>
                </div>

                <div className="bg-[#EFECE6]/70 border border-ochre/30 rounded-lg p-5 space-y-3 text-xs sm:text-sm font-sans text-slate-warm leading-relaxed">
                  <div>
                    <span className="font-semibold text-[#17332A] uppercase tracking-[0.06em] text-[11px] block mb-0.5">
                      APA Format
                    </span>
                    <p>{apaCitation}</p>
                  </div>
                  <div className="pt-2.5 border-t border-ochre/20">
                    <span className="font-semibold text-[#17332A] uppercase tracking-[0.06em] text-[11px] block mb-0.5">
                      Chicago Format
                    </span>
                    <p>{chicagoCitation}</p>
                  </div>
                </div>
              </section>

              {/* Institutional Advisory & Speaking Callout */}
              <section className="bg-[#17332A] text-[#F7F4EE] rounded-xl p-6 sm:p-8 border border-ochre/35 space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-sans font-semibold text-[#C58B64] uppercase tracking-[0.12em]">
                    Institutional Advisory &amp; Speaking
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F7F4EE] leading-snug">
                    Partner with ‘Kemi Okenyodo on Security &amp; Governance Reform
                  </h2>
                  <p className="text-sm text-[#F7F4EE]/80 leading-relaxed max-w-2xl">
                    For institutional briefings, policy advisory, academic lectures, or media requests related to this publication, reach out directly to our desk.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={`mailto:contact@kemiokenyodo.com?subject=${encodeURIComponent(
                      `Institutional Advisory Inquiry — ${doc.title}`
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs sm:text-sm font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>contact@kemiokenyodo.com</span>
                  </a>

                  <a
                    href="tel:+2348091257245"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs sm:text-sm font-sans font-semibold border border-[#C58B64]/50 text-[#F7F4EE] hover:border-[#C58B64] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#C58B64]" />
                    <span>+234 809 125 7245</span>
                  </a>
                </div>
              </section>
            </article>
          </div>
        </div>

        {/* Continue Reading Section */}
        {relatedResources.length > 0 && (
          <section className="mt-16 pt-14 border-t border-ochre/25">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-sans font-semibold text-[#B55D35] uppercase tracking-[0.12em]">
                    Continue Reading
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#17332A]">
                    More from the Resources Library
                  </h2>
                </div>

                <Button
                  tone="forest"
                  variant="primary"
                  size="sm"
                  to="/resources"
                  leftIcon={<Library className="w-3.5 h-3.5" />}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  View All Resources
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedResources.map((item) => {
                  const itemSlug = getPublicationSlug(item);
                  return (
                    <article
                      key={item.id}
                      className="group bg-[#EFECE6] border border-ochre/35 rounded-lg p-5 flex gap-4 transition-[border-color,transform] duration-200 hover:border-[#17332A]/45 hover:-translate-y-0.5"
                    >
                      <Link to={`/resources/${itemSlug}`} className="shrink-0 self-start">
                        <PublicationCoverThumbnail publication={item} size="sm" />
                      </Link>
                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-sans font-semibold text-[#B55D35]">
                            {item.category} · {item.year}
                          </p>
                          <h3 className="font-serif text-lg font-semibold text-[#17332A] leading-snug line-clamp-3 group-hover:text-[#B55D35] transition-colors">
                            <Link to={`/resources/${itemSlug}`}>{item.title}</Link>
                          </h3>
                        </div>

                        <Link
                          to={`/resources/${itemSlug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#17332A] group-hover:text-[#B55D35] transition-colors"
                        >
                          <span>Read Full Text</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      <ResourceDownloadModal
        publication={pendingDownloadPub}
        onClose={() => setPendingDownloadPub(null)}
        onUnlockedDownload={handleUnlockedDownload}
      />

      <PreOrderModal
        isOpen={Boolean(checkoutResource)}
        onClose={() => setCheckoutResource(null)}
        currency={currency}
        amazonKdpUrl={amazonKdpUrl}
        resource={checkoutResource}
      />
    </div>
  );
};
