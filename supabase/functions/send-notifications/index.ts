import '@supabase/functions-js/edge-runtime.d.ts';

import * as Sentry from '@sentry/deno';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send';
const EXPO_RECEIPT_API = 'https://exp.host/--/api/v2/push/getReceipts';
const BATCH_SIZE = 100;
const MAX_CONCURRENCY = 6;

// pg_cron cadence of this function ('*/5 * * * *'). Ticks land on local minutes
// divisible by this in every timezone — all UTC offsets are multiples of 15.
const TICK_INTERVAL_MINUTES = 5;

const MAX_SEND_ATTEMPTS = 3; // fetch attempts per batch (at most 2 backoff sleeps)
const FETCH_TIMEOUT_MS = 10_000; // per-attempt abort — a hung connection must not eat the wall clock
const BASE_BACKOFF_MS = 250; // 2^attempt * 250 → 500ms, 1000ms
const MAX_BACKOFF_MS = 4_000;
const MAX_JITTER_MS = 250;
const RETRY_AFTER_CAP_MS = 10_000; // distrust huge Retry-After values
const RETRY_DEADLINE_MS = 90_000; // soft deadline for the whole send phase (wall clock is 150s)

// A segment missed at its minute (dead tick, failed invocation) stays sendable
// until GRACE_MINUTES pass — two to three cron cycles of makeup — then is
// recorded as expired: this product discards stale notifications over
// delivering outside the moment the user scheduled them for.
const GRACE_MINUTES = 15;

// Receipts close the accepted-vs-delivered gap: an accepted ticket can still
// fail downstream at FCM/APNs. Expo recommends polling ~15 minutes after the
// send and deletes receipts after 24 hours.
const RECEIPT_DELAY_MS = 15 * 60 * 1000;
const RECEIPT_GIVEUP_MS = 24 * 60 * 60 * 1000;
const RECEIPT_BATCH_LIMIT = 1000; // getReceipts hard cap per request

// Failure alerting. Every other signal this function emits lives in
// short-retention logs nobody is paged on, so Sentry carries two things: a cron
// monitor check-in per tick — its absence is the alert for failures invisible
// from inside (pg_cron stopped, gateway 401, boot error, timeout) — and one
// issue per kind of loss.
const SENTRY_MONITOR_SLUG = 'send-notifications';
const SENTRY_FLUSH_TIMEOUT_MS = 2_000;
// @sentry/deno does not re-export the MonitorConfig type
const SENTRY_MONITOR_CONFIG: NonNullable<Parameters<typeof Sentry.captureCheckIn>[1]> = {
  schedule: { type: 'crontab', value: `*/${TICK_INTERVAL_MINUTES} * * * *` },
  timezone: 'Etc/UTC',
  checkinMargin: 2, // minutes; the in_progress check-in lands seconds after the tick
  maxRuntime: 3, // minutes; the function wall clock is 150s
  // One dead tick is absorbed by the grace makeup; two in a row is an outage
  failureIssueThreshold: 2,
  recoveryThreshold: 1,
};

const sentryDsn = Deno.env.get('SENTRY_DSN');
if (!sentryDsn) {
  console.warn('[Notifications] SENTRY_DSN is not set; check-ins and loss alerts are disabled');
}

// defaultIntegrations off per the Supabase guide: the Deno SDK cannot isolate
// scope per Deno.serve request, so context is passed with each capture instead.
Sentry.init({ dsn: sentryDsn, defaultIntegrations: false });
Sentry.setTag('region', Deno.env.get('SB_REGION'));
Sentry.setTag('execution_id', Deno.env.get('SB_EXECUTION_ID'));

interface NotificationUser {
  user_id: string;
  count: number;
  start_hour: number;
  end_hour: number;
  timezone: string;
  tokens: string[];
  settings_updated_at: string;
}

interface ExpoMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound: 'default';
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

// One concrete occurrence of a user's notification segment: the window-start
// day it belongs to (= ledger sent_date = hash seed date) plus its index.
interface SegmentInstance {
  date: string;
  segmentIndex: number;
  overdueMinutes: number; // now minus scheduled minute on the instance's timeline
}

interface UserSegmentJudgment {
  due: SegmentInstance[]; // passed < GRACE_MINUTES ago, window still open, unlogged
  expiredUnlogged: SegmentInstance[]; // passed beyond grace or window end, unlogged
}

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Raises a Sentry issue for a loss or an aborted tick. `title` is a fixed
 * string per kind so occurrences group into one issue; the numbers go in
 * `extra`. Never throws — it runs mid-pipeline (between send and ledger
 * write), where an escaping error would cost a duplicate send.
 */
