import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/bookContent';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Orders', 'Formats', 'Shipping'];

  const filteredFaqs =
    activeCategory === 'All'
      ? FAQS
      : FAQS.filter((f) => f.category === activeCategory);

  const toggleFaq = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="py-16 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10 space-y-2">
          <div className="text-xs font-sans font-semibold text-terracotta">
            Got Questions?
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-forest">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-warm text-sm sm:text-base">
            Everything you need to know about the launch, order perks, and fulfillment.
          </p>

          {/* Category Filter Tabs */}
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 mt-6 p-1 bg-sand border border-ochre/30 rounded-md">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setOpenIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-xs text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-forest text-paper'
                    : 'text-slate-warm hover:text-forest'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={faq.question}
                className="bg-sand/60 rounded-lg border border-ochre/35 overflow-hidden transition-colors hover:border-ochre/70"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(i)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-serif text-lg sm:text-xl font-semibold text-charcoal hover:text-forest transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-ochre shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-forest' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-slate-warm text-sm font-sans leading-relaxed border-t border-ochre/20 pt-3.5 bg-paper/75">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
