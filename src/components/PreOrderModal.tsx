import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { BookFormat, OrderConfirmation } from '../types/book';
import { BookPriceTier, CurrencyCode } from '../config/pricing';
import {
  CMS_UPDATE_EVENT,
  DEFAULT_AMAZON_KDP_URL,
  formatCurrencyPrice,
  getBuiltWithThemPublication,
  getLiveAmazonKdpUrl,
  getLiveBookPricing,
  getSiteSettings,
  sanitizeExternalUrl,
} from '../utils/cmsStore';
import {
  fetchLiveSiteSettings,
  fetchPublicResourceBySlug,
  isJsonResponse,
  trackKdpClick,
} from '../utils/apiClient';
import { Button } from './ui/Button';

export interface PaidResourceCheckout {
  slug: string;
  title: string;
  priceNgn: number;
  priceUsd: number;
  publisher?: string;
  category?: string;
}

interface PreOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFormat?: BookFormat;
  currency?: CurrencyCode;
  price?: BookPriceTier;
  amazonKdpUrl?: string;
  resource?: PaidResourceCheckout | null;
  onOrderComplete?: (order: OrderConfirmation) => void;
}

export const PreOrderModal: React.FC<PreOrderModalProps> = ({
  isOpen,
  onClose,
  initialFormat = 'digital',
  currency = 'NGN',
  price,
  amazonKdpUrl,
  resource = null,
  onOrderComplete,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(
    resource ? 'digital' : initialFormat
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [livePricing, setLivePricing] = useState(() =>
    getLiveBookPricing(getSiteSettings(), getBuiltWithThemPublication())
  );
  const [liveKdpUrl, setLiveKdpUrl] = useState(() =>
    getLiveAmazonKdpUrl(getBuiltWithThemPublication(), getSiteSettings())
  );

  React.useEffect(() => {
    let active = true;
    const sync = () => {
      if (!active) return;
      const settings = getSiteSettings();
      const bookPub = getBuiltWithThemPublication();
      setLivePricing(getLiveBookPricing(settings, bookPub));
      setLiveKdpUrl(getLiveAmazonKdpUrl(bookPub, settings));
    };
    window.addEventListener(CMS_UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);

    void Promise.all([
      fetchPublicResourceBySlug('built-with-them'),
      fetchLiveSiteSettings(),
    ]).then(([bookPub, s]) => {
      if (!active) return;
      const resolvedSettings = s ?? getSiteSettings();
      const resolvedBook = bookPub ?? getBuiltWithThemPublication();
      setLivePricing(getLiveBookPricing(resolvedSettings, resolvedBook));
      setLiveKdpUrl(getLiveAmazonKdpUrl(resolvedBook, resolvedSettings));
    });

    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedFormat(resource ? 'digital' : initialFormat);
      setCheckoutError(null);
      setIsSubmitting(false);
      const settings = getSiteSettings();
      const bookPub = getBuiltWithThemPublication();
      setLivePricing(getLiveBookPricing(settings, bookPub));
      setLiveKdpUrl(getLiveAmazonKdpUrl(bookPub, settings));
    }
  }, [initialFormat, isOpen, resource]);

  if (!isOpen) return null;

  const isResourceCheckout = Boolean(resource);
  const activePricing = price ?? livePricing[currency];

  const numericAmount = resource
    ? currency === 'NGN'
      ? Number(resource.priceNgn || 0)
      : Number(resource.priceUsd || 0)
    : activePricing.digital;

  const displayPrice = formatCurrencyPrice(numericAmount, currency);
  const resolvedKdpUrl = sanitizeExternalUrl(
    amazonKdpUrl || liveKdpUrl,
    DEFAULT_AMAZON_KDP_URL
  );

  const handleSubmitDigitalOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setCheckoutError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setCheckoutError('Please enter a valid email address.');
      return;
    }

    setCheckoutError(null);
    setIsSubmitting(true);

    const itemSlug = resource ? resource.slug : 'built-with-them';

    try {
      const res = await fetch('/api/checkout/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          buyer_name: trimmedName,
          buyer_email: trimmedEmail,
          item_slug: itemSlug,
          currency,
        }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        setCheckoutError(
          'Live Paystack checkout endpoint (/api/checkout/initialize) is not available in this preview environment. Deploy to Cloudflare Pages to process live payments.'
        );
        setIsSubmitting(false);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authorization_url?: string;
        reference?: string;
        error?: string;
      };

      if (!res.ok || !data.authorization_url) {
        setCheckoutError(
          data.error || 'Unable to start Paystack checkout. Please check your details and try again.'
        );
        setIsSubmitting(false);
        return;
      }

      if (!data.authorization_url.startsWith('https://')) {
        setCheckoutError('Received an invalid checkout redirect URL.');
        setIsSubmitting(false);
        return;
      }

      window.location.href = data.authorization_url;
    } catch {
      setCheckoutError('Network error connecting to checkout. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleKdpClick = () => {
    trackKdpClick('built-with-them');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-paper rounded-xl shadow-2xl border border-ochre/35 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-5 sm:p-6 bg-forest text-paper flex items-center justify-between border-b border-ochre/30">
          <div className="pr-3">
            <div className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
              {isResourceCheckout
                ? 'Purchase Digital Publication'
                : 'Order Built With Them'}
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-paper mt-0.5 leading-snug">
              {resource
                ? resource.title
                : 'Built With Them: A Life in Public Safety, Justice and the Leadership of Women'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-paper/75 hover:text-paper rounded-md transition-colors cursor-pointer shrink-0"
            aria-label="Close order modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6">
            {/* Experience Switcher — shown for Built With Them, hidden for single paid digital resource */}
            {!isResourceCheckout ? (
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-forest uppercase tracking-[0.08em]">
                  Select Experience
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('digital')}
                    className={`p-3.5 rounded-lg border text-left transition-[border-color,background-color] cursor-pointer ${
                      selectedFormat === 'digital'
                        ? 'border-terracotta bg-sand ring-1 ring-terracotta/40'
                        : 'border-ochre/30 bg-paper hover:border-ochre'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
                        <Smartphone className="w-3.5 h-3.5 text-terracotta" />
                        <span>Digital Experience (PDF)</span>
                      </span>
                      {selectedFormat === 'digital' && (
                        <Check className="w-3.5 h-3.5 text-terracotta shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-warm">
                      {currency === 'NGN'
                        ? 'Paystack (₦) · Instant PDF'
                        : 'Paystack ($) · Instant PDF'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedFormat('paperback')}
                    className={`p-3.5 rounded-lg border text-left transition-[border-color,background-color] cursor-pointer ${
                      selectedFormat === 'paperback'
                        ? 'border-forest bg-sand ring-1 ring-forest/35'
                        : 'border-ochre/30 bg-paper hover:border-ochre'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
                        <BookOpen className="w-3.5 h-3.5 text-forest" />
                        <span>Paperback Experience</span>
                      </span>
                      {selectedFormat === 'paperback' && (
                        <Check className="w-3.5 h-3.5 text-forest shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-warm">
                      Fulfilled via Amazon KDP
                    </p>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-sand border border-terracotta/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-md bg-paper border border-ochre/30 text-terracotta shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-charcoal truncate">
                      Digital Copy · Protected PDF
                    </div>
                    <div className="text-[11px] text-slate-warm">
                      Instant tokenized delivery · Up to 5 downloads
                    </div>
                  </div>
                </div>
                <span className="font-serif text-xl font-semibold text-terracotta tabular-nums shrink-0">
                  {displayPrice}
                </span>
              </div>
            )}

            {selectedFormat === 'digital' || isResourceCheckout ? (
              <form onSubmit={handleSubmitDigitalOrder} className="space-y-5">
                {/* Buyer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-warm mb-1">
                      Full Name <span className="text-terracotta">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Oluwaseun Adeleke"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-warm mb-1">
                      Email Address <span className="text-terracotta">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="border-t border-ochre/25 pt-3.5 space-y-1.5 text-xs text-slate-warm">
                  <div className="flex justify-between gap-4">
                    <span className="truncate">
                      {isResourceCheckout
                        ? `Digital PDF (${resource?.category || 'Paid Publication'})`
                        : 'Digital Experience (High-Res PDF · All 16 Chapters)'}
                    </span>
                    <span className="font-semibold text-charcoal tabular-nums shrink-0">
                      {displayPrice}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Fulfillment</span>
                    <span className="font-medium text-forest text-right">
                      Instant Tokenized PDF (Up to 5 Downloads)
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <p className="text-xs font-medium text-terracotta bg-terracotta/10 border border-terracotta/25 rounded-md px-3 py-2 leading-relaxed">
                    {checkoutError}
                  </p>
                )}

                <Button
                  type="submit"
                  tone="terracotta"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  rightIcon={!isSubmitting ? <ArrowRight className="w-4 h-4" /> : undefined}
                  className="w-full"
                >
                  {isSubmitting
                    ? 'Redirecting to Paystack...'
                    : `Pay with Paystack (${displayPrice})`}
                </Button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-warm text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span>
                    Secure regional checkout ({currency}). For order support, contact{' '}
                    <a
                      href="mailto:tech@kemiokenyodo.com"
                      className="text-forest font-semibold underline underline-offset-2"
                    >
                      tech@kemiokenyodo.com
                    </a>
                    .
                  </span>
                </div>
              </form>
            ) : (
              /* Paperback Fulfillment — Exclusively via Amazon KDP */
              <div className="space-y-4">
                <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-forest uppercase tracking-[0.08em]">
                      Paperback Experience via Amazon KDP
                    </span>
                    <span className="font-serif text-lg font-semibold text-charcoal tabular-nums">
                      {activePricing.paperbackFormatted}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
                    Fulfilled globally in print via Amazon KDP with tracked doorstep delivery worldwide.
                  </p>
                  <Button
                    tone="forest"
                    variant="primary"
                    size="md"
                    href={resolvedKdpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleKdpClick}
                    rightIcon={<ExternalLink className="w-4 h-4" />}
                    className="w-full"
                  >
                    Order Paperback Experience on Amazon KDP
                  </Button>
                </div>
              </div>
            )}
          </div>
      </div>
    </div>
  );
};
