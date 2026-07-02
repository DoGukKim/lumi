import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send';
const BATCH_SIZE = 100;
const MAX_CONCURRENCY = 6;
const SLOT_MINUTES = 5;

const MAX_SEND_ATTEMPTS = 3; // fetch attempts per batch (at most 2 backoff sleeps)
const FETCH_TIMEOUT_MS = 10_000; // per-attempt abort — a hung connection must not eat the wall clock
const BASE_BACKOFF_MS = 250; // 2^attempt * 250 → 500ms, 1000ms
const MAX_BACKOFF_MS = 4_000;
const MAX_JITTER_MS = 250;
const RETRY_AFTER_CAP_MS = 10_000; // distrust huge Retry-After values
const RETRY_DEADLINE_MS = 90_000; // soft deadline for the whole send phase (slot is 300s, wall clock 150s)

interface NotificationUser {
  user_id: string;
  count: number;
  start_hour: number;
  end_hour: number;
  timezone: string;
  tokens: string[];
  sent_today: number;
  sent_date: string | null;
}

interface ExpoMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound: 'default';
}

interface BatchResult {
  acceptedTokens: string[]; // positive evidence: ticket.status === 'ok'
  invalidTokens: string[]; // DeviceNotRegistered — delete from push_tokens
}

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Deterministic hash: given a string, returns a positive integer.
 * Uses FNV-1a 32-bit hash for speed and simplicity.
 */
function fnv1aHash(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }
  return hash;
}

/**
 * Check if any of the user's scheduled notification times
 * fall within the current 10-minute slot.
 *
 * Uses segment-based distribution: the time window is divided into
 * `count` equal segments, and each notification is placed within its
 * segment using a deterministic per-user offset. This guarantees all
 * notifications land in different slots (segmentSize >= SLOT_MINUTES).
 */
function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const tzFormatterCache = new Map<string, Intl.DateTimeFormat>();

/**
 * Returns a cached Intl.DateTimeFormat that exposes wall-clock components
 * for the given IANA timezone. Falls back to Asia/Seoul when the timezone
 * string is invalid (Intl throws a RangeError at construction). Caching
 * avoids rebuilding a formatter per user on every invocation.
 *
 * hourCycle 'h23' guarantees a 0-23 hour and avoids the '24' midnight quirk
 * that hour12: false produces on some ICU/V8 builds.
 */
function getZonedFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = tzFormatterCache.get(timeZone);
  if (cached) return cached;

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  } catch {
    formatter = getZonedFormatter('Asia/Seoul');
  }

  tzFormatterCache.set(timeZone, formatter);
  return formatter;
}

/**
 * Extracts the wall-clock date ('YYYY-MM-DD') and minute-of-day for an instant
 * in a specific timezone using Intl.DateTimeFormat.formatToParts, instead of
 * re-parsing a locale-formatted string with new Date() (which is brittle and
 * engine-dependent for non-ISO inputs).
 */
function getZonedTime(date: Date, timeZone: string): { dateStr: string; minuteOfDay: number } {
  const map: Record<string, string> = {};
  for (const part of getZonedFormatter(timeZone).formatToParts(date)) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }

  return {
    dateStr: `${map.year}-${map.month}-${map.day}`,
    minuteOfDay: Number(map.hour) * 60 + Number(map.minute),
  };
}

