import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, ShieldCheck, Play, BookOpen } from 'lucide-react';
import { BOOK_ASSETS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface HeroProps {
  onOpenPreOrder: (format?: BookFormat) => void;
  onOpenExcerpt?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenPreOrder,
  onOpenExcerpt,
}) => {
  const [activeMockupIdx, setActiveMockupIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMockupIdx((prev) => (prev + 1) % BOOK_ASSETS.mockups.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const activeMockup = BOOK_ASSETS.mockups[activeMockupIdx];

  return (
    <section id="overview" className="relative pt-8 pb-16 md:pt-14 md:pb-24 overflow-hidden border-b border-ochre/25 bg-paper">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-15%,rgba(164,86,48,0.08),rgba(253,251,247,0))]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Editorial Headline & Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-warm">
              <span className="font-semibold text-terracotta">New Release</span>
              <span aria-hidden="true" className="text-ochre">·</span>
              <span className="text-charcoal">By Kemi Okenyodo</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-charcoal leading-[1.12] text-balance">
              Built with them: A life in public safety, justice, and the leadership of women
            </h1>

            <p className="text-sm sm:text-base text-slate-warm leading-relaxed font-sans max-w-xl text-balance">
              A definitive practical playbook for participatory governance, community-led reform, and institutional transformation that endures.
            </p>

            {/* Key Quote / Excerpt */}
            <blockquote className="py-4 px-5 rounded-lg bg-sand border border-ochre/35 max-w-xl">
              <p className="font-serif italic text-base sm:text-lg text-charcoal leading-snug">
                “When we build <span className="font-semibold text-terracotta">for</span> people, we generate resistance. When we build <span className="font-semibold text-terracotta">with</span> them, policy becomes enduring reality.”
              </p>
              <footer className="mt-2 text-xs font-sans font-medium text-slate-warm">
                — Excerpt from the Introduction
              </footer>
            </blockquote>

            {/* Book Conversion Buttons (Terracotta Accent) */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Button
                  tone="terracotta"
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => onOpenPreOrder('digital')}
                >
                  Order Digital — $14.99
                </Button>

                <Button
                  tone="terracotta"
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenPreOrder('paperback')}
                >
                  Order Paperback — $24.99
                </Button>
              </div>

              {onOpenExcerpt && (
                <div>
                  <button
                    type="button"
                    onClick={onOpenExcerpt}
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-forest-hover underline underline-offset-4 decoration-ochre/60 hover:decoration-forest transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-ochre transition-transform duration-200 group-hover:scale-105" />
                    <span>Read Chapter 1 Preview</span>
                  </button>
                </div>
              )}

              {/* Trust signals */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-warm pt-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span>Instant eBook download on launch day</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-terracotta shrink-0" />
                  <span>Author-signed bookplate for paperback</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span>DRM-free Kindle, ePub &amp; PDF</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Mockup / Video Slideshow */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-md aspect-[4/5] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMockup.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {activeMockup.isVideo ? (
                    <div className="relative w-full h-full max-h-[96%] flex items-center justify-center rounded-xl overflow-hidden bg-black">
                      <video
                        src={activeMockup.url}
                        poster={activeMockup.poster}
                        playsInline
                        autoPlay
                        muted
                        loop
                        controls
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <img
                      src={activeMockup.url}
                      alt={activeMockup.title}
                      referrerPolicy="no-referrer"
                      className="max-h-[96%] w-auto object-contain select-none"
                      loading="eager"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Thumbnail Switcher Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2 w-full max-w-md justify-center">
              {BOOK_ASSETS.mockups.map((m, idx) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setActiveMockupIdx(idx)}
                  className={`group relative flex items-center gap-1.5 p-1.5 rounded-lg border text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 cursor-pointer ${
                    activeMockupIdx === idx
                      ? 'border-terracotta bg-sand shadow-2xs ring-1 ring-terracotta'
                      : 'border-ochre/30 bg-paper hover:border-ochre'
                  }`}
                  title={m.title}
                >
                  {m.isVideo ? (
                    <div className="w-10 h-12 bg-forest rounded-sm flex items-center justify-center text-white shrink-0">
                      <Play className="w-4 h-4 fill-current text-ochre" />
                    </div>
                  ) : (
                    <img
                      src={m.url}
                      alt={m.title}
                      className="w-10 h-12 object-cover bg-sand rounded-sm shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="hidden sm:block pr-1.5">
                    <p
                      className={`text-[11px] font-semibold leading-tight whitespace-nowrap ${
                        activeMockupIdx === idx ? 'text-terracotta' : 'text-charcoal'
                      }`}
                    >
                      {m.tag}
                    </p>
                    <p className="text-[10px] text-slate-warm whitespace-nowrap">
                      {m.isVideo ? 'Play Video' : `View 0${idx + 1}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Slide indicator dots */}
            <div className="mt-3 flex items-center gap-2">
              {BOOK_ASSETS.mockups.map((_, dotIdx) => (
                <button
                  type="button"
                  key={dotIdx}
                  onClick={() => setActiveMockupIdx(dotIdx)}
                  aria-label={`Go to slide ${dotIdx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeMockupIdx === dotIdx
                      ? 'w-6 bg-terracotta'
                      : 'w-2 bg-ochre/40 hover:bg-ochre'
                  }`}
                />
              ))}
            </div>

            {/* Quick format indicators */}
            <div className="mt-3 flex items-center gap-4 text-xs text-slate-warm font-medium">
              <span>Available in:</span>
              <button
                type="button"
                onClick={() => onOpenPreOrder('digital')}
                className="text-charcoal hover:text-terracotta underline underline-offset-2 transition-colors font-medium cursor-pointer"
              >
                eBook / Kindle ($14.99)
              </button>
              <span aria-hidden="true" className="text-ochre">·</span>
              <button
                type="button"
                onClick={() => onOpenPreOrder('paperback')}
                className="text-charcoal hover:text-terracotta underline underline-offset-2 transition-colors cursor-pointer"
              >
                Paperback ($24.99)
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
