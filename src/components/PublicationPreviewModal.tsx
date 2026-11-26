import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Check, Download, FileText, X } from 'lucide-react';
import { Publication } from '../data/publicationsData';
import { downloadPublicationPdf } from '../utils/pdfGenerator';
import { Button } from './ui/Button';

interface PublicationPreviewModalProps {
  publication: Publication | null;
  onClose: () => void;
}

export const PublicationPreviewModal: React.FC<PublicationPreviewModalProps> = ({
  publication,
  onClose,
}) => {
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    setActivePageIdx(0);
    setDownloaded(false);
  }, [publication?.id]);

  useEffect(() => {
    if (!publication) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [publication, onClose]);

  if (!publication) return null;

  const activePreview = publication.previewPages[activePageIdx] ?? publication.previewPages[0];

  const handleDownload = () => {
    downloadPublicationPdf(publication);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-paper text-charcoal rounded-xl border border-ochre/40 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Academic Header Bar */}
        <div className="bg-forest text-paper px-6 sm:px-8 py-5 sm:py-6 border-b border-ochre/30 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-sans text-paper/80">
              <span className="font-semibold text-ochre">{publication.category}</span>
              <span aria-hidden="true" className="text-paper/40">·</span>
              <span className="tabular-nums font-medium text-paper">{publication.year}</span>
              <span aria-hidden="true" className="text-paper/40">·</span>
              <span>{publication.formatLabel}</span>
              <span aria-hidden="true" className="text-paper/40">·</span>
              <span>{publication.pages}</span>
            </div>

            <h2
              id="pub-modal-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-paper leading-snug text-balance"
            >
              {publication.title}
            </h2>

            <p className="text-xs sm:text-sm font-sans text-paper/75">
              {publication.author} · {publication.institution}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close publication preview"
            className="p-2 rounded-md text-paper/75 hover:text-paper hover:bg-forest-hover transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Academic Detail Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
          {/* Abstract / Executive Summary */}
          <section className="space-y-3">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
              Abstract &amp; Executive Summary
            </h3>
            <div className="space-y-3 font-sans text-sm sm:text-base text-charcoal/90 leading-relaxed max-w-3xl">
              {publication.abstract.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Key Takeaways */}
          <section className="pt-6 border-t border-ochre/25 space-y-4">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
              Key Takeaways
            </h3>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {publication.keyTakeaways.map((takeaway, idx) => (
                <li
                  key={idx}
                  className="bg-sand border border-ochre/30 rounded-lg p-4 space-y-1.5"
                >
                  <span className="font-serif text-base font-semibold text-terracotta tabular-nums block">
                    0{idx + 1}
                  </span>
                  <p className="font-sans text-xs sm:text-sm text-charcoal/90 leading-relaxed">
                    {takeaway}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Archival Document Preview Pane */}
          <section className="pt-6 border-t border-ochre/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-ochre shrink-0" />
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
                  Document Preview
                </h3>
              </div>

              {/* Page Selector Tabs */}
              <div
                role="tablist"
                aria-label="Document preview pages"
                className="inline-flex items-center gap-1 p-1 bg-sand border border-ochre/30 rounded-md self-start sm:self-auto"
              >
                {publication.previewPages.map((pg, idx) => (
                  <button
                    key={pg.pageNumber}
                    type="button"
                    role="tab"
                    aria-selected={activePageIdx === idx}
                    onClick={() => setActivePageIdx(idx)}
                    className={`px-3 py-1 text-xs font-sans font-semibold rounded-xs transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      activePageIdx === idx
                        ? 'bg-forest text-paper'
                        : 'text-slate-warm hover:text-forest'
                    }`}
                  >
                    {pg.pageNumber}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Archival Paper Sheet */}
            {activePreview && (
              <div className="bg-sand/65 border border-ochre/40 rounded-lg p-5 sm:p-8">
                <div className="bg-paper border border-ochre/30 rounded-md p-6 sm:p-8 max-w-2xl mx-auto shadow-2xs space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-sans text-slate-warm pb-3 border-b border-ochre/20">
                    <span className="truncate pr-4">{publication.institution}</span>
                    <span className="font-sans uppercase tracking-[0.06em] tabular-nums shrink-0">{activePreview.pageNumber}</span>
                  </div>

                  <h4 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal leading-snug">
                    {activePreview.heading}
                  </h4>

                  <p className="font-serif text-base sm:text-lg text-charcoal/90 leading-relaxed">
                    {activePreview.body}
                  </p>

                  <div className="pt-4 border-t border-ochre/15 flex items-center justify-between text-[11px] font-sans text-slate-warm">
                    <span>{publication.author}</span>
                    <span className="tabular-nums">{publication.year}</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="px-6 sm:px-8 py-4 bg-sand border-t border-ochre/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-sans text-slate-warm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-ochre shrink-0" />
            <span>Open-access archival edition · Formatted for research citation</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {publication.routeTo && (
              <Button
                tone="terracotta"
                variant="primary"
                size="sm"
                to={publication.routeTo}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={onClose}
              >
                Explore Book &amp; Order
              </Button>
            )}

            <Button
              tone="forest"
              variant={publication.routeTo ? 'outline' : 'primary'}
              size="sm"
              leftIcon={downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              onClick={handleDownload}
            >
              {downloaded ? 'PDF Downloaded' : 'Download Free PDF'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
