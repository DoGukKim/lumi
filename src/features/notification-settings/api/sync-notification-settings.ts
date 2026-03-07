import { Platform } from 'react-native';

import { supabase } from '@/shared';

interface SyncParams {
  enabled: boolean;
  count: number;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  pushToken: string | null;
}

export async function syncNotificationSettings({
  enabled,
  count,
  startHour,
  startMinute,
  endHour,
  endMinute,
  pushToken,
}: SyncParams): Promise<void> {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';

  const { error } = await supabase.rpc('upsert_notification_settings', {
    p_enabled: enabled,
    p_count: count,
    p_start_hour: startHour,
    p_start_minute: startMinute,
    p_end_hour: endHour,
    p_end_minute: endMinute,
    p_timezone: timezone,
    p_push_token: pushToken,
    p_platform: pushToken ? platform : null,
  });

  if (error) {
    throw error;
  }
}
