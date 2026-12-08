import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { Logger } from '@/shared/lib/logger';

import { syncNotificationSettings } from '../api/syncNotificationSettings';

const SYNC_DEBOUNCE_MS = 1500;
const SYNC_RETRY_MS = 30_000;

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let isSyncing = false;

interface NotificationSettingsState {
  enabled: boolean;
  count: number;
  startHour: number;
  endHour: number;
  pushToken: string | null;
  // 현재 값이 서버에 저장됐는지. 저장 전에 앱이 종료돼도 다음 실행에서 이어 보내도록 함께 영속화한다
  isSynced: boolean;

  setEnabled: (enabled: boolean) => void;
  setCount: (count: number) => void;
  setStartTime: (hour: number) => void;
  setEndTime: (hour: number) => void;
  setPushToken: (token: string) => void;
}

function scheduleSync(delayMs: number): void {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(flushNotificationSettings, delayMs);
}

/**
 * 서버에 저장되지 않은 설정이 있으면 지금 보낸다.
 * 요청은 한 번에 하나만 진행하고 보내는 사이 값이 바뀌면 최신 값으로 다시 보낸다 — 먼저 보낸 값이 나중 값을
 * 덮어쓰지 않도록. 실패하면 30초 뒤 다시 시도한다.
 */
export async function flushNotificationSettings(): Promise<void> {
  if (syncTimer) clearTimeout(syncTimer);
  // 저장소 복원 전의 기본값(알림 꺼짐)이 서버 설정을 덮어쓰면 예약된 알림이 지워지므로 보내지 않는다
  if (isSyncing || !useNotificationSettingsStore.persist.hasHydrated()) return;

  isSyncing = true;
  try {
    while (!useNotificationSettingsStore.getState().isSynced) {
      const sent = useNotificationSettingsStore.getState();
      await syncNotificationSettings(sent);

      if (useNotificationSettingsStore.getState() === sent) {
        useNotificationSettingsStore.setState({ isSynced: true });
      }
    }
  } catch (err: unknown) {
    Logger.warn('[Notification] Sync failed:', err);
    scheduleSync(SYNC_RETRY_MS);
  } finally {
    isSyncing = false;
  }
}

export const useNotificationSettingsStore = create<NotificationSettingsState>()(
  persist(
    (set) => ({
      enabled: false,
      count: 3,
      startHour: 9,
      endHour: 22,
      pushToken: null,
      isSynced: true,

      setEnabled: (enabled) => {
        set({ enabled, isSynced: false });
        scheduleSync(SYNC_DEBOUNCE_MS);
      },
      setCount: (count) => {
        set({ count: Math.max(1, Math.min(10, count)), isSynced: false });
        scheduleSync(SYNC_DEBOUNCE_MS);
      },
      setStartTime: (hour) => {
        set({ startHour: hour, isSynced: false });
        scheduleSync(SYNC_DEBOUNCE_MS);
      },
      setEndTime: (hour) => {
        set({ endHour: hour, isSynced: false });
        scheduleSync(SYNC_DEBOUNCE_MS);
      },
      setPushToken: (token) => {
        set({ pushToken: token, isSynced: false });
        flushNotificationSettings();
      },
    }),
    {
      name: 'lumi.storage.notification-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        enabled: state.enabled,
        count: state.count,
        startHour: state.startHour,
        endHour: state.endHour,
        pushToken: state.pushToken,
        isSynced: state.isSynced,
      }),
    },
  ),
);
