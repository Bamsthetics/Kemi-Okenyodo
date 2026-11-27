import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  Copy,
  Download,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { FORMAT_OPTIONS } from '../data/bookContent';
import { BookFormat, OrderConfirmation } from '../types/book';
import { Button } from './ui/Button';

interface PreOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFormat?: BookFormat;
  onOrderComplete?: (order: OrderConfirmation) => void;
}

type CurrencyCode = 'NGN' | 'USD';

export const PreOrderModal: React.FC<PreOrderModalProps> = ({
  isOpen,
  onClose,
  initialFormat = 'digital',
  onOrderComplete,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(initialFormat);
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedFormat(initialFormat);
      setConfirmedOrder(null);
    }
  }, [initialFormat, isOpen]);

  if (!isOpen) return null;

  const digitalOption = FORMAT_OPTIONS[0];
  const paperbackOption = FORMAT_OPTIONS[1];

  const displayPrice =
    currency === 'NGN'
      ? `₦${(digitalOption.priceNgn ?? 15000).toLocaleString()}`
      : `$${digitalOption.price.toFixed(2)}`;

  const handleSubmitDigitalOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const order: OrderConfirmation = {
        orderId: `BWT-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        format: 'digital',
        formatTitle: digitalOption.title,
        quantity: 1,
        totalAmount: currency === 'NGN' ? digitalOption.priceNgn ?? 15000 : digitalOption.price,
        email,
        instantBonusUnlocked: true,
      };

      setConfirmedOrder(order);
      setIsSubmitting(false);
      if (onOrderComplete) onOrderComplete(order);
    }, 650);
  };

  const handleCopyOrder = () => {
    if (confirmedOrder) {
      navigator.clipboard.writeText(confirmedOrder.orderId).catch(() => {});
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 2000);
    }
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
          <div>
            <div className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
              Order Built With Them
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-paper mt-0.5 leading-snug">
              Built With Them: A Life in Public Safety, Justice and the Leadership of Women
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
        {confirmedOrder ? (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-forest/10 text-forest flex items-center justify-center mx-auto border border-forest/20">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>
              <h4 className="font-serif text-2xl font-semibold text-forest">
                Digital Order Confirmed
              </h4>
              <p className="text-xs sm:text-sm text-slate-warm max-w-md mx-auto">
                Your Digital Edition (PDF) download link has been sent to{' '}
                <strong className="text-charcoal">{confirmedOrder.email}</strong>.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 text-xs sm:text-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-warm font-medium">Reference</span>
                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="font-sans font-semibold text-terracotta hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{confirmedOrder.orderId}</span>
                  {copiedOrderId ? (
                    <CheckCheck className="w-3.5 h-3.5 text-forest" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-ochre" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-warm font-medium">Edition</span>
                <span className="font-semibold text-charcoal">{confirmedOrder.formatTitle}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-ochre/25">
                <span className="text-slate-warm font-medium">Amount</span>
                <span className="font-semibold text-forest font-serif text-lg tabular-nums">
                  {displayPrice}
                </span>
              </div>
            </div>

            <div className="p-4 bg-paper rounded-lg border border-ochre/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-terracotta block">
                  Instant Reading Access
                </span>
                <h5 className="font-serif font-semibold text-charcoal text-base">
                  Chapter 1 Preview Ready Now
                </h5>
              </div>

              <a
                href="#inside"
                onClick={onClose}
                className="px-4 py-2 bg-terracotta hover:bg-terracotta-hover text-white rounded-md text-xs font-semibold flex items-center gap-1.5 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Read Preview</span>
              </a>
            </div>

            <Button
              tone="forest"
              variant="primary"
              size="md"
              onClick={onClose}
              className="w-full"
            >
              Back to Book Page
            </Button>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-6">
            {/* Two-Option Edition Switcher */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-forest uppercase tracking-[0.08em]">
                Select Edition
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
                      <span>Digital Edition (PDF)</span>
                    </span>
                    {selectedFormat === 'digital' && (
                      <Check className="w-3.5 h-3.5 text-terracotta shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-warm">Paystack (₦ / $) · Instant PDF</p>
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
                  <p className="text-[11px] text-slate-warm">Amazon KDP</p>
                </button>
              </div>
            </div>

            {selectedFormat === 'digital' ? (
              <form onSubmit={handleSubmitDigitalOrder} className="space-y-5">
                {/* Currency Switcher: Nigeria (NGN) vs International (USD) */}
                <div className="flex items-center justify-between p-3.5 bg-sand rounded-lg border border-ochre/30">
                  <div>
                    <div className="text-xs font-semibold text-charcoal">Paystack Currency</div>
                    <div className="text-[11px] text-slate-warm">
                      Choose ₦ for Nigeria or $ for international cards
                    </div>
                  </div>
                  <div className="inline-flex p-0.5 bg-paper border border-ochre/35 rounded-md text-xs">
                    <button
                      type="button"
                      onClick={() => setCurrency('NGN')}
                      className={`px-3 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                        currency === 'NGN'
                          ? 'bg-forest text-paper'
                          : 'text-slate-warm hover:text-forest'
                      }`}
                    >
                      ₦ NGN
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency('USD')}
                      className={`px-3 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                        currency === 'USD'
                          ? 'bg-forest text-paper'
                          : 'text-slate-warm hover:text-forest'
                      }`}
                    >
                      $ USD
                    </button>
                  </div>
                </div>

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
                  <div className="flex justify-between">
                    <span>Digital Edition (High-Res PDF · All 16 Chapters)</span>
                    <span className="font-semibold text-charcoal tabular-nums">{displayPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Format</span>
                    <span className="font-medium text-forest">
                      Instant Digital Download (PDF)
                    </span>
                  </div>
                </div>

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
                    ? 'Connecting to Paystack...'
                    : `Pay with Paystack (${displayPrice})`}
                </Button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-warm text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                  <span>Instant digital PDF access immediately after payment confirmation.</span>
                </div>
              </form>
            ) : (
              /* Paperback Fulfillment — Exclusively via Amazon KDP */
              <div className="space-y-4">
                <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 space-y-3">
                  <div className="text-xs font-semibold text-forest uppercase tracking-[0.08em]">
                    Print Edition via Amazon KDP
                  </div>
                  <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
                    The physical trade paperback edition is printed and fulfilled exclusively through Amazon KDP with tracked doorstep delivery.
                  </p>
                  <Button
                    tone="forest"
                    variant="primary"
                    size="md"
                    href={paperbackOption.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    rightIcon={<ExternalLink className="w-4 h-4" />}
                    className="w-full"
                  >
                    Order Paperback on Amazon KDP
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
