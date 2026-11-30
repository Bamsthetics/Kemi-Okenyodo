import { CloudflareEnv, jsonResponse } from '../_env';
import { fulfillPaidOrder, verifyPaystackSignature } from '../_fulfillment';

interface PaystackWebhookPayload {
  event?: string;
  data?: {
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
  };
}

export const onRequestPost: PagesFunction<CloudflareEnv> = async (context) => {
  try {
    const rawBody = await context.request.text();
    const signature = context.request.headers.get('x-paystack-signature');

    const isValid = await verifyPaystackSignature(
      rawBody,
      signature,
      context.env.PAYSTACK_SECRET_KEY
    );

    if (!isValid) {
      return jsonResponse({ ok: false, error: 'Invalid Paystack signature.' }, 401);
    }

    const payload = JSON.parse(rawBody) as PaystackWebhookPayload;

    if (payload.event === 'charge.success') {
      const reference = String(payload.data?.reference || '').trim();
      if (!reference) {
        return jsonResponse({ ok: false, error: 'Missing transaction reference.' }, 400);
      }

      const origin = new URL(context.request.url).origin;
      await fulfillPaidOrder(context.env, reference, origin);
    }

    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error('Paystack webhook processing error:', err);
    return jsonResponse({ ok: false, error: 'Webhook processing error.' }, 500);
  }
};
