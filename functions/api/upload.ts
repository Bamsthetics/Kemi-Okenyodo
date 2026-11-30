import { CloudflareEnv, jsonResponse, requireAdminResponse } from './_env';

const ALLOWED_FOLDERS = new Set(['covers', 'pdfs', 'inline']);
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const ALLOWED_PDF_TYPES = new Set(['application/pdf']);

const MAX_COVER_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB

function sanitizeFilename(rawName: string, fallbackExt: string): string {
  const base = rawName.split(/[/\\]/).pop() || `upload${fallbackExt}`;
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^\.+/, '')
    .replace(/-+/g, '-')
    .slice(0, 120);
  return cleaned || `upload${fallbackExt}`;
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  const authError = requireAdminResponse(context.request, context.env);
  if (authError) return authError;

  try {
    const reqUrl = new URL(context.request.url);
    const formData = await context.request.formData();
    const fileEntry = formData.get('file');
    const requestedFolder = String(formData.get('folder') || 'covers')
      .trim()
      .toLowerCase();
    const visibilityParam = (
      reqUrl.searchParams.get('visibility') ||
      String(formData.get('visibility') || 'public')
    )
      .trim()
      .toLowerCase();
    const isPrivate = visibilityParam === 'private';

    if (!(fileEntry instanceof File)) {
      return jsonResponse({ ok: false, error: 'A binary file upload is required.' }, 400);
    }

    const folder = ALLOWED_FOLDERS.has(requestedFolder)
      ? requestedFolder
      : isPrivate
      ? 'pdfs'
      : 'covers';
    const contentType =
      fileEntry.type || (folder === 'pdfs' ? 'application/pdf' : 'application/octet-stream');

    if (folder === 'covers' || folder === 'inline') {
      if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
        return jsonResponse(
          { ok: false, error: 'Image uploads must be PNG, JPEG, WebP, GIF, or AVIF files.' },
          400
        );
      }
      if (fileEntry.size > MAX_COVER_BYTES) {
        return jsonResponse({ ok: false, error: 'Image exceeds 10 MB limit.' }, 413);
      }
    } else if (folder === 'pdfs') {
      const isPdf =
        ALLOWED_PDF_TYPES.has(contentType) || fileEntry.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        return jsonResponse({ ok: false, error: 'Document uploads must be PDF files.' }, 400);
      }
      if (fileEntry.size > MAX_PDF_BYTES) {
        return jsonResponse({ ok: false, error: 'PDF document exceeds 50 MB limit.' }, 413);
      }
    }

    const sanitizedName = sanitizeFilename(
      fileEntry.name,
      folder === 'pdfs' ? '.pdf' : '.png'
    );
    const key = `${folder}/${Date.now()}-${sanitizedName}`;
    const arrayBuffer = await fileEntry.arrayBuffer();

    if (isPrivate) {
      if (!context.env.PRIVATE_BUCKET) {
        return jsonResponse(
          { ok: false, error: 'PRIVATE_BUCKET R2 binding is not configured.' },
          503
        );
      }

      await context.env.PRIVATE_BUCKET.put(key, arrayBuffer, {
        httpMetadata: {
          contentType: folder === 'pdfs' ? 'application/pdf' : contentType,
          cacheControl: 'private, no-store',
        },
      });

      // Never return a public URL for private bucket uploads
      return jsonResponse(
        {
          ok: true,
          key,
          visibility: 'private',
          size: fileEntry.size,
          fileName: fileEntry.name,
        },
        200
      );
    }

    await context.env.PUBLIC_BUCKET.put(key, arrayBuffer, {
      httpMetadata: {
        contentType: folder === 'pdfs' ? 'application/pdf' : contentType,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });

    return jsonResponse(
      {
        ok: true,
        key,
        url: `https://assets.kemiokenyodo.com/${key}`,
        visibility: 'public',
        size: fileEntry.size,
        fileName: fileEntry.name,
      },
      200
    );
  } catch (err) {
    console.error('Error uploading asset to R2:', err);
    return jsonResponse({ ok: false, error: 'Failed to upload file to R2.' }, 500);
  }
};
