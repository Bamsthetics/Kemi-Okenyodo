import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/bookContent';
import { EDITORIAL_EASE, Reveal } from './MotionPrimitives';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="py-14 sm:py-18 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="text-center mb-10 space-y-2">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Got Questions?
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-forest">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-warm text-sm sm:text-base">
            Everything you need to know about ordering, formats, and fulfillment.
          </p>
        </Reveal>

        {/* FAQ Accordion */}
        <Reveal delay={0.08} className="space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={faq.question}
                className="bg-sand/60 rounded-lg border border-ochre/35 overflow-hidden transition-colors hover:border-ochre/70"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(i)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-serif text-base sm:text-xl font-semibold text-charcoal hover:text-forest transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-ochre shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-forest' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-5 text-slate-warm text-sm font-sans leading-relaxed border-t border-ochre/20 pt-3.5 bg-paper/75">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
};
