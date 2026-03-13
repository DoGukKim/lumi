import { Logger, supabase } from '@/shared';

import type { RecoveryResult } from '../model/types';

export async function recoverAccount(
  fingerprint: string,
  platform: string,
): Promise<RecoveryResult> {
  const { data, error } = await supabase.rpc('recover_account_by_fingerprint', {
    p_fingerprint: fingerprint,
    p_platform: platform,
  });

  if (error) {
    Logger.error('[AccountRecovery] RPC error', error);
    return { status: 'error' };
  }

  return data as RecoveryResult;
}
