import { CloudflareEnv, jsonResponse, requireAdminResponse } from '../_env';

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const ALLOWED_STATUSES = new Set<string>(['New', 'In Review', 'Scheduled', 'Archived']);

const CREATE_CONSULTATIONS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS consultations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  organization TEXT NOT NULL,
  work_email TEXT NOT NULL,
  engagement_type TEXT NOT NULL,
  timeline_region TEXT NOT NULL,
  mandate_overview TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const unauthorized = requireAdminResponse(context.request, context.env);
  if (unauthorized) return unauthorized;

  const db = context.env?.DB;
  if (!db) {
    return jsonResponse({ ok: false, error: 'Database binding is not configured.' }, 500);
  }

  try {
    await db.prepare(CREATE_CONSULTATIONS_TABLE_SQL).run();

    const result = await db
      .prepare(
        `SELECT id, full_name, organization, work_email, engagement_type, timeline_region, mandate_overview, status, created_at
         FROM consultations
         ORDER BY created_at DESC, id DESC`
      )
      .all<Record<string, unknown>>();

    return jsonResponse({
      ok: true,
      consultations: result.results ?? [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load consultations.';
    console.error('GET /api/admin/consultations error:', message);
    return jsonResponse({ ok: false, error: message }, 500);
  }
}

export async function onRequestPatch(context: PagesContext): Promise<Response> {
  const unauthorized = requireAdminResponse(context.request, context.env);
  if (unauthorized) return unauthorized;

  const db = context.env?.DB;
  if (!db) {
    return jsonResponse({ ok: false, error: 'Database binding is not configured.' }, 500);
  }

  let body: Record<string, unknown>;
  try {
    body = (await context.request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request payload.' }, 400);
  }

  const id = Number(body.id);
  const status = String(body.status ?? '').trim();

  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, error: 'A valid consultation id is required.' }, 400);
  }

  if (!ALLOWED_STATUSES.has(status)) {
    return jsonResponse(
      {
        ok: false,
        error: 'Status must be one of: New, In Review, Scheduled, Archived.',
      },
      400
    );
  }

  try {
    await db.prepare(CREATE_CONSULTATIONS_TABLE_SQL).run();

    const updateRes = await db
      .prepare(`UPDATE consultations SET status = ? WHERE id = ?`)
      .bind(status, id)
      .run();

    if (Number(updateRes.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, error: 'Consultation inquiry not found.' }, 404);
    }

    const updated = await db
      .prepare(
        `SELECT id, full_name, organization, work_email, engagement_type, timeline_region, mandate_overview, status, created_at
         FROM consultations
         WHERE id = ?
         LIMIT 1`
      )
      .bind(id)
      .first<Record<string, unknown>>();

    return jsonResponse({
      ok: true,
      consultation: updated,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update consultation status.';
    console.error('PATCH /api/admin/consultations error:', message);
    return jsonResponse({ ok: false, error: message }, 500);
  }
}
