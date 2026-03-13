import { useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/entities/auth';
import { getDeviceFingerprint, IS_IOS, Logger } from '@/shared';

import { recoverAccount } from '../api';

export function useAccountRecovery() {
  const userId = useAuthStore((s) => s.user?.id);
  const isNewSession = useAuthStore((s) => s.isNewSession);
  const attemptedRef = useRef(false);
  const [isRecovered, setIsRecovered] = useState(false);

  useEffect(() => {
    if (!userId || !isNewSession || attemptedRef.current) return;
    attemptedRef.current = true;

    async function attemptRecovery() {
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
    }

    attemptRecovery();
  }, [userId, isNewSession]);

  return { isRecovered };
}
