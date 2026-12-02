import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useElevation, useSemanticColor } from '@/shared/config';
import { getDayIndex, getWeekDateStrings } from '@/shared/lib/date';
import { AppText } from '@/shared/ui/app-text';

import { useStreakStore } from '../model/useStreakStore';

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;
const CIRCLE_SIZE = 28;

export function StreakBoard() {
  const colors = useSemanticColor();
  const elevation = useElevation();
  const visitedDates = useStreakStore((s) => s.visitedDates);

  const todayIndex = getDayIndex();
  const weekDateStrings = useMemo(() => getWeekDateStrings(), []);
  const visitedSet = useMemo(() => new Set(visitedDates), [visitedDates]);

  const weeklyVisits = weekDateStrings.map((date) => visitedSet.has(date));
  const streakCount = weeklyVisits.filter(Boolean).length;

  return (
    <View style={[styles.card, { backgroundColor: colors.bg.surface, boxShadow: elevation.card }]}>
      <View style={styles.countSection}>
        <AppText typography="hero" style={{ color: colors.primary.main }}>
          {streakCount}
        </AppText>
        <AppText typography="caption1" colorToken="muted">
          일
        </AppText>
      </View>

      <View style={styles.daysSection}>
        {DAY_LABELS.map((label, index) => {
          const isToday = index === todayIndex;
          const isVisited = weeklyVisits[index];

          return (
            <View key={label} style={styles.dayColumn}>
              <AppText
                typography={isToday ? 'label' : 'caption1'}
                colorToken={isToday ? 'primary' : 'muted'}
              >
                {label}
              </AppText>
              <View
                style={[
                  styles.circle,
                  { backgroundColor: isVisited ? colors.primary.main : colors.bg.muted },
                ]}
              >
                {isVisited && (
                  <Ionicons name="checkmark-sharp" size={16} color={colors.primary.onPrimary} />
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: semantics.radius['xl'],
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
  },
  countSection: {
    alignItems: 'center',
    marginRight: semantics.spacing.lg,
  },
  daysSection: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayColumn: {
    alignItems: 'center',
    gap: semantics.spacing.xs,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: semantics.radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
