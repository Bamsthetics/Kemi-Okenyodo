import { useEffect, useState } from 'react';

/**
 * Official public launch timestamp for "Built With Them":
 * 12:00 AM WAT (UTC+1) on December 16, 2026.
 */
export const BOOK_LAUNCH_ISO = '2026-12-16T00:00:00+01:00';
export const BOOK_LAUNCH_TIMESTAMP = new Date(BOOK_LAUNCH_ISO).getTime();

/**
 * Early Access digital discount cutoff:
 * 6:00 AM WAT (UTC+1) on December 17, 2026.
 * After this timestamp, Digital Edition automatically reverts to standard retail pricing (₦20,000 / $20).
 */
export const DISCOUNT_END_ISO = '2026-12-17T06:00:00+01:00';
export const DISCOUNT_END_TIMESTAMP = new Date(DISCOUNT_END_ISO).getTime();

/**
 * Live Amazon Paperback product URL & KDP royalty constants.
 */
export const AMAZON_PAPERBACK_URL = 'https://www.amazon.com/dp/B0HW5S7J7B';
export const AMAZON_PAPERBACK_CTA_LABEL = 'Order Paperback on Amazon — $35';
export const AMAZON_LIST_PRICE_USD = 35;
export const AMAZON_ESTIMATED_ROYALTY_USD = 18.27;

/**
 * Returns true at or after 12:00 AM WAT on December 16, 2026.
 * Before that exact timestamp, returns false so the Early Access state remains unchanged.
 */
export function isBookLaunched(now: number = Date.now()): boolean {
  return now >= BOOK_LAUNCH_TIMESTAMP;
}

/**
 * Returns true while the Early Access digital discount is still active
 * (strictly before 6:00 AM WAT on December 17, 2026).
 */
export function isEarlyAccessDiscountActive(now: number = Date.now()): boolean {
  return now < DISCOUNT_END_TIMESTAMP;
}

/**
 * Reactive hook around `isBookLaunched()` that automatically flips to `true`
 * if a visitor has the page open when 12:00 AM WAT on Dec 16, 2026 arrives.
 */
export function useBookLaunched(): boolean {
  const [launched, setLaunched] = useState<boolean>(() => isBookLaunched());

  useEffect(() => {
    if (launched) return;
    const msRemaining = BOOK_LAUNCH_TIMESTAMP - Date.now();
    if (msRemaining <= 0) {
      setLaunched(true);
      return;
    }

    // Guard against 32-bit signed int overflow in setTimeout (~24.8 days)
    const MAX_TIMEOUT_MS = 2_000_000_000;
    const delay = Math.min(msRemaining + 50, MAX_TIMEOUT_MS);

    const timer = window.setTimeout(() => {
      if (isBookLaunched()) {
        setLaunched(true);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [launched]);

  return launched;
}

/**
 * Reactive hook around `isEarlyAccessDiscountActive()` that automatically flips
 * to `false` at 6:00 AM WAT on December 17, 2026 so standard pricing (₦20,000 / $20) takes effect immediately.
 */
export function useEarlyAccessDiscountActive(): boolean {
  const [active, setActive] = useState<boolean>(() => isEarlyAccessDiscountActive());

  useEffect(() => {
    if (!active) return;
    const msRemaining = DISCOUNT_END_TIMESTAMP - Date.now();
    if (msRemaining <= 0) {
      setActive(false);
      return;
    }

    const MAX_TIMEOUT_MS = 2_000_000_000;
    const delay = Math.min(msRemaining + 50, MAX_TIMEOUT_MS);

    const timer = window.setTimeout(() => {
      if (!isEarlyAccessDiscountActive()) {
        setActive(false);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active]);

  return active;
}

/**
 * Fires a non-blocking outbound click beacon to `/api/analytics/amazon-click`
 * using `navigator.sendBeacon` with a `fetch(..., { keepalive: true })` fallback.
 */
export function trackAmazonClick(bookSlug = 'built-with-them'): void {
  const endpoint = '/api/analytics/amazon-click';
  const payload = JSON.stringify({ book_slug: bookSlug });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      const queued = navigator.sendBeacon(endpoint, blob);
      if (queued) return;
    }
  } catch {
    // Fall through to fetch keepalive fallback
  }

  try {
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Never block or disrupt outbound Amazon navigation
    });
  } catch {
    // Never block outbound navigation
  }
}
