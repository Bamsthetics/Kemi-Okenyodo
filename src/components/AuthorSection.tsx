import React from 'react';
import { ArrowRight, Quote } from 'lucide-react';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface AuthorSectionProps {
  onOpenPreOrder: (format?: BookFormat) => void;
}

export const AuthorSection: React.FC<AuthorSectionProps> = ({ onOpenPreOrder }) => {
  return (
    <section id="author" className="py-16 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Author Presentation (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-sm aspect-[4/5] rounded-xl overflow-hidden bg-forest border border-ochre/40 shadow-lg flex flex-col justify-end p-7">
              <div className="absolute inset-0 bg-gradient-to-t from-[#11261C] via-forest/80 to-forest-hover/40" />
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C58B64_1px,transparent_1px)] [background-size:18px_18px]" />

              <div className="relative z-10 text-paper space-y-3">
                <div className="text-xs font-sans font-semibold text-ochre">
                  About the Author
                </div>
                <h3 className="font-serif text-3xl font-semibold text-paper tracking-tight">
                  Kemi Okenyodo
                </h3>
                <p className="text-paper/80 text-xs sm:text-sm leading-relaxed">
                  Executive Director, Rule of Law Strategist &amp; Frontline Governance Reformer.
                </p>

                <div className="pt-3 border-t border-paper/15 flex items-center gap-3 text-xs text-paper/75">
                  <span>25+ Years Experience</span>
                  <span aria-hidden="true" className="text-ochre">·</span>
                  <span>West Africa &amp; Global</span>
                </div>
              </div>
            </div>

            {/* Author Key Milestones */}
            <div className="mt-5 grid grid-cols-2 gap-3 w-full max-w-sm text-xs">
              <div className="p-4 bg-sand rounded-lg border border-ochre/35">
                <span className="font-semibold text-forest block text-xl font-serif tabular-nums">
                  25+ Yrs
                </span>
                <span className="text-slate-warm text-xs mt-0.5 block">
                  Frontline Reform Experience
                </span>
              </div>
              <div className="p-4 bg-sand rounded-lg border border-ochre/35">
                <span className="font-semibold text-terracotta block text-xl font-serif tabular-nums">
                  40+
                </span>
                <span className="text-slate-warm text-xs mt-0.5 block">
                  Civic &amp; Security Coalitions
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative Biography & Philosophy (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-sans font-semibold text-forest">
              The Voice Behind the Movement
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance leading-[1.15]">
              “Sustainable Reform Cannot Be Imposed. It Must Be Co-Owned.”
            </h2>

            <div className="space-y-4 text-charcoal/90 text-base leading-relaxed font-sans max-w-2xl">
              <p>
                <strong className="font-semibold text-charcoal">Kemi Okenyodo</strong> is a distinguished rule of law, justice sector reform, and security governance strategist. As the Executive Director of the Rule of Law and Empowerment Initiative (also known as <em>Partners West Africa Nigeria – PWAN</em>), she has stood at the crossroads of complex institutional reform, citizen mobilization, and community justice.
              </p>
              <p>
                For over two decades, Kemi has worked tirelessly to dismantle the adversarial barriers separating state institutions from the citizens they are sworn to serve. Her pioneering frameworks in citizen-led police oversight, judicial accountability, and participatory civic dialogue have been adopted across regional bodies, national taskforces, and international development agendas.
              </p>
              <p>
                In <em className="font-serif text-lg">Built With Them</em>, Kemi synthesizes these hard-won frontline lessons into a candid, compassionate, and actionable roadmap. She rejects the myth that policy is made solely in ivory towers, demonstrating instead how true transformation emerges when leaders sit humbly in the dust with those most impacted.
              </p>
            </div>

            {/* Author Pull Quote (hairline top/bottom Warm Ochre rules) */}
            <blockquote className="py-5 px-6 bg-sand rounded-lg border border-ochre/40 space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-terracotta text-xs font-semibold">
                <Quote className="w-4 h-4 text-ochre" />
                <span>A Message from Kemi</span>
              </div>
              <p className="font-serif italic text-lg text-charcoal leading-relaxed">
                “This book is for every reformer who has stared at an empty room, every community organizer whose voice went unheard, and every public official who suspects there is a better, more humane way to lead.”
              </p>
            </blockquote>

            {/* Author Action */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Button
                tone="terracotta"
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onOpenPreOrder('paperback')}
              >
                Order Author-Signed Edition
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
