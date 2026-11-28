import { CloudflareEnv, jsonResponse } from './_env';

interface TrackKdpBody {
  book_slug?: string;
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    let bookSlug = 'built-with-them';
    try {
      const body = (await context.request.json()) as TrackKdpBody;
      if (body?.book_slug && typeof body.book_slug === 'string') {
        const cleaned = body.book_slug
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .slice(0, 120);
        if (cleaned) bookSlug = cleaned;
      }
    } catch {
      // Allow empty POST body defaulting to built-with-them
    }

    const cf = context.request.cf as { country?: string } | undefined;
    const country = (cf?.country || 'UNKNOWN').slice(0, 16);

    await context.env.DB.prepare(
      `INSERT INTO kdp_clicks (book_slug, country) VALUES (?, ?)`
    )
      .bind(bookSlug, country)
      .run();

    return jsonResponse({ ok: true, book_slug: bookSlug, country }, 200);
  } catch (err) {
    console.error('Error tracking KDP outbound click:', err);
    return jsonResponse({ ok: false, error: 'Failed to record KDP click.' }, 500);
  }
};
