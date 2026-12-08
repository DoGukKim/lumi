import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Dispatcher for scheduled_notifications, invoked by pg_cron every 5 minutes.
 * When to send is decided in the database (plan_user_notifications); this
 * function only claims the rows that are due, sends them through Expo and
 * records the outcome.
 */

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send';
const EXPO_RECEIPT_API = 'https://exp.host/--/api/v2/push/getReceipts';
const BATCH_SIZE = 100;
const MAX_CONCURRENCY = 6;

// Rows claimed per tick. PostgREST silently truncates any response at max_rows
// (1000); a claimed row cut from the response would sit in `processing` until
// its lease runs out. Anything above the limit waits for the next tick.
const CLAIM_LIMIT = 1000;

const MAX_SEND_ATTEMPTS = 3; // fetch attempts per batch (at most 2 backoff sleeps)
const FETCH_TIMEOUT_MS = 10_000; // per-attempt abort — a hung connection must not eat the wall clock
const BASE_BACKOFF_MS = 250; // 2^attempt * 250 → 500ms, 1000ms
const MAX_BACKOFF_MS = 4_000;
const MAX_JITTER_MS = 250;
const RETRY_AFTER_CAP_MS = 10_000; // distrust huge Retry-After values
const RETRY_DEADLINE_MS = 90_000; // soft deadline for the whole send phase (wall clock is 150s)

// Receipts close the accepted-vs-delivered gap: an accepted ticket can still
// fail downstream at FCM/APNs. Expo recommends polling ~15 minutes after the
// send and deletes receipts after 24 hours.
const RECEIPT_DELAY_MS = 15 * 60 * 1000;
const RECEIPT_GIVEUP_MS = 24 * 60 * 60 * 1000;
const RECEIPT_BATCH_LIMIT = 1000; // getReceipts hard cap per request

// One row of claim_due_notifications, already marked `processing` in the DB
interface DueNotification {
  id: number;
  user_id: string;
  tokens: string[];
}

