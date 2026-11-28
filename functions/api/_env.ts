export interface CloudflareEnv {
  DB: D1Database;
  PUBLIC_BUCKET: R2Bucket;
  ADMIN_PASSWORD: string;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;

  for (let i = 0; i < maxLen; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

export function isAuthorizedAdmin(request: Request, env: CloudflareEnv): boolean {
  const configuredPassword = env?.ADMIN_PASSWORD;
  if (!configuredPassword || configuredPassword.trim().length === 0) {
    return false;
  }

  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return false;
  }

  const provided = authHeader.slice('Bearer '.length).trim();
  if (!provided) {
    return false;
  }

  return constantTimeEqual(provided, configuredPassword);
}

export function requireAdminResponse(request: Request, env: CloudflareEnv): Response | null {
  if (!env?.ADMIN_PASSWORD || env.ADMIN_PASSWORD.trim().length === 0) {
    return jsonResponse(
      { ok: false, error: 'ADMIN_PASSWORD is not configured on the server.' },
      503
    );
  }

  if (!isAuthorizedAdmin(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }

  return null;
}

export function isSafeHttpOrRelativeUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}
