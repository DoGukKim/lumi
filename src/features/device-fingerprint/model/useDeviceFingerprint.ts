import { useAuthStore } from '@/entities/auth';
import { getDeviceFingerprint, IS_IOS, Logger, supabase, useOnceEffect } from '@/shared';

export function useDeviceFingerprint() {
  const userId = useAuthStore((s) => s.user?.id);

  useOnceEffect(async () => {
    if (!userId) return;

    try {
      const fingerprint = await getDeviceFingerprint();
      const platform = IS_IOS ? 'ios' : 'android';

      await supabase.from('device_fingerprints').upsert(
        {
          user_id: userId,
          fingerprint,
          platform,
        },
        { onConflict: 'user_id,fingerprint' },
      );
    } catch (error) {
      Logger.error('[DeviceFingerprint] Registration failed', error);
    }
  }, !!userId);
}
