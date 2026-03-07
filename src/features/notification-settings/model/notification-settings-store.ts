import AsyncStorage from '@react-native-async-storage/async-storage';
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
  startMinute: number;
  endHour: number;
  endMinute: number;
  pushToken: string | null;

  setEnabled: (enabled: boolean) => void;
  setCount: (count: number) => void;
  setStartTime: (hour: number, minute: number) => void;
  setEndTime: (hour: number, minute: number) => void;
  setPushToken: (token: string) => void;
}

function debouncedSync(state: NotificationSettingsState) {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncNotificationSettings({
      enabled: state.enabled,
      count: state.count,
      startHour: state.startHour,
      startMinute: state.startMinute,
      endHour: state.endHour,
      endMinute: state.endMinute,
      pushToken: state.pushToken,
    }).catch((err: unknown) => {
      Logger.warn('[NotificationSettings] Sync failed:', err);
    });
  }, SYNC_DEBOUNCE_MS);
}

function immediateSync(state: NotificationSettingsState) {
  if (syncTimer) clearTimeout(syncTimer);
  syncNotificationSettings({
    enabled: state.enabled,
    count: state.count,
    startHour: state.startHour,
    startMinute: state.startMinute,
    endHour: state.endHour,
    endMinute: state.endMinute,
    pushToken: state.pushToken,
  }).catch((err: unknown) => {
    Logger.warn('[NotificationSettings] Sync failed:', err);
  });
}

export const useNotificationSettingsStore = create<NotificationSettingsState>()(
  persist(
    (set, get) => ({
      enabled: false,
      count: 3,
      startHour: 9,
      startMinute: 0,
      endHour: 22,
      endMinute: 0,
      pushToken: null,

      setEnabled: (enabled) => {
        set({ enabled });
        debouncedSync(get());
      },
      setCount: (count) => {
        set({ count: Math.max(1, Math.min(5, count)) });
        debouncedSync(get());
      },
      setStartTime: (hour, minute) => {
        set({ startHour: hour, startMinute: minute });
        debouncedSync(get());
      },
      setEndTime: (hour, minute) => {
        set({ endHour: hour, endMinute: minute });
        debouncedSync(get());
      },
      setPushToken: (token) => {
        set({ pushToken: token });
        immediateSync(get());
      },
    }),
    {
      name: 'lumi.storage.notification-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        enabled: state.enabled,
        count: state.count,
        startHour: state.startHour,
        startMinute: state.startMinute,
        endHour: state.endHour,
        endMinute: state.endMinute,
        pushToken: state.pushToken,
      }),
    },
  ),
);