interface NotificationContent {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

interface ExpoMessage extends NotificationContent {
  to: string;
  sound: 'default';
  collapseId: string; // iOS: replaces a delivered notification with the same id
  tag: string; // Android: same
}

interface TicketRef {
  ticket_id: string; // Expo receipt id
  token: string;
}

interface BatchResult {
  acceptedTokens: string[]; // positive evidence: ticket.status === 'ok'
  invalidTokens: string[]; // DeviceNotRegistered — delete from push_tokens
  acceptedTickets: TicketRef[]; // queued for receipt polling on later ticks
}

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Transient failures worth retrying; every other 4xx is a permanent rejection
function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Extracts the role claim from a JWT without verifying its signature.
 * Safe ONLY because the platform gateway (verify_jwt: true) has already
 * verified the token's signature and expiry before this function runs —
 * keep verify_jwt enabled for this function.
 */
function jwtRoleClaim(token: string): string | null {
  try {
    const segment = token.split('.')[1] ?? '';
    const padded = segment + '='.repeat((4 - (segment.length % 4)) % 4);
    const payload: unknown = JSON.parse(atob(padded.replace(/-/g, '+').replace(/_/g, '/')));
    return isRecord(payload) && typeof payload.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

/**
 * Backoff before the next retry. Honors a numeric Retry-After header (seconds)
 * when present — Expo doesn't document one, so it is capped rather than trusted —
 * otherwise exponential from the attempt number. Jitter desynchronizes batches
 * of the same wave retrying together.
 */
function computeBackoffMs(attempt: number, retryAfterHeader: string | null): number {
  const retryAfterSec = retryAfterHeader === null ? NaN : Number(retryAfterHeader);
  const base =
    Number.isFinite(retryAfterSec) && retryAfterSec > 0
      ? Math.min(retryAfterSec * 1000, RETRY_AFTER_CAP_MS)
      : Math.min(2 ** attempt * BASE_BACKOFF_MS, MAX_BACKOFF_MS);
  return base + Math.random() * MAX_JITTER_MS;
}

/**
 * Maps Expo push tickets back to batch tokens by index. Only status 'ok' counts
 * as accepted; DeviceNotRegistered marks the token for deletion; any other
 * ticket error leaves the token neither accepted nor deleted (no per-message
 * retry in this stage). A 2xx body without a data array is a definitive Expo
 * response — the batch is failed without retry, because retrying would
 * double-send every message Expo may have already accepted.
 */
function extractBatchResult(batch: ExpoMessage[], parsed: unknown): BatchResult {
  const acceptedTokens: string[] = [];
  const invalidTokens: string[] = [];
  const acceptedTickets: TicketRef[] = [];

  const data = isRecord(parsed) ? parsed.data : undefined;
  if (!Array.isArray(data)) {
    console.error('[Notifications] 2xx response missing data array; batch treated as failed');
    return { acceptedTokens, invalidTokens, acceptedTickets };
  }

  if (data.length !== batch.length) {
    console.error(
      `[Notifications] Ticket mismatch: ${data.length} tickets for ${batch.length} messages`,
    );
  }

  const pairedCount = Math.min(data.length, batch.length);
  let otherErrorCount = 0;

  for (let j = 0; j < pairedCount; j++) {
    const ticket: unknown = data[j];
    if (!isRecord(ticket)) continue;

    if (ticket.status === 'ok') {
      acceptedTokens.push(batch[j].to);
      if (typeof ticket.id === 'string') {
        acceptedTickets.push({ ticket_id: ticket.id, token: batch[j].to });
      }
    } else if (isRecord(ticket.details) && ticket.details.error === 'DeviceNotRegistered') {
      invalidTokens.push(batch[j].to);
    } else {
      otherErrorCount++;
    }
  }

  if (otherErrorCount > 0) {
    console.warn(
      `[Notifications] ${otherErrorCount} non-DeviceNotRegistered ticket errors in batch`,
    );
  }

  return { acceptedTokens, invalidTokens, acceptedTickets };
}

/**
 * Sends one batch (≤100 messages) to the Expo push API with bounded retries.
 *
 * Never throws — every outcome resolves to a BatchResult so a failed batch
 * keeps its identity in the wave loop. Only transient failures are retried
 * (429/5xx/network/timeout); a parsed 2xx response is always terminal.
 * `deadlineAt` bounds the total send phase: no retry sleep may cross it.
 */
async function sendOneBatch(
  batch: ExpoMessage[],
  expoAccessToken: string,
  deadlineAt: number,
): Promise<BatchResult> {
  for (let attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt++) {
    let retryAfterHeader: string | null = null;
    try {
      const response = await fetch(EXPO_PUSH_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${expoAccessToken}`,
        },
        body: JSON.stringify(batch),
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (!response.ok) {
        const bodyText = await response.text().catch(() => '');
        if (!isRetryableStatus(response.status)) {
          console.error(
            `[Notifications] Batch permanently rejected (HTTP ${response.status}):`,
            bodyText.slice(0, 300),
          );
          return { acceptedTokens: [], invalidTokens: [], acceptedTickets: [] };
        }
        retryAfterHeader = response.headers.get('Retry-After');
        throw new Error(`HTTP ${response.status}: ${bodyText.slice(0, 300)}`);
      }

      let parsed: unknown;
      try {
        parsed = await response.json();
      } catch (parseError) {
        // Transport noise on an otherwise-2xx response — retried, accepting the
        // small double-send risk over silently dropping the batch.
        throw new Error(`2xx body parse failure: ${String(parseError)}`);
      }

      return extractBatchResult(batch, parsed);
    } catch (error) {
      const backoff = computeBackoffMs(attempt, retryAfterHeader);
      const canRetry = attempt < MAX_SEND_ATTEMPTS && Date.now() + backoff < deadlineAt;
      if (!canRetry) {
        console.error(
          `[Notifications] Batch failed after ${attempt} attempt(s) (${batch.length} messages):`,
          String(error),
        );
        return { acceptedTokens: [], invalidTokens: [], acceptedTickets: [] };
      }
      await sleep(backoff);
    }
  }

  return { acceptedTokens: [], invalidTokens: [], acceptedTickets: [] };
}

interface ReceiptPollStats {
  checked: number;
  deadTokens: number;
}

/**
 * Polls Expo push receipts for tickets accepted at least RECEIPT_DELAY_MS ago.
 *
 * ok → row deleted; DeviceNotRegistered → token deleted (Expo obligation) and
 * row deleted; other errors → logged and row deleted; receipt not yet present
 * → row stays for the next tick until RECEIPT_GIVEUP_MS. Never throws — a
 * receipt problem must not block the send phase sharing this invocation.
 */
async function pollPushReceipts(
  supabase: SupabaseClient,
  expoAccessToken: string,
): Promise<ReceiptPollStats> {
  const none: ReceiptPollStats = { checked: 0, deadTokens: 0 };
  try {
    const threshold = new Date(Date.now() - RECEIPT_DELAY_MS).toISOString();
    const { data: pending, error: pendingError } = await supabase
      .from('push_receipt_queue')
      .select('ticket_id, token, created_at')
      .lt('created_at', threshold)
      .order('created_at', { ascending: true })
      .limit(RECEIPT_BATCH_LIMIT);

    if (pendingError) {
      console.error('[Notifications] Receipt queue read error:', pendingError.message);
      return none;
    }
    if (!pending || pending.length === 0) return none;

    const response = await fetch(EXPO_RECEIPT_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${expoAccessToken}`,
      },
      body: JSON.stringify({ ids: pending.map((row) => row.ticket_id) }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      // Transient by assumption: rows stay queued and the next tick retries
      console.error(`[Notifications] Receipt fetch failed (HTTP ${response.status})`);
      return none;
    }

    const parsed: unknown = await response.json();
    const receipts = isRecord(parsed) && isRecord(parsed.data) ? parsed.data : undefined;
    if (!receipts) {
      console.error('[Notifications] Receipt response missing data object');
      return none;
    }

    const resolvedIds: string[] = [];
    const deadTokens: string[] = [];
    let otherErrorCount = 0;
    let gaveUpCount = 0;
    const nowMs = Date.now();

    for (const row of pending) {
      const receipt = receipts[row.ticket_id];
      if (receipt === undefined) {
        // Not available yet; Expo purges receipts after 24h, so stop waiting then
        if (nowMs - new Date(row.created_at).getTime() > RECEIPT_GIVEUP_MS) {
          resolvedIds.push(row.ticket_id);
          gaveUpCount++;
        }
        continue;
      }

      resolvedIds.push(row.ticket_id);
      if (!isRecord(receipt) || receipt.status === 'ok') continue;

      if (isRecord(receipt.details) && receipt.details.error === 'DeviceNotRegistered') {
        deadTokens.push(row.token);
      } else {
        otherErrorCount++;
        console.error('[Notifications] Receipt error:', JSON.stringify(receipt).slice(0, 300));
      }
    }

    if (gaveUpCount > 0) {
      console.warn(`[Notifications] ${gaveUpCount} receipt(s) expired unchecked (>24h)`);
    }
    // Single summary line, same convention as SEND FAILURES
    if (otherErrorCount > 0) {
      console.error(`[Notifications] RECEIPT FAILURES: ${otherErrorCount} delivery error(s)`);
    }

    if (deadTokens.length > 0) {
      const { error: tokenError } = await supabase
        .from('push_tokens')
        .delete()
        .in('token', deadTokens);
      if (tokenError) {
        console.error('[Notifications] Receipt token cleanup error:', tokenError.message);
      } else {
        console.log(`[Notifications] Receipt cleanup: ${deadTokens.length} dead token(s) removed`);
      }
    }

    if (resolvedIds.length > 0) {
      const { error: queueError } = await supabase
        .from('push_receipt_queue')
        .delete()
        .in('ticket_id', resolvedIds);
      if (queueError) {
        console.error('[Notifications] Receipt queue cleanup error:', queueError.message);
      }
    }

    return { checked: resolvedIds.length, deadTokens: deadTokens.length };
  } catch (error) {
    console.error('[Notifications] Receipt polling error:', String(error));
    return none;
  }
}

/**
 * Picks the verse every recipient of this tick receives. Falls back to generic
 * text when the query fails — a notification without a verse beats none.
 */
async function fetchNotificationContent(supabase: SupabaseClient): Promise<NotificationContent> {
  const { data, error } = await supabase.rpc('get_random_verse_for_notification');
  const verse = Array.isArray(data) ? data[0] : data;

  if (error || !verse) {
    console.error('[Notifications] Verse query error:', error?.message ?? 'no verse returned');
    return { title: '오늘의 말씀', body: '새로운 말씀이 도착했어요' };
  }

  return {
    title: `${verse.book_name} ${verse.chapter}:${verse.verse}`,
    body: verse.content,
    data: {
      verse: {
        id: verse.id,
        content: verse.content,
        bookName: verse.book_name,
        chapter: verse.chapter,
        verse: verse.verse,
        bookId: verse.book_id,
      },
    },
  };
}

/**
 * Sends all messages in batches of BATCH_SIZE, MAX_CONCURRENCY batches at a
 * time. Retries happen inside each batch's promise, so a wave waits for its
 * slowest batch; later waves are delayed, never skipped. All waves share one
 * send-phase deadline.
 */
async function sendMessages(
  messages: ExpoMessage[],
  expoAccessToken: string,
): Promise<BatchResult> {
  const batches: ExpoMessage[][] = [];
  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    batches.push(messages.slice(i, i + BATCH_SIZE));
  }

  const deadlineAt = Date.now() + RETRY_DEADLINE_MS;
  const total: BatchResult = { acceptedTokens: [], invalidTokens: [], acceptedTickets: [] };

  for (let i = 0; i < batches.length; i += MAX_CONCURRENCY) {
    const wave = batches.slice(i, i + MAX_CONCURRENCY);
    const results = await Promise.all(
      wave.map((batch) => sendOneBatch(batch, expoAccessToken, deadlineAt)),
    );

    for (const result of results) {
      total.acceptedTokens.push(...result.acceptedTokens);
      total.invalidTokens.push(...result.invalidTokens);
      total.acceptedTickets.push(...result.acceptedTickets);
    }
  }

  return total;
}

/**
 * Records the outcome of every claimed row. Retried once: rows left in
 * `processing` are reclaimed and sent again by the next tick, so a transient
 * write failure is worth a second attempt.
 */
async function completeNotifications(
  supabase: SupabaseClient,
  outcome: { sentIds: number[]; retryIds: number[]; failedIds: number[] },
): Promise<void> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { error } = await supabase.rpc('complete_notifications', {
      p_sent: outcome.sentIds,
      p_retry: outcome.retryIds,
      p_failed: outcome.failedIds,
    });
    if (!error) return;

    console.error(`[Notifications] Outcome write error (attempt ${attempt}):`, error.message);
    if (attempt === 1) await sleep(500);
  }

  console.error(
    `[Notifications] OUTCOME WRITE FAILED: ${outcome.sentIds.length} sent row(s) will be sent again`,
  );
}

/**
 * One cron tick: receipt polling, claim, send, outcome. Never throws — every
 * outcome is a Response.
 */
async function runTick(): Promise<Response> {
  try {
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const expoAccessToken = Deno.env.get('EXPO_ACCESS_TOKEN') ?? '';
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Resolve receipts for sends from ≥15 minutes ago before this tick's own
    // send work; isolated so receipt trouble cannot block sending.
    const receiptStats = await pollPushReceipts(supabase, expoAccessToken);

    // Claimed once per tick, never in a loop: rows handed back as `retry` below
    // would be claimed again within the same tick.
    const { data, error: claimError } = await supabase.rpc('claim_due_notifications', {
      p_limit: CLAIM_LIMIT,
    });
    if (claimError) {
      console.error('[Notifications] Claim error:', claimError.message);
      return jsonResponse({ error: 'DB error' }, 500);
    }

    const due: DueNotification[] = data ?? [];
    if (due.length === 0) {
      return jsonResponse(
        {
          sent: 0,
          receiptsChecked: receiptStats.checked,
          message: 'No notifications due in this tick',
        },
        200,
      );
    }

    const sentIds: number[] = [];
    const retryIds: number[] = [];
    const failedIds: number[] = [];

    // Rows arrive oldest first. At most one send per user per tick — a backlog
    // left by an outage drains one per tick instead of bursting at once.
    const targets: DueNotification[] = [];
    const targetedUserIds = new Set<string>();
    for (const notification of due) {
      if (notification.tokens.length === 0) {
        failedIds.push(notification.id);
      } else if (targetedUserIds.has(notification.user_id)) {
        retryIds.push(notification.id);
      } else {
        targetedUserIds.add(notification.user_id);
        targets.push(notification);
      }
    }

    let result: BatchResult = { acceptedTokens: [], invalidTokens: [], acceptedTickets: [] };
    if (targets.length > 0) {
      const content = await fetchNotificationContent(supabase);

      // A row can be sent twice if the worker dies between sending and recording.
      // The row id as collapseId/tag makes the second one replace the first.
      const messages = targets.flatMap(({ id, tokens }) =>
        tokens.map(
          (token): ExpoMessage => ({
            ...content,
            to: token,
            sound: 'default',
            collapseId: `notification-${id}`,
            tag: `notification-${id}`,
          }),
        ),
      );
      result = await sendMessages(messages, expoAccessToken);

      // Single summary line so total failures are one get_logs search away
      const unaccepted =
        messages.length - result.acceptedTokens.length - result.invalidTokens.length;
      if (unaccepted > 0) {
        console.error(
          `[Notifications] SEND FAILURES: ${unaccepted}/${messages.length} tokens not accepted ` +
            `(accepted=${result.acceptedTokens.length}, invalid=${result.invalidTokens.length})`,
        );
      }
    }

    // One accepted device counts as sent; a row whose devices are all gone can
    // never be sent; anything else goes back for the next tick, until it expires.
    const acceptedTokens = new Set(result.acceptedTokens);
    const invalidTokens = new Set(result.invalidTokens);
    for (const { id, tokens } of targets) {
      if (tokens.some((token) => acceptedTokens.has(token))) {
        sentIds.push(id);
      } else if (tokens.every((token) => invalidTokens.has(token))) {
        failedIds.push(id);
      } else {
        retryIds.push(id);
      }
    }

    await completeNotifications(supabase, { sentIds, retryIds, failedIds });

    // Queue accepted tickets for receipt polling on later ticks. A failed
    // insert only skips delivery verification for these sends — log and move on.
    if (result.acceptedTickets.length > 0) {
      const { error: receiptQueueError } = await supabase
        .from('push_receipt_queue')
        .insert(result.acceptedTickets);
      if (receiptQueueError) {
        console.error('[Notifications] Receipt queue insert error:', receiptQueueError.message);
      }
    }

    // Cleanup invalid tokens
    if (invalidTokens.size > 0) {
      const { error: deleteError } = await supabase
        .from('push_tokens')
        .delete()
        .in('token', [...invalidTokens]);

      if (deleteError) {
        console.error('[Notifications] Token cleanup error:', deleteError.message);
      } else {
        console.log(`[Notifications] Cleaned up ${invalidTokens.size} invalid tokens`);
      }
    }

    return jsonResponse(
      {
        sent: sentIds.length,
        retry: retryIds.length,
        failed: failedIds.length,
        receiptsChecked: receiptStats.checked,
        receiptDeadTokens: receiptStats.deadTokens,
        invalidTokensCleaned: invalidTokens.size,
      },
      200,
    );
  } catch (error) {
    console.error('[Notifications] Unexpected error:', error);
    return jsonResponse({ error: 'Internal error' }, 500);
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  // Authorize by the verified JWT's role claim instead of comparing the raw
  // string against the SUPABASE_SERVICE_ROLE_KEY env: the two can drift (the
  // cron sends the vault copy), and a mismatch silently kills every tick with
  // 403. The gateway has already proven the token authentic; only the claim
  // that it is the service role matters here.
  const authHeader = req.headers.get('Authorization') ?? '';
  if (jwtRoleClaim(authHeader.replace(/^Bearer /, '')) !== 'service_role') {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  return runTick();
});
