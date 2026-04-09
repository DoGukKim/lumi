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
