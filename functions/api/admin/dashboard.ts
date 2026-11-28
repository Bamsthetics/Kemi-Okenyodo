import { CloudflareEnv, jsonResponse, requireAdminResponse } from '../_env';

interface DashboardSettings {
  digital_ngn: number;
  paperback_ngn: number;
  digital_usd: number;
  paperback_usd: number;
}

const DEFAULT_SETTINGS: DashboardSettings = {
  digital_ngn: 10000,
  paperback_ngn: 20000,
  digital_usd: 14.99,
  paperback_usd: 24.99,
};

async function readSiteSettings(db: D1Database): Promise<DashboardSettings> {
  try {
    const result = await db.prepare(`SELECT * FROM site_settings`).all();
    const rows = (result.results || []) as Record<string, unknown>[];
    if (rows.length === 0) return DEFAULT_SETTINGS;

    // Support key/value schema (key, value)
    if ('key' in rows[0] && 'value' in rows[0]) {
      const map: Record<string, number> = {};
      for (const row of rows) {
        const k = String(row.key || '');
        const v = Number(row.value);
        if (k && Number.isFinite(v)) {
          map[k] = v;
        }
      }
      return {
        digital_ngn: map.digital_ngn ?? DEFAULT_SETTINGS.digital_ngn,
        paperback_ngn: map.paperback_ngn ?? DEFAULT_SETTINGS.paperback_ngn,
        digital_usd: map.digital_usd ?? DEFAULT_SETTINGS.digital_usd,
        paperback_usd: map.paperback_usd ?? DEFAULT_SETTINGS.paperback_usd,
      };
    }

    // Support single-row column schema
    const first = rows[0];
    return {
      digital_ngn: Number(first.digital_ngn) || DEFAULT_SETTINGS.digital_ngn,
      paperback_ngn: Number(first.paperback_ngn) || DEFAULT_SETTINGS.paperback_ngn,
      digital_usd: Number(first.digital_usd) || DEFAULT_SETTINGS.digital_usd,
      paperback_usd: Number(first.paperback_usd) || DEFAULT_SETTINGS.paperback_usd,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function writeSiteSettings(db: D1Database, settings: DashboardSettings): Promise<void> {
  // Try key/value schema first, then fall back to single-row schema if table uses named columns
  try {
    const entries: Array<[keyof DashboardSettings, number]> = [
      ['digital_ngn', settings.digital_ngn],
      ['paperback_ngn', settings.paperback_ngn],
      ['digital_usd', settings.digital_usd],
      ['paperback_usd', settings.paperback_usd],
    ];
    for (const [key, value] of entries) {
      await db
        .prepare(
          `INSERT INTO site_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`
        )
        .bind(key, String(value))
        .run();
    }
  } catch {
    await db
      .prepare(
        `INSERT INTO site_settings (id, digital_ngn, paperback_ngn, digital_usd, paperback_usd)
         VALUES (1, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           digital_ngn = excluded.digital_ngn,
           paperback_ngn = excluded.paperback_ngn,
           digital_usd = excluded.digital_usd,
           paperback_usd = excluded.paperback_usd`
      )
      .bind(
        settings.digital_ngn,
        settings.paperback_ngn,
        settings.digital_usd,
        settings.paperback_usd
      )
      .run();
  }
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const [ordersRes, leadsRes, settings] = await Promise.all([
      context.env.DB.prepare(`SELECT * FROM orders ORDER BY created_at DESC`)
        .all()
        .catch(() => ({ results: [] })),
      context.env.DB.prepare(`SELECT * FROM resource_leads ORDER BY updated_at DESC`)
        .all()
        .catch(() => ({ results: [] })),
      readSiteSettings(context.env.DB),
    ]);

    return jsonResponse(
      {
        ok: true,
        orders: ordersRes.results || [],
        leads: leadsRes.results || [],
        settings,
      },
      200
    );
  } catch (err) {
    console.error('Error loading admin dashboard:', err);
    return jsonResponse({ ok: false, error: 'Failed to query dashboard data.' }, 500);
  }
};

interface DashboardPostBody {
  action?: 'update_settings' | 'reset_downloads';
  settings?: Partial<DashboardSettings>;
  orderId?: string | number;
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const body = (await context.request.json()) as DashboardPostBody;

    if (body.action === 'update_settings') {
      const s = body.settings || {};
      const digital_ngn = Number(s.digital_ngn);
      const paperback_ngn = Number(s.paperback_ngn);
      const digital_usd = Number(s.digital_usd);
      const paperback_usd = Number(s.paperback_usd);

      if (
        !Number.isFinite(digital_ngn) ||
        digital_ngn < 0 ||
        !Number.isFinite(paperback_ngn) ||
        paperback_ngn < 0 ||
        !Number.isFinite(digital_usd) ||
        digital_usd < 0 ||
        !Number.isFinite(paperback_usd) ||
        paperback_usd < 0
      ) {
        return jsonResponse({ ok: false, error: 'All prices must be valid non-negative numbers.' }, 400);
      }

      const nextSettings: DashboardSettings = {
        digital_ngn,
        paperback_ngn,
        digital_usd,
        paperback_usd,
      };
      await writeSiteSettings(context.env.DB, nextSettings);
      return jsonResponse({ ok: true, settings: nextSettings }, 200);
    }

    if (body.action === 'reset_downloads') {
      const orderId = String(body.orderId ?? '').trim();
      if (!orderId) {
        return jsonResponse({ ok: false, error: 'orderId is required.' }, 400);
      }

      await context.env.DB.prepare(`UPDATE orders SET downloads_used = 0 WHERE id = ?`)
        .bind(orderId)
        .run();

      return jsonResponse({ ok: true, orderId, downloads_used: 0 }, 200);
    }

    return jsonResponse({ ok: false, error: 'Unsupported dashboard action.' }, 400);
  } catch (err) {
    console.error('Error updating admin dashboard:', err);
    return jsonResponse({ ok: false, error: 'Failed to execute admin action.' }, 500);
  }
};
