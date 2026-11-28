import { CloudflareEnv, jsonResponse } from './_env';

interface ResourceDownloadBody {
  email?: string;
  slug?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const body = (await context.request.json()) as ResourceDownloadBody;
    const email = (body?.email || '').trim().toLowerCase();
    const slug = (body?.slug || '').trim().slice(0, 180);

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return jsonResponse({ ok: false, error: 'Please provide a valid email address.' }, 400);
    }

    if (!slug) {
      return jsonResponse({ ok: false, error: 'Resource slug is required.' }, 400);
    }

    await context.env.DB.prepare(
      `INSERT INTO resource_leads (email, last_resource_slug, download_count)
       VALUES (?, ?, 1)
       ON CONFLICT(email) DO UPDATE SET
         download_count = download_count + 1,
         last_resource_slug = excluded.last_resource_slug,
         updated_at = CURRENT_TIMESTAMP;`
    )
      .bind(email, slug)
      .run();

    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error('Error recording resource download lead:', err);
    return jsonResponse({ ok: false, error: 'Failed to record resource download.' }, 500);
  }
};
