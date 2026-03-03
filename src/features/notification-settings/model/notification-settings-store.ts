import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface NotificationSettingsState {
  /** 매일 알림 활성화 여부 */
  enabled: boolean;
  /** 알림 횟수 (1~10) */
  count: number;
  /** 시작 시간 (시) */
  startHour: number;
  /** 시작 시간 (분) */
  startMinute: number;
  /** 종료 시간 (시) */
  endHour: number;
  /** 종료 시간 (분) */
  endMinute: number;

  setEnabled: (enabled: boolean) => void;
  setCount: (count: number) => void;
  setStartTime: (hour: number, minute: number) => void;
  setEndTime: (hour: number, minute: number) => void;
}

export const useNotificationSettingsStore = create<NotificationSettingsState>()(
  persist(
    (set) => ({
      enabled: false,
      count: 3,
      startHour: 9,
      startMinute: 0,
      endHour: 22,
      endMinute: 0,

      setEnabled: (enabled) => set({ enabled }),
      setCount: (count) => set({ count: Math.max(1, Math.min(10, count)) }),
      setStartTime: (hour, minute) => set({ startHour: hour, startMinute: minute }),
      setEndTime: (hour, minute) => set({ endHour: hour, endMinute: minute }),
    }),
    {
      name: 'lumi.storage.notification-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