function shouldNotifyInSlot(
  userId: string,
  todayDate: string,
  count: number,
  startHour: number,
  endHour: number,
  slotStartMinute: number,
): boolean {
  const windowStart = startHour * 60;
  const windowEnd = endHour * 60;

  // 1. Detect midnight crossing and calculate correct duration
  const crossesMidnight = windowEnd < windowStart;
  const windowDuration = crossesMidnight ? 1440 - windowStart + windowEnd : windowEnd - windowStart;

  if (windowDuration <= 0) return false;

  // 2. Hash date correction for slots after midnight
  let hashDate = todayDate;
  if (crossesMidnight && slotStartMinute < windowEnd) {
    const [year, month, day] = todayDate.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() - 1);
    hashDate = formatDate(d);
  }

  // 3. Normalize slot for comparison on extended timeline
  const normalizedSlot =
    crossesMidnight && slotStartMinute < windowEnd ? slotStartMinute + 1440 : slotStartMinute;

  const segmentSize = windowDuration / count;
  const baseOffset = fnv1aHash(`${userId}:${hashDate}`) % Math.floor(segmentSize);

  for (let i = 0; i < count; i++) {
    const scheduledMinute = windowStart + Math.floor(i * segmentSize) + baseOffset;

    if (scheduledMinute >= normalizedSlot && scheduledMinute < normalizedSlot + SLOT_MINUTES) {
      return true;
    }
  }

  return false;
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

  const data = isRecord(parsed) ? parsed.data : undefined;
  if (!Array.isArray(data)) {
    console.error('[Notifications] 2xx response missing data array; batch treated as failed');
    return { acceptedTokens, invalidTokens };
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

  return { acceptedTokens, invalidTokens };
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
          return { acceptedTokens: [], invalidTokens: [] };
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
        return { acceptedTokens: [], invalidTokens: [] };
      }
      await sleep(backoff);
    }
  }

  return { acceptedTokens: [], invalidTokens: [] };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    // Authorize by the verified JWT's role claim instead of comparing the raw
    // string against the SUPABASE_SERVICE_ROLE_KEY env: the two can drift (the
    // cron sends the vault copy), and a mismatch silently kills every tick with
    // 403. The gateway has already proven the token authentic; only the claim
    // that it is the service role matters here.
    const authHeader = req.headers.get('Authorization') ?? '';
    if (jwtRoleClaim(authHeader.replace(/^Bearer /, '')) !== 'service_role') {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const expoAccessToken = Deno.env.get('EXPO_ACCESS_TOKEN') ?? '';
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Query all enabled users with their push tokens (single JOIN RPC)
    const { data: rows, error: rpcError } = await supabase.rpc('get_enabled_users_with_tokens');

    if (rpcError) {
      console.error('[Notifications] RPC error:', rpcError.message);
      return jsonResponse({ error: 'DB error' }, 500);
    }

    if (!rows || rows.length === 0) {
      return jsonResponse({ sent: 0, message: 'No enabled users with tokens' }, 200);
    }

    // Group rows by user_id to build NotificationUser list
    const userMap = new Map<string, NotificationUser>();
    for (const row of rows) {
      const existing = userMap.get(row.user_id);
      if (existing) {
        existing.tokens.push(row.token);
      } else {
        userMap.set(row.user_id, {
          user_id: row.user_id,
          count: row.count,
          start_hour: row.start_hour,
          end_hour: row.end_hour,
          timezone: row.timezone,
          tokens: [row.token],
          sent_today: row.sent_today,
          sent_date: row.sent_date,
        });
      }
    }

    // count is premium-gated client-side (RevenueCat) and bounded by DB CHECK (1..10)
    const users = Array.from(userMap.values());

    // Determine current slot per timezone
    const now = new Date();
    const eligibleTokens: string[] = [];
    const notifiedUserIds: string[] = [];
    const userDateMap = new Map<string, string>();

    for (const user of users) {
      // Get current wall-clock date/time in the user's timezone
      const { dateStr: todayDate, minuteOfDay } = getZonedTime(now, user.timezone);
      const slotStart = Math.floor(minuteOfDay / SLOT_MINUTES) * SLOT_MINUTES;

      // Daily limit check: skip if already sent count times today
      const effectiveSent = user.sent_date === todayDate ? user.sent_today : 0;
      if (effectiveSent >= user.count) continue;

      if (
        shouldNotifyInSlot(
          user.user_id,
          todayDate,
          user.count,
          user.start_hour,
          user.end_hour,
          slotStart,
        )
      ) {
        eligibleTokens.push(...user.tokens);
        notifiedUserIds.push(user.user_id);
        userDateMap.set(user.user_id, todayDate);
      }
    }

    if (eligibleTokens.length === 0) {
      return jsonResponse({ sent: 0, message: 'No notifications in current slot' }, 200);
    }

    // Fetch a random verse from DB
    const { data: verseData, error: verseError } = await supabase.rpc(
      'get_random_verse_for_notification',
    );

    let title = '오늘의 말씀';
    let body = '새로운 말씀이 도착했어요';
    let versePayload: Record<string, unknown> | undefined;

    if (verseError || !verseData) {
      console.error('[Notifications] Verse query error:', verseError?.message);
      // Still send notification with default text
    } else {
      const verse = Array.isArray(verseData) ? verseData[0] : verseData;
      if (verse) {
        title = `${verse.book_name} ${verse.chapter}:${verse.verse}`;
        body = verse.content;
        versePayload = {
          id: verse.id,
          content: verse.content,
          bookName: verse.book_name,
          chapter: verse.chapter,
          verse: verse.verse,
          bookId: verse.book_id,
        };
      }
    }

    // Deduplicate tokens (same token may exist under multiple user_ids)
    const uniqueTokens = [...new Set(eligibleTokens)];

    // Build Expo push messages
    const messages: ExpoMessage[] = uniqueTokens.map((token) => ({
      to: token,
      title,
      body,
      sound: 'default' as const,
      ...(versePayload && { data: { verse: versePayload } }),
    }));

    // Split into batches of 100
    const batches: ExpoMessage[][] = [];
    for (let i = 0; i < messages.length; i += BATCH_SIZE) {
      batches.push(messages.slice(i, i + BATCH_SIZE));
    }

    // Send in waves of MAX_CONCURRENCY (6). Retries happen inside each batch's
    // promise, so a wave waits for its slowest batch; later waves are delayed,
    // never skipped. All waves share one send-phase deadline.
    const sendDeadlineAt = Date.now() + RETRY_DEADLINE_MS;
    const acceptedTokenSet = new Set<string>();
    const invalidTokens: string[] = [];

    for (let i = 0; i < batches.length; i += MAX_CONCURRENCY) {
      const wave = batches.slice(i, i + MAX_CONCURRENCY);
      const results = await Promise.allSettled(
        wave.map((batch) => sendOneBatch(batch, expoAccessToken, sendDeadlineAt)),
      );

      for (let k = 0; k < results.length; k++) {
        const result = results[k];
        if (result.status === 'fulfilled') {
          for (const token of result.value.acceptedTokens) acceptedTokenSet.add(token);
          invalidTokens.push(...result.value.invalidTokens);
        } else {
          // Unreachable by sendOneBatch's contract; index keeps batch identity anyway
          console.error(
            `[Notifications] Batch ${i + k} rejected unexpectedly (${wave[k].length} messages):`,
            result.reason,
          );
        }
      }
    }

    // Single summary line so total failures are one get_logs search away
    const failedCount = uniqueTokens.length - acceptedTokenSet.size - invalidTokens.length;
    if (failedCount > 0) {
      console.error(
        `[Notifications] SEND FAILURES: ${failedCount}/${uniqueTokens.length} tokens not accepted ` +
          `(accepted=${acceptedTokenSet.size}, invalid=${invalidTokens.length})`,
      );
    }

    // Increment daily notification counters (grouped by date for timezone differences).
    // Only users with ≥1 accepted token count — a failed batch must not consume
    // the user's daily quota (count delivery outcome, not send intent).
    const deliveredUserIds = notifiedUserIds.filter((userId) => {
      const user = userMap.get(userId);
      return user !== undefined && user.tokens.some((token) => acceptedTokenSet.has(token));
    });

    if (deliveredUserIds.length > 0) {
      const dateGroups = new Map<string, string[]>();
      for (const userId of deliveredUserIds) {
        const date = userDateMap.get(userId)!;
        const group = dateGroups.get(date);
        if (group) group.push(userId);
        else dateGroups.set(date, [userId]);
      }

      for (const [date, userIds] of dateGroups) {
        const { error } = await supabase.rpc('increment_notification_sent', {
          p_user_ids: userIds,
          p_date: date,
        });
        if (error) console.error('[Notifications] Counter increment error:', error.message);
      }
    }

    // Cleanup invalid tokens
    if (invalidTokens.length > 0) {
      const { error: deleteError } = await supabase
        .from('push_tokens')
        .delete()
        .in('token', invalidTokens);

      if (deleteError) {
        console.error('[Notifications] Token cleanup error:', deleteError.message);
      } else {
        console.log(`[Notifications] Cleaned up ${invalidTokens.length} invalid tokens`);
      }
    }

    return jsonResponse(
      {
        sent: acceptedTokenSet.size,
        failed: failedCount,
        eligible: uniqueTokens.length,
        usersTargeted: notifiedUserIds.length,
        usersCounted: deliveredUserIds.length,
        invalidTokensCleaned: invalidTokens.length,
      },
      200,
    );
  } catch (error) {
    console.error('[Notifications] Unexpected error:', error);
    return jsonResponse({ error: 'Internal error' }, 500);
  }
});
