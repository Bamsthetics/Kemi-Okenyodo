import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, X, BookOpen } from 'lucide-react';
import { BOOK_ASSETS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface MockupGalleryProps {
  onOpenPreOrder: (format?: BookFormat) => void;
}

export const MockupGallery: React.FC<MockupGalleryProps> = ({ onOpenPreOrder }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const selectedMockup = BOOK_ASSETS.mockups[selectedIdx];

  const bookSpecs = [
    { label: 'Trim Size', value: '6.00" x 9.00" (152mm x 229mm)' },
    { label: 'Binding', value: 'Smyth-sewn lay-flat binding with reinforced spine' },
    { label: 'Paper Stock', value: '80gsm FSC-certified Munken Premium Cream' },
    { label: 'Cover Finish', value: 'Soft-touch velvet matte with blind deboss lettering' },
    { label: 'Page Extent', value: '320 pages + 16 color architectural charts' },
    { label: 'Digital Files', value: 'DRM-free ePub 3.0, Kindle .kfx, & Vector PDF' },
  ];

  return (
    <section className="py-16 md:py-24 bg-sand/55 border-b border-ochre/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-2.5">
          <div className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
            Edition Architecture &amp; Craft
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest tracking-tight text-balance">
            Crafted for Hands, Minds, and Fieldwork
          </h2>
          <p className="text-slate-warm text-base sm:text-lg leading-relaxed font-sans">
            Designed from cover to binding for practitioners who annotate, dog-ear, and carry frameworks into frontline meetings.
          </p>
        </div>

        {/* Interactive Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main Visual Display (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-full aspect-[4/3] bg-paper rounded-xl border border-ochre/35 p-6 sm:p-10 flex items-center justify-center overflow-hidden group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedMockup.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {selectedMockup.isVideo ? (
                    <div className="relative w-full h-full max-h-full flex items-center justify-center bg-black rounded-lg overflow-hidden">
                      <video
                        src={selectedMockup.url}
                        poster={selectedMockup.poster}
                        controls
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <img
                      src={selectedMockup.url}
                      alt={selectedMockup.title}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Zoom Inspect Button */}
              {!selectedMockup.isVideo && (
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  className="absolute top-4 right-4 p-2.5 bg-forest/90 hover:bg-forest text-paper rounded-md backdrop-blur-xs transition-[transform,background-color] duration-200 hover:-translate-y-0.5 cursor-pointer"
                  title="Inspect high-resolution mockup"
                  aria-label="Inspect high-resolution mockup"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}

              {/* Caption Bar */}
              <div className="absolute bottom-4 left-4 right-4 bg-forest/90 backdrop-blur-md text-paper text-xs px-4 py-2.5 rounded-md flex items-center justify-between">
                <div>
                  <span className="font-semibold text-ochre">{selectedMockup.tag}: </span>
                  <span className="text-paper/90">{selectedMockup.description}</span>
                </div>
              </div>
            </div>

            {/* Angle Selectors */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 w-full mt-4">
              {BOOK_ASSETS.mockups.map((m, idx) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-2.5 rounded-lg border text-center transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 flex flex-col items-center gap-2 cursor-pointer ${
                    selectedIdx === idx
                      ? 'border-terracotta bg-paper ring-1 ring-terracotta/30'
                      : 'border-ochre/30 bg-paper/70 hover:bg-paper hover:border-ochre'
                  }`}
                >
                  {m.isVideo ? (
                    <div className="w-full aspect-[4/3] bg-forest rounded-md flex items-center justify-center text-ochre shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                  ) : (
                    <img
                      src={m.url}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover bg-sand rounded-md shrink-0"
                    />
                  )}
                  <div className="min-w-0 w-full">
                    <p
                      className={`text-[11px] font-semibold truncate ${
                        selectedIdx === idx ? 'text-terracotta' : 'text-charcoal'
                      }`}
                    >
                      {m.tag}
                    </p>
                    <p className="text-[10px] text-slate-warm truncate">
                      {m.isVideo ? 'Trailer' : `Angle 0${idx + 1}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Physical & Editorial Specs (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-paper p-6 sm:p-8 rounded-xl border border-ochre/35 space-y-6">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-forest">
                  Edition Specifications
                </h3>
                <p className="text-slate-warm text-sm mt-1">
                  Both Paperback and Digital editions are formatted for maximum clarity, referencing, and durability.
                </p>
              </div>

              {/* Spec list */}
              <div className="divide-y divide-ochre/20 text-sm">
                {bookSpecs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex items-start justify-between gap-4">
                    <span className="font-medium text-slate-warm shrink-0 text-xs sm:text-sm">
                      {spec.label}
                    </span>
                    <span className="text-charcoal text-right text-xs sm:text-sm font-sans">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Quick pre-order box */}
              <div className="pt-4 border-t border-ochre/25 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-warm">
                  <span>Launch Order Discount Applied</span>
                  <span className="font-semibold text-forest">Save $5.00 on Launch</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Button
                    tone="terracotta"
                    variant="primary"
                    size="md"
                    className="flex-1"
                    onClick={() => onOpenPreOrder('paperback')}
                  >
                    Order Paperback ($24.99)
                  </Button>
                  <Button
                    tone="terracotta"
                    variant="secondary"
                    size="md"
                    onClick={() => onOpenPreOrder('digital')}
                  >
                    Digital ($14.99)
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Zoom View */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-forest rounded-xl p-6 flex flex-col items-center border border-ochre/35"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-paper pb-4 border-b border-paper/15">
              <h3 className="font-serif text-xl font-semibold">{selectedMockup.title}</h3>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Close zoom preview"
                className="p-1.5 text-paper/70 hover:text-paper rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-6 max-h-[75vh] flex items-center justify-center">
              <img
                src={selectedMockup.url}
                alt={selectedMockup.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] object-contain"
              />
            </div>

            <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-paper/80 pt-3 border-t border-paper/15">
              <span>{selectedMockup.description}</span>
              <Button
                tone="terracotta"
                variant="primary"
                size="sm"
                onClick={() => {
                  setIsZoomOpen(false);
                  onOpenPreOrder('paperback');
                }}
              >
                Order This Edition
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
