import {
  CloudflareEnv,
  isAuthorizedAdmin,
  isSafeHttpOrRelativeUrl,
  jsonResponse,
  requireAdminResponse,
} from './_env';

interface ResourceUpsertBody {
  id?: number | string | null;
  slug?: string | null;
  title?: string | null;
  subtitle?: string | null;
  category?: string | null;
  publication_year?: number | string | null;
  publication_month?: string | number | null;
  publication_day?: number | string | null;
  author?: string | null;
  publisher?: string | null;
  read_time?: string | null;
  cover_image_url?: string | null;
  pdf_url?: string | null;
  private_pdf_key?: string | null;
  is_paid?: boolean | number | null;
  price_ngn?: number | string | null;
  price_usd?: number | string | null;
  amazon_kdp_url?: string | null;
  key_takeaways?: string | string[] | null;
  pull_quote?: string | null;
  excerpt?: string | null;
  body_content?: string | null;
  featured?: boolean | number | null;
  status?: string | null;
}

const PUBLIC_ASSETS_HOST = 'assets.kemiokenyodo.com';
const PUBLIC_ASSETS_ORIGIN = `https://${PUBLIC_ASSETS_HOST}`;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function toNullableText(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function ensureAuthorColumn(db: D1Database): Promise<void> {
  try {
    await db.prepare(`ALTER TABLE resources ADD COLUMN author TEXT`).run();
  } catch {
    // Ignore when column already exists
  }
}

function toPositiveIntegerOrNull(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number.parseInt(str, 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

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

function serializeKeyTakeaways(raw: string | string[] | null | undefined): string | null {
  if (raw === undefined || raw === null) return null;
  let items: string[] = [];

  if (Array.isArray(raw)) {
    items = raw.map((item) => String(item ?? '').trim()).filter(Boolean);
  } else {
    const trimmed = String(raw).trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          items = parsed.map((item) => String(item ?? '').trim()).filter(Boolean);
        }
      } catch {
        items = trimmed
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
      }
    } else {
      items = trimmed
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    }
  }

  return items.length > 0 ? JSON.stringify(items) : null;
}

