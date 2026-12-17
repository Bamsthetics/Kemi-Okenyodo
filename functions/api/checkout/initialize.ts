import { CloudflareEnv, jsonResponse } from '../_env';
import { getDefaultTitleForSlug } from '../_fulfillment';

interface InitializeRequestBody {
  buyer_name?: string;
  buyer_email?: string;
  item_slug?: string;
  currency?: string;
}

interface ResourcePriceRow {
  title?: string | null;
  price_ngn?: number | null;
  price_usd?: number | null;
  is_paid?: number | null;
}

interface PaystackInitializeResponse {
  status?: boolean;
  message?: string;
  data?: {
    authorization_url?: string;
    access_code?: string;
    reference?: string;
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function sanitizeSlug(raw: string | undefined): string {
  const cleaned = String(raw || 'built-with-them')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
  return cleaned || 'built-with-them';
}

function isUnsupportedCurrencyError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('currency') ||
    lower.includes('not supported') ||
    lower.includes('usd')
  );
}

async function callPaystackInitialize(
  secretKey: string,
  payload: {
    email: string;
    amount: number;
    currency: 'NGN' | 'USD';
    reference: string;
    callback_url: string;
    metadata: {
      buyer_name: string;
      item_slug: string;
      experience: string;
    };
  }
): Promise<{ ok: boolean; status: number; json: PaystackInitializeResponse }> {
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const json = (await res.json().catch(() => ({}))) as PaystackInitializeResponse;
  return { ok: res.ok && Boolean(json.status), status: res.status, json };
}

