import { getDeviceId } from '@/shared/lib/device';
import { Logger } from '@/shared/lib/logger';

// 채팅 진입 전에 기기 ID를 미리 획득해 모듈 캐시에 올려 둔다.
// 실패는 채팅 시점의 getDeviceId 호출이 재시도하므로 로그만 남긴다
export function prefetchDeviceId(): void {
  getDeviceId().catch((error: unknown) => {
    Logger.warn('[DeviceId] prefetch failed', error);
  });
}
