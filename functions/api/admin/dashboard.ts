import {
  CloudflareEnv,
  isSafeHttpOrRelativeUrl,
  jsonResponse,
  requireAdminResponse,
} from '../_env';

interface DashboardSettings {
  digital_ngn: number;
  paperback_ngn: number;
  digital_usd: number;
  paperback_usd: number;
  amazon_kdp_url: string;
}

const DEFAULT_SETTINGS: DashboardSettings = {
  digital_ngn: 10000,
  paperback_ngn: 20000,
  digital_usd: 14.99,
  paperback_usd: 24.99,
  amazon_kdp_url: 'https://www.amazon.com/s?k=Built+With+Them+Kemi+Okenyodo',
};

async function readSiteSettings(db: D1Database): Promise<DashboardSettings> {
  try {
    const result = await db.prepare(`SELECT * FROM site_settings`).all();
    const rows = (result.results || []) as Record<string, unknown>[];
    if (rows.length === 0) return DEFAULT_SETTINGS;

    if ('key' in rows[0] && 'value' in rows[0]) {
      const map: Record<string, string> = {};
      for (const row of rows) {
        const k = String(row.key || '');
        if (k) map[k] = String(row.value ?? '');
      }
      return {
        digital_ngn: Number(map.digital_ngn) || DEFAULT_SETTINGS.digital_ngn,
        paperback_ngn: Number(map.paperback_ngn) || DEFAULT_SETTINGS.paperback_ngn,
        digital_usd: Number(map.digital_usd) || DEFAULT_SETTINGS.digital_usd,
        paperback_usd: Number(map.paperback_usd) || DEFAULT_SETTINGS.paperback_usd,
        amazon_kdp_url: map.amazon_kdp_url || DEFAULT_SETTINGS.amazon_kdp_url,
      };
    }

    const first = rows[0];
    return {
      digital_ngn: Number(first.digital_ngn) || DEFAULT_SETTINGS.digital_ngn,
      paperback_ngn: Number(first.paperback_ngn) || DEFAULT_SETTINGS.paperback_ngn,
      digital_usd: Number(first.digital_usd) || DEFAULT_SETTINGS.digital_usd,
      paperback_usd: Number(first.paperback_usd) || DEFAULT_SETTINGS.paperback_usd,
      amazon_kdp_url: String(first.amazon_kdp_url || DEFAULT_SETTINGS.amazon_kdp_url),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function writeSiteSettings(db: D1Database, settings: DashboardSettings): Promise<void> {
  try {
    const entries: Array<[keyof DashboardSettings, string]> = [
      ['digital_ngn', String(settings.digital_ngn)],
      ['paperback_ngn', String(settings.paperback_ngn)],
      ['digital_usd', String(settings.digital_usd)],
      ['paperback_usd', String(settings.paperback_usd)],
      ['amazon_kdp_url', settings.amazon_kdp_url],
    ];
    for (const [key, value] of entries) {
      await db
        .prepare(
          `INSERT INTO site_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`
        )
        .bind(key, value)
        .run();
    }
  } catch {
    await db
      .prepare(
        `INSERT INTO site_settings (id, digital_ngn, paperback_ngn, digital_usd, paperback_usd, amazon_kdp_url)
         VALUES (1, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           digital_ngn = excluded.digital_ngn,
           paperback_ngn = excluded.paperback_ngn,
           digital_usd = excluded.digital_usd,
           paperback_usd = excluded.paperback_usd,
           amazon_kdp_url = excluded.amazon_kdp_url`
      )
      .bind(
        settings.digital_ngn,
        settings.paperback_ngn,
        settings.digital_usd,
        settings.paperback_usd,
        settings.amazon_kdp_url
      )
      .run();
  }
}

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const [ordersRes, leadsRes, settings, kdpRes] = await Promise.all([
      context.env.DB.prepare(`SELECT * FROM orders ORDER BY created_at DESC`)
        .all()
        .catch(() => ({ results: [] })),
      context.env.DB.prepare(`SELECT * FROM resource_leads ORDER BY updated_at DESC`)
        .all()
        .catch(() => ({ results: [] })),
      readSiteSettings(context.env.DB),
      context.env.DB.prepare(`SELECT COUNT(*) AS count FROM kdp_clicks`)
        .first()
        .catch(() => ({ count: 0 })),
    ]);

    const kdpClickCount = Number((kdpRes as { count?: number } | null)?.count ?? 0) || 0;

    return jsonResponse(
      {
        ok: true,
        orders: ordersRes.results || [],
        leads: leadsRes.results || [],
        settings,
        kdpClickCount,
      },
      200
    );
  } catch (err) {
    console.error('Error loading admin dashboard:', err);
    return jsonResponse({ ok: false, error: 'Failed to query dashboard data.' }, 500);
  }
};

interface DashboardPostBody {
  action?: 'update_settings' | 'reset_downloads' | 'log_external_sale';
  settings?: Partial<DashboardSettings>;
  orderId?: string | number;
  buyer_name?: string;
  item_title?: string;
  quantity?: number | string;
  copies?: number | string;
  currency?: string;
  amount?: number | string;
  channel?: string;
  note?: string;
  date?: string;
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
      const amazon_kdp_url = String(s.amazon_kdp_url || DEFAULT_SETTINGS.amazon_kdp_url).trim();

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
        return jsonResponse(
          { ok: false, error: 'All prices must be valid non-negative numbers.' },
          400
        );
      }

      if (!amazon_kdp_url || !isSafeHttpOrRelativeUrl(amazon_kdp_url) || !amazon_kdp_url.startsWith('http')) {
        return jsonResponse(
          { ok: false, error: 'Amazon KDP URL must be a valid https:// link.' },
          400
        );
      }

      const nextSettings: DashboardSettings = {
        digital_ngn,
        paperback_ngn,
        digital_usd,
        paperback_usd,
        amazon_kdp_url,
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

    if (body.action === 'log_external_sale') {
      const buyerName = String(body.buyer_name || 'Amazon KDP Batch').trim().slice(0, 140);
      const itemTitle = String(body.item_title || 'Built With Them').trim().slice(0, 200);
      const quantity = Math.max(1, Math.round(Number(body.quantity ?? body.copies) || 1));
      const currency = String(body.currency || 'USD').toUpperCase() === 'NGN' ? 'NGN' : 'USD';
      const amount = Number(body.amount);
      const channel = String(body.channel || 'amazon_kdp').trim().slice(0, 48);
      const note = String(body.note || 'Amazon KDP print fulfillment').trim().slice(0, 250);
      const createdAt = body.date ? String(body.date).trim().slice(0, 32) : new Date().toISOString();

      if (!Number.isFinite(amount) || amount < 0) {
        return jsonResponse({ ok: false, error: 'Revenue amount must be a valid non-negative number.' }, 400);
      }

      const id = `kdp-${Date.now()}`;
      const reference = `AMZ_KDP_${Date.now().toString().slice(-6)}`;

      await context.env.DB.prepare(
        `INSERT INTO orders (
           id, reference, buyer_name, buyer_email, item_title,
           experience, copies, currency, amount, downloads_used,
           shipping_address, channel, created_at
         )
         VALUES (?, ?, ?, ?, ?, 'paperback', ?, ?, ?, 0, ?, ?, ?)`
      )
        .bind(
          id,
          reference,
          buyerName,
          'kdp-payout@amazon.com',
          itemTitle,
          quantity,
          currency,
          amount,
          note,
          channel,
          createdAt
        )
        .run();

      return jsonResponse(
        {
          ok: true,
          order: {
            id,
            reference,
            buyer_name: buyerName,
            buyer_email: 'kdp-payout@amazon.com',
            item_title: itemTitle,
            experience: 'paperback',
            copies: quantity,
            currency,
            amount,
            downloads_used: 0,
            shipping_address: note,
            channel,
            created_at: createdAt,
          },
        },
        200
      );
    }

    return jsonResponse({ ok: false, error: 'Unsupported dashboard action.' }, 400);
  } catch (err) {
    console.error('Error updating admin dashboard:', err);
    return jsonResponse({ ok: false, error: 'Failed to execute admin action.' }, 500);
  }
};
