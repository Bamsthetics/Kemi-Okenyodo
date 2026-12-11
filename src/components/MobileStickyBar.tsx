import React, { useState, useEffect } from 'react';
import { BookFormat } from '../types/book';
import { BOOK_PRICING, BookPriceTier } from '../config/pricing';
import { Button } from './ui/Button';

interface MobileStickyBarProps {
  onOpenPreOrder: (format?: BookFormat) => void;
  price?: BookPriceTier;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({
  onOpenPreOrder,
  price = BOOK_PRICING.NGN,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-paper/95 backdrop-blur-md border-t border-ochre/35 px-3 py-2 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-between gap-3 h-11">
        <div className="min-w-0 flex flex-col justify-center">
          <span className="font-serif text-sm font-semibold text-charcoal truncate">
            Built With Them
          </span>
          <span className="text-[11px] text-slate-warm font-sans truncate">
            Early Digital Access:{' '}
            <strong className="text-terracotta font-semibold">{price.digitalFormatted}</strong>
          </span>
        </div>

        <Button
          tone="terracotta"
          variant="primary"
          size="sm"
          onClick={() => onOpenPreOrder('digital')}
        >
          Early Access
        </Button>
      </div>
    </div>
  );
};
