import React from 'react';
import { Check, BookOpen, Smartphone, ShieldCheck, ArrowRight, Layers } from 'lucide-react';
import { FORMAT_OPTIONS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface FormatComparisonSectionProps {
  onOpenPreOrder: (format: BookFormat) => void;
}

export const FormatComparisonSection: React.FC<FormatComparisonSectionProps> = ({ onOpenPreOrder }) => {
  return (
    <section id="formats" className="py-16 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta">
            Order Editions &amp; Pricing
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            Choose Your Reading Experience
          </h2>
          <p className="text-slate-warm text-base sm:text-lg leading-relaxed">
            Select your preferred edition below. Every order includes instant access to the Chapter 1 Preview PDF and private author launch invitations.
          </p>
          <p className="pt-1 text-xs font-sans font-semibold text-terracotta">
            Paperback orders include the complete Digital Bundle at no extra cost.
          </p>
        </div>

        {/* Edition Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
          {FORMAT_OPTIONS.map((format) => {
            const isPaperback = format.id === 'paperback';
            const isDigital = format.id === 'digital';
            const isDuo = format.id === 'duo';

            return (
              <div
                key={format.id}
                className={`relative flex flex-col justify-between rounded-xl border p-6 sm:p-8 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                  isDigital
                    ? 'bg-paper border-terracotta shadow-[0_12px_28px_-14px_rgba(164,86,48,0.22)] ring-1 ring-terracotta/25'
                    : 'bg-sand/65 border-ochre/40 hover:border-ochre/80'
                }`}
              >
                <div>
                  {/* Quiet editorial edition kicker */}
                  <div className="text-xs font-sans font-semibold mb-4 flex items-center justify-between gap-2">
                    <span className={isDigital ? 'text-terracotta' : 'text-forest'}>
                      {isDigital ? 'Primary Pick' : format.badge ?? 'Edition'}
                    </span>
                    <span className="text-forest tabular-nums">
                      Save ${(format.originalPrice - format.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Format icon & pricing */}
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="p-2.5 rounded-lg bg-sand border border-ochre/30 text-terracotta">
                      {isDigital && <Smartphone className="w-5 h-5" />}
                      {isPaperback && <BookOpen className="w-5 h-5" />}
                      {isDuo && <Layers className="w-5 h-5" />}
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline gap-2 justify-end">
                        <span className="font-serif text-3xl font-semibold text-charcoal tabular-nums">
                          ${format.price.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-warm/70 line-through tabular-nums">
                          ${format.originalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-charcoal">
                    {format.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-warm leading-relaxed min-h-[42px]">
                    {format.tagline}
                  </p>

                  {/* Specs Block */}
                  <div className="mt-5 p-3.5 bg-paper rounded-lg border border-ochre/25 text-xs space-y-2 text-slate-warm">
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Fulfillment</span>
                      <span className="font-semibold text-charcoal text-right">{format.specs.delivery}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Format</span>
                      <span className="font-semibold text-charcoal text-right">{format.specs.format}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Perks</span>
                      <span className="font-semibold text-terracotta text-right">{format.specs.extras}</span>
                    </div>
                  </div>

                  {/* Features list */}
                  <div className="mt-6 space-y-3">
                    <div className="text-xs font-semibold text-forest">
                      What’s Included
                    </div>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-charcoal/90">
                      {format.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Pre-order Action Button */}
                <div className="mt-8 pt-6 border-t border-ochre/25">
                  <Button
                    tone="terracotta"
                    variant={isDigital ? 'primary' : 'outline'}
                    size="md"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => onOpenPreOrder(format.id)}
                    className="w-full"
                  >
                    Order {format.id === 'digital' ? 'Digital' : format.id === 'paperback' ? 'Paperback' : 'Duo'}
                  </Button>
                  <p className="mt-2.5 text-center text-[11px] text-slate-warm flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-ochre" />
                    <span>Price-lock guarantee · Instant Chapter 1 bonus</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bulk purchase note */}
        <div className="mt-12 p-6 sm:p-8 rounded-xl bg-sand border border-ochre/35 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h4 className="font-serif text-xl font-semibold text-forest">
              Ordering for an Organization, Civic Taskforce, or University Class?
            </h4>
            <p className="text-xs sm:text-sm text-slate-warm max-w-2xl leading-relaxed">
              Special tiered discounts (up to 35% off), bulk physical shipping consignments, and customized virtual keynote sessions with author Kemi Okenyodo are available for orders of 10+ copies.
            </p>
          </div>
          <Button
            tone="forest"
            variant="primary"
            size="md"
            onClick={() => onOpenPreOrder('duo')}
          >
            Request Institutional Order
          </Button>
        </div>
      </div>
    </section>
  );
};
