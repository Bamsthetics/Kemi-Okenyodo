export interface CloudflareEnv {
  DB: D1Database;
  PUBLIC_BUCKET: R2Bucket;
  PRIVATE_BUCKET: R2Bucket;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
  PAYSTACK_SECRET_KEY?: string;
  BREVO_API_KEY?: string;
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

export function constantTimeEqual(a: string, b: string): boolean {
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
  const configuredUsername = env?.ADMIN_USERNAME;
  const configuredPassword = env?.ADMIN_PASSWORD;
  if (
    !configuredUsername ||
    configuredUsername.trim().length === 0 ||
    !configuredPassword ||
    configuredPassword.trim().length === 0
  ) {
    return false;
  }

  const providedUsername = request.headers.get('X-Admin-User') ?? '';
  const providedAuth = request.headers.get('Authorization') ?? '';
  const expectedAuth = `Bearer ${configuredPassword}`;

  if (!providedUsername || !providedAuth) {
    return false;
  }

  // Evaluate both constant-time checks to avoid leaking which credential failed
  const userMatches = constantTimeEqual(providedUsername, configuredUsername);
  const passMatches = constantTimeEqual(providedAuth, expectedAuth);
  return userMatches && passMatches;
}

export function requireAdminResponse(request: Request, env: CloudflareEnv): Response | null {
  if (!isAuthorizedAdmin(request, env)) {
    return jsonResponse({ ok: false, error: 'Invalid credentials' }, 401);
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
