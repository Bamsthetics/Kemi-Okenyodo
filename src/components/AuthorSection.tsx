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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Author Presentation (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
            <div className="relative w-full max-w-sm">
              <img
                src="/images/kemi-okenyodo-author.png"
                alt="Oluwakemi (‘Kemi) Okenyodo"
                className="w-full h-auto object-contain block select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -bottom-px h-[12%] bg-[linear-gradient(to_top,#FDFBF7_0%,rgba(253,251,247,0)_100%)]"
              />
            </div>

            {/* Author Key Milestones */}
            <div className="mt-5 grid grid-cols-2 gap-3 w-full max-w-sm text-xs">
              <div className="p-4 bg-sand rounded-lg border border-ochre/35">
                <span className="font-semibold text-forest block text-xl font-serif tabular-nums">
                  20+ Yrs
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
            <div className="text-xs font-sans font-semibold text-forest uppercase tracking-[0.12em]">
              About the Author
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance leading-[1.15]">
              Two Decades on the Frontlines of Justice &amp; Public Safety
            </h2>

            <div className="space-y-4 text-charcoal/90 text-base leading-relaxed font-sans max-w-2xl">
              <p>
                <strong className="font-semibold text-charcoal">Oluwakemi (‘Kemi) Okenyodo</strong> is a distinguished rule of law, justice sector reform, and security governance strategist. As Founder and Executive Director of the Rule of Law and Empowerment Initiative (also known as <em>Partners West Africa – Nigeria, PWAN</em>), she has stood at the crossroads of complex institutional reform, citizen mobilization, and community justice.
              </p>
              <p>
                For over two decades, Kemi has worked tirelessly to dismantle the adversarial barriers separating state institutions from the citizens they are sworn to serve. Her pioneering work across CLEEN Foundation, the Justice 4 All (J4A) Programme, and PWAN has shaped policing accountability, judicial oversight, and women’s leadership across Nigeria and West Africa.
              </p>
              <p>
                In <em className="font-serif text-lg">Built With Them</em>, Kemi synthesizes these hard-won frontline lessons into a candid, practical roadmap—demonstrating how durable institutional transformation emerges when reform is built alongside the people it is meant to serve.
              </p>
            </div>

            {/* Author Pull Quote */}
            <blockquote className="py-5 px-6 bg-sand rounded-lg border border-ochre/40 space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-terracotta text-xs font-semibold uppercase tracking-[0.08em]">
                <Quote className="w-4 h-4 text-ochre" />
                <span>Core Thesis</span>
              </div>
              <p className="font-serif italic text-lg sm:text-xl text-charcoal leading-relaxed">
                “Security cannot be sustainably delivered to people. It has to be built with them.”
              </p>
            </blockquote>

            {/* Author Action */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Button
                tone="terracotta"
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onOpenPreOrder('digital')}
              >
                Order Digital Edition (PDF)
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
