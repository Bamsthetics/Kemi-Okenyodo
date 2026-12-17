import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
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
  formatCurrencyPrice,
  getBuiltWithThemPublication,
  getLiveBookPricing,
  getSiteSettings,
} from '../utils/cmsStore';
import {
  fetchLiveSiteSettings,
  fetchPublicResourceBySlug,
  isJsonResponse,
} from '../utils/apiClient';
import {
  AMAZON_PAPERBACK_CTA_LABEL,
  AMAZON_PAPERBACK_URL,
  trackAmazonClick,
  useBookLaunched,
  useEarlyAccessDiscountActive,
} from '../utils/bookLaunch';
import {
  PURCHASED_ORDERS_UPDATE_EVENT,
  PurchasedOrderRecord,
  getPurchasedOrderForSlug,
} from '../utils/purchasedOrders';
import { OrderRecoveryForm } from './OrderRecoveryModal';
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
  const [showRecovery, setShowRecovery] = useState(false);
  const targetSlug = resource ? resource.slug : 'built-with-them';
  const [ownedOrder, setOwnedOrder] = useState<PurchasedOrderRecord | null>(() =>
    getPurchasedOrderForSlug(targetSlug)
  );
  const launched = useBookLaunched();
  const discountActive = useEarlyAccessDiscountActive();
  const [livePricing, setLivePricing] = useState(() =>
    getLiveBookPricing(getSiteSettings(), getBuiltWithThemPublication())
  );

  React.useEffect(() => {
    let active = true;
    const sync = () => {
      if (!active) return;
      const settings = getSiteSettings();
      const bookPub = getBuiltWithThemPublication();
      setLivePricing(getLiveBookPricing(settings, bookPub));
    };
    sync();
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
    });

    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [discountActive]);

  React.useEffect(() => {
    const syncOwned = () => setOwnedOrder(getPurchasedOrderForSlug(targetSlug));
    syncOwned();
    window.addEventListener(PURCHASED_ORDERS_UPDATE_EVENT, syncOwned);
    window.addEventListener('storage', syncOwned);
    return () => {
      window.removeEventListener(PURCHASED_ORDERS_UPDATE_EVENT, syncOwned);
      window.removeEventListener('storage', syncOwned);
    };
  }, [targetSlug]);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedFormat(resource ? 'digital' : initialFormat);
      setCheckoutError(null);
      setIsSubmitting(false);
      setShowRecovery(false);
      setOwnedOrder(getPurchasedOrderForSlug(targetSlug));
      const settings = getSiteSettings();
      const bookPub = getBuiltWithThemPublication();
      setLivePricing(getLiveBookPricing(settings, bookPub));
    }
  }, [initialFormat, isOpen, resource, targetSlug, discountActive]);

  if (!isOpen) return null;

  const isResourceCheckout = Boolean(resource);
  const activePricing = price ?? livePricing[currency];

  const numericAmount = resource
    ? currency === 'NGN'
      ? Number(resource.priceNgn || 0)
      : Number(resource.priceUsd || 0)
    : activePricing.digital;

  const displayPrice = formatCurrencyPrice(numericAmount, currency);
  const standardRetailFormatted =
    activePricing.digitalStandardFormatted ??
    formatCurrencyPrice(currency === 'NGN' ? 20000 : 20, currency);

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

  const handleAmazonPaperbackClick = () => {
    trackAmazonClick('built-with-them');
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
          {showRecovery ? (
            <OrderRecoveryForm
              onBack={() => setShowRecovery(false)}
              backLabel="Back to Checkout"
            />
          ) : (
            <>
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
                        <span>Digital Experience</span>
                      </span>
                      {selectedFormat === 'digital' && (
                        <Check className="w-3.5 h-3.5 text-terracotta shrink-0" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5 text-[11px] text-slate-warm flex-wrap">
                      {discountActive && numericAmount < (activePricing.digitalStandard ?? (currency === 'NGN' ? 20000 : 20)) ? (
                        <>
                          <span className="line-through text-slate-warm/70 tabular-nums">
                            {standardRetailFormatted}
                          </span>
                          <span className="font-semibold text-terracotta tabular-nums">
                            {displayPrice}
                          </span>
                          <span>· Launch Offer</span>
                        </>
                      ) : (
                        <span className="font-semibold text-terracotta tabular-nums">
                          Paystack ({displayPrice})
                        </span>
                      )}
                    </div>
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
                        <span>Paperback Edition</span>
                      </span>
                      {selectedFormat === 'paperback' && (
                        <Check className="w-3.5 h-3.5 text-forest shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-warm">
                      {launched ? 'Amazon · $35' : 'Coming soon on Amazon'}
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
              <div className="space-y-5">
                {ownedOrder && (
                  <div className="p-3.5 sm:p-4 rounded-lg bg-sand border border-terracotta/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-forest">
                          You already own this digital edition
                        </p>
                        <p className="text-[11px] font-mono text-slate-warm truncate">
                          Ref: {ownedOrder.reference}
                        </p>
                      </div>
                    </div>
                    <a
                      href={ownedOrder.download_url}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </a>
                  </div>
                )}

                {!isResourceCheckout && discountActive && (
                  <div className="p-3.5 rounded-lg bg-sand/85 border border-ochre/40 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-sans font-semibold uppercase tracking-[0.11em] text-terracotta">
                        Early Access Offer • Ends Dec 17 (6AM WAT)
                      </div>
                      <p className="text-[11px] text-slate-warm mt-0.5">
                        Instant PDF download via Paystack
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2 shrink-0">
                      {numericAmount < (activePricing.digitalStandard ?? (currency === 'NGN' ? 20000 : 20)) && (
                        <span className="font-serif text-sm sm:text-base text-slate-warm/70 line-through decoration-slate-warm/60 tabular-nums">
                          {standardRetailFormatted}
                        </span>
                      )}
                      <span className="font-serif text-xl sm:text-2xl font-semibold text-charcoal tabular-nums">
                        {displayPrice}
                      </span>
                    </div>
                  </div>
                )}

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
                    For order support, contact{' '}
                    <a
                      href="mailto:tech@kemiokenyodo.com"
                      className="text-forest font-semibold underline underline-offset-2"
                    >
                      tech@kemiokenyodo.com
                    </a>
                    .
                  </span>
                </div>

                <div className="pt-1 text-center border-t border-ochre/20">
                  <button
                    type="button"
                    onClick={() => setShowRecovery(true)}
                    className="text-xs font-medium text-forest hover:text-terracotta underline underline-offset-4 decoration-ochre/60 hover:decoration-terracotta transition-colors cursor-pointer"
                  >
                    Already purchased? Retrieve your download link
                  </button>
                </div>
              </form>
              </div>
            ) : (
              /* Paperback Fulfillment — Amazon Paperback */
              <div className="space-y-4">
                <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-forest uppercase tracking-[0.08em]">
                      {launched
                        ? 'Amazon Paperback Edition'
                        : 'Print Edition — Coming Soon on Amazon'}
                    </span>
                    <span className="font-serif text-lg font-semibold text-charcoal tabular-nums">
                      $35
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
                    {launched
                      ? 'Fulfilled in print via Amazon ($35) for readers in Nigeria and worldwide.'
                      : 'The print edition ($35) is launching soon on Amazon. Start reading immediately with the Digital Edition.'}
                  </p>
                  {launched ? (
                    <Button
                      tone="forest"
                      variant="primary"
                      size="md"
                      href={AMAZON_PAPERBACK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleAmazonPaperbackClick}
                      rightIcon={<ExternalLink className="w-4 h-4" />}
                      className="w-full !whitespace-normal text-center leading-snug"
                    >
                      {AMAZON_PAPERBACK_CTA_LABEL}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      tone="terracotta"
                      variant="primary"
                      size="md"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      onClick={() => setSelectedFormat('digital')}
                      className="w-full"
                    >
                      Get Early Digital Access ({displayPrice})
                    </Button>
                  )}
                </div>
              </div>
            )}
            </>
          )}
          </div>
      </div>
    </div>
  );
};
