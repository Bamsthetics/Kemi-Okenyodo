import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { InsideTheBookSection } from '../components/InsideTheBookSection';
import { VideoTrailerSection } from '../components/VideoTrailerSection';
import { FormatComparisonSection } from '../components/FormatComparisonSection';
import { AuthorSection } from '../components/AuthorSection';
import { PraiseSection } from '../components/PraiseSection';
import { FaqSection } from '../components/FaqSection';
import { Footer } from '../components/Footer';
import { PreOrderModal } from '../components/PreOrderModal';
import { PaymentVerificationModal } from '../components/PaymentVerificationModal';
import { ExcerptModal } from '../components/ExcerptModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { BookFormat, OrderConfirmation } from '../types/book';
import { useGeoPricing } from '../hooks/useGeoPricing';

export const BuiltWithThemPage: React.FC = () => {
  const { currency, price, amazonKdpUrl } = useGeoPricing();
  const [isPreOrderOpen, setIsPreOrderOpen] = useState(false);
  const [preOrderFormat, setPreOrderFormat] = useState<BookFormat>('digital');
  const [isExcerptOpen, setIsExcerptOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleOpenPreOrder = (format: BookFormat = 'digital') => {
    setPreOrderFormat(format);
    setIsPreOrderOpen(true);
  };

  const handleOpenExcerpt = () => {
    setIsExcerptOpen(true);
  };

  const handleOrderComplete = (order: OrderConfirmation) => {
    showToast(`Order Confirmed (#${order.orderId})! Check your email for fulfillment details.`);
  };

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans pb-12 md:pb-0">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 max-w-sm bg-forest text-paper text-xs sm:text-sm p-4 rounded-lg shadow-xl border border-ochre/40"
        >
          <div className="flex items-start gap-2.5">
            <span className="text-ochre font-bold" aria-hidden="true">✓</span>
            <span className="flex-1 font-sans">{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="text-paper/70 hover:text-paper cursor-pointer"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <Navbar onOpenPreOrder={handleOpenPreOrder} />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero
          onOpenPreOrder={handleOpenPreOrder}
          onOpenExcerpt={handleOpenExcerpt}
          price={price}
        />

        {/* 2. Inside "Built With Them" (directly beneath Hero) */}
        <InsideTheBookSection
          onOpenExcerpt={handleOpenExcerpt}
          onOpenPreOrder={handleOpenPreOrder}
        />

        {/* 3. Edition Architecture & Craft + Book Video Showcase */}
        <VideoTrailerSection
          onOpenPreOrder={handleOpenPreOrder}
          onOpenExcerpt={handleOpenExcerpt}
        />

        {/* 4. Order Editions & Pricing (Digital PDF vs Paperback) */}
        <FormatComparisonSection
          onOpenPreOrder={handleOpenPreOrder}
          currency={currency}
          price={price}
          amazonKdpUrl={amazonKdpUrl}
        />

        {/* 5. Author Spotlight: Kemi Okenyodo */}
        <AuthorSection onOpenPreOrder={handleOpenPreOrder} />

        {/* 7. Early Praise & Endorsements */}
        <PraiseSection />

        {/* 8. FAQs */}
        <FaqSection />
      </main>

      <Footer
        onOpenPreOrder={handleOpenPreOrder}
        onOpenExcerpt={handleOpenExcerpt}
        price={price}
      />

      <MobileStickyBar onOpenPreOrder={handleOpenPreOrder} price={price} />

      <PreOrderModal
        isOpen={isPreOrderOpen}
        onClose={() => setIsPreOrderOpen(false)}
        initialFormat={preOrderFormat}
        currency={currency}
        price={price}
        amazonKdpUrl={amazonKdpUrl}
        onOrderComplete={handleOrderComplete}
      />

      <ExcerptModal
        isOpen={isExcerptOpen}
        onClose={() => setIsExcerptOpen(false)}
        onOpenPreOrder={handleOpenPreOrder}
      />

      <PaymentVerificationModal backLabel="Back to Book Page" />
    </div>
  );
};
