import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ArrowLeft, Minus, Plus } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  registerForPushNotificationsAsync,
  useNotificationSettingsStore,
} from '@/features/notification-settings';
import { useSubscription } from '@/features/subscription';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  type BottomSheetRef,
  DISABLED_OPACITY,
  haptic,
  HIT_SLOP_SM,
  IS_ANDROID,
  primitives,
  semantics,
  Switch,
  TimePickerBottomSheet,
  useColorScheme,
  useScreenLayout,
  useSemanticColor,
  useToast,
} from '@/shared';

const MIN_COUNT = 1;
const FREE_MAX_COUNT = 3;
const PREMIUM_MAX_COUNT = 10;
const BLAZE_500 = primitives.color.blaze[500];

function formatTime(hour: number): string {
  const period = hour < 12 ? '오전' : '오후';
  const displayHour = hour % 12 || 12;
  return `${period} ${displayHour}시`;
}

interface TimePickerRowProps {
  label: string;
  hour: number;
  onPress: () => void;
  timeBadgeBg: string;
}

function TimePickerRow({ label, hour, onPress, timeBadgeBg }: TimePickerRowProps) {
  return (
    <View style={styles.timeRow}>
      <AppText typography="bodyBold">{label}</AppText>
      <Pressable onPress={onPress} style={[styles.timeBadge, { backgroundColor: timeBadgeBg }]}>
        <AppText typography="label" style={{ color: primitives.color.base.white }}>
          {formatTime(hour)}
        </AppText>
      </Pressable>
    </View>
  );
}

export function NotificationSettingsScreen() {
  const { isPremium } = useSubscription();
  const maxCount = isPremium ? PREMIUM_MAX_COUNT : FREE_MAX_COUNT;
  const colors = useSemanticColor();
  const theme = useColorScheme();
  const toast = useToast();
  const timeBadgeBg = theme === 'dark' ? primitives.color.gray[700] : primitives.color.slate[700];

  const { paddingTop, paddingBottom } = useScreenLayout();

  const {
    enabled,
    count,
    startHour,
    endHour,
    setEnabled,
    setCount,
    setStartTime,
    setEndTime,
    setPushToken,
  } = useNotificationSettingsStore();

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const [editingField, setEditingField] = useState<'start' | 'end'>('start');

  const handleOpenPicker = useCallback((field: 'start' | 'end') => {
    setEditingField(field);
    bottomSheetRef.current?.present();
  }, []);

  const handleTimeConfirm = useCallback(
    (hour: number) => {
      if (editingField === 'start' && hour === endHour) {
        toast.show({ message: '시간을 다르게 설정해 주세요' });
        return false;
      }
      if (editingField === 'end' && hour === startHour) {
        toast.show({ message: '시간을 다르게 설정해 주세요' });
        return false;
      }

      if (editingField === 'start') {
        setStartTime(hour);
      } else {
        setEndTime(hour);
      }
    },
    [editingField, startHour, endHour, setStartTime, setEndTime, toast],
  );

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
      haptic('selection');
      if (checked) {
        requestPermissionAndEnable();
      } else {
        setEnabled(false);
      }
    },
    [requestPermissionAndEnable, setEnabled],
  );

  const isMinCount = count <= MIN_COUNT;
  const isMaxCount = count >= maxCount;

  const handleDecrement = useCallback(() => {
    if (count > MIN_COUNT) {
      haptic('selection');
      setCount(count - 1);
    }
  }, [count, setCount]);

  const handleIncrement = useCallback(() => {
    if (count < maxCount) {
      haptic('selection');
      setCount(count + 1);
    }
  }, [count, maxCount, setCount]);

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
                disabled={isMinCount}
                style={[
                  styles.counterButton,
                  { backgroundColor: BLAZE_500 },
                  isMinCount && styles.counterButtonDisabled,
                ]}
                hitSlop={HIT_SLOP_SM}
              >
                <Minus size={18} color={primitives.color.base.white} strokeWidth={3} />
              </Pressable>
              <AppText typography="h2" style={styles.countText}>
                {count}회
              </AppText>
              <Pressable
                onPress={handleIncrement}
                disabled={isMaxCount}
                style={[
                  styles.counterButton,
                  { backgroundColor: BLAZE_500 },
                  isMaxCount && styles.counterButtonDisabled,
                ]}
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
            onPress={() => handleOpenPicker('start')}
            timeBadgeBg={timeBadgeBg}
          />

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          <TimePickerRow
            label="종료 시간"
            hour={endHour}
            onPress={() => handleOpenPicker('end')}
            timeBadgeBg={timeBadgeBg}
          />

          <AppText typography="caption" colorToken="secondary" style={styles.descriptionText}>
            {`매일 ${formatTime(startHour)}부터 ${endHour < startHour ? `익일 ${formatTime(endHour)}` : formatTime(endHour)}까지\n${count}번의 말씀 알림을 받아요`}
          </AppText>
        </View>
      </View>

      <TimePickerBottomSheet
        ref={bottomSheetRef}
        initialHour={editingField === 'start' ? startHour : endHour}
        onConfirm={handleTimeConfirm}
      />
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
    borderRadius: semantics.radius['2xl'],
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
    borderRadius: semantics.radius['2xl'],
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
  counterButtonDisabled: {
    opacity: DISABLED_OPACITY,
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
    paddingVertical: semantics.spacing.xs,
  },
  timeBadge: {
    paddingHorizontal: semantics.spacing.sm,
    paddingVertical: semantics.spacing['xs'],
    borderRadius: semantics.radius.round,
  },
  descriptionText: {
    textAlign: 'center',
    marginTop: semantics.spacing.md,
  },
});
