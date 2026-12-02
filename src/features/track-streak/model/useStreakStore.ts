import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getToday, getWeekDateStrings } from '@/shared/lib/date';

interface StreakState {
  visitedDates: string[];
  recordVisit: () => void;
}

export const useStreakStore = create<StreakState>()(
  persist(
    (set, get) => ({
      visitedDates: [],
      recordVisit: () => {
        const today = getToday();
        const weekSet = new Set(getWeekDateStrings());
        const { visitedDates } = get();

        const filtered = visitedDates.filter((d) => weekSet.has(d));

        if (!filtered.includes(today)) {
          filtered.push(today);
        }

        set({ visitedDates: filtered });
      },
    }),
    {
      name: 'lumi.storage.streak',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        const today = getToday();
        const weekSet = new Set(getWeekDateStrings());

        const merged = [...new Set([...state.visitedDates])];

        const filtered = merged.filter((d) => weekSet.has(d));

        if (!filtered.includes(today)) {
          filtered.push(today);
        }

        useStreakStore.setState({ visitedDates: filtered });
      },
    },
  ),
);
