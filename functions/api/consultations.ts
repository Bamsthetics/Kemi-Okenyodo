import { CloudflareEnv, jsonResponse } from './_env';
import { escapeHtml } from './_fulfillment';

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const ALLOWED_ENGAGEMENT_TYPES = new Set<string>([
  'Security & Justice Sector Reform Advisory',
  'Gender, Women, Peace & Security (WPS) Strategy',
  'Election Security & Conflict Risk Assessment',
  'Keynote Speaking, Board & Executive Training',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

async function sendBrevoEmail(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('Brevo consultation email error:', res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Brevo consultation email network failure:', err);
    return false;
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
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

  const fullName = String(body.full_name ?? '').trim();
  const organization = String(body.organization ?? '').trim();
  const workEmail = String(body.work_email ?? '').trim().toLowerCase();
  const engagementType = String(body.engagement_type ?? '').trim();
  const timelineRegion = String(body.timeline_region ?? '').trim();
  const mandateOverview = String(body.mandate_overview ?? '').trim();

  if (!fullName || fullName.length < 2 || fullName.length > 140) {
    return jsonResponse({ ok: false, error: 'Please enter your full name.' }, 400);
  }
  if (!organization || organization.length < 2 || organization.length > 180) {
    return jsonResponse(
      { ok: false, error: 'Please enter your organization or institution.' },
      400
    );
  }
  if (!workEmail || workEmail.length > 180 || !EMAIL_PATTERN.test(workEmail)) {
    return jsonResponse({ ok: false, error: 'Please enter a valid work email address.' }, 400);
  }
  if (!ALLOWED_ENGAGEMENT_TYPES.has(engagementType)) {
    return jsonResponse(
      { ok: false, error: 'Please select a valid executive engagement category.' },
      400
    );
  }
  if (!timelineRegion || timelineRegion.length < 2 || timelineRegion.length > 180) {
    return jsonResponse(
      { ok: false, error: 'Please specify a proposed timeline and region.' },
      400
    );
  }
  if (!mandateOverview || mandateOverview.length < 15 || mandateOverview.length > 4000) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please provide a brief mandate overview (at least 15 characters).',
      },
      400
    );
  }

  try {
    await db.prepare(CREATE_CONSULTATIONS_TABLE_SQL).run();

    const insertRes = await db
      .prepare(
        `INSERT INTO consultations (
          full_name,
          organization,
          work_email,
          engagement_type,
          timeline_region,
          mandate_overview,
          status,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'New', datetime('now'))`
      )
      .bind(
        fullName,
        organization,
        workEmail,
        engagementType,
        timelineRegion,
        mandateOverview
      )
      .run();

    const insertedId = Number(insertRes.meta?.last_row_id ?? 0);

    const savedRow = insertedId
      ? await db
          .prepare(`SELECT * FROM consultations WHERE id = ? LIMIT 1`)
          .bind(insertedId)
          .first<Record<string, unknown>>()
      : await db
          .prepare(
            `SELECT * FROM consultations WHERE work_email = ? ORDER BY id DESC LIMIT 1`
          )
          .bind(workEmail)
          .first<Record<string, unknown>>();

    const consultation = savedRow ?? {
      id: insertedId || Date.now(),
      full_name: fullName,
      organization,
      work_email: workEmail,
      engagement_type: engagementType,
      timeline_region: timelineRegion,
      mandate_overview: mandateOverview,
      status: 'New',
      created_at: new Date().toISOString(),
    };

    const brevoKey = context.env?.BREVO_API_KEY?.trim();
    let notificationSent = false;
    let receiptSent = false;

    if (brevoKey) {
      const safeName = escapeHtml(fullName);
      const safeOrg = escapeHtml(organization);
      const safeEmail = escapeHtml(workEmail);
      const safeType = escapeHtml(engagementType);
      const safeTimeline = escapeHtml(timelineRegion);
      const safeMandateHtml = escapeHtml(mandateOverview).replace(/\n/g, '<br />');
      const submittedDate = escapeHtml(
        String(consultation.created_at ?? new Date().toISOString())
      );

      // 1. Instant notification email to Kemi Okenyodo's advisory desk
      const deskHtml = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F7F4EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2B2B2B;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F4EE;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#FDFBF7;border:1px solid #D9CFC1;border-radius:10px;overflow:hidden;">
            <tr>
              <td style="background-color:#1A3A2A;padding:24px 30px;color:#FDFBF7;">
                <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C58B64;font-weight:600;">
                  New Executive Consultation Inquiry
                </p>
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:600;line-height:1.25;color:#FDFBF7;">
                  ${safeType}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 30px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F0E6;border:1px solid #E2D8C8;border-radius:8px;margin-bottom:20px;">
                  <tr>
                    <td style="padding:16px 20px;font-size:13px;line-height:1.85;color:#2B2B2B;">
                      <div><strong style="color:#1A3A2A;">Requester:</strong> ${safeName}</div>
                      <div><strong style="color:#1A3A2A;">Organization / Institution:</strong> ${safeOrg}</div>
                      <div><strong style="color:#1A3A2A;">Work Email:</strong> <a href="mailto:${safeEmail}" style="color:#A45630;">${safeEmail}</a></div>
                      <div><strong style="color:#1A3A2A;">Engagement Category:</strong> ${safeType}</div>
                      <div><strong style="color:#1A3A2A;">Proposed Timeline / Region:</strong> ${safeTimeline}</div>
                      <div><strong style="color:#1A3A2A;">Submitted:</strong> ${submittedDate}</div>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#5C5852;font-weight:600;">
                  Brief Mandate Overview
                </p>
                <div style="margin:0 0 22px 0;padding:16px 18px;background-color:#FFFFFF;border:1px solid #E5DDD0;border-radius:8px;font-size:14px;line-height:1.65;color:#2B2B2B;">
                  ${safeMandateHtml}
                </div>

                <p style="margin:0;font-size:12px;line-height:1.6;color:#5C5852;">
                  Reply directly to this email to respond to ${safeName}, or manage status from the Consultations tab in <a href="https://kemiokenyodo.com/admin" style="color:#1A3A2A;">kemiokenyodo.com/admin</a>.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

      const deskText = [
        'New Executive Consultation Inquiry',
        '===================================',
        `Requester: ${fullName}`,
        `Organization / Institution: ${organization}`,
        `Work Email: ${workEmail}`,
        `Engagement Category: ${engagementType}`,
        `Proposed Timeline / Region: ${timelineRegion}`,
        `Submitted: ${String(consultation.created_at ?? '')}`,
        '',
        'Brief Mandate Overview:',
        mandateOverview,
        '',
        'Manage status in https://kemiokenyodo.com/admin',
      ].join('\n');

      // 2. Automated confirmation receipt email to the requester
      const requesterHtml = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F7F4EE;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2B2B2B;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F4EE;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FDFBF7;border:1px solid #D9CFC1;border-radius:10px;overflow:hidden;">
            <tr>
              <td style="background-color:#1A3A2A;padding:26px 30px;color:#FDFBF7;">
                <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C58B64;font-weight:600;">
                  Executive Advisory &amp; Speaking Desk
                </p>
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;line-height:1.25;color:#FDFBF7;">
                  Consultation Inquiry Received
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 30px;">
                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;">
                  Dear ${safeName},
                </p>
                <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#4A4742;">
                  Thank you for reaching out to the office of <strong>Oluwakemi ('Kemi) Okenyodo</strong>. Your consultation brief has been logged with our advisory desk for review.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F0E6;border:1px solid #E2D8C8;border-radius:8px;margin-bottom:22px;">
                  <tr>
                    <td style="padding:16px 20px;font-size:13px;line-height:1.8;">
                      <div><strong style="color:#1A3A2A;">Organization:</strong> ${safeOrg}</div>
                      <div><strong style="color:#1A3A2A;">Engagement Category:</strong> ${safeType}</div>
                      <div><strong style="color:#1A3A2A;">Proposed Timeline / Region:</strong> ${safeTimeline}</div>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#4A4742;">
                  We review institutional, diplomatic, and speaking mandates carefully and typically respond within 2–3 business days regarding availability and next steps.
                </p>

                <p style="margin:20px 0 0 0;font-size:12px;line-height:1.6;color:#5C5852;border-top:1px solid #E5DDD0;padding-top:16px;">
                  Office of 'Kemi Okenyodo · <a href="mailto:contact@kemiokenyodo.com" style="color:#1A3A2A;">contact@kemiokenyodo.com</a> · <a href="https://kemiokenyodo.com" style="color:#1A3A2A;">kemiokenyodo.com</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

      const requesterText = [
        `Dear ${fullName},`,
        '',
        "Thank you for reaching out to the office of Oluwakemi ('Kemi) Okenyodo. Your consultation brief has been logged with our advisory desk for review.",
        '',
        `Organization: ${organization}`,
        `Engagement Category: ${engagementType}`,
        `Proposed Timeline / Region: ${timelineRegion}`,
        '',
        'We typically respond within 2–3 business days regarding availability and next steps.',
        '',
        "Office of 'Kemi Okenyodo",
        'contact@kemiokenyodo.com | https://kemiokenyodo.com',
      ].join('\n');

      const [notifyOk, receiptOk] = await Promise.all([
        sendBrevoEmail(brevoKey, {
          sender: {
            name: "'Kemi Okenyodo",
            email: 'contact@kemiokenyodo.com',
          },
          to: [
            {
              email: 'contact@kemiokenyodo.com',
              name: "'Kemi Okenyodo Advisory Desk",
            },
          ],
          replyTo: {
            email: workEmail,
            name: fullName,
          },
          subject: `Consultation Inquiry: ${engagementType} — ${organization}`,
          htmlContent: deskHtml,
          textContent: deskText,
        }),
        sendBrevoEmail(brevoKey, {
          sender: {
            name: "'Kemi Okenyodo",
            email: 'contact@kemiokenyodo.com',
          },
          to: [
            {
              email: workEmail,
              name: fullName,
            },
          ],
          subject: `Consultation Inquiry Received — Office of 'Kemi Okenyodo`,
          htmlContent: requesterHtml,
          textContent: requesterText,
        }),
      ]);

      notificationSent = notifyOk;
      receiptSent = receiptOk;
    }

    return jsonResponse(
      {
        ok: true,
        consultation,
        notification_sent: notificationSent,
        receipt_sent: receiptSent,
      },
      201
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save consultation inquiry.';
    console.error('POST /api/consultations error:', message);
    return jsonResponse({ ok: false, error: message }, 500);
  }
}
