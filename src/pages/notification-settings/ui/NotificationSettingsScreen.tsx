import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useHeaderHeight } from '@react-navigation/elements';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ChevronLeft, Minus, Plus } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  registerForPushNotificationsAsync,
  useNotificationSettingsStore,
} from '@/features/notification';
import { primitives, semantics } from '@/shared/config';
import { useColorScheme, useHaptic, useSemanticColor } from '@/shared/hooks';
import { AppText, FloatingActionButton, Switch } from '@/shared/ui';

const MIN_COUNT = 1;
const MAX_COUNT = 10;
const BLAZE_500 = primitives.color.blaze[500];

function formatTime(hour: number, minute: number): string {
  const period = hour < 12 ? '오전' : '오후';
  const displayHour = hour % 12 || 12;
  const displayMinute = minute.toString().padStart(2, '0');
  return `${period} ${displayHour}:${displayMinute}`;
}

function createDateFromTime(hour: number, minute: number): Date {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function NotificationSettingsScreen() {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const haptic = useHaptic();
  const isAndroid = Platform.OS === 'android';
  const theme = useColorScheme();
  const timeBadgeBg = theme === 'dark' ? primitives.color.gray[700] : primitives.color.slate[700];

  const {
    enabled,
    count,
    startHour,
    startMinute,
    endHour,
    endMinute,
    setEnabled,
    setCount,
    setStartTime,
    setEndTime,
  } = useNotificationSettingsStore();

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const paddingTop = headerHeight > 0 ? headerHeight + 10 : insets.top + 70;

  // 알림 권한 확인 및 요청
  const requestPermissionAndEnable = useCallback(async () => {
    const { status } = await Notifications.getPermissionsAsync();

    if (status === 'granted') {
      setEnabled(true);
      return;
    }

    const token = await registerForPushNotificationsAsync();
    if (token) {
      setEnabled(true);
    }
  }, [setEnabled]);

  const handleToggle = useCallback(
    (checked: boolean) => {
      haptic('light');
      if (checked) {
        requestPermissionAndEnable();
      } else {
        setEnabled(false);
      }
    },
    [haptic, requestPermissionAndEnable, setEnabled],
  );

  const handleDecrement = useCallback(() => {
    if (count > MIN_COUNT) {
      haptic('light');
      setCount(count - 1);
    }
  }, [count, haptic, setCount]);

  const handleIncrement = useCallback(() => {
    if (count < MAX_COUNT) {
      haptic('light');
      setCount(count + 1);
    }
  }, [count, haptic, setCount]);

  const handleStartTimeChange = useCallback(
    (_event: DateTimePickerEvent, date?: Date) => {
      setShowStartPicker(false);
      if (date) {
        setStartTime(date.getHours(), date.getMinutes());
      }
    },
    [setStartTime],
  );

  const handleEndTimeChange = useCallback(
    (_event: DateTimePickerEvent, date?: Date) => {
      setShowEndPicker(false);
      if (date) {
        setEndTime(date.getHours(), date.getMinutes());
      }
    },
    [setEndTime],
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      {isAndroid && (
        <FloatingActionButton
          icon={(color) => <ChevronLeft size={24} color={color} />}
          onPress={() => router.back()}
          size={46}
          positionStyle={{ position: 'absolute', top: insets.top + 20, left: 20, zIndex: 10 }}
        />
      )}

      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          { paddingTop, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 매일 알림 토글 */}
        <View style={[styles.card, { backgroundColor: colors.bg.surface }]}>
          <View style={styles.cardContent}>
            <View style={styles.cardTextGroup}>
              <AppText typography="bodyBold">매일 알림</AppText>
              <AppText typography="caption" colorToken="secondary">
                하루 종일 말씀을 받아보세요
              </AppText>
            </View>
            <Switch checked={enabled} onChange={handleToggle} />
          </View>
        </View>

        {/* 알림 설정 그룹 */}
        <View
          style={[
            styles.settingsGroup,
            { backgroundColor: colors.bg.surface },
            !enabled && styles.settingsGroupDisabled,
          ]}
          pointerEvents={enabled ? 'auto' : 'none'}
        >
          {/* 알림 횟수 */}
          <View style={styles.countRow}>
            <AppText typography="bodyBold">알림 횟수</AppText>
            <View style={styles.counter}>
              <Pressable
                onPress={handleDecrement}
                style={[styles.counterButton, { backgroundColor: BLAZE_500 }]}
                hitSlop={8}
              >
                <Minus size={18} color={primitives.color.base.white} strokeWidth={3} />
              </Pressable>
              <AppText typography="h2" style={styles.countText}>
                {count}회
              </AppText>
              <Pressable
                onPress={handleIncrement}
                style={[styles.counterButton, { backgroundColor: BLAZE_500 }]}
                hitSlop={8}
              >
                <Plus size={18} color={primitives.color.base.white} strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          {/* 시작 시간 */}
          <View style={styles.timeRow}>
            <AppText typography="bodyBold">시작 시간</AppText>
            {isAndroid ? (
              <Pressable
                onPress={() => setShowStartPicker(true)}
                style={[styles.timeBadge, { backgroundColor: timeBadgeBg }]}
              >
                <AppText typography="label" style={{ color: primitives.color.base.white }}>
                  {formatTime(startHour, startMinute)}
                </AppText>
              </Pressable>
            ) : (
              <DateTimePicker
                value={createDateFromTime(startHour, startMinute)}
                mode="time"
                display="compact"
                themeVariant="dark"
                onChange={handleStartTimeChange}
              />
            )}
          </View>

          {isAndroid && showStartPicker && (
            <DateTimePicker
              value={createDateFromTime(startHour, startMinute)}
              mode="time"
              is24Hour={false}
              onChange={handleStartTimeChange}
            />
          )}

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          {/* 종료 시간 */}
          <View style={styles.timeRow}>
            <AppText typography="bodyBold">종료 시간</AppText>
            {isAndroid ? (
              <Pressable
                onPress={() => setShowEndPicker(true)}
                style={[styles.timeBadge, { backgroundColor: timeBadgeBg }]}
              >
                <AppText typography="label" style={{ color: primitives.color.base.white }}>
                  {formatTime(endHour, endMinute)}
                </AppText>
              </Pressable>
            ) : (
              <DateTimePicker
                value={createDateFromTime(endHour, endMinute)}
                mode="time"
                display="compact"
                themeVariant="dark"
                onChange={handleEndTimeChange}
              />
            )}
          </View>

          {isAndroid && showEndPicker && (
            <DateTimePicker
              value={createDateFromTime(endHour, endMinute)}
              mode="time"
              is24Hour={false}
              onChange={handleEndTimeChange}
            />
          )}

          {/* 안내 텍스트 */}
          <AppText typography="caption" colorToken="secondary" style={styles.descriptionText}>
            {`매일 ${formatTime(startHour, startMinute)}부터 ${formatTime(endHour, endMinute)}까지\n${count}번의 알림을 받게 됩니다`}
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    gap: semantics.spacing.md,
  },
  card: {
    borderRadius: semantics.radius.lg,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTextGroup: {
    flex: 1,
    gap: 2,
  },
  settingsGroup: {
    borderRadius: semantics.radius.lg,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  settingsGroupDisabled: {
    opacity: 0.4,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: semantics.spacing.sm,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.md,
  },
  counterButton: {
    width: 34,
    height: 34,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    minWidth: 48,
    textAlign: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: semantics.spacing.xs,
    opacity: 0.3,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: semantics.spacing.sm,
  },
  timeBadge: {
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: semantics.spacing.sm,
    borderRadius: semantics.radius.round,
  },
  descriptionText: {
    textAlign: 'center',
    marginTop: semantics.spacing.md,
  },
});
