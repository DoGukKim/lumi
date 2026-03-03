import { useEffect, useRef } from 'react';

import { useAuthStore } from '@/entities/auth';
import { getDeviceFingerprint, IS_IOS, Logger, supabase } from '@/shared';

export function useDeviceFingerprint() {
  const userId = useAuthStore((s) => s.user?.id);
  const registeredRef = useRef(false);

  useEffect(() => {
    if (!userId || registeredRef.current) return;
    registeredRef.current = true;

    async function registerFingerprint() {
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
    }

    registerFingerprint();
  }, [userId]);
}
