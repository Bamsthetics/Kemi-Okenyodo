import React, { useState } from 'react';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
import { CHAPTERS, SAMPLE_CHAPTER_TEXT } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface InsideTheBookSectionProps {
  onOpenExcerpt: () => void;
  onOpenPreOrder: (format?: BookFormat) => void;
}

export const InsideTheBookSection: React.FC<InsideTheBookSectionProps> = ({
  onOpenExcerpt,
  onOpenPreOrder,
}) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const currentChapter = CHAPTERS[activeChapterIdx];

  return (
    <section id="inside" className="py-16 md:py-24 bg-sand/45 border-b border-ochre/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta">
            Table of Contents &amp; Core Frameworks
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            Inside “Built With Them”
          </h2>
          <p className="text-slate-warm text-base sm:text-lg leading-relaxed">
            Six comprehensive parts moving from frontline diagnostics to enduring institutional charters. Explore the chapter roadmap or read Chapter 1 online right now.
          </p>
        </div>

        {/* Two-Column Interactive Chapter Browser */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Chapter Selector List (5 cols) */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-warm px-1 mb-2">
              Select a Chapter
            </div>
            {CHAPTERS.map((chap, idx) => (
              <button
                type="button"
                key={chap.number}
                onClick={() => setActiveChapterIdx(idx)}
                className={`w-full p-4 rounded-lg border text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 flex items-start gap-3.5 group cursor-pointer ${
                  activeChapterIdx === idx
                    ? 'border-terracotta bg-paper ring-1 ring-terracotta/25'
                    : 'border-ochre/30 bg-paper/75 hover:bg-paper hover:border-ochre'
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold mt-0.5 px-2 py-0.5 rounded-sm tabular-nums transition-colors ${
                    activeChapterIdx === idx
                      ? 'bg-terracotta text-white'
                      : 'bg-sand text-forest'
                  }`}
                >
                  {chap.number}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs text-slate-warm mb-1">
                    <span className="font-semibold text-[11px] text-terracotta">
                      {chap.part}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
                      <Clock className="w-3 h-3 text-ochre" />
                      {chap.readTime}
                    </span>
                  </div>
                  <h4
                    className={`font-serif text-lg font-semibold leading-snug transition-colors ${
                      activeChapterIdx === idx
                        ? 'text-charcoal'
                        : 'text-charcoal group-hover:text-terracotta'
                    }`}
                  >
                    {chap.title}
                  </h4>
                  <p className="text-xs text-slate-warm line-clamp-1 mt-1 font-sans">
                    {chap.description}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Active Chapter Spotlight Card (7 cols) */}
          <div className="lg:col-span-7 bg-paper rounded-xl border border-ochre/35 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ochre/25 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-sans font-semibold text-terracotta">
                  <span>{currentChapter.part}</span>
                  <span aria-hidden="true" className="text-ochre">·</span>
                  <span className="tabular-nums">Chapter {currentChapter.number}</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-snug">
                  {currentChapter.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-warm tabular-nums">
                {currentChapter.readTime}
              </span>
            </div>

            {/* Deep dive description */}
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-slate-warm">
                  The Core Inquiry
                </h4>
                <p className="text-charcoal text-sm sm:text-base leading-relaxed mt-1.5 font-sans">
                  {currentChapter.description}
                </p>
              </div>

              {/* Key Takeaway Quote (clean top/bottom hairline rules) */}
              <blockquote className="py-5 border-y border-ochre/45 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-terracotta">
                  <BookOpen className="w-3.5 h-3.5 text-ochre" />
                  <span>Strategic Takeaway</span>
                </div>
                <p className="font-serif italic text-lg sm:text-xl text-charcoal leading-snug">
                  “{currentChapter.keyTakeaway}”
                </p>
              </blockquote>
            </div>

            {/* Teaser excerpt quote if Chapter 1 */}
            {activeChapterIdx === 0 && (
              <div className="p-5 bg-sand border border-ochre/35 rounded-lg space-y-2">
                <div className="text-xs font-semibold text-forest">
                  Excerpt Teaser
                </div>
                <p className="text-sm sm:text-base text-charcoal font-serif italic leading-relaxed">
                  {SAMPLE_CHAPTER_TEXT.epigraph}
                </p>
                <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
                  {SAMPLE_CHAPTER_TEXT.content[0]}
                </p>
              </div>
            )}

            {/* Actions for this chapter: Forest Green primary + Terracotta book accent */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                tone="forest"
                variant="primary"
                size="md"
                leftIcon={<BookOpen className="w-4 h-4" />}
                onClick={onOpenExcerpt}
                className="flex-1"
              >
                Read Full Chapter 1 Excerpt
              </Button>

              <Button
                tone="terracotta"
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onOpenPreOrder('paperback')}
              >
                Order Book
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
