import React, { useState } from 'react';
import { X, Check, ShieldCheck, ArrowRight, Download, Copy, CheckCheck } from 'lucide-react';
import { FORMAT_OPTIONS } from '../data/bookContent';
import { BookFormat, OrderConfirmation } from '../types/book';
import { Button } from './ui/Button';

interface PreOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFormat?: BookFormat;
  onOrderComplete?: (order: OrderConfirmation) => void;
}

export const PreOrderModal: React.FC<PreOrderModalProps> = ({
  isOpen,
  onClose,
  initialFormat = 'paperback',
  onOrderComplete,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(initialFormat);
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [postalCode, setPostalCode] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  React.useEffect(() => {
    if (initialFormat) {
      setSelectedFormat(initialFormat);
    }
  }, [initialFormat, isOpen]);

  if (!isOpen) return null;

  const currentOption = FORMAT_OPTIONS.find((f) => f.id === selectedFormat) || FORMAT_OPTIONS[1];
  const unitPrice = currentOption.price;
  const subtotal = unitPrice * quantity;
  const discountAmount = (subtotal * discountPercent) / 100;
  const shippingAmount = selectedFormat === 'digital' ? 0 : subtotal >= 35 ? 0 : 4.99;
  const total = subtotal - discountAmount + shippingAmount;

  const handleApplyPromo = () => {
    const cleanCode = promoCode.trim().toUpperCase();
    if (cleanCode === 'EARLYBIRD' || cleanCode === 'LAUNCH20') {
      setDiscountPercent(15);
      setPromoMessage('Promo code applied: 15% discount!');
    } else if (cleanCode === 'KEMI2026') {
      setDiscountPercent(20);
      setPromoMessage('Author VIP code applied: 20% discount!');
    } else if (cleanCode) {
      setDiscountPercent(0);
      setPromoMessage('Invalid promo code. Try "EARLYBIRD".');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const order: OrderConfirmation = {
        orderId: `BWT-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        format: selectedFormat,
        formatTitle: currentOption.title,
        quantity,
        totalAmount: total,
        email,
        shippingAddress: selectedFormat !== 'digital' ? `${address}, ${city}, ${country}` : undefined,
        instantBonusUnlocked: true,
      };

      setConfirmedOrder(order);
      setIsSubmitting(false);
      if (onOrderComplete) onOrderComplete(order);
    }, 700);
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
        className="relative w-full max-w-2xl bg-paper rounded-xl shadow-2xl border border-ochre/35 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-5 sm:p-6 bg-forest text-paper flex items-center justify-between border-b border-ochre/30">
          <div>
            <div className="text-xs font-sans font-semibold text-ochre">
              Official Book Order
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-paper mt-0.5 leading-snug">
              “Built with them: A life in public safety, justice, and the leadership of women”
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-paper/75 hover:text-paper rounded-md transition-colors cursor-pointer"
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
                Order Confirmed
              </h4>
              <p className="text-xs sm:text-sm text-slate-warm max-w-md mx-auto">
                Thank you for supporting <em className="font-serif text-base text-charcoal">Built With Them</em>. A confirmation summary has been dispatched to{' '}
                <strong className="text-charcoal">{confirmedOrder.email}</strong>.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-4 sm:p-5 bg-sand rounded-lg border border-ochre/35 text-xs sm:text-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-warm font-medium">Order Reference</span>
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

              <div className="flex items-center justify-between">
                <span className="text-slate-warm font-medium">Quantity</span>
                <span className="text-charcoal tabular-nums">{confirmedOrder.quantity} copy(s)</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-warm font-medium">Total Paid</span>
                <span className="font-semibold text-forest font-serif text-lg tabular-nums">
                  ${confirmedOrder.totalAmount.toFixed(2)}
                </span>
              </div>

              {confirmedOrder.shippingAddress && (
                <div className="pt-2 border-t border-ochre/25 flex flex-col gap-0.5">
                  <span className="text-slate-warm font-medium">Shipping Address</span>
                  <span className="text-charcoal">{confirmedOrder.shippingAddress}</span>
                </div>
              )}
            </div>

            {/* Instant Bonus Card */}
            <div className="p-4 bg-paper rounded-lg border border-ochre/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-terracotta block">
                  Order Bonus Unlocked
                </span>
                <h5 className="font-serif font-semibold text-charcoal text-base">
                  Chapter 1 Preview &amp; Facilitation Guide (PDF)
                </h5>
                <p className="text-xs text-slate-warm mt-0.5">
                  Start reading now while your print/eBook fulfillment is queued.
                </p>
              </div>

              <a
                href="#inside"
                onClick={onClose}
                className="px-4 py-2 bg-terracotta hover:bg-terracotta-hover text-white rounded-md text-xs font-semibold flex items-center gap-1.5 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Read Preview Now</span>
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
          <form onSubmit={handleSubmitOrder} className="p-5 sm:p-6 space-y-6">
            {/* 1. Format Selection */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-forest">
                1. Select Format
              </label>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {FORMAT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFormat(f.id)}
                    className={`p-3 rounded-lg border text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer ${
                      selectedFormat === f.id
                        ? 'border-terracotta bg-sand ring-1 ring-terracotta/40'
                        : 'border-ochre/30 bg-paper hover:border-ochre'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-charcoal truncate">
                          {f.id === 'digital' ? 'Digital eBook' : f.id === 'paperback' ? 'Paperback' : 'Duo Bundle'}
                        </span>
                        {selectedFormat === f.id && <Check className="w-3.5 h-3.5 text-terracotta shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-warm line-clamp-1">
                        {f.id === 'digital' ? 'Kindle / ePub / PDF' : f.id === 'paperback' ? 'Physical Copy' : 'Book + Digital'}
                      </p>
                    </div>

                    <div className="mt-2 font-serif font-semibold text-base text-charcoal tabular-nums">
                      ${f.price.toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between p-3 bg-sand rounded-lg border border-ochre/30 text-xs">
              <span className="font-semibold text-charcoal">Quantity</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-7 h-7 rounded-md bg-paper border border-ochre/45 text-charcoal font-bold hover:border-forest flex items-center justify-center transition-colors cursor-pointer"
                >
                  -
                </button>
                <span className="font-sans text-sm font-semibold text-charcoal w-6 text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-7 h-7 rounded-md bg-paper border border-ochre/45 text-charcoal font-bold hover:border-forest flex items-center justify-center transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* 2. Contact Details */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-forest">
                2. Contact &amp; Delivery Information
              </label>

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

              {selectedFormat !== 'digital' && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-warm mb-1">
                      Street Shipping Address <span className="text-terracotta">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="14 Broad Street, Victoria Island"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-warm mb-1">City</label>
                      <input
                        type="text"
                        required
                        placeholder="Lagos"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-warm mb-1">Country</label>
                      <input
                        type="text"
                        required
                        placeholder="Nigeria"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-warm mb-1">Postal Code</label>
                      <input
                        type="text"
                        placeholder="100001"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Promo Code Input */}
            <div className="p-3.5 bg-sand rounded-lg border border-ochre/30">
              <label className="block text-xs font-medium text-slate-warm mb-1.5">
                Have a Promo or Author Code? (Try <code className="text-terracotta font-semibold">EARLYBIRD</code> for 15% off)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="EARLYBIRD"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-paper border border-ochre/45 rounded-md uppercase font-sans tracking-wider text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                />
                <Button
                  tone="forest"
                  variant="secondary"
                  size="sm"
                  onClick={handleApplyPromo}
                >
                  Apply
                </Button>
              </div>
              {promoMessage && (
                <p className={`text-xs mt-1.5 ${discountPercent > 0 ? 'text-forest font-medium' : 'text-slate-warm'}`}>
                  {promoMessage}
                </p>
              )}
            </div>

            {/* 4. Order Summary */}
            <div className="border-t border-ochre/25 pt-3.5 space-y-1.5 text-xs text-slate-warm">
              <div className="flex justify-between">
                <span>Items Subtotal ({quantity} × ${unitPrice.toFixed(2)})</span>
                <span className="font-sans text-charcoal tabular-nums">${subtotal.toFixed(2)}</span>
              </div>

              {discountPercent > 0 && (
                <div className="flex justify-between text-forest font-medium">
                  <span>Early Bird Discount ({discountPercent}%)</span>
                  <span className="font-sans tabular-nums">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping &amp; Handling</span>
                <span className="font-sans text-charcoal tabular-nums">
                  {shippingAmount === 0 ? 'Free' : `$${shippingAmount.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-2 border-t border-ochre/25 text-charcoal font-semibold text-sm sm:text-base">
                <span>Total Order</span>
                <span className="font-serif text-xl sm:text-2xl text-terracotta tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              tone="terracotta"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              rightIcon={!isSubmitting ? <ArrowRight className="w-4 h-4" /> : undefined}
              className="w-full"
            >
              {isSubmitting ? 'Securing Order...' : `Confirm Order ($${total.toFixed(2)})`}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-warm text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" />
              <span>Simulated secure order. Instant bonus materials unlocked immediately.</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
