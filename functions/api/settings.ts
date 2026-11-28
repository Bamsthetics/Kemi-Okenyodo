import { CloudflareEnv, jsonResponse } from './_env';

const DEFAULT_SETTINGS = {
  digital_ngn: 10000,
  paperback_ngn: 20000,
  digital_usd: 14.99,
  paperback_usd: 24.99,
  amazon_kdp_url: 'https://www.amazon.com/s?k=Built+With+Them+Kemi+Okenyodo',
};

export const onRequestGet: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const result = await context.env.DB.prepare(`SELECT * FROM site_settings`).all();
    const rows = (result.results || []) as Record<string, unknown>[];

    if (rows.length === 0) {
      return jsonResponse({ ok: true, settings: DEFAULT_SETTINGS }, 200);
    }

    if ('key' in rows[0] && 'value' in rows[0]) {
      const map: Record<string, string> = {};
      for (const row of rows) {
        const k = String(row.key || '');
        if (k) map[k] = String(row.value ?? '');
      }
      return jsonResponse(
        {
          ok: true,
          settings: {
            digital_ngn: Number(map.digital_ngn) || DEFAULT_SETTINGS.digital_ngn,
            paperback_ngn: Number(map.paperback_ngn) || DEFAULT_SETTINGS.paperback_ngn,
            digital_usd: Number(map.digital_usd) || DEFAULT_SETTINGS.digital_usd,
            paperback_usd: Number(map.paperback_usd) || DEFAULT_SETTINGS.paperback_usd,
            amazon_kdp_url: map.amazon_kdp_url || DEFAULT_SETTINGS.amazon_kdp_url,
          },
        },
        200
      );
    }

    const first = rows[0];
    return jsonResponse(
      {
        ok: true,
        settings: {
          digital_ngn: Number(first.digital_ngn) || DEFAULT_SETTINGS.digital_ngn,
          paperback_ngn: Number(first.paperback_ngn) || DEFAULT_SETTINGS.paperback_ngn,
          digital_usd: Number(first.digital_usd) || DEFAULT_SETTINGS.digital_usd,
          paperback_usd: Number(first.paperback_usd) || DEFAULT_SETTINGS.paperback_usd,
          amazon_kdp_url: String(first.amazon_kdp_url || DEFAULT_SETTINGS.amazon_kdp_url),
        },
      },
      200
    );
  } catch {
    return jsonResponse({ ok: true, settings: DEFAULT_SETTINGS }, 200);
  }
};
