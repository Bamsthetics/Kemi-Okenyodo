import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Mail, Phone } from 'lucide-react';
import { BookFormat } from '../types/book';
import { BOOK_PRICING, BookPriceTier } from '../config/pricing';

interface FooterProps {
  onOpenPreOrder?: (format?: BookFormat) => void;
  onOpenExcerpt?: () => void;
  price?: BookPriceTier;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPreOrder,
  onOpenExcerpt,
  price = BOOK_PRICING.NGN,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-[200px] bg-forest text-paper/85 py-12 md:py-16 border-t border-ochre/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start pb-12 border-b border-paper/15">
          {/* Brand Info (5 cols) */}
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="inline-block font-serif text-2xl font-semibold text-paper tracking-tight hover:text-ochre transition-colors"
            >
              Kemi Okenyodo
            </Link>
            <p className="text-paper/75 text-sm leading-relaxed max-w-sm font-sans">
              Governance reformer, rule of law strategist, and author of{' '}
              <em className="font-serif text-base text-paper">
                Built with them: A life in public safety, justice, and the leadership of women
              </em>
              .
            </p>
            <div className="pt-2 flex flex-col items-start gap-2">
              <a
                href="mailto:contact@kemiokenyodo.com"
                className="inline-flex items-center gap-2 text-sm font-sans font-medium text-ochre hover:text-paper transition-colors underline underline-offset-4 decoration-ochre/60 hover:decoration-paper"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>contact@kemiokenyodo.com</span>
              </a>
              <a
                href="tel:+2348091257245"
                className="inline-flex items-center gap-2 text-sm font-sans font-medium text-paper/85 hover:text-ochre transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-ochre shrink-0" />
                <span>+234 809 125 7245</span>
              </a>
            </div>
          </div>

          {/* Site Navigation (4 cols) */}
          <div className="md:col-span-4 grid grid-cols-2 gap-6 text-sm font-sans">
            <div>
              <h4 className="font-semibold text-paper mb-3">Explore</h4>
              <ul className="space-y-2.5 text-paper/75 text-xs sm:text-sm">
                <li>
                  <Link to="/" className="hover:text-paper transition-colors">
                    Biography
                  </Link>
                </li>
                <li>
                  <Link to="/builtwiththem" className="hover:text-paper transition-colors">
                    Built With Them
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="hover:text-paper transition-colors">
                    Resources Library
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-paper mb-3">Book &amp; Inquiries</h4>
              <ul className="space-y-2.5 text-paper/75 text-xs sm:text-sm">
                {onOpenExcerpt ? (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenExcerpt}
                      className="hover:text-paper transition-colors text-left cursor-pointer"
                    >
                      Read Sample Chapter
                    </button>
                  </li>
                ) : (
                  <li>
                    <Link to="/builtwiththem" className="hover:text-paper transition-colors">
                      Explore the Book
                    </Link>
                  </li>
                )}
                <li>
                  <a
                    href="mailto:contact@kemiokenyodo.com"
                    className="hover:text-paper transition-colors"
                  >
                    contact@kemiokenyodo.com
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:tech@kemiokenyodo.com?subject=Book%20or%20Website%20Support%20Request"
                    className="hover:text-paper transition-colors"
                  >
                    Book &amp; Site Support: tech@kemiokenyodo.com
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+2348091257245"
                    className="hover:text-paper transition-colors tabular-nums"
                  >
                    +234 809 125 7245
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Action Box (3 cols) */}
          <div className="md:col-span-3 space-y-3 text-left">
            <h4 className="font-semibold text-paper text-sm">Built With Them</h4>
            <p className="text-xs sm:text-sm text-paper/75 leading-relaxed">
              Choose the Digital or Paperback Experience, or reach out directly for institutional inquiries.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              {onOpenPreOrder ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenPreOrder('digital')}
                    className="w-full py-2.5 px-4 bg-terracotta hover:bg-terracotta-hover active:bg-terracotta-active text-white rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] active:translate-y-0 active:scale-[0.985] cursor-pointer"
                  >
                    Digital Experience ({price.digitalFormatted})
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPreOrder('paperback')}
                    className="w-full py-2.5 px-4 bg-forest-hover/65 hover:bg-forest-hover text-paper rounded-md text-xs sm:text-sm font-medium flex items-center justify-center transition-[transform,background-color,border-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-ochre border border-ochre/45 active:translate-y-0 active:scale-[0.985] cursor-pointer"
                  >
                    Paperback Experience ({price.paperbackFormatted})
                  </button>
                </>
              ) : (
                <Link
                  to="/builtwiththem"
                  className="w-full py-2.5 px-4 bg-terracotta hover:bg-terracotta-hover text-white rounded-md text-xs sm:text-sm font-semibold flex items-center justify-center transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] active:translate-y-0"
                >
                  Order Book
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-paper/65">
          <p>© 2026 Kemi Okenyodo. All rights reserved.</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group flex items-center gap-1.5 text-paper/75 hover:text-paper transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
