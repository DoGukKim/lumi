import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { SubscriptionStatus } from './types';

interface SubscriptionState {
  status: SubscriptionStatus | null;
  setSubscription: (status: SubscriptionStatus) => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      status: null,
      setSubscription: (status) => set({ status }),
    }),
    {
      name: 'lumi.storage.subscription',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        status: state.status,
      }),
    },
  ),
);

export function useIsPremium(): boolean {
  return useSubscriptionStore((s) => s.status === 'active');
}

// 비React 컨텍스트(api 레이어)용. persist 재수화 전에는 false를 반환한다
export function getIsPremium(): boolean {
  return useSubscriptionStore.getState().status === 'active';
}
