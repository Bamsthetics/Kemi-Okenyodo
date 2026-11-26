import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, FileText, Search, X } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { PublicationPreviewModal } from '../components/PublicationPreviewModal';
import { PUBLICATIONS, Publication, PublicationCategory } from '../data/publicationsData';

type FilterTab = 'All' | PublicationCategory;

export const ResourcesPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePublication, setActivePublication] = useState<Publication | null>(null);

  const counts = useMemo(() => {
    const research = PUBLICATIONS.filter((p) => p.category === 'Research Papers').length;
    const booksReports = PUBLICATIONS.filter((p) => p.category === 'Books & Reports').length;
    return {
      All: PUBLICATIONS.length,
      'Research Papers': research,
      'Books & Reports': booksReports,
    };
  }, []);

  const filteredPublications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PUBLICATIONS.filter((pub) => {
      const matchesCategory = selectedCategory === 'All' || pub.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        pub.title.toLowerCase().includes(query) ||
        pub.summary.toLowerCase().includes(query) ||
        pub.institution.toLowerCase().includes(query) ||
        pub.year.toLowerCase().includes(query) ||
        pub.formatLabel.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery]);

  const filterTabs: Array<{ key: FilterTab; label: string }> = [
    { key: 'All', label: `All (${counts.All})` },
    { key: 'Research Papers', label: `Research Papers (${counts['Research Papers']})` },
    { key: 'Books & Reports', label: `Books & Reports (${counts['Books & Reports']})` },
  ];

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-ochre/25">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-sans font-semibold text-forest">
                Publications &amp; Policy Archive · 12 Works
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest leading-tight text-balance">
                Resources Library
              </h1>
              <p className="font-sans text-base text-slate-warm leading-relaxed">
                Research papers, election security threat assessments, policy briefs, and major reports authored and led by Oluwakemi (’Kemi) Okenyodo across governance, police accountability, and women’s security leadership.
              </p>
            </div>

            <div className="shrink-0">
              <Button
                tone="terracotta"
                variant="primary"
                size="sm"
                to="/builtwiththem"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Explore Built With Them
              </Button>
            </div>
          </div>

          {/* Filter Tabs & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter publications by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-sand border border-ochre/35 rounded-md self-start"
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
                      ? 'bg-forest text-paper'
                      : 'text-slate-warm hover:text-forest'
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
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal placeholder:text-slate-warm/70 focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest transition-colors"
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
            {PUBLICATIONS.length} publications
            {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
          </div>

          {/* Archive Grid */}
          {filteredPublications.length === 0 ? (
            <div className="bg-sand border border-ochre/35 rounded-lg p-10 text-center space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                No matching publications found
              </h2>
              <p className="text-sm text-slate-warm max-w-md mx-auto">
                Try adjusting your search keywords or switching back to all twelve archived works.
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredPublications.map((pub) => {
                const isFeaturedBook = Boolean(pub.routeTo);

                return (
                  <article
                    key={pub.id}
                    onClick={() => setActivePublication(pub)}
                    className={`group rounded-lg p-6 flex flex-col justify-between gap-5 border transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 cursor-pointer ${
                      isFeaturedBook
                        ? 'bg-paper border-terracotta/60 hover:border-terracotta hover:shadow-[0_12px_26px_-12px_rgba(164,86,48,0.22)]'
                        : 'bg-sand border-ochre/35 hover:border-ochre/80 hover:shadow-[0_12px_26px_-12px_rgba(26,58,42,0.16)]'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Unboxed editorial metadata */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans text-slate-warm">
                        <span className={`font-semibold ${isFeaturedBook ? 'text-terracotta' : 'text-forest'}`}>
                          {pub.category}
                        </span>
                        <span aria-hidden="true" className="text-ochre">·</span>
                        <span className="tabular-nums">{pub.year}</span>
                        <span aria-hidden="true" className="text-ochre">·</span>
                        <span>{pub.formatLabel}</span>
                      </div>

                      <h2
                        className={`font-serif text-2xl font-semibold leading-snug text-balance transition-colors ${
                          isFeaturedBook
                            ? 'text-charcoal group-hover:text-terracotta'
                            : 'text-forest group-hover:text-forest-hover'
                        }`}
                      >
                        {pub.title}
                      </h2>

                      <p className="font-sans text-sm text-charcoal/85 leading-relaxed line-clamp-3">
                        {pub.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-ochre/25 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-slate-warm">
                        {isFeaturedBook ? (
                          <BookOpen className="w-3.5 h-3.5 text-terracotta shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-ochre shrink-0" />
                        )}
                        <span className="truncate">{pub.institution}</span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        {isFeaturedBook && pub.routeTo ? (
                          <div
                            className="flex flex-wrap items-center gap-2.5 w-full justify-between"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              tone="terracotta"
                              variant="primary"
                              size="sm"
                              to={pub.routeTo}
                              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                            >
                              View Book Page
                            </Button>
                            <button
                              type="button"
                              onClick={() => setActivePublication(pub)}
                              className="text-xs font-semibold text-forest hover:text-forest-hover underline underline-offset-4 decoration-ochre/60 cursor-pointer"
                            >
                              Preview Entry
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActivePublication(pub);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-forest-hover transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs"
                          >
                            <span className="group-hover:underline underline-offset-4 decoration-ochre">
                              Preview Entry
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />

      <PublicationPreviewModal
        publication={activePublication}
        onClose={() => setActivePublication(null)}
      />
    </div>
  );
};
