import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { Logger } from '@/shared';

import { syncNotificationSettings } from '../api';

const SYNC_DEBOUNCE_MS = 1500;
let syncTimer: ReturnType<typeof setTimeout> | null = null;

interface NotificationSettingsState {
  enabled: boolean;
  count: number;
  startHour: number;
  endHour: number;
  pushToken: string | null;

  setEnabled: (enabled: boolean) => void;
  setCount: (count: number) => void;
  setStartTime: (hour: number) => void;
  setEndTime: (hour: number) => void;
  setPushToken: (token: string) => void;
}

function syncSettings(state: NotificationSettingsState, delay?: number) {
  if (syncTimer) clearTimeout(syncTimer);

  const sync = () => {
    syncNotificationSettings({
      enabled: state.enabled,
      count: state.count,
      startHour: state.startHour,
      endHour: state.endHour,
      pushToken: state.pushToken,
    }).catch((err: unknown) => {
      Logger.warn('[NotificationSettings] Sync failed:', err);
      if (!__DEV__) {
        Sentry.addBreadcrumb({
          category: 'notification_settings',
          message: 'Sync failed',
          level: 'warning',
          data: { error: String(err) },
        });
      }
    });
  };

  if (delay) {
    syncTimer = setTimeout(sync, delay);
  } else {
    sync();
  }
}

export const useNotificationSettingsStore = create<NotificationSettingsState>()(
  persist(
    (set, get) => ({
      enabled: false,
      count: 3,
      startHour: 9,
      endHour: 22,
      pushToken: null,

      setEnabled: (enabled) => {
        set({ enabled });
        syncSettings(get(), SYNC_DEBOUNCE_MS);
      },
      setCount: (count) => {
        set({ count: Math.max(1, Math.min(10, count)) });
        syncSettings(get(), SYNC_DEBOUNCE_MS);
      },
      setStartTime: (hour) => {
        set({ startHour: hour });
        syncSettings(get(), SYNC_DEBOUNCE_MS);
      },
      setEndTime: (hour) => {
        set({ endHour: hour });
        syncSettings(get(), SYNC_DEBOUNCE_MS);
      },
      setPushToken: (token) => {
        set({ pushToken: token });
        syncSettings(get());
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
      }),
    },
  ),
);
