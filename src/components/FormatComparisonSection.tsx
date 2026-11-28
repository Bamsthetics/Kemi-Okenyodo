import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  Mail,
  Phone,
  Smartphone,
} from 'lucide-react';
import { FORMAT_OPTIONS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { BOOK_PRICING, BookPriceTier, CurrencyCode } from '../config/pricing';
import { DEFAULT_AMAZON_KDP_URL, sanitizeExternalUrl } from '../utils/cmsStore';
import { trackKdpClick } from '../utils/apiClient';
import { Button } from './ui/Button';

interface FormatComparisonSectionProps {
  onOpenPreOrder: (format: BookFormat) => void;
  currency?: CurrencyCode;
  price?: BookPriceTier;
  amazonKdpUrl?: string;
}

export const FormatComparisonSection: React.FC<FormatComparisonSectionProps> = ({
  onOpenPreOrder,
  currency = 'NGN',
  price = BOOK_PRICING[currency],
  amazonKdpUrl,
}) => {
  const resolvedKdpUrl = sanitizeExternalUrl(amazonKdpUrl, DEFAULT_AMAZON_KDP_URL);
  return (
    <section id="formats" className="py-16 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Order Experiences &amp; Pricing
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            Choose Your Reading Experience
          </h2>
          <p className="text-slate-warm text-base sm:text-lg leading-relaxed">
            Instant digital PDF experience via Paystack, or print paperback fulfilled exclusively via Amazon KDP.
          </p>
        </div>

        {/* Simplified Two-Option Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">
          {FORMAT_OPTIONS.map((format) => {
            const isDigital = format.id === 'digital';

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
                    <span
                      className={`uppercase tracking-[0.08em] ${
                        isDigital ? 'text-terracotta' : 'text-forest'
                      }`}
                    >
                      {format.badge ?? 'Edition'}
                    </span>
                    <span className="text-forest tabular-nums">
                      {isDigital
                        ? currency === 'NGN'
                          ? 'Paystack · NGN (₦)'
                          : 'Paystack · USD ($)'
                        : 'Amazon KDP'}
                    </span>
                  </div>

                  {/* Format icon & pricing */}
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="p-2.5 rounded-lg bg-sand border border-ochre/30 text-terracotta">
                      {isDigital ? (
                        <Smartphone className="w-5 h-5" />
                      ) : (
                        <BookOpen className="w-5 h-5" />
                      )}
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline gap-2 justify-end">
                        <span className="font-serif text-3xl font-semibold text-charcoal tabular-nums">
                          {isDigital ? price.digitalFormatted : price.paperbackFormatted}
                        </span>
                      </div>
                      <span className="text-[11px] font-sans text-slate-warm">
                        {isDigital
                          ? currency === 'NGN'
                            ? 'Nigerian Naira (₦) via Paystack'
                            : 'US Dollars ($) via Paystack'
                          : 'Fulfilled globally in print via Amazon KDP'}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                    {format.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-warm leading-relaxed">
                    {format.tagline}
                  </p>

                  {/* Specs Block */}
                  <div className="mt-5 p-4 bg-paper rounded-lg border border-ochre/25 text-xs space-y-2 text-slate-warm">
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Fulfillment</span>
                      <span className="font-semibold text-charcoal text-right">
                        {format.specs.delivery}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Format</span>
                      <span className="font-semibold text-charcoal text-right">
                        {format.specs.format}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-medium">Details</span>
                      <span className="font-semibold text-terracotta text-right">
                        {format.specs.extras}
                      </span>
                    </div>
                  </div>

                  {/* Features list */}
                  <div className="mt-6 space-y-3">
                    <div className="text-xs font-semibold text-forest uppercase tracking-[0.08em]">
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

                {/* Action Area */}
                <div className="mt-8 pt-6 border-t border-ochre/25 space-y-3">
                  {isDigital ? (
                    <Button
                      tone="terracotta"
                      variant="primary"
                      size="md"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      onClick={() => onOpenPreOrder('digital')}
                      className="w-full"
                    >
                      Order Digital Experience (PDF)
                    </Button>
                  ) : (
                    <Button
                      tone="forest"
                      variant="primary"
                      size="md"
                      href={resolvedKdpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackKdpClick('built-with-them')}
                      rightIcon={<ExternalLink className="w-4 h-4" />}
                      className="w-full"
                    >
                      Order Paperback Experience on Amazon KDP
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bulk / Institutional Inquiry Note */}
        <div className="mt-12 max-w-5xl mx-auto p-6 sm:p-8 rounded-xl bg-sand border border-ochre/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h4 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
              Ordering for an Organization, Civic Taskforce, or University Class?
            </h4>
            <p className="text-xs sm:text-sm text-slate-warm max-w-2xl leading-relaxed">
              For institutional orders of 10+ copies, academic adoptions, or speaking engagements with ‘Kemi Okenyodo, contact our desk directly. For order or website support, write to{' '}
              <a
                href="mailto:tech@kemiokenyodo.com"
                className="font-semibold text-forest hover:text-terracotta underline underline-offset-2"
              >
                tech@kemiokenyodo.com
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              tone="forest"
              variant="primary"
              size="md"
              href="mailto:contact@kemiokenyodo.com?subject=Institutional%20Order%20Inquiry%20-%20Built%20With%20Them"
              leftIcon={<Mail className="w-4 h-4" />}
            >
              Request Institutional Order
            </Button>
            <Button
              tone="forest"
              variant="outline"
              size="md"
              href="tel:+2348091257245"
              leftIcon={<Phone className="w-4 h-4" />}
            >
              +234 809 125 7245
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
