import { getDeviceFingerprint } from '@/shared/lib/device';
import { Logger } from '@/shared/lib/logger';

// 채팅 진입 전에 fingerprint를 미리 획득해 모듈 캐시에 올려 둔다.
// 실패는 채팅 시점의 getDeviceFingerprint 호출이 재시도하므로 로그만 남긴다
export function prefetchDeviceFingerprint(): void {
  getDeviceFingerprint().catch((error: unknown) => {
    Logger.warn('[Fingerprint] prefetch failed', error);
  });
}