function reportIncident(title: string, extra: Record<string, unknown>): void {
  try {
    Sentry.captureMessage(`[send-notifications] ${title}`, { level: 'error', extra });
  } catch (error) {
    console.error('[Notifications] Sentry report error:', String(error));
  }
}

/** Opens this tick's cron check-in; undefined when Sentry itself misbehaves. */
function beginTickCheckIn(): string | undefined {
  try {
    return Sentry.captureCheckIn(
      { monitorSlug: SENTRY_MONITOR_SLUG, status: 'in_progress' },
      SENTRY_MONITOR_CONFIG,
    );
  } catch (error) {
    console.error('[Notifications] Sentry check-in error:', String(error));
    return undefined;
  }
}

/**
 * Closes the tick's check-in and flushes everything queued during it — the
 * worker may be frozen once the response is returned. Never throws: monitoring
 * trouble must not turn a finished tick into a 500.
 */
async function endTickCheckIn(checkInId: string | undefined, ok: boolean): Promise<void> {
  try {
    if (checkInId !== undefined) {
      Sentry.captureCheckIn({
        monitorSlug: SENTRY_MONITOR_SLUG,
        status: ok ? 'ok' : 'error',
        checkInId,
      });
    }
    await Sentry.flush(SENTRY_FLUSH_TIMEOUT_MS);
  } catch (error) {
    console.error('[Notifications] Sentry check-in error:', String(error));
  }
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

function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDays(dateStr: string, delta: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + delta);
  return formatDate(d);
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

/**
 * Classifies every segment of the user's yesterday/today window instances
 * relative to the current wall-clock minute in the user's timezone.
 *
 * Segments keep their deterministic layout: the window is divided into
 * `count` equal parts, shifted by a per-(user, day) FNV-1a offset. Evaluating
 * yesterday's instance on an extended timeline (minutes offset by +1440)
 * subsumes the midnight-crossing correction: the stretch of a 22→02 window
 * that runs past midnight belongs to yesterday's seed date.
 *
 * A passed, unlogged segment is DUE while both hold — its minute passed less
 * than GRACE_MINUTES ago (fresh enough to still deliver) and the window has
 * not ended (never notify into the user's quiet hours). Otherwise it is
 * EXPIRED and gets recorded as lost instead of silently forgotten.
 *
 * Trailing segments are clamped so each keeps a tick of its own inside the
 * window: the last one no later than the final in-window tick, each earlier
 * one a tick before that. Left at its hashed minute, the last segment could
 * fall after the final tick and be first seen at the window-end tick, where
 * the quiet-hours rule expires it without a single send attempt — and in
 * narrow windows the last two could share that final tick, where the
 * one-send-per-tick rule drops one. The clamp moves a segment at most
 * TICK_INTERVAL_MINUTES - 1 minutes earlier.
 *
 * Segments scheduled at or before the user's last settings change are skipped
 * entirely: enabling notifications or reshaping the window mid-day must not
 * fabricate makeup sends or phantom losses for minutes predating the change.
 *
 * Cadence shift from the v19 slot model: a segment fires at the first tick
 * at-or-after its minute (previously the slot-start tick, up to 5 min early).
 */
function classifyUserSegments(
  user: NotificationUser,
  todayDate: string,
  minuteOfDay: number,
  settingsUpdated: { dateStr: string; minuteOfDay: number },
  isLogged: (date: string, segmentIndex: number) => boolean,
): UserSegmentJudgment {
  const due: SegmentInstance[] = [];
  const expiredUnlogged: SegmentInstance[] = [];

  const windowStart = user.start_hour * 60;
  const windowEnd = user.end_hour * 60;
  const crossesMidnight = windowEnd < windowStart;
  const windowDuration = crossesMidnight ? 1440 - windowStart + windowEnd : windowEnd - windowStart;
  if (windowDuration <= 0) return { due, expiredUnlogged };

  const segmentSize = windowDuration / user.count;
  const lastTickMinute = windowStart + windowDuration - TICK_INTERVAL_MINUTES;

  // dayOffset 1 = yesterday's window instance, 0 = today's
  for (const dayOffset of [1, 0]) {
    const seedDate = dayOffset === 0 ? todayDate : addDays(todayDate, -1);
    const nowOnTimeline = minuteOfDay + dayOffset * 1440;
    const baseOffset = fnv1aHash(`${user.user_id}:${seedDate}`) % Math.floor(segmentSize);

    for (let i = 0; i < user.count; i++) {
      const latestMinute = lastTickMinute - (user.count - 1 - i) * TICK_INTERVAL_MINUTES;
      const scheduledMinute = Math.min(
        windowStart + Math.floor(i * segmentSize) + baseOffset,
        latestMinute,
      );
      const overdueMinutes = nowOnTimeline - scheduledMinute;
      if (overdueMinutes < 0) continue; // future
      if (isLogged(seedDate, i)) continue;

      // Calendar position of the scheduled instant (extended minutes roll over
      // to the next day) for comparison against the settings-change instant
      const scheduledDate = scheduledMinute < 1440 ? seedDate : addDays(seedDate, 1);
      const scheduledMinuteOfDay = scheduledMinute % 1440;
      const predatesSettings =
        scheduledDate < settingsUpdated.dateStr ||
        (scheduledDate === settingsUpdated.dateStr &&
          scheduledMinuteOfDay <= settingsUpdated.minuteOfDay);
      if (predatesSettings) continue;

      const segment = { date: seedDate, segmentIndex: i, overdueMinutes };
      if (overdueMinutes < GRACE_MINUTES && nowOnTimeline < windowStart + windowDuration) {
        due.push(segment);
      } else {
        expiredUnlogged.push(segment);
      }
    }
  }

  return { due, expiredUnlogged };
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
      reportIncident('RECEIPT FAILURES', { deliveryErrors: otherErrorCount });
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
 * One cron tick: receipt polling, due-segment selection, send, ledger. Never
 * throws — every outcome is a Response, whose status closes the check-in.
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

    // Query all enabled users with their push tokens (single JOIN RPC)
    const { data: rows, error: rpcError } = await supabase.rpc('get_enabled_users_with_tokens');

    if (rpcError) {
      console.error('[Notifications] RPC error:', rpcError.message);
      reportIncident('TICK ABORTED: enabled-users RPC error', { error: rpcError.message });
      return jsonResponse({ error: 'DB error' }, 500);
    }

    if (!rows || rows.length === 0) {
      return jsonResponse(
        { sent: 0, receiptsChecked: receiptStats.checked, message: 'No enabled users with tokens' },
        200,
      );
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
          settings_updated_at: row.updated_at,
        });
      }
    }

    // count is premium-gated client-side (RevenueCat) and bounded by DB CHECK (1..10)
    const users = Array.from(userMap.values());

    // Ledger snapshot: every (user, date, segment) already accepted or expired.
    // -2/+1 days around UTC today covers yesterday/today in any timezone. Fail
    // closed on read errors — sending blind risks duplicates, while due
    // segments stay fresh for GRACE_MINUTES and the next tick retries them.
    const now = new Date();
    const utcToday = now.toISOString().slice(0, 10);
    const { data: ledgerRows, error: ledgerError } = await supabase
      .from('notification_log')
      .select('user_id, sent_date, segment_index')
      .gte('sent_date', addDays(utcToday, -2))
      .lte('sent_date', addDays(utcToday, 1));

    if (ledgerError) {
      console.error('[Notifications] Ledger read error:', ledgerError.message);
      reportIncident('TICK ABORTED: ledger read error', { error: ledgerError.message });
      return jsonResponse({ error: 'DB error' }, 500);
    }

    const loggedSet = new Set(
      (ledgerRows ?? []).map((r) => `${r.user_id}|${r.sent_date}|${r.segment_index}`),
    );

    const eligibleTokens: string[] = [];
    const notifiedUserIds: string[] = [];
    const chosenSegmentByUser = new Map<string, SegmentInstance>();
    const expiredRows: {
      user_id: string;
      sent_date: string;
      segment_index: number;
      status: string;
    }[] = [];

    for (const user of users) {
      const { dateStr: todayDate, minuteOfDay } = getZonedTime(now, user.timezone);
      const settingsUpdated = getZonedTime(new Date(user.settings_updated_at), user.timezone);
      const { due, expiredUnlogged } = classifyUserSegments(
        user,
        todayDate,
        minuteOfDay,
        settingsUpdated,
        (date, segmentIndex) => loggedSet.has(`${user.user_id}|${date}|${segmentIndex}`),
      );

      for (const segment of expiredUnlogged) {
        expiredRows.push({
          user_id: user.user_id,
          sent_date: segment.date,
          segment_index: segment.segmentIndex,
          status: 'expired',
        });
      }

      if (due.length === 0) continue;

      // At most one send per user per tick, oldest first — after an outage the
      // remaining due segments drain one per cycle instead of bursting at once.
      due.sort((a, b) => b.overdueMinutes - a.overdueMinutes);
      chosenSegmentByUser.set(user.user_id, due[0]);
      eligibleTokens.push(...user.tokens);
      notifiedUserIds.push(user.user_id);
    }

    // Record losses before the quiet-tick early return; ignoreDuplicates
    // (ON CONFLICT DO NOTHING) keeps concurrent invocations from racing.
    let expiredMarked = 0;
    if (expiredRows.length > 0) {
      const { error: expiredError } = await supabase.from('notification_log').upsert(expiredRows, {
        onConflict: 'user_id,sent_date,segment_index',
        ignoreDuplicates: true,
      });
      if (expiredError) {
        console.error('[Notifications] Expired marking error:', expiredError.message);
      } else {
        expiredMarked = expiredRows.length;
        console.error(
          `[Notifications] EXPIRED UNSENT: ${expiredRows.length} segment(s) lost to grace/window`,
        );
        reportIncident('EXPIRED UNSENT', { segments: expiredRows.length });
      }
    }

    if (eligibleTokens.length === 0) {
      return jsonResponse(
        {
          sent: 0,
          expiredMarked,
          receiptsChecked: receiptStats.checked,
          message: 'No notifications due in this tick',
        },
        200,
      );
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
    const acceptedTickets: TicketRef[] = [];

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
          acceptedTickets.push(...result.value.acceptedTickets);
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
      reportIncident('SEND FAILURES', {
        failed: failedCount,
        eligible: uniqueTokens.length,
        accepted: acceptedTokenSet.size,
        invalid: invalidTokens.length,
      });
    }

    // Ledger the outcome. Only users with ≥1 accepted token are recorded, so a
    // failed batch keeps its segment unlogged and the next tick retries it
    // within grace (count delivery outcome, not send intent).
    const deliveredUserIds = notifiedUserIds.filter((userId) => {
      const user = userMap.get(userId);
      return user !== undefined && user.tokens.some((token) => acceptedTokenSet.has(token));
    });

    let ledgerLogged = 0;
    if (deliveredUserIds.length > 0) {
      const acceptedRows = deliveredUserIds.map((userId) => {
        const segment = chosenSegmentByUser.get(userId)!;
        return {
          user_id: userId,
          sent_date: segment.date,
          segment_index: segment.segmentIndex,
          status: 'accepted',
        };
      });

      // One retry: an accepted send that goes unrecorded re-fires next tick as
      // a duplicate, so a transient write failure is worth a second attempt.
      for (let attempt = 1; attempt <= 2; attempt++) {
        const { error: ledgerWriteError } = await supabase
          .from('notification_log')
          .upsert(acceptedRows, {
            onConflict: 'user_id,sent_date,segment_index',
            ignoreDuplicates: true,
          });
        if (!ledgerWriteError) {
          ledgerLogged = acceptedRows.length;
          break;
        }
        console.error(
          `[Notifications] Ledger write error (attempt ${attempt}):`,
          ledgerWriteError.message,
        );
        if (attempt === 1) await sleep(500);
      }

      if (ledgerLogged === 0) {
        // Unrecorded accepted sends re-fire as duplicates on the next tick
        reportIncident('LEDGER WRITE FAILED', { users: acceptedRows.length });
      }
    }

    // Queue accepted tickets for receipt polling on later ticks. A failed
    // insert only skips delivery verification for these sends — log and move on.
    if (acceptedTickets.length > 0) {
      const { error: receiptQueueError } = await supabase
        .from('push_receipt_queue')
        .insert(acceptedTickets);
      if (receiptQueueError) {
        console.error('[Notifications] Receipt queue insert error:', receiptQueueError.message);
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
        usersLogged: ledgerLogged,
        expiredMarked,
        receiptsChecked: receiptStats.checked,
        receiptDeadTokens: receiptStats.deadTokens,
        invalidTokensCleaned: invalidTokens.length,
      },
      200,
    );
  } catch (error) {
    console.error('[Notifications] Unexpected error:', error);
    reportIncident('TICK ABORTED: unexpected error', {
      error: error instanceof Error ? (error.stack ?? error.message) : String(error),
    });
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

  // Check-ins bracket authorized ticks only: a stranger's request must not
  // satisfy the monitor, and a cron whose key went bad must read as missed.
  const checkInId = beginTickCheckIn();
  const response = await runTick();
  await endTickCheckIn(checkInId, response.ok);
  return response;
});
