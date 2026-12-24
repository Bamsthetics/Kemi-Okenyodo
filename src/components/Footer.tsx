import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Mail, Phone } from 'lucide-react';
import { BookFormat } from '../types/book';
import { BookPriceTier } from '../config/pricing';
import { OrderRecoveryModal } from './OrderRecoveryModal';
import { SOCIAL_LINKS } from './SocialLinks';

interface FooterProps {
  onOpenPreOrder?: (format?: BookFormat) => void;
  onOpenExcerpt?: () => void;
  price?: BookPriceTier;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPreOrder,
  onOpenExcerpt,
}) => {
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 sm:mt-20 lg:mt-28 bg-forest text-paper/85 py-10 sm:py-12 lg:py-16 border-t border-ochre/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 items-start pb-10 sm:pb-12 border-b border-paper/15">
          {/* Brand Info */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-3.5 min-w-0">
            <Link
              to="/"
              className="inline-block font-serif text-2xl sm:text-[1.75rem] font-semibold text-paper tracking-tight hover:text-ochre transition-colors"
            >
              'Kemi Okenyodo
            </Link>
            <p className="text-paper/75 text-sm leading-relaxed max-w-md font-sans">
              Governance reformer, rule of law strategist, and author of{' '}
              <em className="font-serif text-base text-paper">
                Built with them: A life in public safety, justice, and the leadership of women
              </em>
              .
            </p>
            <div className="pt-1 flex flex-col sm:flex-row lg:flex-col items-start gap-2.5 sm:gap-x-6 lg:gap-2">
              <a
                href="mailto:contact@kemiokenyodo.com"
                className="inline-flex items-center gap-2 text-sm font-sans font-medium text-ochre hover:text-paper transition-colors underline underline-offset-4 decoration-ochre/60 hover:decoration-paper break-all sm:break-normal"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>contact@kemiokenyodo.com</span>
              </a>
              <a
                href="tel:+2348091257245"
                className="inline-flex items-center gap-2 text-sm font-sans font-medium text-ochre hover:text-paper transition-colors underline underline-offset-4 decoration-ochre/60 hover:decoration-paper tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>+234 809 125 7245</span>
              </a>
            </div>
            <div className="pt-2 flex items-center gap-2.5" aria-label="Social media links">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow 'Kemi Okenyodo on ${social.name}`}
                  title={social.name}
                  className="w-9 h-9 rounded-full border border-ochre/45 bg-paper/5 text-ochre hover:bg-ochre hover:border-ochre hover:text-forest flex items-center justify-center transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Explore Navigation */}
          <div className="lg:col-span-3 min-w-0 text-sm font-sans">
            <h4 className="font-semibold text-paper mb-3.5 text-sm tracking-[0.01em]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-paper/75 text-sm">
              <li>
                <Link to="/" className="inline-block py-0.5 hover:text-paper transition-colors">
                  Biography
                </Link>
              </li>
              <li>
                <Link
                  to="/builtwiththem"
                  className="inline-block py-0.5 hover:text-paper transition-colors"
                >
                  Built With Them
                </Link>
              </li>
              <li>
                <Link
                  to="/resources"
                  className="inline-block py-0.5 hover:text-paper transition-colors"
                >
                  Resources Library
                </Link>
              </li>
              <li>
                <Link
                  to="/consult"
                  className="inline-block py-0.5 hover:text-paper transition-colors"
                >
                  Executive Consultation
                </Link>
              </li>
            </ul>
          </div>

          {/* Built With Them Block + Order Book Button */}
          <div className="lg:col-span-4 min-w-0 text-sm font-sans space-y-4">
            <div>
              <h4 className="font-semibold text-paper mb-3.5 text-sm tracking-[0.01em]">
                Built With Them
              </h4>
              <ul className="space-y-2.5 text-paper/75 text-sm">
                {onOpenExcerpt ? (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenExcerpt}
                      className="inline-block py-0.5 hover:text-paper transition-colors text-left cursor-pointer"
                    >
                      Read Sample Chapter
                    </button>
                  </li>
                ) : (
                  <li>
                    <Link
                      to="/builtwiththem"
                      className="inline-block py-0.5 hover:text-paper transition-colors"
                    >
                      Explore the Book
                    </Link>
                  </li>
                )}
                <li>
                  <a
                    href="mailto:tech@kemiokenyodo.com?subject=Book%20or%20Website%20Support%20Request"
                    className="inline-block py-0.5 hover:text-paper transition-colors break-words"
                  >
                    <span className="text-paper/65">Book &amp; Site Support: </span>
                    <span className="break-all sm:break-normal">tech@kemiokenyodo.com</span>
                  </a>
                </li>
                <li className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => setIsRecoveryOpen(true)}
                    className="text-left text-ochre hover:text-paper underline underline-offset-4 decoration-ochre/50 hover:decoration-paper transition-colors cursor-pointer leading-snug"
                  >
                    Already purchased? Retrieve your download link
                  </button>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              {onOpenPreOrder ? (
                <button
                  type="button"
                  onClick={() => onOpenPreOrder('digital')}
                  className="w-full sm:w-auto min-h-[44px] py-2.5 px-6 bg-terracotta hover:bg-terracotta-hover active:bg-terracotta-active text-white rounded-md text-xs sm:text-sm font-semibold inline-flex items-center justify-center text-center transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] active:translate-y-0 active:scale-[0.985] cursor-pointer"
                >
                  Order Book
                </button>
              ) : (
                <Link
                  to="/builtwiththem"
                  className="w-full sm:w-auto min-h-[44px] py-2.5 px-6 bg-terracotta hover:bg-terracotta-hover text-white rounded-md text-xs sm:text-sm font-semibold inline-flex items-center justify-center text-center transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] active:translate-y-0"
                >
                  Order Book
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-6 sm:pt-8 flex flex-col-reverse sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs text-paper/65">
          <p>© 2026 'Kemi Okenyodo. All rights reserved.</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1.5 py-1 text-paper/75 hover:text-paper transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      <OrderRecoveryModal
        isOpen={isRecoveryOpen}
        onClose={() => setIsRecoveryOpen(false)}
      />
    </footer>
  );
};
