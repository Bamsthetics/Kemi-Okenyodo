import {
  CloudflareEnv,
  isAuthorizedAdmin,
  isSafeHttpOrRelativeUrl,
  jsonResponse,
  requireAdminResponse,
} from './_env';

interface ResourceUpsertBody {
  id?: string;
  slug?: string;
  title?: string;
  subtitle?: string | null;
  category?: string;
  publication_year?: number | string;
  publisher?: string | null;
  read_time?: string | null;
  cover_image_url?: string | null;
  pdf_url?: string | null;
  private_pdf_key?: string | null;
  is_paid?: boolean | number;
  price_ngn?: number | string;
  price_usd?: number | string;
  amazon_kdp_url?: string | null;
  pull_quote?: string | null;
  excerpt?: string | null;
  body_content?: string | null;
  featured?: boolean | number;
  status?: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

const PUBLIC_ASSETS_HOST = 'assets.kemiokenyodo.com';
const PUBLIC_ASSETS_ORIGIN = `https://${PUBLIC_ASSETS_HOST}`;

function sanitizePdfFilename(rawName: string, fallbackSlug: string): string {
  const withoutTimestamp = rawName.replace(/^\d+-/, '').trim();
  const cleaned = withoutTimestamp
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

  if (!cleaned) {
    return `${fallbackSlug || 'document'}.pdf`;
  }
  return cleaned.endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function extractAssetsPublicKey(urlString: string): string | null {
  try {
    const parsed = new URL(urlString);
    if (parsed.hostname.toLowerCase() !== PUBLIC_ASSETS_HOST) {
      return null;
    }
    const key = decodeURIComponent(parsed.pathname.replace(/^\/+/, '')).trim();
    if (!key || key.includes('..')) {
      return null;
    }
    return key;
  } catch {
    return null;
  }
}

function sanitizePublicRow(row: Record<string, unknown>, isAdmin: boolean): Record<string, unknown> {
  if (isAdmin) return row;
  const { private_pdf_key, ...rest } = row;
  return {
    ...rest,
    has_private_pdf: Boolean(private_pdf_key),
  };
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const slug = url.searchParams.get('slug')?.trim();
    const isAdmin = isAuthorizedAdmin(context.request, context.env);

    if (slug) {
      const query = isAdmin
        ? `SELECT * FROM resources WHERE slug = ? LIMIT 1`
        : `SELECT * FROM resources WHERE slug = ? AND LOWER(status) = 'published' LIMIT 1`;

      const row = (await context.env.DB.prepare(query).bind(slug).first()) as Record<
        string,
        unknown
      > | null;
      if (!row) {
        return jsonResponse({ ok: false, error: 'Resource not found.' }, 404);
      }

      // If built-with-them lacks amazon_kdp_url in resources, enrich from site_settings if present
      if (
        (slug === 'built-with-them' || String(row.id) === 'book-1') &&
        !row.amazon_kdp_url
      ) {
        try {
          const settingsRow = (await context.env.DB.prepare(
            `SELECT value FROM site_settings WHERE key = 'amazon_kdp_url' LIMIT 1`
          ).first()) as { value?: string } | null;
          if (settingsRow?.value) {
            row.amazon_kdp_url = settingsRow.value;
          }
        } catch {
          // Ignore if site_settings schema differs
        }
      }

      return jsonResponse({ ok: true, resource: sanitizePublicRow(row, isAdmin) }, 200);
    }

    const listQuery = isAdmin
      ? `SELECT * FROM resources ORDER BY publication_year DESC, created_at DESC`
      : `SELECT * FROM resources WHERE LOWER(status) = 'published' ORDER BY publication_year DESC, created_at DESC`;

    const result = await context.env.DB.prepare(listQuery).all();
    const rows = ((result.results || []) as Record<string, unknown>[]).map((r) =>
      sanitizePublicRow(r, isAdmin)
    );
    return jsonResponse({ ok: true, resources: rows }, 200);
  } catch (err) {
    console.error('Error fetching resources from D1:', err);
    return jsonResponse({ ok: false, error: 'Failed to load resources.' }, 500);
  }
};

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const body = (await context.request.json()) as ResourceUpsertBody;
    const title = (body?.title || '').trim();
    if (!title) {
      return jsonResponse({ ok: false, error: 'Title is required.' }, 400);
    }

    const id = (body?.id || '').trim() || `res-${Date.now()}`;
    const slug = slugify((body?.slug || '').trim() || title) || id;
    const subtitle = (body?.subtitle || '').trim() || null;
    const category = (body?.category || 'Research Papers').trim();
    const publicationYear =
      Number.parseInt(String(body?.publication_year || new Date().getFullYear()), 10) ||
      new Date().getFullYear();
    const publisher = (body?.publisher || '').trim() || null;
    const readTime = (body?.read_time || '').trim() || null;
    const coverImageUrl = (body?.cover_image_url || '').trim() || null;

