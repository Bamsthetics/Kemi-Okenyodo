import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  ExternalLink,
  Mic,
  Play,
  Tv,
} from 'lucide-react';
import {
  BROADCAST_AND_SPEAKING_APPEARANCES,
  FEATURED_BROADCAST_VIDEO,
  FEATURED_PRESS_RECOGNITION,
} from '../data/pressData';
import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';

interface EditorialImageSlotProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  outlet: string;
  formatLabel: string;
  className?: string;
}

const EditorialImageSlot: React.FC<EditorialImageSlotProps> = ({
  src,
  fallbackSrc,
  alt,
  outlet,
  formatLabel,
  className = '',
}) => {
  const [activeSrc, setActiveSrc] = useState(src);
  const [loadFailed, setLoadFailed] = useState(false);

  const handleError = () => {
    if (activeSrc !== fallbackSrc && fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setLoadFailed(true);
  };

  if (loadFailed || !activeSrc) {
    return (
      <div
        className={`w-full h-full bg-forest text-paper flex flex-col justify-between p-6 select-none ${className}`}
      >
        <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.16em] text-ochre">
          {formatLabel}
        </span>
        <div className="space-y-1">
          <p className="font-serif text-xl font-semibold text-paper leading-snug">
            {outlet}
          </p>
          <p className="text-xs text-paper/70">'Kemi Okenyodo · Press &amp; Speaking Archive</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={handleError}
      className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${className}`}
    />
  );
};

interface MediaPressShowcaseProps {
  sectionId?: string;
  backgroundClassName?: string;
}

export const MediaPressShowcase: React.FC<MediaPressShowcaseProps> = ({
  sectionId = 'media-press',
  backgroundClassName = 'bg-sand/45',
}) => {
  return (
    <section
      id={sectionId}
      className={`py-14 sm:py-20 lg:py-24 ${backgroundClassName} border-b border-ochre/25`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        {/* Section Header */}
        <Reveal className="max-w-xl space-y-2">
          <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.14em]">
            Media, Press &amp; Speaking
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight text-balance">
            Selected Press, Broadcasts &amp; Policy Panels
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
            Executive profiles, broadcast policy debates, press briefings, and national keynote dialogues across Nigeria and the international governance community.
          </p>
        </Reveal>

        {/* Tier 1: Featured Press Spread (Business Minds Media — Full Clickable Card) */}
        <Reveal>
          <a
            href={FEATURED_PRESS_RECOGNITION.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={FEATURED_PRESS_RECOGNITION.title}
            className="group bg-paper border border-ochre/45 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(26,58,42,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest cursor-pointer"
          >
            <div className="relative overflow-hidden bg-sand/70 lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[300px] border-b lg:border-b-0 lg:border-r border-ochre/20">
              <EditorialImageSlot
                src={FEATURED_PRESS_RECOGNITION.imageUrl}
                fallbackSrc={FEATURED_PRESS_RECOGNITION.fallbackImage}
                alt={FEATURED_PRESS_RECOGNITION.imageAlt}
                outlet={FEATURED_PRESS_RECOGNITION.outlet}
                formatLabel="Featured Press"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-5"
              >
                <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-paper">
                  {FEATURED_PRESS_RECOGNITION.outlet} · Executive Honors
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                    <Award className="w-3.5 h-3.5 text-ochre shrink-0" />
                    <span>{FEATURED_PRESS_RECOGNITION.kicker}</span>
                  </span>
                  <span aria-hidden="true" className="text-ochre">
                    ·
                  </span>
                  <span className="font-semibold text-forest">
                    {FEATURED_PRESS_RECOGNITION.outlet}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest group-hover:text-terracotta transition-colors leading-snug text-balance">
                  {FEATURED_PRESS_RECOGNITION.title}
                </h3>

                <p className="font-serif italic text-base sm:text-lg text-charcoal/85 leading-relaxed">
                  {FEATURED_PRESS_RECOGNITION.subtitle}
                </p>

                <p className="font-sans text-sm text-slate-warm leading-relaxed">
                  {FEATURED_PRESS_RECOGNITION.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-ochre/20 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors">
                  <span>{FEATURED_PRESS_RECOGNITION.actionLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="text-xs font-sans text-slate-warm">
                  Executive Leadership Feature
                </span>
              </div>
            </div>
          </a>
        </Reveal>

        {/* Tier 2: Broadcast Video Anchor (Matters That Matter — Embedded YouTube Player + Full Clickable Editorial Panel) */}
        <Reveal>
          <article className="group bg-paper border border-ochre/40 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(26,58,42,0.18)]">
            <div className="lg:col-span-7 bg-charcoal relative aspect-video w-full border-b lg:border-b-0 lg:border-r border-ochre/20">
              <iframe
                src={FEATURED_BROADCAST_VIDEO.youtubeEmbedUrl}
                title={FEATURED_BROADCAST_VIDEO.title}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0 block"
              />
            </div>

            <a
              href={FEATURED_BROADCAST_VIDEO.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={FEATURED_BROADCAST_VIDEO.title}
              className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest cursor-pointer"
            >
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                    <Play className="w-3.5 h-3.5 text-ochre shrink-0" />
                    <span>{FEATURED_BROADCAST_VIDEO.programme}</span>
                  </span>
                  <span aria-hidden="true" className="text-ochre">
                    ·
                  </span>
                  <span className="text-slate-warm">
                    {FEATURED_BROADCAST_VIDEO.date}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-semibold text-forest group-hover:text-terracotta transition-colors leading-snug text-balance">
                  {FEATURED_BROADCAST_VIDEO.title}
                </h3>

                <p className="font-sans text-sm text-slate-warm leading-relaxed">
                  {FEATURED_BROADCAST_VIDEO.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-ochre/20 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors">
                  <span>Watch Full Episode on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </a>
          </article>
        </Reveal>

        {/* Tier 3: Editorial 2-Column Grid for Broadcasts, Press Briefings & Policy Panels (All Full Clickable Cards) */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {BROADCAST_AND_SPEAKING_APPEARANCES.map((item) => {
            const isExternal = Boolean(item.externalUrl);
            const cardClasses =
              'group h-full bg-paper border border-ochre/35 rounded-lg overflow-hidden flex flex-col transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-1 hover:shadow-[0_14px_28px_-14px_rgba(26,58,42,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest cursor-pointer';

            const cardInner = (
              <>
                {/* Clean Editorial Image Slot */}
                <div className="relative overflow-hidden bg-sand/70 aspect-[16/9] w-full border-b border-ochre/20">
                  <EditorialImageSlot
                    src={item.imageUrl}
                    fallbackSrc={item.fallbackImage}
                    alt={item.imageAlt}
                    outlet={item.outlet}
                    formatLabel={item.formatLabel}
                  />
                </div>

                {/* Editorial Card Body */}
                <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                        {item.category === 'Broadcast & Video' ? (
                          <Tv className="w-3.5 h-3.5 text-ochre shrink-0" />
                        ) : (
                          <Mic className="w-3.5 h-3.5 text-ochre shrink-0" />
                        )}
                        <span>{item.formatLabel}</span>
                      </span>
                      <span aria-hidden="true" className="text-ochre">
                        ·
                      </span>
                      <span className="font-semibold text-forest">{item.outlet}</span>
                      <span aria-hidden="true" className="text-ochre">
                        ·
                      </span>
                      <span className="text-slate-warm tabular-nums">
                        {item.locationOrDate}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal group-hover:text-terracotta transition-colors leading-snug text-balance">
                      {item.title}
                    </h3>

                    <p className="font-sans text-sm text-slate-warm leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-ochre/20 flex items-center justify-between gap-3">
                    {isExternal ? (
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors">
                        <span>{item.actionLabel || 'View Appearance'}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors">
                        <span>{item.actionLabel || 'Inquire About Speaking'}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    )}
                  </div>
                </div>
              </>
            );

            if (isExternal && item.externalUrl) {
              return (
                <StaggerItem key={item.id}>
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.title}
                    className={cardClasses}
                  >
                    {cardInner}
                  </a>
                </StaggerItem>
              );
            }

            return (
              <StaggerItem key={item.id}>
                <Link
                  to={item.internalTo || '/consult'}
                  aria-label={item.title}
                  className={cardClasses}
                >
                  {cardInner}
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
};