async function insertPendingOrder(
  db: D1Database,
  params: {
    reference: string;
    buyerName: string;
    buyerEmail: string;
    itemSlug: string;
    itemTitle: string;
    currency: 'NGN' | 'USD';
    amount: number;
  }
): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO orders (
           reference, buyer_name, buyer_email, item_title, experience,
           channel, currency, amount, status, downloads_used, item_slug, created_at
         )
         VALUES (?, ?, ?, ?, 'digital', 'Paystack', ?, ?, 'pending', 0, ?, datetime('now'))`
      )
      .bind(
        params.reference,
        params.buyerName,
        params.buyerEmail,
        params.itemTitle,
        params.currency,
        params.amount,
        params.itemSlug
      )
      .run();
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (!msg.toLowerCase().includes('no such column')) {
      throw err;
    }

    await db
      .prepare(
        `INSERT INTO orders (
           reference, buyer_name, buyer_email, experience,
           channel, currency, amount, status, downloads_used, item_slug, created_at
         )
         VALUES (?, ?, ?, 'digital', 'Paystack', ?, ?, 'pending', 0, ?, datetime('now'))`
      )
      .bind(
        params.reference,
        params.buyerName,
        params.buyerEmail,
        params.currency,
        params.amount,
        params.itemSlug
      )
      .run();
  }
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const paystackSecret = context.env.PAYSTACK_SECRET_KEY?.trim();
    if (!paystackSecret) {
      return jsonResponse(
        {
          ok: false,
          error: 'Paystack checkout is not configured yet. Please contact contact@kemiokenyodo.com.',
        },
        503
      );
    }

    const body = (await context.request.json().catch(() => null)) as InitializeRequestBody | null;
    if (!body || typeof body !== 'object') {
      return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
    }

    const buyerName = String(body.buyer_name || '').trim().slice(0, 140);
    const buyerEmail = String(body.buyer_email || '').trim().toLowerCase();
    const itemSlug = sanitizeSlug(body.item_slug);

    if (!buyerName) {
      return jsonResponse({ ok: false, error: 'Please enter your full name.' }, 400);
    }
    if (!isValidEmail(buyerEmail)) {
      return jsonResponse({ ok: false, error: 'Please enter a valid email address.' }, 400);
    }

    const cf = context.request.cf as { continent?: string } | undefined;
    const geoDefaultCurrency: 'NGN' | 'USD' = cf?.continent === 'AF' ? 'NGN' : 'USD';
    const requestedCurrency = String(body.currency || '').trim().toUpperCase();
    let currency: 'NGN' | 'USD' =
      requestedCurrency === 'NGN' || requestedCurrency === 'USD'
        ? requestedCurrency
        : geoDefaultCurrency;

    // Look up authoritative pricing in D1 resources by item_slug
    const resourceRow = await context.env.DB.prepare(
      `SELECT title, price_ngn, price_usd, is_paid FROM resources WHERE slug = ? LIMIT 1`
    )
      .bind(itemSlug)
      .first<ResourcePriceRow>()
      .catch(() => null);

    const isBookFallback = itemSlug === 'built-with-them';
    const DISCOUNT_END_TIMESTAMP = new Date('2026-12-17T06:00:00+01:00').getTime();
    const isDiscountActive = Date.now() < DISCOUNT_END_TIMESTAMP;

    const rawPriceNgn =
      typeof resourceRow?.price_ngn === 'number' && resourceRow.price_ngn > 0
        ? resourceRow.price_ngn
        : isBookFallback
        ? isDiscountActive
          ? 16000
          : 20000
        : 0;
    const rawPriceUsd =
      typeof resourceRow?.price_usd === 'number' && resourceRow.price_usd > 0
        ? resourceRow.price_usd
        : isBookFallback
        ? isDiscountActive
          ? 16
          : 20
        : 0;

    // Starting 6:00 AM WAT on Dec 17, 2026, enforce standard retail digital pricing (₦20,000 / $20)
    const priceNgn =
      isBookFallback && !isDiscountActive ? Math.max(rawPriceNgn, 20000) : rawPriceNgn;
    const priceUsd =
      isBookFallback && !isDiscountActive ? Math.max(rawPriceUsd, 20) : rawPriceUsd;

    const itemTitle =
      (resourceRow?.title && resourceRow.title.trim()) || getDefaultTitleForSlug(itemSlug);

    let amount = currency === 'USD' ? priceUsd : priceNgn;

    // If requested currency has no positive price configured, fallback to the other configured currency
    if (amount <= 0) {
      if (currency === 'USD' && priceNgn > 0) {
        currency = 'NGN';
        amount = priceNgn;
      } else if (currency === 'NGN' && priceUsd > 0) {
        currency = 'USD';
        amount = priceUsd;
      } else {
        return jsonResponse(
          { ok: false, error: 'No valid digital price is configured for this publication.' },
          400
        );
      }
    }

    const slugCode = itemSlug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'ITEM';
    const reference = `PSK_${slugCode}_${Date.now()}`;

    await insertPendingOrder(context.env.DB, {
      reference,
      buyerName,
      buyerEmail,
      itemSlug,
      itemTitle,
      currency,
      amount,
    });

    const origin = new URL(context.request.url).origin;
    const callbackPath =
      itemSlug === 'built-with-them'
        ? '/built-with-them'
        : `/resources/${encodeURIComponent(itemSlug)}`;
    const callbackUrl = `${origin}${callbackPath}?payment=verify&reference=${encodeURIComponent(
      reference
    )}`;

    let paystackAttempt = await callPaystackInitialize(paystackSecret, {
      email: buyerEmail,
      amount: Math.round(amount * 100),
      currency,
      reference,
      callback_url: callbackUrl,
      metadata: {
        buyer_name: buyerName,
        item_slug: itemSlug,
        experience: 'digital',
      },
    });

    let currencyFallback = false;

    // Automatic single NGN retry if USD is unsupported on the Paystack account
    if (
      !paystackAttempt.ok &&
      currency === 'USD' &&
      priceNgn > 0 &&
      isUnsupportedCurrencyError(paystackAttempt.json.message || '')
    ) {
      const retryAttempt = await callPaystackInitialize(paystackSecret, {
        email: buyerEmail,
        amount: Math.round(priceNgn * 100),
        currency: 'NGN',
        reference,
        callback_url: callbackUrl,
        metadata: {
          buyer_name: buyerName,
          item_slug: itemSlug,
          experience: 'digital',
        },
      });

      if (retryAttempt.ok) {
        paystackAttempt = retryAttempt;
        currency = 'NGN';
        amount = priceNgn;
        currencyFallback = true;

        await context.env.DB.prepare(
          `UPDATE orders SET currency = ?, amount = ? WHERE reference = ?`
        )
          .bind(currency, amount, reference)
          .run();
      }
    }

    if (!paystackAttempt.ok || !paystackAttempt.json.data?.authorization_url) {
      const msg =
        paystackAttempt.json.message ||
        'Unable to initialize Paystack checkout right now. Please try again.';
      return jsonResponse({ ok: false, error: msg }, 502);
    }

    return jsonResponse(
      {
        ok: true,
        authorization_url: paystackAttempt.json.data.authorization_url,
        reference,
        currency,
        amount,
        currency_fallback: currencyFallback,
      },
      200
    );
  } catch (err) {
    console.error('Checkout initialization error:', err);
    const detail = err instanceof Error ? err.message : 'Failed to initialize checkout.';
    return jsonResponse({ ok: false, error: detail }, 500);
  }
};