    const isPaid = body?.is_paid ? 1 : 0;
    const priceNgn = isPaid ? Math.max(0, Number(body?.price_ngn) || 0) : 0;
    const priceUsd = isPaid ? Math.max(0, Number(body?.price_usd) || 0) : 0;

    // Fetch existing D1 record to support automatic Paid <-> Free PDF bucket migration
    const existingRow = (await context.env.DB.prepare(
      `SELECT pdf_url, private_pdf_key FROM resources WHERE id = ? LIMIT 1`
    )
      .bind(id)
      .first()
      .catch(() => null)) as { pdf_url?: string | null; private_pdf_key?: string | null } | null;

    // Paid resources store private_pdf_key in PRIVATE_BUCKET and never expose a public pdf_url
    let pdfUrl: string | null = isPaid ? null : (body?.pdf_url || '').trim() || null;
    let privatePdfKey: string | null = isPaid
      ? (body?.private_pdf_key || '').trim().replace(/^\/+/, '').slice(0, 255) || null
      : null;
    let migratedPdf: 'paid_to_free' | 'free_to_paid' | null = null;

    // 1. Paid -> Free: migrate existing private PDF into PUBLIC_BUCKET and delete private copy
    if (isPaid === 0 && !pdfUrl) {
      const sourcePrivateKey = (
        existingRow?.private_pdf_key ||
        body?.private_pdf_key ||
        ''
      )
        .trim()
        .replace(/^\/+/, '');

      if (sourcePrivateKey && context.env.PRIVATE_BUCKET && context.env.PUBLIC_BUCKET) {
        const privateObj = await context.env.PRIVATE_BUCKET.get(sourcePrivateKey);
        if (privateObj) {
          const filename = sanitizePdfFilename(
            sourcePrivateKey.split('/').pop() || '',
            slug
          );
          const publicKey = `pdfs/${Date.now()}-${filename}`;
          await context.env.PUBLIC_BUCKET.put(publicKey, privateObj.body, {
            httpMetadata: {
              contentType: 'application/pdf',
            },
          });
          await context.env.PRIVATE_BUCKET.delete(sourcePrivateKey);
          pdfUrl = `${PUBLIC_ASSETS_ORIGIN}/${publicKey}`;
          privatePdfKey = null;
          migratedPdf = 'paid_to_free';
        }
      }
    }

    // 2. Free -> Paid: migrate existing public PDF from assets.kemiokenyodo.com into PRIVATE_BUCKET and revoke public object
    if (isPaid === 1 && !privatePdfKey) {
      const sourcePublicUrl = (existingRow?.pdf_url || body?.pdf_url || '').trim();
      const sourcePublicKey = sourcePublicUrl
        ? extractAssetsPublicKey(sourcePublicUrl)
        : null;

      if (sourcePublicKey && context.env.PUBLIC_BUCKET && context.env.PRIVATE_BUCKET) {
        const publicObj = await context.env.PUBLIC_BUCKET.get(sourcePublicKey);
        if (publicObj) {
          const filename = sanitizePdfFilename(
            sourcePublicKey.split('/').pop() || '',
            slug
          );
          const nextPrivateKey = `private/pdfs/${Date.now()}-${filename}`;
          await context.env.PRIVATE_BUCKET.put(nextPrivateKey, publicObj.body, {
            httpMetadata: {
              contentType: 'application/pdf',
            },
          });
          await context.env.PUBLIC_BUCKET.delete(sourcePublicKey);
          privatePdfKey = nextPrivateKey;
          pdfUrl = null;
          migratedPdf = 'free_to_paid';
        }
      }
    }

    const pullQuote = (body?.pull_quote || '').trim() || null;
    const excerpt = (body?.excerpt || '').trim() || null;
    const bodyContent = (body?.body_content || '').trim() || null;
    const amazonKdpUrl = (body?.amazon_kdp_url || '').trim() || null;
    const featured = body?.featured ? 1 : 0;
    const normalizedStatus =
      (body?.status || 'draft').toLowerCase() === 'published' ? 'published' : 'draft';

    if (
      !isSafeHttpOrRelativeUrl(coverImageUrl) ||
      !isSafeHttpOrRelativeUrl(pdfUrl) ||
      (amazonKdpUrl && (!isSafeHttpOrRelativeUrl(amazonKdpUrl) || !amazonKdpUrl.startsWith('http')))
    ) {
      return jsonResponse(
        { ok: false, error: 'Cover, PDF, and Amazon KDP URLs must use valid https:// links.' },
        400
      );
    }

