import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { subscriptionQueries } from '@/entities/subscription';
import { useAnonymousAuth } from '@/entities/viewer';
import {
  useNotificationSettingsStore,
  usePushNotifications,
} from '@/features/configure-notifications';
import { useSubscriptionSync } from '@/features/subscribe';
import { useAppColorScheme } from '@/shared/config';
import { ErrorBoundary } from '@/shared/ui/error-boundary';
import { Loading } from '@/shared/ui/loading';
import { ToastProvider } from '@/shared/ui/toast';

import { configureRevenueCat, prefetchDeviceFingerprint } from '../init';
import { DatabaseProvider } from './DatabaseProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

const navigationWrapperStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

const FREE_MAX_NOTIFICATION_COUNT = 3;

// Purchases API(getCustomerInfo 등)는 configure 이후에만 호출 가능 — 구독 쿼리가 마운트되기 전에 구성한다
configureRevenueCat();
// 채팅 진입 시 기다리지 않도록 미리 획득 (비차단, 인증과 무관)
prefetchDeviceFingerprint();

function AppInit({ children }: { children: React.ReactNode }) {
  const { isAuthReady, userId } = useAnonymousAuth();
  useSubscriptionSync(userId);
  usePushNotifications();

  // 다운그레이드 가드: 무료로 확인된 사용자의 알림 횟수를 무료 상한으로 되돌린다 (확인 전·조회 실패 시 보류)
  const { data: subscriptionStatus } = subscriptionQueries.useSubscriptionStatus();
  const notifCount = useNotificationSettingsStore((s) => s.count);
  const setNotifCount = useNotificationSettingsStore((s) => s.setCount);

  useEffect(() => {
    if (
      subscriptionStatus !== undefined &&
      subscriptionStatus !== 'active' &&
      notifCount > FREE_MAX_NOTIFICATION_COUNT
    ) {
      setNotifCount(FREE_MAX_NOTIFICATION_COUNT);
    }
  }, [subscriptionStatus, notifCount, setNotifCount]);

  if (!isAuthReady) {
    return <Loading fullScreen accessibilityLabel="인증 초기화 중" />;
  }

  return <>{children}</>;
}

function NavigationThemeWrapper({ children }: { children: React.ReactNode }) {
  const colorScheme = useAppColorScheme();

  return (
    <GestureHandlerRootView style={navigationWrapperStyles.root}>
      <KeyboardProvider>
        <BottomSheetModalProvider>
          <NavigationThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <ToastProvider>{children}</ToastProvider>
          </NavigationThemeProvider>
        </BottomSheetModalProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <DatabaseProvider>
          <AppThemeProvider>
            <AppInit>
              <NavigationThemeWrapper>{children}</NavigationThemeWrapper>
            </AppInit>
          </AppThemeProvider>
        </DatabaseProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
