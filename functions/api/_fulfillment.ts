import { CloudflareEnv, constantTimeEqual } from './_env';

export const DOWNLOAD_LIMIT = 5;
const PUBLIC_SITE_ORIGIN = 'https://kemiokenyodo.com';

export interface OrderRecord {
  id?: number | string;
  reference: string;
  buyer_name: string | null;
  buyer_email: string | null;
  experience: string | null;
  channel: string | null;
  currency: string | null;
  amount: number | null;
  status: string | null;
  downloads_used: number | null;
  download_token: string | null;
  item_slug: string | null;
  item_title?: string | null;
  created_at?: string | null;
}

export interface FulfilledOrderResult {
  ok: boolean;
  reference: string;
  item_slug: string;
  item_title: string;
  buyer_name: string;
  buyer_email: string;
  currency: 'NGN' | 'USD';
  amount: number;
  downloads_used: number;
  downloads_remaining: number;
  download_token: string;
  download_url: string;
  already_fulfilled: boolean;
  email_sent: boolean;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMoney(amount: number, currency: string): string {
  const normalized = currency.toUpperCase() === 'USD' ? 'USD' : 'NGN';
  if (normalized === 'USD') {
    return `$${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function getDefaultTitleForSlug(slug: string): string {
  if (slug === 'built-with-them') {
    return 'Built With Them: A Life in Public Safety, Justice and the Leadership of Women';
  }
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null,
  secretKey: string | undefined
): Promise<boolean> {
  if (!secretKey || !secretKey.trim() || !signatureHeader || !signatureHeader.trim()) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );

  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody));
  const computedHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return constantTimeEqual(computedHex, signatureHeader.trim().toLowerCase());
}

export async function sendBrevoReceiptEmail(
  env: CloudflareEnv,
  params: {
    buyerName: string;
    buyerEmail: string;
    reference: string;
    itemTitle: string;
    currency: 'NGN' | 'USD';
    amount: number;
    downloadToken: string;
  }
): Promise<boolean> {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey || !params.buyerEmail) {
    return false;
  }

  const downloadUrl = `${PUBLIC_SITE_ORIGIN}/api/download?token=${encodeURIComponent(
    params.downloadToken
  )}`;
  const formattedAmount = formatMoney(params.amount, params.currency);
  const safeName = escapeHtml(params.buyerName || 'Reader');
  const safeTitle = escapeHtml(params.itemTitle);
  const safeRef = escapeHtml(params.reference);
  const safeAmount = escapeHtml(formattedAmount);
  const safeUrl = escapeHtml(downloadUrl);

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F7F4EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#22211F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F4EE;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FDFBF7;border:1px solid #D9CFC1;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background-color:#17332A;padding:28px 32px;color:#F7F4EE;">
                <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C58B64;font-weight:600;">
                  Digital Publication Receipt
                </p>
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;line-height:1.25;color:#F7F4EE;">
                  Thank you for your order
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;">
                  Dear ${safeName},
                </p>
                <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#4A4742;">
                  Your payment has been confirmed. Your protected PDF copy of <strong>${safeTitle}</strong> is ready for immediate download.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EFECE6;border:1px solid #D9CFC1;border-radius:8px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:16px 20px;font-size:13px;line-height:1.8;">
                      <div><strong style="color:#17332A;">Order Reference:</strong> ${safeRef}</div>
                      <div><strong style="color:#17332A;">Publication:</strong> ${safeTitle}</div>
                      <div><strong style="color:#17332A;">Amount Paid:</strong> ${safeAmount}</div>
                      <div><strong style="color:#17332A;">Download Allowance:</strong> Up to ${DOWNLOAD_LIMIT} secure downloads</div>
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px 0;">
                  <tr>
                    <td style="border-radius:6px;background-color:#B55D35;">
                      <a href="${safeUrl}" style="display:inline-block;padding:13px 24px;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;">
                        Download Your PDF
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 12px 0;font-size:12px;line-height:1.6;color:#5C5852;">
                  If the button does not open, copy and paste this direct link into your browser (valid for up to ${DOWNLOAD_LIMIT} downloads):<br />
                  <a href="${safeUrl}" style="color:#17332A;word-break:break-all;">${safeUrl}</a>
                </p>
                <p style="margin:20px 0 0 0;font-size:12px;line-height:1.6;color:#5C5852;border-top:1px solid #E5DDD0;padding-top:16px;">
                  Need help or need your download limit reset? Reply to <a href="mailto:contact@kemiokenyodo.com" style="color:#17332A;">contact@kemiokenyodo.com</a> with your order reference.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textContent = [
    `Dear ${params.buyerName || 'Reader'},`,
    '',
    `Thank you for your order. Your protected PDF copy of "${params.itemTitle}" is ready for download.`,
    '',
    `Order Reference: ${params.reference}`,
    `Publication: ${params.itemTitle}`,
    `Amount Paid: ${formattedAmount}`,
    `Download Allowance: Up to ${DOWNLOAD_LIMIT} downloads`,
    '',
    `Direct Download Link: ${downloadUrl}`,
    '',
    'For assistance, contact contact@kemiokenyodo.com with your order reference.',
  ].join('\n');

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: "'Kemi Okenyodo",
          email: 'contact@kemiokenyodo.com',
        },
        to: [
          {
            email: params.buyerEmail,
            name: params.buyerName || params.buyerEmail,
          },
        ],
        subject: `Your Digital Copy & Receipt — ${params.itemTitle} (${params.reference})`,
        htmlContent,
        textContent,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('Brevo email error:', res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Brevo email network failure:', err);
    return false;
  }
}

export async function lookupItemTitle(db: D1Database, itemSlug: string): Promise<string> {
  try {
    const row = await db
      .prepare(`SELECT title FROM resources WHERE slug = ? LIMIT 1`)
      .bind(itemSlug)
      .first<{ title?: string | null }>();
    if (row?.title && row.title.trim()) {
      return row.title.trim();
    }
  } catch {
    // Fallback to slug-based title
  }
  return getDefaultTitleForSlug(itemSlug);
}

/**
 * Idempotently marks a D1 order as paid, generates a single-source download_token,
 * and sends the Brevo transactional receipt email strictly once (only on the call
 * that transitions the order from pending -> paid).
 */
export async function fulfillPaidOrder(
  env: CloudflareEnv,
  reference: string,
  requestOrigin: string
): Promise<FulfilledOrderResult | null> {
  const existing = await env.DB.prepare(`SELECT * FROM orders WHERE reference = ? LIMIT 1`)
    .bind(reference)
    .first<OrderRecord>();

  if (!existing) {
    return null;
  }

  const candidateToken = crypto.randomUUID().replace(/-/g, '');

  // Atomic conditional update: only one concurrent caller (webhook OR verify) wins the transition
  const updateRes = await env.DB.prepare(
    `UPDATE orders
     SET status = 'paid', download_token = ?
     WHERE reference = ?
       AND (status IS NULL OR status != 'paid' OR download_token IS NULL OR download_token = '')`
  )
    .bind(candidateToken, reference)
    .run();

  const wonTransition = Number(updateRes.meta?.changes ?? 0) > 0;

  const finalOrder =
    (await env.DB.prepare(`SELECT * FROM orders WHERE reference = ? LIMIT 1`)
      .bind(reference)
      .first<OrderRecord>()) || existing;

  const itemSlug = (finalOrder.item_slug || 'built-with-them').trim();
  const itemTitle =
    (finalOrder.item_title && finalOrder.item_title.trim()) ||
    (await lookupItemTitle(env.DB, itemSlug));
  const buyerName = (finalOrder.buyer_name || 'Reader').trim();
  const buyerEmail = (finalOrder.buyer_email || '').trim();
  const currency: 'NGN' | 'USD' =
    String(finalOrder.currency || 'NGN').toUpperCase() === 'USD' ? 'USD' : 'NGN';
  const amount = Number(finalOrder.amount ?? 0) || 0;
  const downloadsUsed = Number(finalOrder.downloads_used ?? 0) || 0;
  const downloadToken = (finalOrder.download_token || candidateToken).trim();

  let emailSent = false;
  if (wonTransition && buyerEmail) {
    emailSent = await sendBrevoReceiptEmail(env, {
      buyerName,
      buyerEmail,
      reference,
      itemTitle,
      currency,
      amount,
      downloadToken,
    });
  }

  const origin = requestOrigin || PUBLIC_SITE_ORIGIN;
  const downloadUrl = `${origin}/api/download?token=${encodeURIComponent(downloadToken)}`;

  return {
    ok: true,
    reference,
    item_slug: itemSlug,
    item_title: itemTitle,
    buyer_name: buyerName,
    buyer_email: buyerEmail,
    currency,
    amount,
    downloads_used: downloadsUsed,
    downloads_remaining: Math.max(0, DOWNLOAD_LIMIT - downloadsUsed),
    download_token: downloadToken,
    download_url: downloadUrl,
    already_fulfilled: !wonTransition,
    email_sent: emailSent,
  };
}
