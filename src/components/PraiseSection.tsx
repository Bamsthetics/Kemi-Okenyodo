import React from 'react';
import { Quote } from 'lucide-react';
import { TESTIMONIALS } from '../data/bookContent';

export const PraiseSection: React.FC = () => {
  return (
    <section id="reviews" className="py-16 md:py-24 bg-sand/50 border-b border-ochre/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta">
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

        {/* Reader Audience Taxonomy */}
        <div className="mt-16 pt-12 border-t border-ochre/25">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
              Essential Reading For
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-left">
            {[
              {
                num: '01',
                title: 'Policymakers & Reformers',
                desc: 'Tired of white papers that gather dust without adoption.',
              },
              {
                num: '02',
                title: 'Civic & NGO Leaders',
                desc: 'Seeking frameworks to turn community anger into durable power.',
              },
              {
                num: '03',
                title: 'Institutional Executives',
                desc: 'Navigating transparency, public trust, and systemic change.',
              },
              {
                num: '04',
                title: 'Researchers & Students',
                desc: 'Studying public administration, human rights, and rule of law.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="p-5 bg-paper rounded-lg border border-ochre/35 space-y-1.5"
              >
                <span className="text-terracotta font-serif font-semibold text-lg block tabular-nums">
                  {item.num}
                </span>
                <h5 className="font-serif font-semibold text-forest text-lg leading-snug">
                  {item.title}
                </h5>
                <p className="text-xs text-slate-warm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
