import React from 'react';
import { Quote } from 'lucide-react';
import { TESTIMONIALS } from '../data/bookContent';
import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

export const PraiseSection: React.FC = () => {
  return (
    <section id="reviews" className="py-14 sm:py-18 md:py-24 bg-sand/50 border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="max-w-3xl mx-auto text-center mb-10 sm:mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Early Acclaim &amp; Endorsements
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            What Leaders Are Saying
          </h2>
          <p className="text-slate-warm text-sm sm:text-lg leading-relaxed">
            Read by directors, jurists, community organizers, and researchers across the globe.
          </p>
        </Reveal>

        {/* Testimonials Grid */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7 items-stretch">
          {TESTIMONIALS.map((t) => (
            <StaggerItem key={t.id}>
              <div className="h-full bg-paper rounded-xl p-6 sm:p-7 border border-ochre/35 flex flex-col justify-between transition-[border-color,transform,box-shadow] duration-200 hover:border-ochre/80 hover:-translate-y-1 hover:shadow-[0_12px_26px_-14px_rgba(26,58,42,0.16)]">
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
                  <div className="min-w-0">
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
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
};
