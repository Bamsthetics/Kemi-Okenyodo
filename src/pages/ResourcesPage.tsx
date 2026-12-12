import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  FileText,
  Lock,
  Search,
  ShoppingBag,
  X,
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
  HeroItem,
  HeroStagger,
  StaggerGroup,
  StaggerItem,
} from '../components/MotionPrimitives';
import {
  Publication,
  PublicationCategory,
  formatPublicationDate,
  getPublicationSlug,
} from '../data/publicationsData';
import {
  CMS_UPDATE_EVENT,
  formatCurrencyPrice,
  getPublishedResources,
} from '../utils/cmsStore';
import {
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

type FilterTab = 'All' | PublicationCategory;

export const ResourcesPage: React.FC = () => {
  const { currency, amazonKdpUrl } = useGeoPricing();
  const [publications, setPublications] = useState<Publication[]>(() =>
    sortPublicationsByLatest(getPublishedResources())
  );
  const [selectedCategory, setSelectedCategory] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [pendingDownloadPub, setPendingDownloadPub] = useState<Publication | null>(null);
  const [checkoutResource, setCheckoutResource] = useState<PaidResourceCheckout | null>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchPublicResources().then((items) => {
        if (active) setPublications(sortPublicationsByLatest(items));
      });
    };

    load();
    const syncLocal = () =>
      setPublications(sortPublicationsByLatest(getPublishedResources()));
    window.addEventListener(CMS_UPDATE_EVENT, syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATE_EVENT, syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  const counts = useMemo(() => {
    const research = publications.filter((p) => p.category === 'Research Papers').length;
    const reports = publications.filter((p) => p.category === 'Reports').length;
    const books = publications.filter((p) => p.category === 'Books').length;
    return {
      All: publications.length,
      'Research Papers': research,
      Reports: reports,
      Books: books,
    };
  }, [publications]);

  const filteredPublications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = publications.filter((pub) => {
      const matchesCategory = selectedCategory === 'All' || pub.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        pub.title.toLowerCase().includes(query) ||
        pub.summary.toLowerCase().includes(query) ||
        pub.institution.toLowerCase().includes(query) ||
        pub.year.toLowerCase().includes(query) ||
        formatPublicationDate(pub, 'long').toLowerCase().includes(query) ||
        pub.formatLabel.toLowerCase().includes(query) ||
        pub.author.toLowerCase().includes(query)
      );
    });
    return sortPublicationsByLatest(matched);
  }, [publications, selectedCategory, searchQuery]);

  const filterTabs: Array<{ key: FilterTab; label: string }> = [
    { key: 'All', label: `All (${counts.All})` },
    { key: 'Research Papers', label: `Research Papers (${counts['Research Papers']})` },
    { key: 'Reports', label: `Reports (${counts.Reports})` },
    { key: 'Books', label: `Books (${counts.Books})` },
  ];

  const executeDownload = (pub: Publication) => {
    triggerPublicationDownload(pub);
    setDownloadedId(pub.id);
    window.setTimeout(() => {
      setDownloadedId((prev) => (prev === pub.id ? null : prev));
    }, 2400);
  };

  const handleDirectDownload = (pub: Publication) => {
    if (pub.isPaid) return;
    const savedEmail = getSavedReaderEmail();
    if (!savedEmail) {
      setPendingDownloadPub(pub);
      return;
    }

    void recordResourceDownload(savedEmail, pub);
    executeDownload(pub);
  };

  const handleUnlockedDownload = (pub: Publication) => {
    setPendingDownloadPub(null);
    executeDownload(pub);
  };

  const handleOpenResourceCheckout = (pub: Publication) => {
    setCheckoutResource({
      slug: getPublicationSlug(pub),
      title: pub.title,
      priceNgn: Number(pub.priceNgn ?? 0),
      priceUsd: Number(pub.priceUsd ?? 0),
      publisher: pub.institution,
      category: pub.category,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-charcoal flex flex-col font-sans overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-6 pb-14 sm:pt-12 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          {/* Header */}
          <div className="pb-6 sm:pb-8 border-b border-ochre/30">
            <HeroStagger className="max-w-2xl space-y-3">
              <HeroItem>
                <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#17332A] leading-tight text-balance">
                  Resources Library
                </h1>
              </HeroItem>
              <HeroItem>
                <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                  Research papers, election security threat assessments, policy briefs, and major reports authored and led by Oluwakemi (’Kemi) Okenyodo across governance, police accountability, and women’s security leadership.
                </p>
              </HeroItem>
            </HeroStagger>
          </div>

          {/* Filter Tabs & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter publications by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] border border-ochre/35 rounded-md w-full md:w-auto self-start"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === tab.key}
                  onClick={() => setSelectedCategory(tab.key)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-sans font-semibold rounded-xs transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    selectedCategory === tab.key
                      ? 'bg-[#17332A] text-[#F7F4EE]'
                      : 'text-slate-warm hover:text-[#17332A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-warm absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, topic, or year..."
                aria-label="Search publications"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal placeholder:text-slate-warm/70 focus:outline-none focus:ring-2 focus:ring-[#17332A] focus:border-[#17332A] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-warm hover:text-charcoal cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Results Count */}
          <div className="text-xs font-sans text-slate-warm tabular-nums">
            Showing <strong className="font-semibold text-charcoal">{filteredPublications.length}</strong> of{' '}
            {publications.length} publications
            {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
          </div>

          {/* Archive Grid — Horizontal Split Cards with Side Document Thumbnails */}
          {filteredPublications.length === 0 ? (
            <div className="bg-[#EFECE6] border border-ochre/35 rounded-lg p-10 text-center space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#17332A]">
                No matching publications found
              </h2>
              <p className="text-sm text-slate-warm max-w-md mx-auto">
                Try adjusting your search keywords or switching back to all archived works.
              </p>
              <Button
                tone="forest"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <StaggerGroup className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
              {filteredPublications.map((pub) => {
                const isPaidBook = Boolean(pub.routeTo);
                const isPaidResource = Boolean(pub.isPaid) && !isPaidBook;
                const slug = getPublicationSlug(pub);
                const isDownloaded = downloadedId === pub.id;
                const regionalResourcePrice = isPaidResource
                  ? formatCurrencyPrice(
                      currency === 'NGN'
                        ? Number(pub.priceNgn ?? 0)
                        : Number(pub.priceUsd ?? 0),
                      currency
                    )
                  : null;

                return (
                  <StaggerItem key={pub.id}>
                    <article
                      className={`group h-full rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row gap-5 sm:gap-6 border transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#B55D35] hover:-translate-y-1 hover:shadow-[0_14px_30px_-12px_rgba(181,93,53,0.28)] ${
                        isPaidBook
                          ? 'bg-paper border-[#B55D35]/55'
                          : 'bg-[#EFECE6] border-ochre/35'
                      }`}
                    >
                    {/* Left Side: Crisp Vertical Document / Book Cover Thumbnail (2x size) */}
                    <Link
                      to={`/resources/${slug}`}
                      className="self-start shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B55D35] rounded-md"
                      aria-label={`Read ${pub.title}`}
                    >
                      <PublicationCoverThumbnail publication={pub} size="xl" />
                    </Link>

                    {/* Right Side: Metadata, Title, Excerpt, Publisher & Actions */}
                    <div className="min-w-0 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        {/* Editorial metadata row + subtle terracotta price badge for paid digital resources */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-slate-warm">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                              className={`font-semibold ${
                                isPaidBook || isPaidResource
                                  ? 'text-[#B55D35]'
                                  : 'text-[#17332A]'
                              }`}
                            >
                              {pub.category}
                            </span>
                            <span aria-hidden="true" className="text-ochre">·</span>
                            <span className="tabular-nums">
                              {formatPublicationDate(pub, 'short')}
                            </span>
                            <span aria-hidden="true" className="text-ochre">·</span>
                            <span>{pub.formatLabel}</span>
                          </div>

                          {regionalResourcePrice && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#B55D35]/12 border border-[#B55D35]/30 text-[11px] font-semibold text-[#B55D35] tabular-nums">
                              <Lock className="w-3 h-3" />
                              <span>{regionalResourcePrice}</span>
                            </span>
                          )}
                        </div>

                        <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-balance">
                          <Link
                            to={`/resources/${slug}`}
                            className={`transition-colors ${
                              isPaidBook
                                ? 'text-charcoal group-hover:text-[#B55D35]'
                                : 'text-[#17332A] group-hover:text-[#B55D35]'
                            }`}
                          >
                            {pub.title}
                          </Link>
                        </h2>

                        <p className="font-sans text-sm text-charcoal/85 leading-relaxed line-clamp-2">
                          {pub.summary}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-ochre/25 space-y-3">
                        <div className="space-y-1">
                          {pub.author && (
                            <p className="text-xs font-medium text-charcoal/85 truncate">
                              By {pub.author}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-xs text-slate-warm">
                            {isPaidBook ? (
                              <BookOpen className="w-3.5 h-3.5 text-[#B55D35] shrink-0" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-ochre shrink-0" />
                            )}
                            <span className="truncate">{pub.institution}</span>
                          </div>
                        </div>

                        {/* Actions Row */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link
                            to={`/resources/${slug}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-sans font-semibold bg-[#17332A] hover:bg-forest-hover text-[#F7F4EE] transition-colors whitespace-nowrap"
                          >
                            <span>{isPaidResource ? 'Preview Excerpt' : 'Read Full Text'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>

                          {isPaidBook && pub.routeTo ? (
                            <Link
                              to={pub.routeTo}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors whitespace-nowrap"
                            >
                              <span>View Book Page</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : isPaidResource ? (
                            <button
                              type="button"
                              onClick={() => handleOpenResourceCheckout(pub)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-sans font-semibold bg-[#B55D35] hover:bg-terracotta-hover text-white transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Purchase Digital Copy</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDirectDownload(pub)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-sans font-semibold border border-[#17332A]/35 text-[#17332A] hover:bg-[#17332A] hover:text-[#F7F4EE] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {isDownloaded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>PDF Downloaded</span>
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
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </div>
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
