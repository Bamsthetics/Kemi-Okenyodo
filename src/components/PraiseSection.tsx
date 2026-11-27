import React from 'react';
import { Quote } from 'lucide-react';
import { TESTIMONIALS } from '../data/bookContent';

export const PraiseSection: React.FC = () => {
  return (
    <section id="reviews" className="py-16 md:py-24 bg-sand/50 border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Early Acclaim &amp; Endorsements
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            What Leaders Are Saying
          </h2>
          <p className="text-slate-warm text-base sm:text-lg leading-relaxed">
            Read by directors, jurists, community organizers, and researchers across the globe.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-paper rounded-xl p-7 border border-ochre/35 flex flex-col justify-between transition-[border-color,transform] duration-200 hover:border-ochre/80 hover:-translate-y-0.5"
            >
              <div>
                <Quote className="w-7 h-7 text-ochre/50 mb-4" />
                <p className="font-serif text-lg sm:text-xl text-charcoal leading-relaxed italic">
                  “{t.quote}”
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-ochre/25 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-forest text-paper flex items-center justify-center font-serif font-semibold text-sm shrink-0">
                  {t.avatarInitials}
                </div>
                <div>
                  <h4 className="font-sans font-semibold text-sm text-charcoal leading-snug">
                    {t.author}
                  </h4>
                  <p className="text-xs text-slate-warm leading-tight">
                    {t.role}
                  </p>
                  <p className="text-[11px] text-slate-warm/85 mt-0.5">
                    {t.organization} · {t.location}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