    try {
      await context.env.DB.prepare(
        `INSERT INTO resources (
           id, slug, title, subtitle, category, publication_year, publisher,
           read_time, cover_image_url, pdf_url, private_pdf_key,
           is_paid, price_ngn, price_usd, amazon_kdp_url,
           pull_quote, excerpt, body_content, featured, status
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           slug = excluded.slug,
           title = excluded.title,
           subtitle = excluded.subtitle,
           category = excluded.category,
           publication_year = excluded.publication_year,
           publisher = excluded.publisher,
           read_time = excluded.read_time,
           cover_image_url = excluded.cover_image_url,
           pdf_url = excluded.pdf_url,
           private_pdf_key = excluded.private_pdf_key,
           is_paid = excluded.is_paid,
           price_ngn = excluded.price_ngn,
           price_usd = excluded.price_usd,
           amazon_kdp_url = excluded.amazon_kdp_url,
           pull_quote = excluded.pull_quote,
           excerpt = excluded.excerpt,
           body_content = excluded.body_content,
           featured = excluded.featured,
           status = excluded.status`
      )
        .bind(
          id,
          slug,
          title,
          subtitle,
          category,
          publicationYear,
          publisher,
          readTime,
          coverImageUrl,
          pdfUrl,
          privatePdfKey,
          isPaid,
          priceNgn,
          priceUsd,
          amazonKdpUrl,
          pullQuote,
          excerpt,
          bodyContent,
          featured,
          normalizedStatus
        )
        .run();
    } catch {
      // Fallback for D1 tables that have not yet run ALTER TABLE resources ADD COLUMN amazon_kdp_url TEXT
      await context.env.DB.prepare(
        `INSERT INTO resources (
           id, slug, title, subtitle, category, publication_year, publisher,
           read_time, cover_image_url, pdf_url, private_pdf_key,
           is_paid, price_ngn, price_usd,
           pull_quote, excerpt, body_content, featured, status
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           slug = excluded.slug,
           title = excluded.title,
           subtitle = excluded.subtitle,
           category = excluded.category,
           publication_year = excluded.publication_year,
           publisher = excluded.publisher,
           read_time = excluded.read_time,
           cover_image_url = excluded.cover_image_url,
           pdf_url = excluded.pdf_url,
           private_pdf_key = excluded.private_pdf_key,
           is_paid = excluded.is_paid,
           price_ngn = excluded.price_ngn,
           price_usd = excluded.price_usd,
           pull_quote = excluded.pull_quote,
           excerpt = excluded.excerpt,
           body_content = excluded.body_content,
           featured = excluded.featured,
           status = excluded.status`
      )
        .bind(
          id,
          slug,
          title,
          subtitle,
          category,
          publicationYear,
          publisher,
          readTime,
          coverImageUrl,
          pdfUrl,
          privatePdfKey,
          isPaid,
          priceNgn,
          priceUsd,
          pullQuote,
          excerpt,
          bodyContent,
          featured,
          normalizedStatus
        )
        .run();
    }

    // Keep site_settings synchronized whenever Built With Them is saved
    if (slug === 'built-with-them' || id === 'book-1') {
      try {
        const kvUpdates: Array<[string, string]> = [];
        if (isPaid) {
          kvUpdates.push(['digital_ngn', String(priceNgn)]);
          kvUpdates.push(['digital_usd', String(priceUsd)]);
        }
        if (amazonKdpUrl) {
          kvUpdates.push(['amazon_kdp_url', amazonKdpUrl]);
        }
        for (const [k, v] of kvUpdates) {
          await context.env.DB.prepare(
            `INSERT INTO site_settings (key, value) VALUES (?, ?)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value`
          )
            .bind(k, v)
            .run();
        }
      } catch {
        // Non-blocking sync to legacy site_settings table
      }
    }

    const saved = (await context.env.DB.prepare(`SELECT * FROM resources WHERE id = ? LIMIT 1`)
      .bind(id)
      .first()) as Record<string, unknown> | null;

    if (saved && amazonKdpUrl && !saved.amazon_kdp_url) {
      saved.amazon_kdp_url = amazonKdpUrl;
    }

    return jsonResponse({ ok: true, resource: saved, migratedPdf }, 200);
  } catch (err) {
    console.error('Error upserting resource in D1:', err);
    return jsonResponse({ ok: false, error: 'Failed to save resource.' }, 500);
  }
};

export const onRequestDelete: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const url = new URL(context.request.url);
    const id = url.searchParams.get('id')?.trim();
    if (!id) {
      return jsonResponse({ ok: false, error: 'Resource id query parameter is required.' }, 400);
    }

    await context.env.DB.prepare(`DELETE FROM resources WHERE id = ?`).bind(id).run();
    return jsonResponse({ ok: true, id }, 200);
  } catch (err) {
    console.error('Error deleting resource from D1:', err);
    return jsonResponse({ ok: false, error: 'Failed to delete resource.' }, 500);
  }
};
