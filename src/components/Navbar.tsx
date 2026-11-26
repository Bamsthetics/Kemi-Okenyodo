import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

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

  const isHomePage = location.pathname === '/';
  const isBookPage = location.pathname === '/builtwiththem';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBookModalCta = () => {
    setMobileMenuOpen(false);
    if (onOpenPreOrder) {
      onOpenPreOrder('digital');
    }
  };

  // Match the active page's hero section background by default, then shift on scroll
  const defaultHeroBg = isHomePage ? 'bg-[#F9F6EF]' : 'bg-paper';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,color] duration-300 ease-out ${
        isScrolled
          ? 'bg-forest/95 backdrop-blur-md border-ochre/30 shadow-[0_10px_28px_-12px_rgba(15,38,26,0.35)]'
          : `${defaultHeroBg} border-transparent`
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className={`font-serif text-xl sm:text-2xl font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-xs ${
            isScrolled
              ? 'text-paper hover:text-ochre focus-visible:ring-ochre'
              : 'text-forest hover:text-forest-hover focus-visible:ring-forest'
          }`}
        >
          Kemi Okenyodo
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
                `py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 rounded-xs ${
                  isScrolled
                    ? isActive
                      ? 'text-paper font-semibold border-ochre focus-visible:ring-ochre'
                      : 'text-paper/80 font-medium border-transparent hover:text-paper hover:border-ochre/60 focus-visible:ring-ochre'
                    : isActive
                    ? 'text-forest font-semibold border-forest focus-visible:ring-forest'
                    : 'text-slate-warm font-medium border-transparent hover:text-forest hover:border-ochre/60 focus-visible:ring-forest'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single Conversion Action + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {isBookPage && onOpenPreOrder ? (
            <Button
              tone="terracotta"
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={handleBookModalCta}
              className="hidden sm:inline-flex"
            >
              Order Book
            </Button>
          ) : (
            <Button
              tone={isScrolled ? 'terracotta' : 'forest'}
              variant="primary"
              size="sm"
              to="/builtwiththem"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => setMobileMenuOpen(false)}
              className="hidden sm:inline-flex"
            >
              The New Book
            </Button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
              isScrolled
                ? 'text-paper hover:bg-forest-hover focus-visible:ring-ochre'
                : 'text-forest hover:bg-sand focus-visible:ring-forest'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-t px-4 sm:px-6 py-4 space-y-3 transition-colors ${
            isScrolled
              ? 'border-ochre/25 bg-forest text-paper'
              : `border-ochre/25 ${defaultHeroBg} text-charcoal`
          }`}
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md text-sm font-sans transition-colors ${
                    isScrolled
                      ? isActive
                        ? 'bg-forest-hover text-paper font-semibold'
                        : 'text-paper/85 hover:bg-forest-hover/60 font-medium'
                      : isActive
                      ? 'bg-sand text-forest font-semibold'
                      : 'text-charcoal hover:bg-sand/70 font-medium'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-2 border-t border-ochre/20 sm:hidden">
            {isBookPage && onOpenPreOrder ? (
              <Button
                tone="terracotta"
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={handleBookModalCta}
                className="w-full"
              >
                Order Book
              </Button>
            ) : (
              <Button
                tone={isScrolled ? 'terracotta' : 'forest'}
                variant="primary"
                size="md"
                to="/builtwiththem"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                The New Book
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

