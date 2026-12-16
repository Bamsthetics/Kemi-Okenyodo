import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useLocation } from 'react-router-dom';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Subtle top reading progress indicator for public editorial pages.
 */
export const ScrollProgressBar: React.FC = () => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 inset-x-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-forest via-terracotta to-ochre pointer-events-none"
    />
  );
};

interface AnimatedCounterProps {
  value: string;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly animates numeric statistics (e.g. "22+", "40+", "20+ Yrs") when scrolled into view.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  durationMs = 1350,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();

  const match = value.match(/^([^0-9]*)(\d+)(.*)$/);
  const prefix = match ? match[1] : '';
  const target = match ? parseInt(match[2], 10) : null;
  const suffix = match ? match[3] : '';

  const [displayNum, setDisplayNum] = useState<number>(target ?? 0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (target === null) return;
    if (prefersReducedMotion) {
      setDisplayNum(target);
      return;
    }
    if (!isInView || hasAnimatedRef.current) return;

    hasAnimatedRef.current = true;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Smooth quartic ease-out
      const eased = 1 - Math.pow(1 - progress, 4);
      const nextVal = Math.round(eased * target);
      setDisplayNum(nextVal);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    setDisplayNum(0);
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [durationMs, isInView, prefersReducedMotion, target]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {target === null ? value : `${prefix}${displayNum}${suffix}`}
    </span>
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  duration?: number;
}

/**
 * Editorial scroll-triggered reveal for headings, paragraphs, blockquotes, and standalone blocks.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 20,
  x = 0,
  duration = 0.62,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
}

/**
 * Scroll-triggered stagger container for grids and lists.
 */
export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className = '',
  staggerDelay = 0.08,
  delayChildren = 0.04,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  y?: number;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  y = 22,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.56, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface HeroStaggerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Immediate mount choreography for above-the-fold hero elements.
 */
export const HeroStagger: React.FC<HeroStaggerProps> = ({
  children,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.085,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const HeroItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  y = 18,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.62, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxFloatProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Gentle scroll-linked vertical parallax for book mockups and editorial imagery.
 */
const ParallaxFloatInner: React.FC<ParallaxFloatProps> = ({
  children,
  className = '',
  offset = 18,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
};

export const ParallaxFloat: React.FC<ParallaxFloatProps> = ({
  children,
  className = '',
  offset = 18,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ParallaxFloatInner className={className} offset={offset}>
      {children}
    </ParallaxFloatInner>
  );
};

export interface WordWriteSegment {
  text: string;
  className?: string;
  strong?: boolean;
}

export interface WordWriteParagraph {
  id: string;
  segments: WordWriteSegment[];
  className?: string;
}

interface WordWriteBlockProps {
  paragraphs: WordWriteParagraph[];
  /** Words revealed per second (higher = faster). Default 60 words/sec. */
  wordsPerSecond?: number;
  /** Optional delay in ms before writing starts after scrolling into view. */
  startDelayMs?: number;
  /** Show subtle writing caret at the active word while typing. */
  showCaret?: boolean;
  className?: string;
}

interface TokenizedWord {
  leadingSpace: string;
  word: string;
  trailingSpace: string;
  globalIndex: number;
  className?: string;
  strong?: boolean;
}

/**
 * Fast, scroll-triggered word-by-word writing animation that preserves inline
 * typography and exact layout height (zero layout shift).
 */
export const WordWriteBlock: React.FC<WordWriteBlockProps> = ({
  paragraphs,
  wordsPerSecond = 62,
  startDelayMs = 80,
  showCaret = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();

  // Pre-tokenize paragraphs into sequential words with global indices
  const { tokenizedParagraphs, totalWords } = React.useMemo(() => {
    let idx = 0;
    const result = paragraphs.map((p) => {
      const tokens: TokenizedWord[] = [];
      for (const seg of p.segments) {
        const regex = /(\s*)(\S+)(\s*)/g;
        let m: RegExpExecArray | null;
        while ((m = regex.exec(seg.text)) !== null) {
          tokens.push({
            leadingSpace: m[1],
            word: m[2],
            trailingSpace: m[3],
            globalIndex: idx++,
            className: seg.className,
            strong: seg.strong,
          });
        }
      }
      return { id: p.id, className: p.className, tokens };
    });
    return { tokenizedParagraphs: result, totalWords: idx };
  }, [paragraphs]);

  const [visibleCount, setVisibleCount] = useState<number>(() =>
    prefersReducedMotion ? totalWords : 0
  );
  const startedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisibleCount(totalWords);
      return;
    }
    if (!isInView || startedRef.current) return;
    startedRef.current = true;

    let rafId = 0;
    const delayTimer = window.setTimeout(() => {
      const startTime = performance.now();
      const msPerWord = 1000 / Math.max(10, wordsPerSecond);

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const nextCount = Math.min(totalWords, Math.floor(elapsed / msPerWord) + 1);
        setVisibleCount((prev) => (nextCount > prev ? nextCount : prev));
        if (nextCount < totalWords) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    }, startDelayMs);

    return () => {
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, prefersReducedMotion, startDelayMs, totalWords, wordsPerSecond]);

  const isWriting = !prefersReducedMotion && visibleCount > 0 && visibleCount < totalWords;

  return (
    <div ref={containerRef} className={className}>
      {tokenizedParagraphs.map((para) => (
        <p key={para.id} className={para.className}>
          {para.tokens.map((tok) => {
            const isShown = prefersReducedMotion || tok.globalIndex < visibleCount;
            const isCurrent = showCaret && isWriting && tok.globalIndex === visibleCount - 1;
            const content = tok.strong ? (
              <strong className={tok.className ?? 'font-semibold text-charcoal'}>
                {tok.word}
              </strong>
            ) : tok.className ? (
              <span className={tok.className}>{tok.word}</span>
            ) : (
              tok.word
            );

            return (
              <React.Fragment key={tok.globalIndex}>
                {tok.leadingSpace}
                <span
                  className={`relative inline-block transition-[opacity,transform] duration-150 ease-out will-change-[opacity,transform] ${
                    isShown
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-[3px]'
                  }`}
                >
                  {content}
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-[3px] top-[0.14em] bottom-[0.14em] w-[1.5px] bg-terracotta/90"
                    />
                  )}
                </span>
                {tok.trailingSpace}
              </React.Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
};

