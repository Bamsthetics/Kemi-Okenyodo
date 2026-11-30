import { CloudflareEnv, jsonResponse } from '../_env';
import { DOWNLOAD_LIMIT, escapeHtml } from '../_fulfillment';

interface DownloadOrderRow {
  reference: string;
  item_slug: string | null;
  downloads_used: number | null;
  status: string | null;
  resource_title: string | null;
  private_pdf_key: string | null;
}

function wantsJson(request: Request): boolean {
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  return accept.includes('application/json') && !accept.includes('text/html');
}

function htmlErrorResponse(
  title: string,
  message: string,
  status: number,
  extraNote?: string
): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)} — Kemi Okenyodo</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F7F4EE;color:#22211F;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <main style="max-width:520px;width:100%;background:#FDFBF7;border:1px solid #D9CFC1;border-radius:12px;overflow:hidden;box-shadow:0 12px 30px rgba(23,51,42,0.08);">
      <div style="background:#17332A;padding:24px 28px;color:#F7F4EE;">
        <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C58B64;font-weight:600;margin-bottom:6px;">
          Digital Library Delivery
        </div>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;">
          ${escapeHtml(title)}
        </h1>
      </div>
      <div style="padding:28px;line-height:1.65;font-size:14px;color:#4A4742;">
        <p style="margin:0 0 14px 0;">${escapeHtml(message)}</p>
        ${
          extraNote
            ? `<p style="margin:0 0 18px 0;padding:12px 14px;background:#EFECE6;border-radius:8px;font-size:13px;color:#17332A;">${escapeHtml(
                extraNote
              )}</p>`
            : ''
        }
        <p style="margin:0 0 22px 0;">
          Need assistance? Contact
          <a href="mailto:contact@kemiokenyodo.com" style="color:#B55D35;font-weight:600;">contact@kemiokenyodo.com</a>.
        </p>
        <a href="https://kemiokenyodo.com" style="display:inline-block;padding:10px 18px;background:#17332A;color:#F7F4EE;text-decoration:none;border-radius:6px;font-size:13px;font-weight:600;">
          Return to Kemi Okenyodo
        </a>
      </div>
    </main>
  </body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function respondError(
  request: Request,
  title: string,
  message: string,
  status: number,
  extraNote?: string
): Response {
  if (wantsJson(request)) {
    return jsonResponse({ ok: false, error: message }, status);
  }
  return htmlErrorResponse(title, message, status, extraNote);
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const token = (url.searchParams.get('token') || '').trim();

    if (!token || !/^[A-Za-z0-9_-]{16,128}$/.test(token)) {
      return respondError(
        context.request,
        'Download Link Not Found',
        'This download token is missing or invalid. Please use the exact link from your confirmation receipt.',
        404
      );
    }

    const row = await context.env.DB.prepare(
      `SELECT
         o.reference,
         o.item_slug,
         o.downloads_used,
         o.status,
         r.title AS resource_title,
         r.private_pdf_key AS private_pdf_key
       FROM orders o
       LEFT JOIN resources r ON r.slug = o.item_slug
       WHERE o.download_token = ? AND o.status = 'paid'
       LIMIT 1`
    )
      .bind(token)
      .first<DownloadOrderRow>();

    if (!row) {
      return respondError(
        context.request,
        'Download Link Not Found',
        'We could not find a paid order matching this download link.',
        404
      );
    }

    const downloadsUsed = Number(row.downloads_used ?? 0) || 0;
    if (downloadsUsed >= DOWNLOAD_LIMIT) {
      return respondError(
        context.request,
        'Download Limit Reached',
        `This order has reached its maximum allowance of ${DOWNLOAD_LIMIT} downloads. Please email contact@kemiokenyodo.com with your order reference to request a reset.`,
        403,
        `Order Reference: ${row.reference}`
      );
    }

    const itemSlug = (row.item_slug || 'built-with-them').trim();
    let privatePdfKey = (row.private_pdf_key || '').trim();

    // Secondary lookup for built-with-them if resource slug uses a variant prefix
    if (!privatePdfKey && itemSlug === 'built-with-them') {
      const fallbackResource = await context.env.DB.prepare(
        `SELECT private_pdf_key FROM resources
         WHERE (slug = 'built-with-them' OR slug LIKE 'built-with-them%')
           AND private_pdf_key IS NOT NULL AND private_pdf_key != ''
         LIMIT 1`
      )
        .first<{ private_pdf_key?: string | null }>()
        .catch(() => null);
      privatePdfKey = (fallbackResource?.private_pdf_key || '').trim();
    }

    if (!privatePdfKey) {
      return respondError(
        context.request,
        'Digital Edition Being Finalized',
        'Your payment is confirmed, and the protected PDF file for this publication is being finalized in our secure library. Please try again shortly or email contact@kemiokenyodo.com with your order reference.',
        503,
        `Order Reference: ${row.reference}`
      );
    }

    const pdfObject = await context.env.PRIVATE_BUCKET.get(privatePdfKey);
    if (!pdfObject || !pdfObject.body) {
      return respondError(
        context.request,
        'File Temporarily Unavailable',
        'We could not locate the protected PDF file in private storage right now. Please contact contact@kemiokenyodo.com with your order reference for immediate delivery.',
        503,
        `Order Reference: ${row.reference}`
      );
    }

    // Atomically increment downloads_used only while strictly below the 5-download limit
    const incResult = await context.env.DB.prepare(
      `UPDATE orders
       SET downloads_used = downloads_used + 1
       WHERE download_token = ? AND status = 'paid' AND downloads_used < ?`
    )
      .bind(token, DOWNLOAD_LIMIT)
      .run();

    if (Number(incResult.meta?.changes ?? 0) === 0) {
      return respondError(
        context.request,
        'Download Limit Reached',
        `This order has reached its maximum allowance of ${DOWNLOAD_LIMIT} downloads. Please email contact@kemiokenyodo.com with your order reference to request a reset.`,
        403,
        `Order Reference: ${row.reference}`
      );
    }

    const safeFilename =
      itemSlug.replace(/[^a-z0-9-_]/gi, '').slice(0, 80) || 'publication';
    const remaining = Math.max(0, DOWNLOAD_LIMIT - (downloadsUsed + 1));

    const headers = new Headers();
    headers.set('Content-Type', 'application/pdf');
    headers.set(
      'Content-Disposition',
      `attachment; filename="${safeFilename}.pdf"`
    );
    headers.set('Cache-Control', 'private, no-store');
    headers.set('X-Downloads-Remaining', String(remaining));
    if (typeof pdfObject.size === 'number' && pdfObject.size > 0) {
      headers.set('Content-Length', String(pdfObject.size));
    }

    return new Response(pdfObject.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('Protected PDF download error:', err);
    return respondError(
      context.request,
      'Download Error',
      'An unexpected error occurred while preparing your PDF download. Please try again or contact contact@kemiokenyodo.com.',
      500
    );
  }
};
