import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send';
const BATCH_SIZE = 100;
const MAX_CONCURRENCY = 6;
const SLOT_MINUTES = 5;
const FREE_MAX_NOTIFICATION_COUNT = 3;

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

interface ExpoPushTicket {
  status: 'ok' | 'error';
  details?: { error?: string };
  id?: string;
}

interface BatchResult {
  sent: number;
  invalidTokens: string[];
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

async function sendOneBatch(batch: ExpoMessage[], expoAccessToken: string): Promise<BatchResult> {
  const response = await fetch(EXPO_PUSH_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${expoAccessToken}`,
    },
    body: JSON.stringify(batch),
  });

  if (!response.ok) {
    console.error('[Notifications] Expo API error:', response.status, await response.text());
    return { sent: 0, invalidTokens: [] };
  }

  const result = await response.json();
  const tickets: ExpoPushTicket[] = result.data ?? [];
  const invalidTokens: string[] = [];

  for (let j = 0; j < tickets.length; j++) {
    const ticket = tickets[j];
    if (ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered') {
      invalidTokens.push(batch[j].to);
    }
  }

  return { sent: batch.length - invalidTokens.length, invalidTokens };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const authHeader = req.headers.get('Authorization');
    if (authHeader !== `Bearer ${serviceRoleKey}`) {
      return jsonResponse({ error: 'Forbidden' }, 403);
    }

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

    const users = Array.from(userMap.values());

    // Cap notification count for non-premium users
    const userIds = Array.from(userMap.keys());
    const { data: premiumRows } = await supabase
      .from('user_subscriptions')
      .select('user_id')
      .in('user_id', userIds)
      .eq('is_premium', true);

    const premiumUserIds = new Set((premiumRows ?? []).map((r: { user_id: string }) => r.user_id));

    for (const user of users) {
      if (!premiumUserIds.has(user.user_id)) {
        user.count = Math.min(user.count, FREE_MAX_NOTIFICATION_COUNT);
      }
    }

    // Determine current slot per timezone
    const now = new Date();
    const eligibleTokens: string[] = [];
    const notifiedUserIds: string[] = [];
    const userDateMap = new Map<string, string>();

    for (const user of users) {
      // Get current time in user's timezone
      let userNow: Date;
      try {
        const tzStr = now.toLocaleString('en-US', { timeZone: user.timezone });
        userNow = new Date(tzStr);
      } catch {
        // Fallback to Asia/Seoul if timezone is invalid
        const tzStr = now.toLocaleString('en-US', { timeZone: 'Asia/Seoul' });
        userNow = new Date(tzStr);
      }

      const todayDate = `${userNow.getFullYear()}-${String(userNow.getMonth() + 1).padStart(2, '0')}-${String(userNow.getDate()).padStart(2, '0')}`;
      const currentMinuteOfDay = userNow.getHours() * 60 + userNow.getMinutes();
      const slotStart = Math.floor(currentMinuteOfDay / SLOT_MINUTES) * SLOT_MINUTES;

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

    // Send in waves of MAX_CONCURRENCY (6) using Promise.allSettled
    const invalidTokens: string[] = [];
    let totalSent = 0;

    for (let i = 0; i < batches.length; i += MAX_CONCURRENCY) {
      const wave = batches.slice(i, i + MAX_CONCURRENCY);
      const results = await Promise.allSettled(
        wave.map((batch) => sendOneBatch(batch, expoAccessToken)),
      );

      for (const result of results) {
        if (result.status === 'fulfilled') {
          totalSent += result.value.sent;
          invalidTokens.push(...result.value.invalidTokens);
        } else {
          console.error('[Notifications] Wave batch error:', result.reason);
        }
      }
    }

    // Increment daily notification counters (grouped by date for timezone differences)
    if (notifiedUserIds.length > 0) {
      const dateGroups = new Map<string, string[]>();
      for (const userId of notifiedUserIds) {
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
        sent: totalSent,
        eligible: uniqueTokens.length,
        invalidTokensCleaned: invalidTokens.length,
      },
      200,
    );
  } catch (error) {
    console.error('[Notifications] Unexpected error:', error);
    return jsonResponse({ error: 'Internal error' }, 500);
  }
});
