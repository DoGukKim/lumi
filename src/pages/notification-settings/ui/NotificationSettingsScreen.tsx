import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ArrowLeft, Minus, Plus } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  registerForPushNotificationsAsync,
  useNotificationSettingsStore,
} from '@/features/notification-settings';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  DISABLED_OPACITY,
  haptic,
  HIT_SLOP_SM,
  IS_ANDROID,
  primitives,
  semantics,
  Switch,
  useColorScheme,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

const MIN_COUNT = 1;
const MAX_COUNT = 5;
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

interface TimePickerRowProps {
  label: string;
  hour: number;
  minute: number;
  showPicker: boolean;
  onShowPicker: () => void;
  onChange: (event: DateTimePickerEvent, date?: Date) => void;
  timeBadgeBg: string;
}

function TimePickerRow({
  label,
  hour,
  minute,
  showPicker,
  onShowPicker,
  onChange,
  timeBadgeBg,
}: TimePickerRowProps) {
  return (
    <>
      <View style={styles.timeRow}>
        <AppText typography="bodyBold">{label}</AppText>
        {IS_ANDROID ? (
          <Pressable
            onPress={onShowPicker}
            style={[styles.timeBadge, { backgroundColor: timeBadgeBg }]}
          >
            <AppText typography="label" style={{ color: primitives.color.base.white }}>
              {formatTime(hour, minute)}
            </AppText>
          </Pressable>
        ) : (
          <DateTimePicker
            value={createDateFromTime(hour, minute)}
            mode="time"
            display="compact"
            themeVariant="dark"
            onChange={onChange}
          />
        )}
      </View>

      {IS_ANDROID && showPicker && (
        <DateTimePicker
          value={createDateFromTime(hour, minute)}
          mode="time"
          is24Hour={false}
          onChange={onChange}
        />
      )}
    </>
  );
}

export function NotificationSettingsScreen() {
  const colors = useSemanticColor();
  const theme = useColorScheme();
  const timeBadgeBg = theme === 'dark' ? primitives.color.gray[700] : primitives.color.slate[700];

  const { paddingTop, paddingBottom } = useScreenLayout();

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
    setPushToken,
  } = useNotificationSettingsStore();

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const requestPermissionAndEnable = useCallback(async () => {
    const { status } = await Notifications.getPermissionsAsync();

    if (status === 'granted') {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setPushToken(token);
      }
      setEnabled(true);
      return;
    }

    const token = await registerForPushNotificationsAsync();
    if (token) {
      setPushToken(token);
      setEnabled(true);
    }
  }, [setEnabled, setPushToken]);

  const handleToggle = useCallback(
    (checked: boolean) => {
      haptic('light');
      if (checked) {
        requestPermissionAndEnable();
      } else {
        setEnabled(false);
      }
    },
    [requestPermissionAndEnable, setEnabled],
  );

  const handleDecrement = useCallback(() => {
    if (count > MIN_COUNT) {
      haptic('light');
      setCount(count - 1);
    }
  }, [count, setCount]);

  const handleIncrement = useCallback(() => {
    if (count < MAX_COUNT) {
      haptic('light');
      setCount(count + 1);
    }
  }, [count, setCount]);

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
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg.base, paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
      ]}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.bg.surface }]}>
          <View style={styles.cardContent}>
            <View style={styles.cardTextGroup}>
              <AppText typography="bodyBold">매일 알림</AppText>
              <AppText typography="caption" colorToken="secondary">
                일상 속 말씀을 보내드려요
              </AppText>
            </View>
            <Switch checked={enabled} onChange={handleToggle} />
          </View>
        </View>

        <View
          style={[
            styles.settingsGroup,
            { backgroundColor: colors.bg.surface },
            !enabled && styles.settingsGroupDisabled,
          ]}
          pointerEvents={enabled ? 'auto' : 'none'}
        >
          <View style={styles.countRow}>
            <AppText typography="bodyBold">알림 횟수</AppText>
            <View style={styles.counter}>
              <Pressable
                onPress={handleDecrement}
                style={[styles.counterButton, { backgroundColor: BLAZE_500 }]}
                hitSlop={HIT_SLOP_SM}
              >
                <Minus size={18} color={primitives.color.base.white} strokeWidth={3} />
              </Pressable>
              <AppText typography="h2" style={styles.countText}>
                {count}회
              </AppText>
              <Pressable
                onPress={handleIncrement}
                style={[styles.counterButton, { backgroundColor: BLAZE_500 }]}
                hitSlop={HIT_SLOP_SM}
              >
                <Plus size={18} color={primitives.color.base.white} strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          <TimePickerRow
            label="시작 시간"
            hour={startHour}
            minute={startMinute}
            showPicker={showStartPicker}
            onShowPicker={() => setShowStartPicker(true)}
            onChange={handleStartTimeChange}
            timeBadgeBg={timeBadgeBg}
          />

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          <TimePickerRow
            label="종료 시간"
            hour={endHour}
            minute={endMinute}
            showPicker={showEndPicker}
            onShowPicker={() => setShowEndPicker(true)}
            onChange={handleEndTimeChange}
            timeBadgeBg={timeBadgeBg}
          />

          <AppText typography="caption" colorToken="secondary" style={styles.descriptionText}>
            {`매일 ${formatTime(startHour, startMinute)}부터 ${formatTime(endHour, endMinute)}까지\n${count}번의 말씀 알림을 받아요`}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: semantics.spacing.sm,
  },
  content: {
    paddingHorizontal: 20,
    gap: semantics.spacing.sm,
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
    opacity: DISABLED_OPACITY,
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
    borderRadius: semantics.radius.round,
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