function sanitizePublicRow(
  row: Record<string, unknown>,
  isAdmin: boolean
): Record<string, unknown> {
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
        ? `SELECT id, slug, title, subtitle, category, publication_year, publication_month, publication_day,
                  author, publisher, read_time, cover_image_url, pdf_url, pull_quote, excerpt, body_content,
                  featured, status, is_paid, price_ngn, price_usd, private_pdf_key, key_takeaways,
                  amazon_kdp_url, created_at
           FROM resources WHERE slug = ? LIMIT 1`
        : `SELECT id, slug, title, subtitle, category, publication_year, publication_month, publication_day,
                  author, publisher, read_time, cover_image_url, pdf_url, pull_quote, excerpt, body_content,
                  featured, status, is_paid, price_ngn, price_usd, private_pdf_key, key_takeaways,
                  amazon_kdp_url, created_at
           FROM resources WHERE slug = ? AND LOWER(status) = 'published' LIMIT 1`;

      const row = (await context.env.DB.prepare(query)
        .bind(slug)
        .first()
        .catch(async () => {
          const fallbackQuery = isAdmin
            ? `SELECT * FROM resources WHERE slug = ? LIMIT 1`
            : `SELECT * FROM resources WHERE slug = ? AND LOWER(status) = 'published' LIMIT 1`;
          return context.env.DB.prepare(fallbackQuery).bind(slug).first();
        })) as Record<string, unknown> | null;

      if (!row) {
        return jsonResponse({ ok: false, error: 'Resource not found.' }, 404);
      }

      if (slug === 'built-with-them' && !row.amazon_kdp_url) {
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
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error fetching resources from D1:', message, err);
    return jsonResponse({ ok: false, error: message || 'Failed to load resources.' }, 500);
  }
};

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const body = (await context.request.json()) as ResourceUpsertBody;
    const title = toNullableText(body?.title);
    if (!title) {
      return jsonResponse({ ok: false, error: 'Title is required.' }, 400);
    }

    const slug = slugify(toNullableText(body?.slug) || title);
    if (!slug) {
      return jsonResponse({ ok: false, error: 'A valid publication slug is required.' }, 400);
    }

    // Look up existing row by slug first (never bind string IDs like "book-1" into INTEGER id)
    let existingRow = (await context.env.DB.prepare(
      `SELECT id, slug, pdf_url, private_pdf_key FROM resources WHERE slug = ? LIMIT 1`
    )
      .bind(slug)
      .first()) as {
      id: number;
      slug: string;
      pdf_url?: string | null;
      private_pdf_key?: string | null;
    } | null;

    // If not found by slug, allow matching an existing integer PK when the admin renamed the slug
    const numericId = toPositiveIntegerOrNull(body?.id);
    if (!existingRow && numericId !== null) {
      existingRow = (await context.env.DB.prepare(
        `SELECT id, slug, pdf_url, private_pdf_key FROM resources WHERE id = ? LIMIT 1`
      )
        .bind(numericId)
        .first()) as {
        id: number;
        slug: string;
        pdf_url?: string | null;
        private_pdf_key?: string | null;
      } | null;
    }

    // Ensure the optional author column exists before writing
    await ensureAuthorColumn(context.env.DB);

    // Explicit type coercion matching D1 schema:
    // TEXT columns -> String(...) or null
    const subtitle: string | null = toNullableText(body?.subtitle);
    const category: string = toNullableText(body?.category) || 'Research Papers';
    const author: string | null = toNullableText(body?.author);
    const publisher: string | null = toNullableText(body?.publisher);
    const readTime: string | null = toNullableText(body?.read_time);
    const coverImageUrl: string | null = toNullableText(body?.cover_image_url);
    const pullQuote: string | null = toNullableText(body?.pull_quote);
    const excerpt: string | null = toNullableText(body?.excerpt);
    const keyTakeaways: string | null = serializeKeyTakeaways(body?.key_takeaways);
    const amazonKdpUrl: string | null = toNullableText(body?.amazon_kdp_url);
    const status: string =
      String(body?.status ?? 'draft').trim().toLowerCase() === 'published'
        ? 'published'
        : 'draft';

    // body_content TEXT NOT NULL -> always a string (never null)
    const bodyContent: string =
      body?.body_content === undefined || body?.body_content === null
        ? ''
        : String(body.body_content);

    // publication_month TEXT -> '01'..'12' or null
    const rawMonthNum = Number.parseInt(String(body?.publication_month ?? '').trim(), 10);
    const publicationMonth: string | null =
      Number.isFinite(rawMonthNum) && rawMonthNum >= 1 && rawMonthNum <= 12
        ? String(rawMonthNum).padStart(2, '0')
        : null;

    // INTEGER columns -> Number(...) or null
    const parsedYear = Number(body?.publication_year);
    const publicationYear: number =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
        ? Math.trunc(parsedYear)
        : new Date().getFullYear();

    const parsedDay =
      body?.publication_day === undefined ||
      body?.publication_day === null ||
      String(body.publication_day).trim() === ''
        ? NaN
        : Number(body.publication_day);
    const publicationDay: number | null =
      Number.isFinite(parsedDay) && parsedDay >= 1 && parsedDay <= 31
        ? Math.trunc(parsedDay)
        : null;

    const featured: number = body?.featured ? 1 : 0;
    const isPaid: number = body?.is_paid ? 1 : 0;

    // REAL columns -> Number(...) || 0
    const parsedNgn = Number(body?.price_ngn);
    const parsedUsd = Number(body?.price_usd);
    const priceNgn: number =
      isPaid && Number.isFinite(parsedNgn) && parsedNgn > 0 ? parsedNgn : 0;
    const priceUsd: number =
      isPaid && Number.isFinite(parsedUsd) && parsedUsd > 0 ? parsedUsd : 0;

    // Paid resources store private_pdf_key in PRIVATE_BUCKET and never expose a public pdf_url
    let pdfUrl: string | null = isPaid ? null : toNullableText(body?.pdf_url);
    let privatePdfKey: string | null = isPaid
      ? toNullableText(body?.private_pdf_key)?.replace(/^\/+/, '').slice(0, 255) || null
      : null;
    let migratedPdf: 'paid_to_free' | 'free_to_paid' | null = null;

    // 1. Paid -> Free: migrate existing private PDF into PUBLIC_BUCKET and delete private copy
    if (isPaid === 0 && !pdfUrl) {
      const sourcePrivateKey = String(
        existingRow?.private_pdf_key ?? body?.private_pdf_key ?? ''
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
      const sourcePublicUrl = String(existingRow?.pdf_url ?? body?.pdf_url ?? '').trim();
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

    if (
      !isSafeHttpOrRelativeUrl(coverImageUrl) ||
      !isSafeHttpOrRelativeUrl(pdfUrl) ||
      (amazonKdpUrl &&
        (!isSafeHttpOrRelativeUrl(amazonKdpUrl) || !amazonKdpUrl.startsWith('http')))
    ) {
      return jsonResponse(
        { ok: false, error: 'Cover, PDF, and Amazon KDP URLs must use valid https:// links.' },
        400
      );
    }

    if (existingRow) {
      // UPDATE existing row (by slug when matched by slug, or by integer id when slug changed)
      const updateWhereBySlug = existingRow.slug === slug;
      await context.env.DB.prepare(
        `UPDATE resources SET
           slug = ?,
           title = ?,
           subtitle = ?,
           category = ?,
           publication_year = ?,
           author = ?,
           publisher = ?,
           read_time = ?,
           cover_image_url = ?,
           pdf_url = ?,
           pull_quote = ?,
           excerpt = ?,
           body_content = ?,
           featured = ?,
           status = ?,
           is_paid = ?,
           price_ngn = ?,
           price_usd = ?,
           private_pdf_key = ?,
           key_takeaways = ?,
           amazon_kdp_url = ?,
           publication_month = ?,
           publication_day = ?
         WHERE ${updateWhereBySlug ? 'slug = ?' : 'id = ?'}`
      )
        .bind(
          slug,
          title,
          subtitle,
          category,
          publicationYear,
          author,
          publisher,
          readTime,
          coverImageUrl,
          pdfUrl,
          pullQuote,
          excerpt,
          bodyContent,
          featured,
          status,
          isPaid,
          priceNgn,
          priceUsd,
          privatePdfKey,
          keyTakeaways,
          amazonKdpUrl,
          publicationMonth,
          publicationDay,
          updateWhereBySlug ? slug : existingRow.id
        )
        .run();
    } else {
      // INSERT new row omitting `id` so SQLite auto-generates INTEGER PRIMARY KEY
      await context.env.DB.prepare(
        `INSERT INTO resources (
           slug, title, subtitle, category, publication_year, author, publisher, read_time,
           cover_image_url, pdf_url, pull_quote, excerpt, body_content, featured,
           status, is_paid, price_ngn, price_usd, private_pdf_key, key_takeaways,
           amazon_kdp_url, publication_month, publication_day
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          slug,
          title,
          subtitle,
          category,
          publicationYear,
          author,
          publisher,
          readTime,
          coverImageUrl,
          pdfUrl,
          pullQuote,
          excerpt,
          bodyContent,
          featured,
          status,
          isPaid,
          priceNgn,
          priceUsd,
          privatePdfKey,
          keyTakeaways,
          amazonKdpUrl,
          publicationMonth,
          publicationDay
        )
        .run();
    }

    // Keep site_settings synchronized whenever Built With Them is saved
    if (slug === 'built-with-them') {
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

    const saved = (await context.env.DB.prepare(
      `SELECT * FROM resources WHERE slug = ? LIMIT 1`
    )
      .bind(slug)
      .first()) as Record<string, unknown> | null;

    return jsonResponse({ ok: true, resource: saved, migratedPdf }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error upserting resource in D1:', message, err);
    return jsonResponse(
      { ok: false, error: message || 'Failed to save resource.' },
      500
    );
  }
};

export const onRequestDelete: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const url = new URL(context.request.url);
    const rawId = url.searchParams.get('id')?.trim();
    const rawSlug = url.searchParams.get('slug')?.trim();

    const numericId = toPositiveIntegerOrNull(rawId);
    if (numericId !== null) {
      await context.env.DB.prepare(`DELETE FROM resources WHERE id = ?`)
        .bind(numericId)
        .run();
      return jsonResponse({ ok: true, id: numericId }, 200);
    }

    if (rawSlug) {
      await context.env.DB.prepare(`DELETE FROM resources WHERE slug = ?`)
        .bind(rawSlug)
        .run();
      return jsonResponse({ ok: true, slug: rawSlug }, 200);
    }

    return jsonResponse(
      { ok: false, error: 'A valid integer id or slug query parameter is required.' },
      400
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error deleting resource from D1:', message, err);
    return jsonResponse(
      { ok: false, error: message || 'Failed to delete resource.' },
      500
    );
  }
};
