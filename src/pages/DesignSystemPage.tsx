import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Copy, Download, ExternalLink } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { BookCard, ResourceCard } from '../components/ui/Cards';
import { BOOK_ASSETS } from '../data/bookContent';

interface Swatch {
  name: string;
  role: string;
  hex: string;
  token: string;
  tailwindClass: string;
  usage: string;
  darkText?: boolean;
}

const SURFACE_AND_TEXT_SWATCHES: Swatch[] = [
  {
    name: 'Warm Alabaster',
    role: 'Background Primary / Paper',
    hex: '#FDFBF7',
    token: '--bg-primary',
    tailwindClass: 'bg-paper',
    usage: 'Default page canvas, long-form reading surfaces, and modal backgrounds.',
    darkText: true,
  },
  {
    name: 'Soft Sand',
    role: 'Background Secondary / Cards',
    hex: '#F5F0E6',
    token: '--bg-secondary',
    tailwindClass: 'bg-sand',
    usage: 'Resource cards, subtle callouts, secondary button fills, and alternating bands.',
    darkText: true,
  },
  {
    name: 'Deep Charcoal',
    role: 'Text Primary',
    hex: '#2B2B2B',
    token: '--text-primary',
    tailwindClass: 'text-charcoal',
    usage: 'Primary body prose, editorial headlines, and high-contrast reading copy.',
    darkText: false,
  },
  {
    name: 'Warm Slate',
    role: 'Text Muted',
    hex: '#5C5852',
    token: '--text-muted',
    tailwindClass: 'text-slate-warm',
    usage: 'Metadata, captions, publication dates, secondary descriptions, and inactive nav links.',
    darkText: false,
  },
];

const BRAND_AND_ACCENT_SWATCHES: Swatch[] = [
  {
    name: 'Deep Forest Green',
    role: 'Primary Brand (Governance & Biography)',
    hex: '#1A3A2A',
    token: '--brand-forest',
    tailwindClass: 'bg-forest',
    usage: 'Active navigation states, section headers, institutional footer, and library CTAs.',
    darkText: false,
  },
  {
    name: 'Forest Accent',
    role: 'Primary Brand Hover / Accent',
    hex: '#2C5E43',
    token: '--brand-forest-hover',
    tailwindClass: 'bg-forest-hover',
    usage: 'Hover and active states for Forest Green controls and subtle institutional accents.',
    darkText: false,
  },
  {
    name: 'Terracotta Brown',
    role: 'Book & Conversion Primary CTA',
    hex: '#A45630',
    token: '--accent-terracotta',
    tailwindClass: 'bg-terracotta',
    usage: 'Primary order and book conversion buttons paired exclusively with white text.',
    darkText: false,
  },
  {
    name: 'Terracotta Deep',
    role: 'Book Primary CTA Hover',
    hex: '#8A4422',
    token: '--accent-terracotta-hover',
    tailwindClass: 'bg-terracotta-hover',
    usage: 'Hover state for Terracotta Brown primary buttons and emphasized links.',
    darkText: false,
  },
  {
    name: 'Warm Ochre',
    role: 'Borders, Hairlines & Highlights',
    hex: '#C58B64',
    token: '--accent-ochre',
    tailwindClass: 'border-ochre',
    usage: 'Hairline dividers, card borders, typographic separators, and quiet editorial highlights.',
    darkText: true,
  },
];

