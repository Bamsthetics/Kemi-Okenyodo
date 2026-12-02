import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatCurrencyPrice } from '../utils/cmsStore';
import { isJsonResponse } from '../utils/apiClient';
import { isSafeDownloadUrl, savePurchasedOrder } from '../utils/purchasedOrders';
import { Button } from './ui/Button';

interface VerifiedOrderPayload {
  status: 'paid';
  download_url: string;
  reference: string;
  item_slug: string;
  item_title: string;
  buyer_name: string;
  buyer_email: string;
  currency: 'NGN' | 'USD';
  amount: number;
  downloads_used: number;
  downloads_remaining: number;
}

interface PaymentVerificationModalProps {
  backLabel?: string;
}

export const PaymentVerificationModal: React.FC<PaymentVerificationModalProps> = ({
  backLabel = 'Continue Reading',
}) => {
  const [reference, setReference] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'verifying' | 'paid' | 'error'>('verifying');
  const [verifiedOrder, setVerifiedOrder] = useState<VerifiedOrderPayload | null>(null);
  const [downloadsRemaining, setDownloadsRemaining] = useState<number>(5);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const verifyPayment = useCallback(async (refCode: string) => {
    setStatus('verifying');
    setErrorMessage(null);

    try {
      const res = await fetch(
        `/api/checkout/verify?reference=${encodeURIComponent(refCode)}`,
        {
          method: 'GET',
          headers: { Accept: 'application/json' },
        }
      );

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        setStatus('error');
        setErrorMessage(
          'Live Paystack verification requires Cloudflare Pages Functions. Deploy to Cloudflare to verify live transactions.'
        );
        return;
      }

      const data = (await res.json().catch(() => ({}))) as Partial<VerifiedOrderPayload> & {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || data.status !== 'paid' || !data.download_url) {
        setStatus('error');
        setErrorMessage(
          data.error ||
            'We could not confirm this payment yet. If you were debited, please retry in a few seconds or contact contact@kemiokenyodo.com.'
        );
        return;
      }

      const remaining =
        typeof data.downloads_remaining === 'number'
          ? Math.max(0, data.downloads_remaining)
          : Math.max(0, 5 - (Number(data.downloads_used ?? 0) || 0));

      const verified: VerifiedOrderPayload = {
        status: 'paid',
        download_url: data.download_url,
        reference: data.reference || refCode,
        item_slug: data.item_slug || 'built-with-them',
        item_title: data.item_title || 'Built With Them',
        buyer_name: data.buyer_name || 'Reader',
        buyer_email: data.buyer_email || '',
        currency: data.currency === 'USD' ? 'USD' : 'NGN',
        amount: Number(data.amount ?? 0) || 0,
        downloads_used: Number(data.downloads_used ?? 0) || 0,
        downloads_remaining: remaining,
      };

      savePurchasedOrder({
        reference: verified.reference,
        item_slug: verified.item_slug,
        item_title: verified.item_title,
        download_url: verified.download_url,
        buyer_email: verified.buyer_email,
      });

      setVerifiedOrder(verified);
      setDownloadsRemaining(remaining);
      setStatus('paid');
    } catch {
      setStatus('error');
      setErrorMessage(
        'Network error while confirming your payment. Please click Retry Verification.'
      );
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const paymentParam = params.get('payment');
      const refParam = (params.get('reference') || params.get('trxref') || '').trim();

      if (paymentParam === 'verify' && refParam) {
        setReference(refParam);
        setIsOpen(true);
        void verifyPayment(refParam);
      }
    } catch {
      // Non-blocking
    }
  }, [verifyPayment]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('payment');
      url.searchParams.delete('reference');
      url.searchParams.delete('trxref');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore history errors
    }
  };

  const handleCopyRef = () => {
    const refText = verifiedOrder?.reference || reference;
    if (!refText) return;
    navigator.clipboard?.writeText(refText).catch(() => {});
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleDownloadClick = () => {
    setDownloadsRemaining((prev) => Math.max(0, prev - 1));
  };

  if (!isOpen || !reference) return null;

  const safeDownloadHref =
    verifiedOrder && isSafeDownloadUrl(verifiedOrder.download_url)
      ? verifiedOrder.download_url
      : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-verify-heading"
    >
      <div
        className="relative w-full max-w-lg bg-paper rounded-xl shadow-2xl border border-ochre/35 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-5 sm:p-6 bg-forest text-paper flex items-center justify-between border-b border-ochre/30">
          <div className="pr-3">
            <div className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
              {status === 'paid'
                ? 'Payment Verified'
                : status === 'error'
                ? 'Verification Notice'
                : 'Confirming Payment'}
            </div>
            <h3
              id="payment-verify-heading"
              className="font-serif text-lg sm:text-xl font-semibold text-paper mt-0.5 leading-snug"
            >
              {verifiedOrder?.item_title || 'Digital Edition Delivery'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-paper/75 hover:text-paper rounded-md transition-colors cursor-pointer shrink-0"
            aria-label="Close payment confirmation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {status === 'verifying' && (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-forest/10 text-forest flex items-center justify-center mx-auto border border-forest/20">
                <Loader2 className="w-7 h-7 animate-spin text-terracotta" />
              </div>
              <h4 className="font-serif text-2xl font-semibold text-forest">
                Verifying Your Payment…
              </h4>
              <p className="text-xs sm:text-sm text-slate-warm max-w-sm mx-auto leading-relaxed">
                Confirming transaction <span className="font-mono text-charcoal">{reference}</span>{' '}
                with Paystack and preparing your secure PDF link.
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-full bg-terracotta/12 text-terracotta flex items-center justify-center mx-auto border border-terracotta/25">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h4 className="font-serif text-2xl font-semibold text-forest">
                  Unable to Confirm Yet
                </h4>
                <p className="text-xs sm:text-sm text-slate-warm leading-relaxed max-w-md mx-auto">
                  {errorMessage}
                </p>
                <p className="text-xs font-mono text-slate-warm">Reference: {reference}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  type="button"
                  tone="terracotta"
                  variant="primary"
                  size="md"
                  onClick={() => void verifyPayment(reference)}
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                  className="flex-1"
                >
                  Retry Verification
                </Button>
                <Button
                  type="button"
                  tone="forest"
                  variant="outline"
                  size="md"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          )}

          {status === 'paid' && verifiedOrder && (
            <>
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-forest/10 text-forest flex items-center justify-center mx-auto border border-forest/20">
                  <Check className="w-7 h-7 stroke-[2.5]" />
                </div>
                <h4 className="font-serif text-2xl font-semibold text-forest">
                  Digital Order Confirmed
                </h4>
                <p className="text-xs sm:text-sm text-slate-warm max-w-md mx-auto leading-relaxed">
                  Your secure PDF is ready below
                  {verifiedOrder.buyer_email ? (
                    <>
                      {' '}
                      and a receipt with your download link has been emailed to{' '}
                      <strong className="text-charcoal">{verifiedOrder.buyer_email}</strong>
                    </>
                  ) : null}
                  .
                </p>
              </div>

              {/* Order Summary */}
              <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 text-xs sm:text-sm space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-warm font-medium">Reference</span>
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="font-mono text-xs font-semibold text-terracotta hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{verifiedOrder.reference}</span>
                    {copiedRef ? (
                      <CheckCheck className="w-3.5 h-3.5 text-forest" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-ochre" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-warm font-medium">Publication</span>
                  <span className="font-semibold text-charcoal text-right line-clamp-1">
                    {verifiedOrder.item_title}
                  </span>
                </div>

                {verifiedOrder.amount > 0 && (
                  <div className="flex items-center justify-between pt-2 border-t border-ochre/25">
                    <span className="text-slate-warm font-medium">Amount Paid</span>
                    <span className="font-semibold text-forest font-serif text-lg tabular-nums">
                      {formatCurrencyPrice(verifiedOrder.amount, verifiedOrder.currency)}
                    </span>
                  </div>
                )}
              </div>

              {/* Instant Download Action */}
              {safeDownloadHref && (
                <a
                  href={safeDownloadHref}
                  onClick={handleDownloadClick}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-terracotta hover:bg-terracotta-hover text-white font-sans text-sm font-semibold transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    Download PDF ({downloadsRemaining}{' '}
                    {downloadsRemaining === 1 ? 'download' : 'downloads'} remaining)
                  </span>
                </a>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-warm text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                <span>
                  Need help? Email{' '}
                  <a
                    href="mailto:contact@kemiokenyodo.com"
                    className="text-forest font-semibold underline underline-offset-2"
                  >
                    contact@kemiokenyodo.com
                  </a>{' '}
                  with your reference.
                </span>
              </div>

              <Button
                tone="forest"
                variant="outline"
                size="md"
                onClick={handleClose}
                className="w-full"
              >
                {backLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
