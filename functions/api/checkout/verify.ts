import { CloudflareEnv, jsonResponse } from '../_env';
import { OrderRecord, fulfillPaidOrder, getDefaultTitleForSlug } from '../_fulfillment';

interface PaystackVerifyResponse {
  status?: boolean;
  message?: string;
  data?: {
    status?: string;
    reference?: string;
    amount?: number;
    currency?: string;
    customer?: {
      email?: string;
    };
    metadata?: {
      buyer_name?: string;
      item_slug?: string;
      experience?: string;
    };
  };
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const reference = (url.searchParams.get('reference') || '').trim();

    if (!reference || !/^[A-Za-z0-9_-]{6,80}$/.test(reference)) {
      return jsonResponse({ ok: false, error: 'A valid payment reference is required.' }, 400);
    }

    const paystackSecret = context.env.PAYSTACK_SECRET_KEY?.trim();
    if (!paystackSecret) {
      return jsonResponse(
        { ok: false, error: 'Paystack verification is not configured on the server.' },
        503
      );
    }

    const psRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${paystackSecret}`,
          Accept: 'application/json',
        },
      }
    );

    const psJson = (await psRes.json().catch(() => ({}))) as PaystackVerifyResponse;

    if (!psRes.ok || !psJson.status || !psJson.data) {
      return jsonResponse(
        {
          ok: false,
          status: 'failed',
          error: psJson.message || 'Unable to verify payment with Paystack.',
        },
        400
      );
    }

    const txStatus = String(psJson.data.status || '').toLowerCase();
    if (txStatus !== 'success' || psJson.data.reference !== reference) {
      return jsonResponse(
        {
          ok: false,
          status: txStatus || 'pending',
          error: 'Payment has not completed yet. Please try again in a moment.',
        },
        402
      );
    }

    const existingOrder = await context.env.DB.prepare(
      `SELECT * FROM orders WHERE reference = ? LIMIT 1`
    )
      .bind(reference)
      .first<OrderRecord>();

    if (existingOrder) {
      const expectedMinor = Math.round((Number(existingOrder.amount ?? 0) || 0) * 100);
      const paidMinor = Number(psJson.data.amount ?? 0);
      if (expectedMinor > 0 && paidMinor < expectedMinor) {
        return jsonResponse(
          {
            ok: false,
            status: 'failed',
            error: 'Verified payment amount does not match the order total.',
          },
          400
        );
      }
    } else {
      // Edge case: create the order record from Paystack's verified payload if missing
      const itemSlug = String(psJson.data.metadata?.item_slug || 'built-with-them')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '') || 'built-with-them';
      const buyerName = String(psJson.data.metadata?.buyer_name || 'Reader').trim().slice(0, 140);
      const buyerEmail = String(psJson.data.customer?.email || '').trim().toLowerCase();
      const currency: 'NGN' | 'USD' =
        String(psJson.data.currency || 'NGN').toUpperCase() === 'USD' ? 'USD' : 'NGN';
      const amount = Number(psJson.data.amount ?? 0) / 100;
      const itemTitle = getDefaultTitleForSlug(itemSlug);

      try {
        await context.env.DB.prepare(
          `INSERT INTO orders (
             reference, buyer_name, buyer_email, item_title, experience,
             channel, currency, amount, status, downloads_used, item_slug, created_at
           )
           VALUES (?, ?, ?, ?, 'digital', 'Paystack', ?, ?, 'pending', 0, ?, datetime('now'))`
        )
          .bind(reference, buyerName, buyerEmail, itemTitle, currency, amount, itemSlug)
          .run();
      } catch {
        await context.env.DB.prepare(
          `INSERT INTO orders (
             reference, buyer_name, buyer_email, experience,
             channel, currency, amount, status, downloads_used, item_slug, created_at
           )
           VALUES (?, ?, ?, 'digital', 'Paystack', ?, ?, 'pending', 0, ?, datetime('now'))`
        )
          .bind(reference, buyerName, buyerEmail, currency, amount, itemSlug)
          .run();
      }
    }

    const fulfilled = await fulfillPaidOrder(context.env, reference, url.origin);
    if (!fulfilled) {
      return jsonResponse({ ok: false, error: 'Order record could not be finalized.' }, 500);
    }

    return jsonResponse(
      {
        ok: true,
        status: 'paid',
        download_url: fulfilled.download_url,
        reference: fulfilled.reference,
        item_slug: fulfilled.item_slug,
        item_title: fulfilled.item_title,
        buyer_name: fulfilled.buyer_name,
        buyer_email: fulfilled.buyer_email,
        currency: fulfilled.currency,
        amount: fulfilled.amount,
        downloads_used: fulfilled.downloads_used,
        downloads_remaining: fulfilled.downloads_remaining,
      },
      200
    );
  } catch (err) {
    console.error('Checkout verification error:', err);
    const detail = err instanceof Error ? err.message : 'Failed to verify payment.';
    return jsonResponse({ ok: false, error: detail }, 500);
  }
};
