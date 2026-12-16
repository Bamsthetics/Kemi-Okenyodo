import { CloudflareEnv, jsonResponse, requireAdminResponse } from '../_env';

const AMAZON_LIST_PRICE_USD = 35;
const AMAZON_ESTIMATED_ROYALTY_USD = 18.27;
const MAX_UNITS_SOLD = 1_000_000;

interface AmazonMetricsRow {
  amazon_clicks?: number | string | null;
  units_sold?: number | string | null;
  updated_at?: string | null;
}

interface UpdateAmazonMetricsBody {
  units_sold?: number | string;
}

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

function buildMetricsPayload(row: AmazonMetricsRow | null) {
  const amazonClicks = Math.max(0, Math.floor(Number(row?.amazon_clicks ?? 0) || 0));
  const unitsSold = Math.max(0, Math.floor(Number(row?.units_sold ?? 0) || 0));
  const grossRevenueUsd = Number((unitsSold * AMAZON_LIST_PRICE_USD).toFixed(2));
  const estimatedRoyaltyUsd = Number((unitsSold * AMAZON_ESTIMATED_ROYALTY_USD).toFixed(2));

  return {
    ok: true,
    amazon_clicks: amazonClicks,
    units_sold: unitsSold,
    list_price_usd: AMAZON_LIST_PRICE_USD,
    royalty_per_unit_usd: AMAZON_ESTIMATED_ROYALTY_USD,
    gross_revenue_usd: grossRevenueUsd,
    estimated_royalty_usd: estimatedRoyaltyUsd,
    updated_at: row?.updated_at ?? null,
  };
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    await ensureAmazonMetricsRow(context.env.DB);
    const row = (await context.env.DB.prepare(
      `SELECT amazon_clicks, units_sold, updated_at
       FROM amazon_metrics
       WHERE id = 1`
    ).first()) as AmazonMetricsRow | null;

    return jsonResponse(buildMetricsPayload(row), 200);
  } catch (err) {
    console.error('Error reading Amazon metrics:', err);
    return jsonResponse({ ok: false, error: 'Failed to load Amazon metrics.' }, 500);
  }
};

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    let body: UpdateAmazonMetricsBody;
    try {
      body = (await context.request.json()) as UpdateAmazonMetricsBody;
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
    }

    const parsedUnits = Number(body?.units_sold);
    if (
      !Number.isFinite(parsedUnits) ||
      !Number.isInteger(parsedUnits) ||
      parsedUnits < 0 ||
      parsedUnits > MAX_UNITS_SOLD
    ) {
      return jsonResponse(
        {
          ok: false,
          error: 'Confirmed units sold must be a whole number between 0 and 1,000,000.',
        },
        400
      );
    }

    await ensureAmazonMetricsRow(context.env.DB);

    await context.env.DB.prepare(
      `UPDATE amazon_metrics
       SET units_sold = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`
    )
      .bind(parsedUnits)
      .run();

    const updated = (await context.env.DB.prepare(
      `SELECT amazon_clicks, units_sold, updated_at
       FROM amazon_metrics
       WHERE id = 1`
    ).first()) as AmazonMetricsRow | null;

    return jsonResponse(buildMetricsPayload(updated), 200);
  } catch (err) {
    console.error('Error updating Amazon metrics:', err);
    return jsonResponse({ ok: false, error: 'Failed to save Amazon metrics.' }, 500);
  }
};
