import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
  Mail,
  Phone,
  Smartphone,
} from 'lucide-react';
import { FORMAT_OPTIONS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { BOOK_PRICING, BookPriceTier, CurrencyCode } from '../config/pricing';
import {
  AMAZON_PAPERBACK_CTA_LABEL,
  AMAZON_PAPERBACK_URL,
  trackAmazonClick,
  useBookLaunched,
  useEarlyAccessDiscountActive,
} from '../utils/bookLaunch';
import { Button } from './ui/Button';
import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

interface FormatComparisonSectionProps {
  onOpenPreOrder: (format: BookFormat) => void;
  currency?: CurrencyCode;
  price?: BookPriceTier;
  amazonKdpUrl?: string;
}

const PAPERBACK_WAITLIST_STORAGE_KEY = 'kemi_paperback_waitlist_email_v1';

export const FormatComparisonSection: React.FC<FormatComparisonSectionProps> = ({
  onOpenPreOrder,
  currency = 'NGN',
  price = BOOK_PRICING[currency],
}) => {
  const launched = useBookLaunched();
  const discountActive = useEarlyAccessDiscountActive();

  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [isSubmittingWaitlist, setIsSubmittingWaitlist] = useState(false);
  const [waitlistSavedEmail, setWaitlistSavedEmail] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(PAPERBACK_WAITLIST_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  // Standard retail price (₦20,000 / $20) before 20% Early Reader Access discount
  const standardRetailFormatted =
    price.digitalStandardFormatted ?? BOOK_PRICING[currency].digitalStandardFormatted;

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = waitlistEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setWaitlistError('Please enter a valid email address.');
      return;
    }

    setWaitlistError(null);
    setIsSubmittingWaitlist(true);

    try {
      await fetch('/api/resource-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          slug: 'built-with-them-paperback-waitlist',
        }),
      }).catch(() => {
        // Fallback smoothly in local preview without D1 backend
      });

      try {
        window.localStorage.setItem(PAPERBACK_WAITLIST_STORAGE_KEY, trimmed);
      } catch {
        // Ignore storage restrictions
      }
      setWaitlistSavedEmail(trimmed);
      setWaitlistEmail('');
    } finally {
      setIsSubmittingWaitlist(false);
    }
  };

  return (
    <section id="formats" className="py-14 sm:py-18 md:py-24 bg-paper border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="max-w-3xl mx-auto text-center mb-10 sm:mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Order Experiences &amp; Pricing
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest text-balance">
            Choose Your Reading Experience
          </h2>
          <p className="text-slate-warm text-sm sm:text-lg leading-relaxed">
            {launched
              ? 'Instant digital PDF access via Paystack, or order the trade paperback edition worldwide on Amazon.'
              : 'Instant digital PDF access at the early reader rate via Paystack, or reserve updates for the Amazon print edition.'}
          </p>
        </Reveal>

        {/* Simplified Two-Option Pricing Grid */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto items-stretch">
          {FORMAT_OPTIONS.map((format) => {
            const isDigital = format.id === 'digital';

            return (
              <StaggerItem key={format.id}>
                <div
                  className={`relative h-full flex flex-col justify-between rounded-xl border p-5 sm:p-8 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
                    isDigital
                      ? 'bg-paper border-terracotta shadow-[0_12px_28px_-14px_rgba(164,86,48,0.22)] ring-1 ring-terracotta/25'
                      : 'bg-sand/65 border-ochre/40 hover:border-ochre/80 hover:shadow-[0_12px_28px_-14px_rgba(26,58,42,0.14)]'
                  }`}
                >
                  <div>
                    {/* Top Edition Badge / Kicker */}
                    {isDigital ? (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        {discountActive ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-terracotta/12 border border-ochre/55 text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-[0.1em] text-terracotta">
                            EARLY ACCESS OFFER • ENDS DEC 17 (6AM WAT)
                          </span>
                        ) : (
                          <span className="text-xs font-sans font-semibold uppercase tracking-[0.08em] text-terracotta">
                            Digital Edition
                          </span>
                        )}
                        <span className="text-xs font-sans font-semibold text-forest tabular-nums">
                          {currency === 'NGN' ? 'Paystack · NGN (₦)' : 'Paystack · USD ($)'}
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs font-sans font-semibold mb-4 flex items-center justify-between gap-2">
                        <span className="uppercase tracking-[0.08em] text-forest">
                          {launched ? format.badge ?? 'Print Edition' : 'Coming Soon'}
                        </span>
                        <span className="text-forest tabular-nums">Amazon Paperback</span>
                      </div>
                    )}

                    {/* Format icon & pricing */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="p-2.5 rounded-lg bg-sand border border-ochre/30 text-terracotta shrink-0">
                        {isDigital ? (
                          <Smartphone className="w-5 h-5" />
                        ) : (
                          <BookOpen className="w-5 h-5" />
                        )}
                      </div>
                      <div className="text-right">
                        {isDigital ? (
                          <>
                            <div className="flex items-baseline gap-2.5 justify-end flex-wrap">
                              {discountActive && price.digital < (price.digitalStandard ?? BOOK_PRICING[currency].digitalStandard) && (
                                <span className="font-serif text-lg sm:text-xl font-medium text-slate-warm/70 line-through decoration-slate-warm/60 tabular-nums">
                                  {standardRetailFormatted}
                                </span>
                              )}
                              <span className="font-serif text-3xl sm:text-[2rem] font-semibold text-charcoal tabular-nums">
                                {price.digitalFormatted}
                              </span>
                            </div>
                            {discountActive ? (
                              <p className="mt-1 text-[11px] font-sans font-medium text-terracotta leading-snug">
                                Early access rate — standard retail pricing ({standardRetailFormatted}) takes effect Dec 17 at 6:00 AM WAT.
                              </p>
                            ) : (
                              <p className="mt-1 text-[11px] font-sans text-slate-warm leading-snug">
                                Instant digital PDF download via Paystack
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex items-baseline gap-2 justify-end">
                              <span className="font-serif text-3xl font-semibold text-charcoal tabular-nums">
                                $35
                              </span>
                            </div>
                            <span className="text-[11px] font-sans text-slate-warm">
                              {launched ? 'Amazon Print Edition' : 'Coming soon on Amazon'}
                            </span>
                          </>
                        )}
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
                        {discountActive
                          ? 'Get Early Digital Access'
                          : `Order Digital Edition — ${price.digitalFormatted}`}
                      </Button>
                    ) : launched ? (
                      <Button
                        tone="forest"
                        variant="primary"
                        size="md"
                        href={AMAZON_PAPERBACK_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackAmazonClick('built-with-them')}
                        rightIcon={<ExternalLink className="w-4 h-4" />}
                        className="w-full !whitespace-normal text-center leading-snug !px-4 !py-2.5"
                      >
                        {AMAZON_PAPERBACK_CTA_LABEL}
                      </Button>
                    ) : (
                      <div className="space-y-3">
                        <Button
                          type="button"
                          tone="forest"
                          variant="outline"
                          size="md"
                          leftIcon={<Bell className="w-4 h-4" />}
                          onClick={() => setShowWaitlistForm((prev) => !prev)}
                          aria-expanded={showWaitlistForm}
                          className="w-full !whitespace-normal text-center leading-snug !px-4 !py-2.5 text-xs sm:text-sm"
                        >
                          Print Edition — Coming Soon on Amazon
                        </Button>

                        {waitlistSavedEmail ? (
                          <div className="flex items-start gap-2 rounded-lg bg-paper border border-forest/25 px-3.5 py-2.5 text-xs text-forest">
                            <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                            <p className="leading-relaxed">
                              You’re on the print waitlist ({waitlistSavedEmail}). We’ll notify you as soon as the Amazon paperback goes live.
                            </p>
                          </div>
                        ) : (
                          showWaitlistForm && (
                            <form
                              onSubmit={handleWaitlistSubmit}
                              className="rounded-lg bg-paper border border-ochre/35 p-3.5 space-y-2.5"
                            >
                              <p className="text-xs font-sans text-slate-warm leading-relaxed">
                                Leave your email to receive a one-time notification when the Amazon print edition becomes available.
                              </p>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="email"
                                  required
                                  value={waitlistEmail}
                                  onChange={(e) => {
                                    setWaitlistEmail(e.target.value);
                                    if (waitlistError) setWaitlistError(null);
                                  }}
                                  placeholder="you@example.com"
                                  aria-label="Email address for Amazon print edition notification"
                                  className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm rounded-md bg-sand/50 border border-ochre/35 text-charcoal placeholder:text-slate-warm/60 focus:outline-none focus:border-forest"
                                />
                                <Button
                                  type="submit"
                                  tone="forest"
                                  variant="primary"
                                  size="sm"
                                  disabled={isSubmittingWaitlist}
                                  className="w-full sm:w-auto"
                                >
                                  {isSubmittingWaitlist ? 'Saving…' : 'Notify Me'}
                                </Button>
                              </div>
                              {waitlistError && (
                                <p className="text-[11px] font-medium text-terracotta">
                                  {waitlistError}
                                </p>
                              )}
                            </form>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Bulk / Institutional Inquiry Note */}
        <Reveal>
          <div className="mt-10 sm:mt-12 max-w-5xl mx-auto p-6 sm:p-8 rounded-xl bg-sand border border-ochre/35 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h4 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
                Ordering for an Organization, Civic Taskforce, or University Class?
              </h4>
              <p className="text-xs sm:text-sm text-slate-warm max-w-2xl leading-relaxed">
                For institutional orders of 10+ copies, academic adoptions, or speaking engagements with ‘Kemi Okenyodo, contact our desk directly.
              </p>
            </div>
            <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Button
                tone="forest"
                variant="primary"
                size="md"
                href="mailto:contact@kemiokenyodo.com?subject=Institutional%20Order%20Inquiry%20-%20Built%20With%20Them"
                leftIcon={<Mail className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                Request Institutional Order
              </Button>
              <Button
                tone="forest"
                variant="outline"
                size="md"
                href="tel:+2348091257245"
                leftIcon={<Phone className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                +234 809 125 7245
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
