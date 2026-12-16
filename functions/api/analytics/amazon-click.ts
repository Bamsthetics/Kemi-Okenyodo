import { CloudflareEnv, jsonResponse } from '../_env';

async function ensureAmazonMetricsRow(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS amazon_metrics (
         id INTEGER PRIMARY KEY CHECK (id = 1),
         amazon_clicks INTEGER NOT NULL DEFAULT 0,
         units_sold INTEGER NOT NULL DEFAULT 0,
         updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
       )`
    )
    .run();

  await db
    .prepare(
      `INSERT OR IGNORE INTO amazon_metrics (id, amazon_clicks, units_sold)
       VALUES (1, 0, 0)`
    )
    .run();
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    await ensureAmazonMetricsRow(context.env.DB);

    await context.env.DB.prepare(
      `UPDATE amazon_metrics
       SET amazon_clicks = amazon_clicks + 1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`
    ).run();

    // Also record in legacy kdp_clicks log if present (best-effort, non-fatal)
    try {
      const cf = context.request.cf as { country?: string } | undefined;
      const country = (cf?.country || 'UNKNOWN').slice(0, 16);
      await context.env.DB.prepare(
        `INSERT INTO kdp_clicks (book_slug, country) VALUES (?, ?)`
      )
        .bind('built-with-them', country)
        .run();
    } catch {
      // Ignore if legacy kdp_clicks table does not exist
    }

    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error('Error recording Amazon outbound click:', err);
    return jsonResponse({ ok: false, error: 'Failed to record click.' }, 500);
  }
};
