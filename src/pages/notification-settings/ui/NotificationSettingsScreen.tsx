import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ArrowLeft, Minus, Plus } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';

import { useIsPremium } from '@/entities/subscription';
import {
  registerForPushNotificationsAsync,
  useNotificationSettingsStore,
} from '@/features/configure-notifications';
import { DISABLED_OPACITY, HIT_SLOP_SM, semantics, useSemanticColor } from '@/shared/config';
import { generateHapticFeedback, IS_ANDROID } from '@/shared/lib/device';
import { Logger } from '@/shared/lib/logger';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';
import { type BottomSheetRef } from '@/shared/ui/bottom-sheet';
import { Switch } from '@/shared/ui/switch';
import { TimePickerBottomSheet } from '@/shared/ui/time-picker-bottom-sheet';
import { useToast } from '@/shared/ui/toast';

const MIN_COUNT = 1;
const FREE_MAX_COUNT = 3;
const PREMIUM_MAX_COUNT = 10;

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
  timeBadgeTextColor: string;
}

function TimePickerRow({
  label,
  hour,
  onPress,
  timeBadgeBg,
  timeBadgeTextColor,
}: TimePickerRowProps) {
  return (
    <View style={styles.timeRow}>
      <AppText typography="subtitle2">{label}</AppText>
      <Pressable onPress={onPress} style={[styles.timeBadge, { backgroundColor: timeBadgeBg }]}>
        <AppText typography="label" style={{ color: timeBadgeTextColor }}>
          {formatTime(hour)}
        </AppText>
      </Pressable>
    </View>
  );
}

export function NotificationSettingsScreen() {
  const isPremium = useIsPremium();
  const maxCount = isPremium ? PREMIUM_MAX_COUNT : FREE_MAX_COUNT;
  const colors = useSemanticColor();
  const toast = useToast();
  const timeBadgeBg = colors.secondary.main;
  const timeBadgeTextColor = colors.secondary.onSecondary;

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

  // 토큰 발급은 내부 재시도로 오래 걸릴 수 있어 토글 UI를 막지 않도록 백그라운드로 진행
  const registerPushTokenInBackground = useCallback(() => {
    registerForPushNotificationsAsync()
      .then((token) => {
        if (token) setPushToken(token);
      })
      .catch((err) => {
        Logger.warn('[Notification] Token registration failed:', err);
      });
  }, [setPushToken]);

  const requestPermissionAndEnable = useCallback(async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();

    if (existingStatus === 'granted') {
      setEnabled(true);
      registerPushTokenInBackground();
      return;
    }

    const { status } = await Notifications.requestPermissionsAsync();

    if (status === 'granted') {
      setEnabled(true);
      registerPushTokenInBackground();
      return;
    }

    Alert.alert('알림 권한 필요', '알림이 꺼져 있어요. 설정에서 알림을 허용해 주세요.', [
      { text: '취소', style: 'cancel' },
      { text: '설정으로 이동', onPress: () => Linking.openSettings() },
    ]);
  }, [setEnabled, registerPushTokenInBackground]);

  const handleToggle = useCallback(
    (checked: boolean) => {
      generateHapticFeedback({ type: 'select' });
      if (checked) {
        requestPermissionAndEnable().catch((err) => {
          Logger.warn('[Notification] Permission request failed:', err);
        });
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
      generateHapticFeedback({ type: 'select' });
      setCount(count - 1);
    }
  }, [count, setCount]);

  const handleIncrement = useCallback(() => {
    if (count < maxCount) {
      generateHapticFeedback({ type: 'select' });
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
              <AppText typography="subtitle2">매일 알림</AppText>
              <AppText typography="caption1" colorToken="secondary">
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
            <AppText typography="subtitle2">알림 횟수</AppText>
            <View style={styles.counter}>
              <Pressable
                onPress={handleDecrement}
                disabled={isMinCount}
                style={[
                  styles.counterButton,
                  { backgroundColor: colors.primary.main },
                  isMinCount && styles.counterButtonDisabled,
                ]}
                hitSlop={HIT_SLOP_SM}
              >
                <Minus size={18} color={colors.primary.onPrimary} strokeWidth={3} />
              </Pressable>
              <AppText typography="title2" style={styles.countText}>
                {count}회
              </AppText>
              <Pressable
                onPress={handleIncrement}
                disabled={isMaxCount}
                style={[
                  styles.counterButton,
                  { backgroundColor: colors.primary.main },
                  isMaxCount && styles.counterButtonDisabled,
                ]}
                hitSlop={HIT_SLOP_SM}
              >
                <Plus size={18} color={colors.primary.onPrimary} strokeWidth={3} />
              </Pressable>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          <TimePickerRow
            label="시작 시간"
            hour={startHour}
            onPress={() => handleOpenPicker('start')}
            timeBadgeBg={timeBadgeBg}
            timeBadgeTextColor={timeBadgeTextColor}
          />

          <View style={[styles.divider, { backgroundColor: colors.text.disabled }]} />

          <TimePickerRow
            label="종료 시간"
            hour={endHour}
            onPress={() => handleOpenPicker('end')}
            timeBadgeBg={timeBadgeBg}
            timeBadgeTextColor={timeBadgeTextColor}
          />

          <AppText typography="caption1" colorToken="secondary" style={styles.descriptionText}>
            {'매일 '}
            <AppText typography="caption1" style={styles.boldText}>
              {formatTime(startHour)}
            </AppText>
            {'부터 '}
            <AppText typography="caption1" style={styles.boldText}>
              {endHour < startHour ? `익일 ${formatTime(endHour)}` : formatTime(endHour)}
            </AppText>
            {'까지\n'}
            <AppText typography="caption1" style={styles.boldText}>
              {count}번
            </AppText>
            {'의 말씀 알림을 받아요'}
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
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
    gap: semantics.spacing.sm,
  },
  card: {
    borderRadius: semantics.radius.xl,
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: 18,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTextGroup: {
    flex: 1,
    gap: semantics.spacing['3xs'],
  },
  settingsGroup: {
    borderRadius: semantics.radius.xl,
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.lg,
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
    opacity: DISABLED_OPACITY,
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
  boldText: {
    fontWeight: '600',
  },
});
