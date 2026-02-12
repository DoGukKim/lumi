import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { primitives, semantics } from '@/shared/config';
import { useColorScheme, useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

import { getTodayDayIndex, getWeekDateStrings, useStreakStore } from '../model';

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;
const CIRCLE_SIZE = 28;

export function StreakBoard() {
  const colors = useSemanticColor();
  const scheme = useColorScheme();
  const visitedDates = useStreakStore((s) => s.visitedDates);

  const todayIndex = getTodayDayIndex();
  const weekDates = useMemo(() => getWeekDateStrings(), []);
  const visitedSet = useMemo(() => new Set(visitedDates), [visitedDates]);

  const weeklyVisits = weekDates.map((date) => visitedSet.has(date));
  const streakCount = weeklyVisits.filter(Boolean).length;

  const inactiveColor = scheme === 'dark' ? primitives.color.gray[700] : primitives.color.gray[100];

  return (
    <View style={[styles.card, { backgroundColor: colors.bg.surface }]}>
      <View style={styles.countSection}>
        <AppText typography="display" style={{ color: colors.primary.main }}>
          {streakCount}
        </AppText>
        <AppText typography="caption" colorToken="muted">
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
                typography={isToday ? 'captionBold' : 'caption'}
                colorToken={isToday ? 'primary' : 'muted'}
              >
                {label}
              </AppText>
              <View
                style={[
                  styles.circle,
                  { backgroundColor: isVisited ? colors.primary.main : inactiveColor },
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
    borderRadius: semantics.radius['2xl'],
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.01)',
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
    borderRadius: CIRCLE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
