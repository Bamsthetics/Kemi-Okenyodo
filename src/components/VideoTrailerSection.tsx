import React, { useEffect, useRef } from 'react';
import { ArrowRight, BookOpen, Quote } from 'lucide-react';
import { BOOK_ASSETS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface VideoTrailerSectionProps {
  onOpenPreOrder: (format?: BookFormat) => void;
  onOpenExcerpt: () => void;
}

// The source MP4 has solid blank white frames from 8.0s to 13.0s.
// Restarting cleanly at 7.82s eliminates the blank gap between loops.
const SEAMLESS_LOOP_END_SECONDS = 7.82;

export const VideoTrailerSection: React.FC<VideoTrailerSectionProps> = ({
  onOpenPreOrder,
  onOpenExcerpt,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const video = videoRef.current;
      if (video && !video.paused && video.currentTime >= SEAMLESS_LOOP_END_SECONDS) {
        video.currentTime = 0;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="trailer"
      className="py-16 md:py-24 bg-forest text-paper overflow-hidden relative border-b border-ochre/30"
    >
      {/* Subtle warm ambient illumination */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-ochre/12 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Vertical 4:5 Looping Book Video Showcase (5 cols) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="w-full max-w-[400px] bg-[#11261C] rounded-xl border border-ochre/35 shadow-2xl overflow-hidden">
              <div className="relative aspect-[4/5] bg-[#11261C] flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src={BOOK_ASSETS.videoTrailer.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  poster={BOOK_ASSETS.mockups[0].url}
                  onTimeUpdate={(e) => {
                    if (e.currentTarget.currentTime >= SEAMLESS_LOOP_END_SECONDS) {
                      e.currentTarget.currentTime = 0;
                    }
                  }}
                  aria-label={BOOK_ASSETS.videoTrailer.title}
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Edition Architecture & Craft Copy + Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.14em]">
              Edition Architecture &amp; Craft
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-paper leading-[1.1] text-balance">
              Crafted for Hands, Minds, and Fieldwork
            </h2>

            <p className="text-paper/85 text-base sm:text-lg leading-relaxed font-sans max-w-xl">
              Designed from cover to binding for practitioners who annotate, dog-ear, and carry frameworks into frontline meetings.
            </p>

            {/* Verbatim Quote Moved from About the Author — Chapter 16 (p. 142) */}
            <blockquote className="py-5 px-6 bg-[#142D21] rounded-lg border border-ochre/35 max-w-xl space-y-2.5">
              <div className="flex items-center gap-2 text-ochre text-xs font-sans font-semibold uppercase tracking-[0.08em]">
                <Quote className="w-4 h-4 text-ochre shrink-0" />
                <span>From Chapter 16 (p. 142)</span>
              </div>
              <p className="font-serif italic text-lg sm:text-xl text-paper/95 leading-relaxed">
                “Our security and justice challenges will not be solved by stronger security institutions alone. They will be solved by stronger, more accountable relationships between institutions and the people those institutions exist to serve.”
              </p>
            </blockquote>

            {/* Action Buttons Directly Under the Text */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Button
                tone="terracotta"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onOpenPreOrder('digital')}
              >
                Order Book
              </Button>

              <button
                type="button"
                onClick={onOpenExcerpt}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] text-sm sm:text-base font-sans font-semibold text-paper bg-forest-hover/70 hover:bg-forest-hover border border-ochre/50 hover:border-ochre rounded-md transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-ochre shrink-0" />
                <span>Read Sample</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
