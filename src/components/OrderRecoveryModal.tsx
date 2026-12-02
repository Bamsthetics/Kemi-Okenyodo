import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  KeyRound,
  Loader2,
  Mail,
  X,
} from 'lucide-react';
import { isJsonResponse } from '../utils/apiClient';
import { isSafeDownloadUrl, savePurchasedOrder } from '../utils/purchasedOrders';
import { Button } from './ui/Button';

interface RecoverResponse {
  ok?: boolean;
  found?: boolean;
  immediate?: boolean;
  reference?: string;
  item_slug?: string;
  item_title?: string;
  buyer_email?: string;
  download_url?: string;
  downloads_remaining?: number;
  message?: string;
  error?: string;
}

interface OrderRecoveryFormProps {
  onBack?: () => void;
  backLabel?: string;
}

export const OrderRecoveryForm: React.FC<OrderRecoveryFormProps> = ({
  onBack,
  backLabel = 'Back to Checkout',
}) => {
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notFoundMessage, setNotFoundMessage] = useState<string | null>(null);
  const [emailSentMessage, setEmailSentMessage] = useState<string | null>(null);
  const [immediateOrder, setImmediateOrder] = useState<{
    reference: string;
    itemTitle: string;
    downloadUrl: string;
    downloadsRemaining: number;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedRef = reference.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Please enter the email address you used during checkout.');
      return;
    }

    setErrorMessage(null);
    setNotFoundMessage(null);
    setEmailSentMessage(null);
    setImmediateOrder(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/orders/recover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: trimmedEmail,
          ...(trimmedRef ? { reference: trimmedRef } : {}),
        }),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        setErrorMessage(
          'Order recovery is available on the live site. Deploy to Cloudflare Pages to retrieve live orders.'
        );
        return;
      }

      const data = (await res.json().catch(() => ({}))) as RecoverResponse;

      if (!res.ok) {
        setErrorMessage(
          data.error || 'Unable to look up your order right now. Please try again.'
        );
        return;
      }

      if (!data.found) {
        setNotFoundMessage(
          data.message ||
            'No paid digital order was found for those details. Please check your email address or contact contact@kemiokenyodo.com.'
        );
        return;
      }

      if (data.immediate && data.download_url && isSafeDownloadUrl(data.download_url)) {
        const recoveredRef = data.reference || trimmedRef;
        const recoveredTitle = data.item_title || 'Built With Them';
        const remaining =
          typeof data.downloads_remaining === 'number'
            ? Math.max(0, data.downloads_remaining)
            : 5;

        savePurchasedOrder({
          reference: recoveredRef,
          item_slug: data.item_slug || 'built-with-them',
          item_title: recoveredTitle,
          download_url: data.download_url,
          buyer_email: data.buyer_email || trimmedEmail,
        });

        setImmediateOrder({
          reference: recoveredRef,
          itemTitle: recoveredTitle,
          downloadUrl: data.download_url,
          downloadsRemaining: remaining,
        });
        return;
      }

      setEmailSentMessage(
        data.message || 'Your download link has been resent to your email.'
      );
    } catch {
      setErrorMessage('Network error while checking your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-terracotta transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </button>
      )}

      <div className="space-y-1">
        <h4 className="font-serif text-xl font-semibold text-forest">
          Retrieve Your Digital Download
        </h4>
        <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
          Enter the email address from your purchase. Include your Paystack reference for an instant download button, or leave it blank to have your link emailed to you.
        </p>
      </div>

      {immediateOrder ? (
        <div className="p-4 sm:p-5 bg-sand rounded-lg border border-forest/25 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-forest/12 text-forest flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-forest">Order Verified</p>
              <p className="text-xs text-slate-warm">
                {immediateOrder.itemTitle} · Ref:{' '}
                <span className="font-mono text-charcoal">{immediateOrder.reference}</span>
              </p>
            </div>
          </div>

          {immediateOrder.downloadsRemaining > 0 ? (
            <a
              href={immediateOrder.downloadUrl}
              onClick={() =>
                setImmediateOrder((prev) =>
                  prev
                    ? {
                        ...prev,
                        downloadsRemaining: Math.max(0, prev.downloadsRemaining - 1),
                      }
                    : prev
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-terracotta hover:bg-terracotta-hover text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                Download PDF ({immediateOrder.downloadsRemaining}{' '}
                {immediateOrder.downloadsRemaining === 1 ? 'download' : 'downloads'} remaining)
              </span>
            </a>
          ) : (
            <p className="text-xs text-terracotta font-medium leading-relaxed">
              This order has used all 5 downloads. Please email{' '}
              <a
                href="mailto:contact@kemiokenyodo.com"
                className="underline font-semibold"
              >
                contact@kemiokenyodo.com
              </a>{' '}
              with your reference for a reset.
            </p>
          )}
        </div>
      ) : emailSentMessage ? (
        <div className="p-4 sm:p-5 bg-sand rounded-lg border border-forest/25 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-forest/12 text-forest flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-forest">{emailSentMessage}</p>
            <p className="text-xs text-slate-warm leading-relaxed">
              Please check your inbox (and spam folder) for an email from{' '}
              <strong className="text-charcoal">contact@kemiokenyodo.com</strong>.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="recover-email"
              className="block text-xs font-medium text-slate-warm mb-1"
            >
              Purchase Email Address <span className="text-terracotta">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-warm/70 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="recover-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-9 pr-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="recover-reference"
              className="block text-xs font-medium text-slate-warm mb-1"
            >
              Order Reference <span className="text-slate-warm/70">(Optional — for instant download)</span>
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-warm/70 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="recover-reference"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. PSK_BUILTW_17..."
                className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-md bg-terracotta/10 border border-terracotta/25 text-xs text-terracotta font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {notFoundMessage && (
            <div className="p-3 rounded-md bg-sand border border-ochre/45 text-xs text-charcoal leading-relaxed">
              {notFoundMessage}
            </div>
          )}

          <Button
            type="submit"
            tone="forest"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            leftIcon={isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : undefined}
            className="w-full"
          >
            {isSubmitting
              ? 'Checking Order…'
              : reference.trim()
              ? 'Verify & Show Download Link'
              : 'Resend Download Link to Email'}
          </Button>
        </form>
      )}
    </div>
  );
};

interface OrderRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrderRecoveryModal: React.FC<OrderRecoveryModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Retrieve your digital download"
    >
      <div
        className="relative w-full max-w-md bg-paper rounded-xl shadow-2xl border border-ochre/35 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-forest text-paper flex items-center justify-between border-b border-ochre/30">
          <div>
            <div className="text-[11px] font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
              Order Recovery
            </div>
            <h3 className="font-serif text-lg font-semibold text-paper mt-0.5">
              Retrieve Your Download Link
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-paper/75 hover:text-paper rounded-md transition-colors cursor-pointer shrink-0"
            aria-label="Close recovery modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <OrderRecoveryForm />
        </div>
      </div>
    </div>
  );
};
