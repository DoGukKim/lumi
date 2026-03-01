import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayString(): string {
  return formatDate(new Date());
}

/** Returns Mon–Sun date strings for the current week */
export function getWeekDateStrings(): string[] {
  const now = new Date();
  const dow = now.getDay(); // 0=Sun, 1=Mon … 6=Sat
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return formatDate(d);
  });
}

/** Returns 0-based day index (0=Mon … 6=Sun) */
export function getTodayDayIndex(): number {
  const dow = new Date().getDay();
  return dow === 0 ? 6 : dow - 1;
}

interface StreakState {
  visitedDates: string[];
  recordVisit: () => void;
}

export const useStreakStore = create<StreakState>()(
  persist(
    (set, get) => ({
      visitedDates: [],
      recordVisit: () => {
        const today = getTodayString();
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

        const today = getTodayString();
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
