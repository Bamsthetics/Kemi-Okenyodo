import { useEffect, useState } from 'react';

/**
 * Official public launch timestamp for "Built With Them":
 * 12:00 AM WAT (UTC+1) on December 16, 2026.
 */
export const BOOK_LAUNCH_ISO = '2026-12-16T00:00:00+01:00';
export const BOOK_LAUNCH_TIMESTAMP = new Date(BOOK_LAUNCH_ISO).getTime();

/**
 * Live Amazon Paperback product URL & KDP royalty constants.
 */
export const AMAZON_PAPERBACK_URL = 'https://www.amazon.com/dp/B0HW5S7J7B';
export const AMAZON_PAPERBACK_CTA_LABEL = 'Order Paperback on Amazon — $35';
export const AMAZON_PAPERBACK_SUBTEXT = 'International shipping via Amazon';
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
