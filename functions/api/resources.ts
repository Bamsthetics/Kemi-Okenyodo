import {
  CloudflareEnv,
  isAuthorizedAdmin,
  isSafeHttpOrRelativeUrl,
  jsonResponse,
  requireAdminResponse,
} from './_env';

interface ResourceUpsertBody {
  id?: string | null;
  slug?: string | null;
  title?: string | null;
  subtitle?: string | null;
  category?: string | null;
  publication_year?: number | string | null;
  publication_month?: string | number | null;
  publication_day?: string | number | null;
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

const EXPECTED_RESOURCE_COLUMNS: ReadonlyArray<{ name: string; sqlType: string }> = [
  { name: 'subtitle', sqlType: 'TEXT' },
  { name: 'category', sqlType: 'TEXT' },
  { name: 'publication_year', sqlType: 'INTEGER' },
  { name: 'publication_month', sqlType: 'TEXT' },
  { name: 'publication_day', sqlType: 'TEXT' },
  { name: 'publisher', sqlType: 'TEXT' },
  { name: 'read_time', sqlType: 'TEXT' },
  { name: 'cover_image_url', sqlType: 'TEXT' },
  { name: 'pdf_url', sqlType: 'TEXT' },
  { name: 'private_pdf_key', sqlType: 'TEXT' },
  { name: 'is_paid', sqlType: 'INTEGER DEFAULT 0' },
  { name: 'price_ngn', sqlType: 'REAL DEFAULT 0' },
  { name: 'price_usd', sqlType: 'REAL DEFAULT 0' },
  { name: 'amazon_kdp_url', sqlType: 'TEXT' },
  { name: 'key_takeaways', sqlType: 'TEXT' },
  { name: 'pull_quote', sqlType: 'TEXT' },
  { name: 'excerpt', sqlType: 'TEXT' },
  { name: 'body_content', sqlType: 'TEXT' },
  { name: 'featured', sqlType: 'INTEGER DEFAULT 0' },
  { name: 'status', sqlType: "TEXT DEFAULT 'draft'" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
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

function normalizeBoundValue(value: unknown): string | number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  return String(value);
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

async function getResourceTableColumns(db: D1Database): Promise<Set<string>> {
  const cols = new Set<string>();
  try {
    const info = await db.prepare(`PRAGMA table_info(resources)`).all();
    for (const row of (info.results || []) as Array<{ name?: string }>) {
      if (row?.name) {
        cols.add(String(row.name));
      }
    }
  } catch (err) {
    console.warn('Unable to inspect resources table columns:', err);
  }
  return cols;
}

async function ensureResourceColumns(db: D1Database): Promise<Set<string>> {
  let existing = await getResourceTableColumns(db);
  if (existing.size === 0) {
    return existing;
  }

  let addedAny = false;
  for (const col of EXPECTED_RESOURCE_COLUMNS) {
    if (!existing.has(col.name)) {
      try {
        await db
          .prepare(`ALTER TABLE resources ADD COLUMN ${col.name} ${col.sqlType}`)
          .run();
        addedAny = true;
      } catch {
        // Column may already exist or table permissions restrict ALTER
      }
    }
  }

  if (addedAny) {
    existing = await getResourceTableColumns(db);
  }
  return existing;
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
    const title = String(body?.title ?? '').trim();
    if (!title) {
      return jsonResponse({ ok: false, error: 'Title is required.' }, 400);
    }

    let id = String(body?.id ?? '').trim() || crypto.randomUUID();
    const slug = slugify(String(body?.slug ?? '').trim() || title) || id;

    // Ensure all expected CMS columns exist in the live D1 resources table
    const tableColumns = await ensureResourceColumns(context.env.DB);

    // Fetch existing row by id or slug to avoid UNIQUE(slug) collisions on seeded items
    let existingRow = (await context.env.DB.prepare(
      `SELECT id, pdf_url, private_pdf_key FROM resources WHERE id = ? LIMIT 1`
    )
      .bind(id)
      .first()
      .catch(() => null)) as {
      id?: string;
      pdf_url?: string | null;
      private_pdf_key?: string | null;
    } | null;

    if (!existingRow) {
      const existingBySlug = (await context.env.DB.prepare(
        `SELECT id, pdf_url, private_pdf_key FROM resources WHERE slug = ? LIMIT 1`
      )
        .bind(slug)
        .first()
        .catch(() => null)) as {
        id?: string;
        pdf_url?: string | null;
        private_pdf_key?: string | null;
      } | null;

      if (existingBySlug?.id) {
        id = String(existingBySlug.id);
        existingRow = existingBySlug;
      }
    }

    const subtitle = String(body?.subtitle ?? '').trim() || null;
    const category = String(body?.category ?? 'Research Papers').trim() || 'Research Papers';
    const parsedYear = Number.parseInt(
      String(body?.publication_year ?? new Date().getFullYear()),
      10
    );
    const publicationYear = Number.isFinite(parsedYear)
      ? parsedYear
      : new Date().getFullYear();

    const rawMonth = Number.parseInt(String(body?.publication_month ?? '').trim(), 10);
    const publicationMonth =
      Number.isFinite(rawMonth) && rawMonth >= 1 && rawMonth <= 12
        ? String(rawMonth).padStart(2, '0')
        : null;

    const rawDay = Number.parseInt(String(body?.publication_day ?? '').trim(), 10);
    const publicationDay =
      Number.isFinite(rawDay) && rawDay >= 1 && rawDay <= 31 ? String(rawDay) : null;

    const publisher = String(body?.publisher ?? '').trim() || null;
    const readTime = String(body?.read_time ?? '').trim() || null;
    const coverImageUrl = String(body?.cover_image_url ?? '').trim() || null;

    const isPaid = body?.is_paid ? 1 : 0;
    const rawNgn = Number(body?.price_ngn ?? 0);
    const rawUsd = Number(body?.price_usd ?? 0);
    const priceNgn = isPaid ? Math.max(0, Number.isFinite(rawNgn) ? rawNgn : 0) : 0;
    const priceUsd = isPaid ? Math.max(0, Number.isFinite(rawUsd) ? rawUsd : 0) : 0;

    // Paid resources store private_pdf_key in PRIVATE_BUCKET and never expose a public pdf_url
    let pdfUrl: string | null = isPaid ? null : String(body?.pdf_url ?? '').trim() || null;
    let privatePdfKey: string | null = isPaid
      ? String(body?.private_pdf_key ?? '')
          .trim()
          .replace(/^\/+/, '')
          .slice(0, 255) || null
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

    const keyTakeaways = serializeKeyTakeaways(body?.key_takeaways);
    const pullQuote = String(body?.pull_quote ?? '').trim() || null;
    const excerpt = String(body?.excerpt ?? '').trim() || null;
    const bodyContent = String(body?.body_content ?? '').trim() || null;
    const amazonKdpUrl = String(body?.amazon_kdp_url ?? '').trim() || null;
    const featured = body?.featured ? 1 : 0;
    const normalizedStatus =
      String(body?.status ?? 'draft').toLowerCase() === 'published' ? 'published' : 'draft';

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

    const allFieldValues: Record<string, string | number | null> = {
      id: normalizeBoundValue(id),
      slug: normalizeBoundValue(slug),
      title: normalizeBoundValue(title),
      subtitle: normalizeBoundValue(subtitle),
      category: normalizeBoundValue(category),
      publication_year: normalizeBoundValue(publicationYear),
      publication_month: normalizeBoundValue(publicationMonth),
      publication_day: normalizeBoundValue(publicationDay),
      publisher: normalizeBoundValue(publisher),
      read_time: normalizeBoundValue(readTime),
      cover_image_url: normalizeBoundValue(coverImageUrl),
      pdf_url: normalizeBoundValue(pdfUrl),
      private_pdf_key: normalizeBoundValue(privatePdfKey),
      is_paid: normalizeBoundValue(isPaid),
      price_ngn: normalizeBoundValue(priceNgn),
      price_usd: normalizeBoundValue(priceUsd),
      amazon_kdp_url: normalizeBoundValue(amazonKdpUrl),
      key_takeaways: normalizeBoundValue(keyTakeaways),
      pull_quote: normalizeBoundValue(pullQuote),
      excerpt: normalizeBoundValue(excerpt),
      body_content: normalizeBoundValue(bodyContent),
      featured: normalizeBoundValue(featured),
      status: normalizeBoundValue(normalizedStatus),
    };

    const columnNames =
      tableColumns.size > 0
        ? Object.keys(allFieldValues).filter((col) => tableColumns.has(col))
        : Object.keys(allFieldValues);

    const placeholders = columnNames.map(() => '?').join(', ');
    const updateAssignments = columnNames
      .filter((col) => col !== 'id')
      .map((col) => `${col} = excluded.${col}`)
      .join(',\n           ');
    const boundValues = columnNames.map((col) => allFieldValues[col] ?? null);

    await context.env.DB.prepare(
      `INSERT INTO resources (${columnNames.join(', ')})
       VALUES (${placeholders})
       ON CONFLICT(id) DO UPDATE SET
           ${updateAssignments}`
    )
      .bind(...boundValues)
      .run();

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
            .bind(k ?? null, v ?? null)
            .run();
        }
      } catch {
        // Non-blocking sync to legacy site_settings table
      }
    }

    const saved = (await context.env.DB.prepare(`SELECT * FROM resources WHERE id = ? LIMIT 1`)
      .bind(id)
      .first()) as Record<string, unknown> | null;

    if (saved) {
      if (amazonKdpUrl && !saved.amazon_kdp_url) saved.amazon_kdp_url = amazonKdpUrl;
      if (publicationMonth && !saved.publication_month) {
        saved.publication_month = publicationMonth;
      }
      if (publicationDay && !saved.publication_day) {
        saved.publication_day = publicationDay;
      }
      if (keyTakeaways && !saved.key_takeaways) {
        saved.key_takeaways = keyTakeaways;
      }
    }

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
    const id = url.searchParams.get('id')?.trim();
    if (!id) {
      return jsonResponse({ ok: false, error: 'Resource id query parameter is required.' }, 400);
    }

    await context.env.DB.prepare(`DELETE FROM resources WHERE id = ?`).bind(id).run();
    return jsonResponse({ ok: true, id }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error deleting resource from D1:', message, err);
    return jsonResponse(
      { ok: false, error: message || 'Failed to delete resource.' },
      500
    );
  }
};
