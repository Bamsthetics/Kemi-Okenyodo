import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Mail, Menu, X } from 'lucide-react';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { SOCIAL_LINKS } from './SocialLinks';

interface NavbarProps {
  onOpenPreOrder?: (format?: BookFormat) => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Biography', end: true },
  { to: '/builtwiththem', label: 'Built With Them', end: false },
  { to: '/resources', label: 'Resources', end: false },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenPreOrder }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  const isBookPage = location.pathname === '/builtwiththem';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll and listen for Escape when full-page mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleBookModalCta = () => {
    setMobileMenuOpen(false);
    if (onOpenPreOrder) {
      onOpenPreOrder('digital');
    }
  };

  // Match the active page's hero section background by default, then shift to #FDFBF7 on scroll
  const defaultHeroBg = isBookPage ? 'bg-[#FDFBF7]' : 'bg-[#F9F6EF]';

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ease-out ${
          isScrolled
            ? 'bg-[#FDFBF7] border-ochre/30 shadow-[0_8px_24px_-12px_rgba(26,58,42,0.14)]'
            : `${defaultHeroBg} border-transparent`
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-forest hover:text-forest-hover transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs"
          >
            'Kemi Okenyodo
          </Link>

          {/* Zone 2: Public Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-sm font-sans"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs ${
                    isActive
                      ? 'text-forest font-semibold border-forest'
                      : 'text-slate-warm font-medium border-transparent hover:text-forest hover:border-ochre/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Conversion Action + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isBookPage ? (
              <Button
                type="button"
                tone="terracotta"
                variant="primary"
                size="sm"
                onClick={handleBookModalCta}
                className="inline-flex !px-2.5 !py-1 !min-h-[32px] !text-[12px] md:!px-4 md:!py-2 md:!min-h-[38px] md:!text-[14px]"
              >
                <span className="inline-flex items-center md:gap-2">
                  <span>Order Book</span>
                  <ArrowRight className="hidden md:inline-block w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5" />
                </span>
              </Button>
            ) : (
              <Button
                tone="forest"
                variant="primary"
                size="sm"
                to="/consult"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex !px-2.5 !py-1 !min-h-[32px] !text-[12px] md:!px-4 md:!py-2 md:!min-h-[38px] md:!text-[14px]"
              >
                <span className="inline-flex items-center md:gap-2">
                  <span>Consult 'Kemi</span>
                  <ArrowRight className="hidden md:inline-block w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5" />
                </span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-forest hover:bg-sand transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Page Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-fullpage-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-50 md:hidden flex flex-col bg-[#FDFBF7] text-charcoal h-[100dvh] overflow-y-auto"
          >
            {/* Top Bar inside Full-Page Overlay */}
            <div className="h-16 px-4 sm:px-6 border-b border-ochre/25 flex items-center justify-between shrink-0">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-forest"
              >
                'Kemi Okenyodo
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md text-forest hover:bg-sand transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Primary Navigation Links */}
            <div className="flex-1 flex flex-col justify-between px-6 py-10">
              <nav aria-label="Mobile Primary" className="flex flex-col space-y-2">
                <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-ochre mb-2">
                  Navigation
                </p>
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.04 + idx * 0.05,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `block py-3.5 border-b border-ochre/20 font-serif text-3xl font-semibold tracking-tight transition-colors ${
                          isActive
                            ? 'text-terracotta'
                            : 'text-forest hover:text-terracotta'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </motion.div>
                ))}

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.22, ease: EDITORIAL_EASE }}
                  className="pt-6"
                >
                  {isBookPage ? (
                    <Button
                      type="button"
                      tone="terracotta"
                      variant="primary"
                      size="sm"
                      onClick={handleBookModalCta}
                      className="w-full !py-2.5 !min-h-[42px] !text-sm"
                    >
                      Order Book
                    </Button>
                  ) : (
                    <Button
                      tone="forest"
                      variant="primary"
                      size="sm"
                      to="/consult"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full !py-2.5 !min-h-[42px] !text-sm"
                    >
                      Consult 'Kemi
                    </Button>
                  )}
                </motion.div>
              </nav>

              {/* Footer Contact & Socials inside Full-Page Menu */}
              <div className="pt-8 mt-8 border-t border-ochre/25 space-y-4">
                <a
                  href="mailto:contact@kemiokenyodo.com"
                  className="inline-flex items-center gap-2 text-sm font-sans font-medium text-forest hover:text-terracotta transition-colors"
                >
                  <Mail className="w-4 h-4 text-ochre shrink-0" />
                  <span>contact@kemiokenyodo.com</span>
                </a>
                <div className="flex items-center gap-2.5">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow 'Kemi Okenyodo on ${social.name}`}
                      title={social.name}
                      className="w-9 h-9 rounded-full border border-forest/25 bg-paper text-forest hover:bg-forest hover:border-forest hover:text-paper flex items-center justify-center transition-colors"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
