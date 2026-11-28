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

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const slug = url.searchParams.get('slug')?.trim();
    const isAdmin = isAuthorizedAdmin(context.request, context.env);

    if (slug) {
      const query = isAdmin
        ? `SELECT * FROM resources WHERE slug = ? LIMIT 1`
        : `SELECT * FROM resources WHERE slug = ? AND LOWER(status) = 'published' LIMIT 1`;

      const row = await context.env.DB.prepare(query).bind(slug).first();
      if (!row) {
        return jsonResponse({ ok: false, error: 'Resource not found.' }, 404);
      }
      return jsonResponse({ ok: true, resource: row }, 200);
    }

    const listQuery = isAdmin
      ? `SELECT * FROM resources ORDER BY publication_year DESC, created_at DESC`
      : `SELECT * FROM resources WHERE LOWER(status) = 'published' ORDER BY publication_year DESC, created_at DESC`;

    const result = await context.env.DB.prepare(listQuery).all();
    return jsonResponse({ ok: true, resources: result.results || [] }, 200);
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
    const publicationYear = Number.parseInt(String(body?.publication_year || new Date().getFullYear()), 10) || new Date().getFullYear();
    const publisher = (body?.publisher || '').trim() || null;
    const readTime = (body?.read_time || '').trim() || null;
    const coverImageUrl = (body?.cover_image_url || '').trim() || null;
    const pdfUrl = (body?.pdf_url || '').trim() || null;
    const pullQuote = (body?.pull_quote || '').trim() || null;
    const excerpt = (body?.excerpt || '').trim() || null;
    const bodyContent = (body?.body_content || '').trim() || null;
    const featured = body?.featured ? 1 : 0;
    const normalizedStatus = (body?.status || 'draft').toLowerCase() === 'published' ? 'published' : 'draft';

    if (!isSafeHttpOrRelativeUrl(coverImageUrl) || !isSafeHttpOrRelativeUrl(pdfUrl)) {
      return jsonResponse(
        { ok: false, error: 'Cover and PDF URLs must use https://, http://, or relative paths.' },
        400
      );
    }

    await context.env.DB.prepare(
      `INSERT INTO resources (
         id, slug, title, subtitle, category, publication_year, publisher,
         read_time, cover_image_url, pdf_url, pull_quote, excerpt, body_content,
         featured, status
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        pullQuote,
        excerpt,
        bodyContent,
        featured,
        normalizedStatus
      )
      .run();

    const saved = await context.env.DB.prepare(`SELECT * FROM resources WHERE id = ? LIMIT 1`)
      .bind(id)
      .first();

    return jsonResponse({ ok: true, resource: saved }, 200);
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
