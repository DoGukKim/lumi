import { useState } from 'react';

import { useAuthStore } from '@/entities/auth';
import { getDeviceFingerprint, IS_IOS, Logger, useOnceEffect } from '@/shared';

import { recoverAccount } from '../api';

export function useAccountRecovery() {
  const userId = useAuthStore((s) => s.user?.id);
  const isNewSession = useAuthStore((s) => s.isNewSession);
  const [isRecovered, setIsRecovered] = useState(false);

  useOnceEffect(async () => {
    try {
      const fingerprint = await getDeviceFingerprint();
      const platform = IS_IOS ? 'ios' : 'android';

      const result = await recoverAccount(fingerprint, platform);

      if (result.status === 'recovered') {
        Logger.info('[AccountRecovery] Account recovered', { oldUserId: result.old_user_id });
        setIsRecovered(true);
      } else {
        Logger.info('[AccountRecovery] No recovery needed', { status: result.status });
      }
    } catch (error) {
      Logger.error('[AccountRecovery] Recovery failed', error);
    }
  }, !!userId && isNewSession);

  return { isRecovered };
}
