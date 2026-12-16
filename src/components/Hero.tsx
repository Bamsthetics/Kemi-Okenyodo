import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import { BOOK_ASSETS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { BOOK_PRICING, BookPriceTier } from '../config/pricing';
import {
  AMAZON_PAPERBACK_CTA_LABEL,
  AMAZON_PAPERBACK_SUBTEXT,
  AMAZON_PAPERBACK_URL,
  trackAmazonClick,
  useBookLaunched,
} from '../utils/bookLaunch';
import { Button } from './ui/Button';
import { EDITORIAL_EASE, HeroItem, HeroStagger } from './MotionPrimitives';

interface HeroProps {
  onOpenPreOrder: (format?: BookFormat) => void;
  onOpenExcerpt?: () => void;
  price?: BookPriceTier;
  amazonKdpUrl?: string;
}

const HERO_MOCKUPS = BOOK_ASSETS.mockups.filter(
  (m) => m.id !== 'mockup-editorial' && !m.isVideo
);

export const Hero: React.FC<HeroProps> = ({
  onOpenPreOrder,
  price = BOOK_PRICING.NGN,
}) => {
  const launched = useBookLaunched();
  const [activeMockupIdx, setActiveMockupIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMockupIdx((prev) => (prev + 1) % HERO_MOCKUPS.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const activeMockup = HERO_MOCKUPS[activeMockupIdx];

  return (
    <section id="overview" className="relative pt-2 pb-14 sm:pb-16 md:pt-6 md:pb-24 overflow-hidden border-b border-ochre/25 bg-paper">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-15%,rgba(164,86,48,0.08),rgba(253,251,247,0))]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-center">
          {/* Left Column on Desktop (Below Book Image on Mobile/Tablet): Editorial Headline & Actions */}
          <HeroStagger className="order-2 lg:order-1 lg:col-span-7 space-y-5 sm:space-y-6">
            <HeroItem>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-terracotta/12 border border-terracotta/30 text-[11px] font-sans font-semibold uppercase tracking-[0.12em] text-terracotta">
                {launched
                  ? 'OFFICIAL RELEASE • DIGITAL & PAPERBACK AVAILABLE'
                  : 'EARLY READER ACCESS • 20% OFF UNTIL DEC 16'}
              </div>
            </HeroItem>

            <HeroItem>
              <h1 className="font-serif text-[2.1rem] sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-charcoal leading-[1.12] text-balance">
                Built With Them: A Life in Public Safety, Justice and the Leadership of Women
              </h1>
            </HeroItem>

            <HeroItem>
              <p className="text-sm sm:text-base text-slate-warm leading-relaxed font-sans w-full max-w-xl">
                Drawing on over two decades in public safety, policing accountability, and governance across Nigeria and West Africa, ‘Kemi Okenyodo shows how lasting institutional change is only possible when built from the ground up.
              </p>
            </HeroItem>

            {/* Key Quote / Verbatim Thesis */}
            <HeroItem>
              <blockquote className="py-4 px-5 rounded-lg bg-sand border border-ochre/35 w-full max-w-xl">
                <p className="font-serif italic text-base sm:text-lg text-charcoal leading-snug">
                  “Security cannot be sustainably delivered to people. It has to be built with them.”
                </p>
              </blockquote>
            </HeroItem>

            {/* Book Conversion Buttons (Terracotta Accent) */}
            <HeroItem>
              <div className="space-y-3.5 pt-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3 sm:gap-3.5">
                  <Button
                    tone="terracotta"
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => onOpenPreOrder('digital')}
                    className="w-full sm:w-auto"
                  >
                    {launched
                      ? `Order Digital Edition — ${price.digitalFormatted}`
                      : 'Get Early Digital Access'}
                  </Button>

                  {launched ? (
                    <div className="flex flex-col items-stretch sm:items-start w-full sm:w-auto">
                      <Button
                        tone="forest"
                        variant="secondary"
                        size="lg"
                        href={AMAZON_PAPERBACK_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackAmazonClick('built-with-them')}
                        rightIcon={<ExternalLink className="w-4 h-4" />}
                        className="w-full sm:w-auto"
                      >
                        {AMAZON_PAPERBACK_CTA_LABEL}
                      </Button>
                      <span className="mt-1.5 text-[11px] font-sans text-slate-warm text-center sm:text-left">
                        {AMAZON_PAPERBACK_SUBTEXT}
                      </span>
                    </div>
                  ) : (
                    <Button
                      tone="forest"
                      variant="secondary"
                      size="lg"
                      href="#formats"
                      className="w-full sm:w-auto"
                    >
                      Print Edition — Coming Soon
                    </Button>
                  )}
                </div>

                {/* Subtle sub-caption */}
                {!launched && (
                  <p className="text-xs sm:text-[13px] font-sans text-slate-warm leading-relaxed">
                    Instant PDF download available now at 20% off (offer ends Dec 16).
                  </p>
                )}

                {/* Trust signals */}
                <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-warm pt-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0" />
                    <span>Instant Paystack checkout (₦ / $)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-terracotta shrink-0" />
                    <span>Instant Digital PDF access</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0" />
                    <span>
                      {launched
                        ? 'Paperback via Amazon · International shipping'
                        : 'Print Edition coming soon on Amazon'}
                    </span>
                  </div>
                </div>
              </div>
            </HeroItem>
          </HeroStagger>

          {/* Right Column on Desktop (First on Mobile/Tablet): Hero Mockup Slideshow */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.14, ease: EDITORIAL_EASE }}
            className="order-1 lg:order-2 lg:col-span-5 flex flex-col items-center lg:items-end"
          >
            <div className="w-full max-w-md flex flex-col items-center">
              <div className="relative w-full aspect-[4/5] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMockup.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  <img
                    src={activeMockup.url}
                    alt={activeMockup.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[96%] w-auto object-contain select-none"
                    loading="eager"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Thumbnail Switcher Buttons (3 clean views in a single row) */}
            <div className="mt-4 grid grid-cols-3 gap-2 w-full max-w-md">
              {HERO_MOCKUPS.map((m, idx) => (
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
                  <img
                    src={m.url}
                    alt={m.title}
                    className="w-9 h-11 object-cover bg-sand rounded-sm shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 pr-1">
                    <p
                      className={`text-[11px] font-semibold leading-tight truncate ${
                        activeMockupIdx === idx ? 'text-terracotta' : 'text-charcoal'
                      }`}
                    >
                      {m.tag}
                    </p>
                    <p className="text-[10px] text-slate-warm whitespace-nowrap">
                      View 0{idx + 1}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Slide indicator dots */}
            <div className="mt-3 flex items-center gap-2">
              {HERO_MOCKUPS.map((_, dotIdx) => (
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
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-warm font-medium">
              <span>Available in:</span>
              <button
                type="button"
                onClick={() => onOpenPreOrder('digital')}
                className="text-charcoal hover:text-terracotta underline underline-offset-2 transition-colors font-medium cursor-pointer"
              >
                Digital PDF (Paystack)
              </button>
              <span aria-hidden="true" className="text-ochre">·</span>
              {launched ? (
                <a
                  href={AMAZON_PAPERBACK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAmazonClick('built-with-them')}
                  className="text-charcoal hover:text-terracotta underline underline-offset-2 transition-colors"
                >
                  Paperback (Amazon — $35)
                </a>
              ) : (
                <a
                  href="#formats"
                  className="text-slate-warm hover:text-forest underline underline-offset-2 transition-colors"
                >
                  Print Edition (Coming Soon on Amazon)
                </a>
              )}
            </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
