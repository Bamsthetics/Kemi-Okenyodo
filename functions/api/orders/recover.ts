import { CloudflareEnv, jsonResponse } from '../_env';
import {
  DOWNLOAD_LIMIT,
  OrderRecord,
  lookupItemTitle,
  sendBrevoReceiptEmail,
} from '../_fulfillment';

interface RecoverRequestBody {
  email?: string;
  reference?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const body = (await context.request.json().catch(() => null)) as RecoverRequestBody | null;
    if (!body || typeof body !== 'object') {
      return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
    }

    const email = String(body.email || '').trim().toLowerCase();
    const reference = String(body.reference || '').trim();

    if (!isValidEmail(email)) {
      return jsonResponse(
        { ok: false, error: 'Please enter the email address used for your purchase.' },
        400
      );
    }

    if (reference && !/^[A-Za-z0-9_-]{4,80}$/.test(reference)) {
      return jsonResponse(
        { ok: false, error: 'Please enter a valid order reference or leave it blank.' },
        400
      );
    }

    let order: OrderRecord | null = null;
    if (reference) {
      order = await context.env.DB.prepare(
        `SELECT * FROM orders
         WHERE LOWER(buyer_email) = LOWER(?)
           AND reference = ?
           AND status = 'paid'
         ORDER BY created_at DESC
         LIMIT 1`
      )
        .bind(email, reference)
        .first<OrderRecord>();
    } else {
      order = await context.env.DB.prepare(
        `SELECT * FROM orders
         WHERE LOWER(buyer_email) = LOWER(?)
           AND status = 'paid'
         ORDER BY created_at DESC
         LIMIT 1`
      )
        .bind(email)
        .first<OrderRecord>();
    }

    if (!order) {
      return jsonResponse(
        {
          ok: true,
          found: false,
          message: reference
            ? 'No paid order matched that email and reference. Double-check your reference or leave it blank to resend by email.'
            : 'No paid digital order was found for this email address. Please check for typos or contact contact@kemiokenyodo.com.',
        },
        200
      );
    }

    let downloadToken = (order.download_token || '').trim();
    if (!downloadToken) {
      downloadToken = crypto.randomUUID().replace(/-/g, '');
      await context.env.DB.prepare(
        `UPDATE orders SET download_token = ? WHERE reference = ? AND status = 'paid'`
      )
        .bind(downloadToken, order.reference)
        .run();
    }

    const itemSlug = (order.item_slug || 'built-with-them').trim();
    const itemTitle =
      (order.item_title && order.item_title.trim()) ||
      (await lookupItemTitle(context.env.DB, itemSlug));
    const downloadsUsed = Number(order.downloads_used ?? 0) || 0;
    const downloadsRemaining = Math.max(0, DOWNLOAD_LIMIT - downloadsUsed);

    // Reference + email both matched -> return instant download URL
    if (reference) {
      return jsonResponse(
        {
          ok: true,
          found: true,
          immediate: true,
          reference: order.reference,
          item_slug: itemSlug,
          item_title: itemTitle,
          buyer_email: order.buyer_email || email,
          download_url: `/api/download?token=${encodeURIComponent(downloadToken)}`,
          downloads_remaining: downloadsRemaining,
        },
        200
      );
    }

    // Email only -> resend existing tokenized link via Brevo without exposing token in response
    const currency: 'NGN' | 'USD' =
      String(order.currency || 'NGN').toUpperCase() === 'USD' ? 'USD' : 'NGN';
    const amount = Number(order.amount ?? 0) || 0;

    const sent = await sendBrevoReceiptEmail(context.env, {
      buyerName: (order.buyer_name || 'Reader').trim(),
      buyerEmail: (order.buyer_email || email).trim(),
      reference: order.reference,
      itemTitle,
      currency,
      amount,
      downloadToken,
    });

    if (!sent && !context.env.BREVO_API_KEY?.trim()) {
      return jsonResponse(
        {
          ok: false,
          error:
            'Email delivery is not configured yet. Please include your order reference for instant download or email contact@kemiokenyodo.com.',
        },
        503
      );
    }

    return jsonResponse(
      {
        ok: true,
        found: true,
        immediate: false,
        message: 'Your download link has been resent to your email.',
      },
      200
    );
  } catch (err) {
    console.error('Order recovery error:', err);
    return jsonResponse(
      { ok: false, error: 'Unable to retrieve your order right now. Please try again.' },
      500
    );
  }
};
