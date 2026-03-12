import '@supabase/functions-js/edge-runtime.d.ts';

import { timingSafeEqual } from 'node:crypto';

import { createClient } from '@supabase/supabase-js';

// RevenueCat event types that grant premium
const PREMIUM_GRANT_EVENTS = ['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION'];

// RevenueCat event types that revoke premium
const PREMIUM_REVOKE_EVENTS = ['CANCELLATION', 'EXPIRATION', 'BILLING_ISSUE'];

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    // --- Webhook authentication ---
    const webhookSecret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');
    if (!webhookSecret) {
      return jsonResponse({ error: 'Server configuration error' }, 500);
    }

    const authHeader = req.headers.get('Authorization');
    const expected = new TextEncoder().encode(`Bearer ${webhookSecret}`);
    const received = new TextEncoder().encode(authHeader ?? '');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    // --- Parse webhook payload ---
    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid request body' }, 400);
    }

    const event = body?.event;
    if (!event) {
      return jsonResponse({ error: 'Missing event data' }, 400);
    }

    const eventType: string = event.type;
    const appUserId: string | undefined = event.app_user_id;
    const productId: string | undefined = event.product_id;
    const expirationAtMs: number | undefined = event.expiration_at_ms;

    if (!appUserId) {
      return jsonResponse({ error: 'Missing app_user_id' }, 400);
    }

    // Only process known event types
    const isGrant = PREMIUM_GRANT_EVENTS.includes(eventType);
    const isRevoke = PREMIUM_REVOKE_EVENTS.includes(eventType);

    if (!isGrant && !isRevoke) {
      // Acknowledge unhandled events
      return jsonResponse({ ok: true, message: `Event ${eventType} ignored` }, 200);
    }

    // --- Supabase service role client (bypasses RLS) ---
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const isPremium = isGrant;
    const expiresAt = expirationAtMs ? new Date(expirationAtMs).toISOString() : null;

    // --- Upsert subscription status ---
    const { error: upsertError } = await supabase.from('user_subscriptions').upsert(
      {
        user_id: appUserId,
        is_premium: isPremium,
        product_id: productId ?? null,
        expires_at: expiresAt,
        revenuecat_app_user_id: appUserId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    );

    if (upsertError) {
      return jsonResponse({ error: 'Failed to update subscription' }, 500);
    }

    // --- Clamp notification count for downgraded users ---
    if (isRevoke) {
      const { error: clampError } = await supabase
        .from('notification_settings')
        .update({ count: 5, updated_at: new Date().toISOString() })
        .eq('user_id', appUserId)
        .gt('count', 5);

      if (clampError) {
        console.error('[Webhook] Failed to clamp notification count:', clampError.message);
      }
    }

    return jsonResponse({ ok: true, event_type: eventType, is_premium: isPremium }, 200);
  } catch {
    return jsonResponse({ error: 'Unexpected error' }, 500);
  }
});
