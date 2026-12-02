import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { CHAPTERS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';
import {
  EDITORIAL_EASE,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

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
    <section id="inside" className="py-14 sm:py-18 md:py-24 bg-sand/45 border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="max-w-3xl mx-auto text-center mb-10 sm:mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Selected Chapters &amp; Manuscript Excerpts
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            Inside “Built With Them”
          </h2>
          <p className="text-slate-warm text-sm sm:text-lg leading-relaxed">
            Sixteen candid chapters spanning two decades of policing accountability, judicial reform, and women’s leadership in Nigeria. Explore selected chapters below.
          </p>
        </Reveal>

        {/* Two-Column Interactive Chapter Browser */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Chapter Selector List (5 cols) */}
          <Reveal className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-warm uppercase tracking-[0.1em] px-1 mb-2">
              Selected Chapters
            </div>
            {CHAPTERS.map((chap, idx) => (
              <button
                type="button"
                key={chap.number}
                onClick={() => setActiveChapterIdx(idx)}
                className={`w-full p-3.5 sm:p-4 rounded-lg border text-left transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 flex items-start gap-3.5 group cursor-pointer ${
                  activeChapterIdx === idx
                    ? 'border-terracotta bg-paper ring-1 ring-terracotta/25 shadow-[0_8px_20px_-12px_rgba(164,86,48,0.28)]'
                    : 'border-ochre/30 bg-paper/75 hover:bg-paper hover:border-ochre'
                }`}
              >
                <span
                  className={`font-sans text-xs font-semibold mt-0.5 px-2 py-0.5 rounded-sm tabular-nums transition-colors ${
                    activeChapterIdx === idx
                      ? 'bg-terracotta text-white'
                      : 'bg-sand text-forest'
                  }`}
                >
                  {chap.number}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-warm mb-1">
                    <span className="font-semibold text-[11px] text-terracotta truncate">
                      {chap.part}
                    </span>
                    <span className="flex items-center gap-1 font-sans text-[11px] tabular-nums shrink-0">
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

            {/* "And more..." indicator directly after the 4th chapter */}
            <div className="p-4 rounded-lg border border-dashed border-ochre/50 bg-paper/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-serif text-base font-semibold text-forest">
                  And more…
                </p>
                <p className="text-xs text-slate-warm font-sans mt-0.5">
                  12 additional chapters across all 16 candid essays in the complete book.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPreOrder('digital')}
                className="text-xs font-sans font-semibold text-terracotta hover:text-terracotta-hover underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
              >
                Get All 16 →
              </button>
            </div>
          </Reveal>

          {/* Active Chapter Spotlight Card (7 cols) with Smooth Animated Switch */}
          <Reveal delay={0.08} className="lg:col-span-7 bg-paper rounded-xl border border-ochre/35 p-5 sm:p-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentChapter.number}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ochre/25 pb-5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-sans font-semibold text-terracotta">
                      <span>{currentChapter.part}</span>
                      <span aria-hidden="true" className="text-ochre">·</span>
                      <span className="tabular-nums">Chapter {currentChapter.number}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-snug">
                      {currentChapter.title}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right text-xs font-sans text-slate-warm tabular-nums space-y-0.5">
                    <div className="font-semibold text-charcoal">{currentChapter.readTime}</div>
                    <div className="text-[11px]">{currentChapter.pageRange}</div>
                  </div>
                </div>

                {/* Deep dive description */}
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-warm uppercase tracking-[0.08em]">
                      The Core Inquiry
                    </h4>
                    <p className="text-charcoal text-sm sm:text-base leading-relaxed mt-1.5 font-sans">
                      {currentChapter.description}
                    </p>
                  </div>

                  {/* Strategic Takeaway Quote */}
                  <blockquote className="py-5 border-y border-ochre/45 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-terracotta">
                      <span className="inline-flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-ochre" />
                        <span>Strategic Takeaway</span>
                      </span>
                      <span className="text-[11px] font-medium text-slate-warm">
                        {currentChapter.takeawayCitation}
                      </span>
                    </div>
                    <p className="font-serif italic text-lg sm:text-xl text-charcoal leading-snug">
                      “{currentChapter.keyTakeaway}”
                    </p>
                  </blockquote>
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Button
                    tone="forest"
                    variant="primary"
                    size="md"
                    leftIcon={<BookOpen className="w-4 h-4" />}
                    onClick={onOpenExcerpt}
                    className="flex-1"
                  >
                    Read Chapter 1 Preview
                  </Button>

                  <Button
                    tone="terracotta"
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => onOpenPreOrder('digital')}
                  >
                    Order Book
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </Reveal>
        </div>

        {/* Essential Reading For */}
        <div className="mt-14 sm:mt-16 pt-10 sm:pt-12 border-t border-ochre/25">
          <Reveal>
            <h3 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-forest text-center mb-8">
              Essential Reading For
            </h3>
          </Reveal>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                index: '01',
                title: 'Policymakers & Reformers',
                desc: 'Tired of white papers that gather dust without adoption.',
              },
              {
                index: '02',
                title: 'Civic & NGO Leaders',
                desc: 'Seeking frameworks to turn community anger into durable power.',
              },
              {
                index: '03',
                title: 'Institutional Executives',
                desc: 'Navigating transparency, public trust, and systemic change.',
              },
              {
                index: '04',
                title: 'Researchers & Students',
                desc: 'Studying public administration, human rights, and rule of law.',
              },
            ].map((item) => (
              <StaggerItem key={item.index}>
                <div className="h-full p-5 sm:p-6 bg-paper rounded-lg border border-ochre/35 space-y-2.5 transition-[border-color,transform,box-shadow] duration-200 hover:border-ochre hover:-translate-y-1 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.14)]">
                  <span className="font-sans text-sm font-semibold text-terracotta tracking-[0.08em] tabular-nums block">
                    {item.index}
                  </span>
                  <h4 className="font-serif text-lg sm:text-xl font-semibold text-charcoal leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-warm leading-relaxed">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
};
