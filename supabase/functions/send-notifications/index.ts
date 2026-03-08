import '@supabase/functions-js/edge-runtime.d.ts';

import { createClient } from '@supabase/supabase-js';

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send';
const BATCH_SIZE = 100;
const SLOT_MINUTES = 10;

interface NotificationUser {
  user_id: string;
  enabled: boolean;
  count: number;
  start_hour: number;
  end_hour: number;
  timezone: string;
  tokens: string[];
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
  const windowDuration = windowEnd - windowStart;

  if (windowDuration <= 0) return false;

  const segmentSize = windowDuration / count;
  const baseOffset = fnv1aHash(`${userId}:${todayDate}`) % Math.floor(segmentSize);

  for (let i = 0; i < count; i++) {
    const scheduledMinute = windowStart + Math.floor(i * segmentSize) + baseOffset;

    if (scheduledMinute >= slotStartMinute && scheduledMinute < slotStartMinute + SLOT_MINUTES) {
      return true;
    }
  }

  return false;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Query all enabled users with their push tokens
    const { data: settingsRows, error: settingsError } = await supabase
      .from('notification_settings')
      .select('user_id, enabled, count, start_hour, end_hour, timezone')
      .eq('enabled', true);

    if (settingsError) {
      console.error('[Notifications] Settings query error:', settingsError.message);
      return jsonResponse({ error: 'DB error' }, 500);
    }

    if (!settingsRows || settingsRows.length === 0) {
      return jsonResponse({ sent: 0, message: 'No enabled users' }, 200);
    }

    // Get all push tokens for enabled users
    const userIds = settingsRows.map((r: { user_id: string }) => r.user_id);
    const { data: tokenRows, error: tokenError } = await supabase
      .from('push_tokens')
      .select('user_id, token')
      .in('user_id', userIds);

    if (tokenError) {
      console.error('[Notifications] Token query error:', tokenError.message);
      return jsonResponse({ error: 'DB error' }, 500);
    }

    // Build token map: user_id -> tokens[]
    const tokenMap = new Map<string, string[]>();
    for (const row of tokenRows ?? []) {
      const existing = tokenMap.get(row.user_id) ?? [];
      existing.push(row.token);
      tokenMap.set(row.user_id, existing);
    }

    // Build user list with tokens
    const users: NotificationUser[] = settingsRows
      .map(
        (s: {
          user_id: string;
          enabled: boolean;
          count: number;
          start_hour: number;
          end_hour: number;
          timezone: string;
        }) => ({
          ...s,
          tokens: tokenMap.get(s.user_id) ?? [],
        }),
      )
      .filter((u: NotificationUser) => u.tokens.length > 0);

    if (users.length === 0) {
      return jsonResponse({ sent: 0, message: 'No users with tokens' }, 200);
    }

    // Determine current slot per timezone
    const now = new Date();
    const eligibleTokens: string[] = [];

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

    // Build Expo push messages
    const messages: ExpoMessage[] = eligibleTokens.map((token) => ({
      to: token,
      title,
      body,
      sound: 'default' as const,
      ...(versePayload && { data: { verse: versePayload } }),
    }));

    // Send in batches of 100
    const invalidTokens: string[] = [];
    let totalSent = 0;

    for (let i = 0; i < messages.length; i += BATCH_SIZE) {
      const batch = messages.slice(i, i + BATCH_SIZE);

      try {
        const expoAccessToken = Deno.env.get('EXPO_ACCESS_TOKEN') ?? '';
        const response = await fetch(EXPO_PUSH_API, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${expoAccessToken}`,
          },
          body: JSON.stringify(batch),
        });

        if (response.ok) {
          const result = await response.json();
          const tickets: ExpoPushTicket[] = result.data ?? [];

          for (let j = 0; j < tickets.length; j++) {
            const ticket = tickets[j];
            if (ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered') {
              invalidTokens.push(batch[j].to);
            }
          }

          totalSent += batch.length - invalidTokens.length;
        } else {
          console.error('[Notifications] Expo API error:', response.status, await response.text());
        }
      } catch (error) {
        console.error('[Notifications] Fetch error:', error);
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
        eligible: eligibleTokens.length,
        invalidTokensCleaned: invalidTokens.length,
      },
      200,
    );
  } catch (error) {
    console.error('[Notifications] Unexpected error:', error);
    return jsonResponse({ error: 'Internal error' }, 500);
  }
});