export const DesignSystemPage: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [interactionNote, setInteractionNote] = useState<string>(
    'Select any button or card action below to preview interactive feedback.'
  );

  const handleCopyHex = (hex: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Header */}
        <section className="border-b border-ochre/30 bg-sand/55">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-sans font-semibold text-forest">
                Reference Guide · Visual Language &amp; UI Foundations
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest tracking-tight leading-[1.12] text-balance">
                Design System
              </h1>
              <p className="font-sans text-base text-slate-warm leading-relaxed max-w-2xl">
                A unified visual language uniting 'Kemi Okenyodo’s institutional governance work in{' '}
                <span className="text-forest font-semibold">Deep Forest Green</span> with the tactile literary identity of{' '}
                <em className="font-serif text-lg text-charcoal">Built With Them</em> in{' '}
                <span className="text-terracotta font-semibold">Terracotta Brown</span> and{' '}
                <span className="text-charcoal font-medium">Warm Alabaster</span>.
              </p>
            </div>

            {/* In-page section index */}
            <nav
              aria-label="Design System Sections"
              className="mt-10 pt-6 border-t border-ochre/25 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-sans"
            >
              <a href="#colors" className="text-forest font-semibold hover:text-forest-hover transition-colors">
                01. Color Palette
              </a>
              <a href="#typography" className="text-slate-warm hover:text-forest font-medium transition-colors">
                02. Typography
              </a>
              <a href="#buttons" className="text-slate-warm hover:text-forest font-medium transition-colors">
                03. Button Variants
              </a>
              <a href="#cards" className="text-slate-warm hover:text-forest font-medium transition-colors">
                04. Resource &amp; Book Cards
              </a>
            </nav>
          </div>
        </section>

        {/* 01. Color Palette & Semantics */}
        <section id="colors" className="py-16 sm:py-20 border-b border-ochre/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-ochre">01 · Color Tokens</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Color Palette &amp; Semantics
              </h2>
              <p className="text-sm sm:text-base text-slate-warm leading-relaxed">
                Warm editorial neutrals carry 60–90% of every viewport, reserving Deep Forest Green for institutional governance navigation and headers, and Terracotta Brown strictly for book conversion actions. Click any swatch to copy its hex value.
              </p>
            </div>

            {/* Neutrals & Surfaces */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Surfaces &amp; Typography Neutrals
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {SURFACE_AND_TEXT_SWATCHES.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <div
                      key={swatch.hex}
                      className="bg-paper border border-ochre/35 rounded-lg overflow-hidden flex flex-col justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="w-full h-28 p-4 flex items-end justify-between text-left border-b border-ochre/25 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest"
                        style={{ backgroundColor: swatch.hex }}
                        aria-label={`Copy ${swatch.name} hex code ${swatch.hex}`}
                      >
                        <span
                          className={`font-sans text-xs font-semibold tabular-nums ${
                            swatch.darkText ? 'text-charcoal' : 'text-paper'
                          }`}
                        >
                          {swatch.hex}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-sans font-medium opacity-85 group-hover:opacity-100 ${
                            swatch.darkText ? 'text-charcoal' : 'text-paper'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </span>
                      </button>

                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="font-serif text-lg font-semibold text-charcoal leading-snug">
                            {swatch.name}
                          </div>
                          <div className="text-xs font-medium text-forest mt-0.5">
                            {swatch.role}
                          </div>
                        </div>

                        <p className="text-xs text-slate-warm leading-relaxed">
                          {swatch.usage}
                        </p>

                        <div className="pt-2 border-t border-ochre/20 flex items-center justify-between text-[11px] font-sans text-slate-warm">
                          <span>{swatch.token}</span>
                          <span>{swatch.tailwindClass}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Brand & Conversion Accents */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Institutional Brand &amp; Book Accents
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                {BRAND_AND_ACCENT_SWATCHES.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <div
                      key={swatch.hex}
                      className="bg-paper border border-ochre/35 rounded-lg overflow-hidden flex flex-col justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="w-full h-28 p-4 flex items-end justify-between text-left border-b border-ochre/25 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-paper"
                        style={{ backgroundColor: swatch.hex }}
                        aria-label={`Copy ${swatch.name} hex code ${swatch.hex}`}
                      >
                        <span
                          className={`font-sans text-xs font-semibold tabular-nums ${
                            swatch.darkText ? 'text-charcoal' : 'text-paper'
                          }`}
                        >
                          {swatch.hex}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-sans font-medium opacity-85 group-hover:opacity-100 ${
                            swatch.darkText ? 'text-charcoal' : 'text-paper'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </span>
                      </button>

                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="font-serif text-lg font-semibold text-charcoal leading-snug">
                            {swatch.name}
                          </div>
                          <div className="text-xs font-medium text-forest mt-0.5">
                            {swatch.role}
                          </div>
                        </div>

                        <p className="text-xs text-slate-warm leading-relaxed">
                          {swatch.usage}
                        </p>

                        <div className="pt-2 border-t border-ochre/20 flex flex-col gap-0.5 text-[11px] font-sans text-slate-warm">
                          <span>{swatch.token}</span>
                          <span>{swatch.tailwindClass}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 02. Typography Hierarchy */}
        <section id="typography" className="py-16 sm:py-20 border-b border-ochre/25 bg-sand/35">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-ochre">02 · Typographic Scale</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Typography Hierarchy
              </h2>
              <p className="text-sm sm:text-base text-slate-warm leading-relaxed">
                Paired classical serif authority for headlines and literary excerpts with clear, highly legible sans-serif proportions for policy text, navigation, and interface controls.
              </p>
            </div>

            {/* Font Family Specimens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-paper border border-ochre/35 rounded-lg p-6 sm:p-8 space-y-3">
                <div className="text-xs font-sans text-slate-warm">
                  Headings &amp; Blockquotes · Serif
                </div>
                <div className="font-serif text-4xl sm:text-5xl font-semibold text-forest">
                  EB Garamond
                </div>
                <p className="font-serif text-lg text-charcoal leading-relaxed">
                  Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz — 0123456789
                </p>
                <p className="text-xs font-sans text-slate-warm pt-2 border-t border-ochre/20">
                  Weights: Regular 400, Medium 500, SemiBold 600, Bold 700, Italic 400/600 · Token: <code className="font-sans">font-serif</code>
                </p>
              </div>

              <div className="bg-paper border border-ochre/35 rounded-lg p-6 sm:p-8 space-y-3">
                <div className="text-xs font-sans text-slate-warm">
                  Body, UI Labels &amp; Buttons · Sans-Serif
                </div>
                <div className="font-sans text-3xl sm:text-4xl font-semibold text-charcoal tracking-tight">
                  Open Sans
                </div>
                <p className="font-sans text-base text-charcoal leading-relaxed">
                  Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz — 0123456789
                </p>
                <p className="text-xs font-sans text-slate-warm pt-2 border-t border-ochre/20">
                  Weights: Regular 400, Medium 500, SemiBold 600, Bold 700 · Token: <code className="font-sans">font-sans</code>
                </p>
              </div>
            </div>

            {/* Type Scale Rows */}
            <div className="bg-paper border border-ochre/35 rounded-lg divide-y divide-ochre/25">
              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">Heading 1 (H1)</div>
                  <div>EB Garamond · 48px / 1.12</div>
                  <div>SemiBold (600)</div>
                </div>
                <div className="lg:col-span-9">
                  <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-charcoal leading-[1.12] text-balance">
                    Built with them: A life in public safety and justice
                  </h1>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">Heading 2 (H2)</div>
                  <div>EB Garamond · 36px / 1.18</div>
                  <div>SemiBold (600) · Forest Green</div>
                </div>
                <div className="lg:col-span-9">
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-[1.18] text-balance">
                    Institutional Reform &amp; Civic Leadership
                  </h2>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">Heading 3 (H3)</div>
                  <div>EB Garamond · 24px / 1.28</div>
                  <div>SemiBold (600)</div>
                </div>
                <div className="lg:col-span-9">
                  <h3 className="font-serif text-2xl font-semibold text-charcoal leading-snug">
                    Mapping the Unwritten Social Contract Across Frontline Communities
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">Heading 4 (H4)</div>
                  <div>EB Garamond · 20px / 1.35</div>
                  <div>Medium (500)</div>
                </div>
                <div className="lg:col-span-9">
                  <h4 className="font-serif text-xl font-medium text-forest leading-snug">
                    Policy Briefs, Keynote Addresses &amp; Community Frameworks
                  </h4>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">Body Prose</div>
                  <div>Open Sans · 16px / 1.65</div>
                  <div>Regular (400) · Max 68ch</div>
                </div>
                <div className="lg:col-span-9 space-y-3 max-w-2xl">
                  <p className="font-sans text-base text-charcoal leading-relaxed">
                    Over twenty-five years navigating the collision points between vulnerable communities and security agencies, durable institutional transformation has always hinged on one question: who held the pen while the policy was drafted?
                  </p>
                  <p className="font-sans text-sm text-slate-warm leading-relaxed">
                    Secondary / muted copy uses Warm Slate (#5C5852) at 14px for annotations, summaries, and archival provenance notes.
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-forest">UI Labels &amp; Metadata</div>
                  <div>Open Sans · 12px–13px</div>
                  <div>Medium/SemiBold · Unboxed</div>
                </div>
                <div className="lg:col-span-9">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-sans text-slate-warm">
                    <span className="font-semibold text-forest">Rule of Law</span>
                    <span aria-hidden="true" className="text-ochre">·</span>
                    <span className="tabular-nums">Published 2026</span>
                    <span aria-hidden="true" className="text-ochre">·</span>
                    <span>18 min read</span>
                    <span aria-hidden="true" className="text-ochre">·</span>
                    <span className="text-terracotta font-semibold">First Edition</span>
                  </div>
                </div>
              </div>

              {/* Book Excerpt Blockquote */}
              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-3 space-y-1 text-xs font-sans text-slate-warm">
                  <div className="font-sans font-semibold text-terracotta">Book Excerpt Blockquote</div>
                  <div>EB Garamond Italic · 24px</div>
                  <div>Hairline Ochre rules</div>
                </div>
                <div className="lg:col-span-9 max-w-2xl">
                  <blockquote className="py-6 border-y border-ochre/55 space-y-3">
                    <p className="font-serif italic text-2xl sm:text-[1.65rem] text-charcoal leading-relaxed">
                      “When we build <span className="text-terracotta not-italic font-semibold">for</span> people, we generate compliance at best and hostility at worst. When we build <span className="text-terracotta not-italic font-semibold">with</span> them, policy becomes enduring reality.”
                    </p>
                    <footer className="text-xs font-sans text-slate-warm">
                      — 'Kemi Okenyodo, <em className="font-serif text-sm text-charcoal">Built With Them</em>, Chapter 1: The Solitary Reformer Fallacy
                    </footer>
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03. Buttons */}
        <section id="buttons" className="py-16 sm:py-20 border-b border-ochre/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-sans font-semibold text-ochre">03 · Interactive Controls</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                  Button System
                </h2>
                <p className="text-sm sm:text-base text-slate-warm leading-relaxed">
                  Primary buttons use Deep Forest Green for governance, biography, and institutional actions; Accent buttons use Terracotta Brown for book sales and conversion points on <code className="font-sans text-xs">/builtwiththem</code>. All buttons feature tactile lift, tinted elevation, and smooth press feedback.
                </p>
              </div>
              <div
                role="status"
                aria-live="polite"
                className="text-xs font-sans text-slate-warm bg-sand border border-ochre/30 rounded-md px-3.5 py-2.5 max-w-sm"
              >
                {interactionNote}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Primary Brand Button Suite (Deep Forest Green) */}
              <div className="bg-sand/60 border border-ochre/35 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="space-y-1 pb-4 border-b border-ochre/25">
                  <h3 className="font-serif text-2xl font-semibold text-forest">
                    Primary Button — Deep Forest Green
                  </h3>
                  <p className="text-xs text-slate-warm">
                    Primary Brand Color · Base <code className="font-sans">#1A3A2A</code> · Hover <code className="font-sans">#2C5E43</code>
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-warm">Variants (Default Size)</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        tone="forest"
                        variant="primary"
                        onClick={() => setInteractionNote('Clicked Primary Brand Button (Deep Forest Green #1A3A2A -> hover #2C5E43)')}
                      >
                        Primary Button
                      </Button>
                      <Button
                        tone="forest"
                        variant="secondary"
                        onClick={() => setInteractionNote('Clicked Primary Secondary (Soft Sand surface)')}
                      >
                        Secondary Button
                      </Button>
                      <Button
                        tone="forest"
                        variant="outline"
                        onClick={() => setInteractionNote('Clicked Primary Outline (1px #1A3A2A border)')}
                      >
                        Outline Button
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-warm">Sizes, Icons &amp; Disabled</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        tone="forest"
                        variant="primary"
                        size="sm"
                        leftIcon={<Download className="w-3.5 h-3.5" />}
                        onClick={() => setInteractionNote('Clicked Primary Small with icon')}
                      >
                        Download Brief
                      </Button>
                      <Button
                        tone="forest"
                        variant="outline"
                        size="md"
                        rightIcon={<ExternalLink className="w-4 h-4" />}
                        onClick={() => setInteractionNote('Clicked Primary Outline with icon')}
                      >
                        View Archive
                      </Button>
                      <Button tone="forest" variant="primary" size="sm" disabled>
                        Disabled
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accent & Book Button Suite (Terracotta Brown) */}
              <div className="bg-sand/60 border border-ochre/35 rounded-lg p-6 sm:p-8 space-y-6">
                <div className="space-y-1 pb-4 border-b border-ochre/25">
                  <h3 className="font-serif text-2xl font-semibold text-terracotta">
                    Accent &amp; Book Button — Terracotta Brown
                  </h3>
                  <p className="text-xs text-slate-warm">
                    Accent &amp; Book Page Color · Base <code className="font-sans">#A45630</code> · Hover <code className="font-sans">#8A4422</code>
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-warm">Variants (Default Size)</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        tone="terracotta"
                        variant="primary"
                        onClick={() => setInteractionNote('Clicked Accent Button (Terracotta Brown #A45630 -> hover #8A4422)')}
                      >
                        Accent Button
                      </Button>
                      <Button
                        tone="terracotta"
                        variant="secondary"
                        onClick={() => setInteractionNote('Clicked Accent Secondary (Soft Sand surface)')}
                      >
                        Paperback Edition
                      </Button>
                      <Button
                        tone="terracotta"
                        variant="outline"
                        onClick={() => setInteractionNote('Clicked Accent Outline (1px #A45630 border)')}
                      >
                        Read Excerpt
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-warm">Sizes, Icons &amp; Disabled</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        tone="terracotta"
                        variant="primary"
                        size="sm"
                        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                        onClick={() => setInteractionNote('Clicked Accent Small CTA')}
                      >
                        Order Copy
                      </Button>
                      <Button
                        tone="terracotta"
                        variant="outline"
                        size="md"
                        leftIcon={<BookOpen className="w-4 h-4" />}
                        onClick={() => setInteractionNote('Clicked Accent Outline with icon')}
                      >
                        Sample Chapter
                      </Button>
                      <Button tone="terracotta" variant="primary" size="sm" disabled>
                        Sold Out
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Sample Cards */}
        <section id="cards" className="py-16 sm:py-20 bg-sand/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-ochre">04 · Card Patterns</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Resource &amp; Book Cards
              </h2>
              <p className="text-sm sm:text-base text-slate-warm leading-relaxed">
                Single-elevation cards grounded by Soft Sand fills and Warm Ochre hairline borders, with unboxed metadata separated by typographic middots.
              </p>
            </div>

            {/* Institutional Resource Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold text-forest">
                  Institutional Resource Cards
                </h3>
                <Link
                  to="/resources"
                  className="text-xs font-sans font-semibold text-forest hover:text-forest-hover underline underline-offset-4 decoration-ochre/60"
                >
                  Open Resources Route
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResourceCard
                  category="Policy Brief"
                  year="2025"
                  readTime="14 min read"
                  title="Participatory Oversight in Community Policing Frameworks"
                  summary="An operational study on structuring local civilian accountability boards and gender-responsive safety compacts across West African municipalities."
                  institution="Rule of Law & Governance Series"
                  actionLabel="Open Brief"
                  onAction={() => setInteractionNote('Opened sample resource: Participatory Oversight in Community Policing Frameworks')}
                />
                <ResourceCard
                  category="Keynote Transcript"
                  year="2024"
                  readTime="11 min read"
                  title="Women at the Architecture Table: Designing Durable Public Safety"
                  summary="Delivered at the Abuja Forum on Democratic Institutions, examining why women’s leadership shifts security policy from reactive enforcement to community resilience."
                  institution="Institutional Lectures Archive"
                  actionLabel="Read Transcript"
                  onAction={() => setInteractionNote('Opened sample resource: Women at the Architecture Table')}
                />
              </div>
            </div>

            {/* Book Cards */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold text-charcoal">
                  Book Showcase Cards
                </h3>
                <Link
                  to="/builtwiththem"
                  className="text-xs font-sans font-semibold text-terracotta hover:text-terracotta-hover underline underline-offset-4 decoration-ochre/60"
                >
                  Visit /builtwiththem
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <BookCard
                  editionLabel="First Edition · Paperback + Digital Bundle"
                  title="Built With Them"
                  subtitle="A life in public safety, justice, and the leadership of women. Includes archival diagrams, community frameworks, and a signed first-run bookplate."
                  price="$24.99"
                  coverUrl={BOOK_ASSETS.mockups[0].url}
                  meta={['320 Pages', '6 × 9 in Trade Paperback', 'Acid-Free Cream Paper']}
                  primaryLabel="Order Paperback"
                  secondaryLabel="View Book Page"
                  primaryTo="/builtwiththem"
                  secondaryTo="/builtwiththem"
                />

                <BookCard
                  editionLabel="Instant Launch Delivery · Digital Edition"
                  title="Built With Them (eBook)"
                  subtitle="Universal DRM-free digital edition delivered on launch morning, accompanied by the interactive Civic Facilitator & Policy Framework Toolkit."
                  price="$14.99"
                  coverUrl={BOOK_ASSETS.mockups[1].url}
                  meta={['ePub, Kindle & PDF', 'DRM-Free', 'Includes Framework Toolkit']}
                  primaryLabel="Order Digital"
                  secondaryLabel="Preview Page"
                  primaryTo="/builtwiththem"
                  secondaryTo="/builtwiththem"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
