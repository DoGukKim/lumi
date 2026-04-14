import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { useSubscriptionStore } from '@/entities/subscription';
import { useAnonymousAuth } from '@/entities/viewer';
import {
  useNotificationSettingsStore,
  usePushNotifications,
  useSubscriptionSync,
} from '@/features';
import { ErrorBoundary, Loading, ToastProvider } from '@/shared/ui';

import { configureRevenueCat } from '../init';
import { DatabaseProvider } from './DatabaseProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

const navigationWrapperStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

const FREE_MAX_NOTIFICATION_COUNT = 3;

function AppInit({ children }: { children: React.ReactNode }) {
  const configuredRef = useRef(false);
  useEffect(() => {
    if (configuredRef.current) return;
    configuredRef.current = true;
    configureRevenueCat();
  }, []);

  const { isAuthReady } = useAnonymousAuth();
  useSubscriptionSync();
  usePushNotifications();

  // Downgrade guard: clamp notification count for non-premium users
  const subscriptionStatus = useSubscriptionStore((s) => s.status);
  const isPremium = subscriptionStatus === 'active';
  const notifCount = useNotificationSettingsStore((s) => s.count);
  const setNotifCount = useNotificationSettingsStore((s) => s.setCount);

  useEffect(() => {
    if (subscriptionStatus !== null && !isPremium && notifCount > FREE_MAX_NOTIFICATION_COUNT) {
      setNotifCount(FREE_MAX_NOTIFICATION_COUNT);
    }
  }, [subscriptionStatus, isPremium, notifCount, setNotifCount]);

  if (!isAuthReady) {
    return <Loading fullScreen accessibilityLabel="인증 초기화 중" />;
  }

  return <>{children}</>;
}

function NavigationThemeWrapper({ children }: { children: React.ReactNode }) {
  const theme = useColorScheme();

  return (
    <GestureHandlerRootView style={navigationWrapperStyles.root}>
      <KeyboardProvider>
        <BottomSheetModalProvider>
          <NavigationThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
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
