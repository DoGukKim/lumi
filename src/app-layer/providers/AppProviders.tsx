import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import * as Updates from 'expo-updates';
import React, { useEffect } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import {
  useAnonymousAuth,
  useNotificationSettingsStore,
  usePushNotifications,
  useRevenueCatInit,
  useSubscription,
} from '@/features';
import {
  AppText,
  Button,
  ErrorBoundary,
  Loading,
  Logger,
  ToastProvider,
  useColorScheme,
  useSemanticColor,
} from '@/shared';

import { DatabaseProvider } from './DatabaseProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

function AuthErrorScreen({ onRetry }: { onRetry: () => void }) {
  const colors = useSemanticColor();

  return (
    <View style={[authErrorStyles.container, { backgroundColor: colors.bg.base }]}>
      <AppText typography="bodyLarge" style={authErrorStyles.message}>
        {'연결에 실패했습니다.\n네트워크를 확인하고 다시 시도해 주세요.'}
      </AppText>
      <Button onPress={onRetry} size="medium">
        <AppText typography="labelLarge" style={{ color: colors.primary.onPrimary }}>
          다시 시도
        </AppText>
      </Button>
    </View>
  );
}

const authErrorStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
  },
});

const navigationWrapperStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

const FREE_MAX_NOTIFICATION_COUNT = 3;

function AppInit({ children }: { children: React.ReactNode }) {
  const { isAuthReady, authError, retryAuth } = useAnonymousAuth();
  useRevenueCatInit();
  usePushNotifications();

  // Downgrade guard: clamp notification count for non-premium users
  const { status: subscriptionStatus, isPremium } = useSubscription();
  const notifCount = useNotificationSettingsStore((s) => s.count);
  const setNotifCount = useNotificationSettingsStore((s) => s.setCount);

  useEffect(() => {
    if (
      subscriptionStatus !== 'unknown' &&
      !isPremium &&
      notifCount > FREE_MAX_NOTIFICATION_COUNT
    ) {
      setNotifCount(FREE_MAX_NOTIFICATION_COUNT);
    }
  }, [subscriptionStatus, isPremium, notifCount, setNotifCount]);

  useEffect(() => {
    if (authError === 'auth') {
      Alert.alert(
        '접속 오류',
        '서버 문제로 접속할 수 없습니다.\n잠시 후 다시 시도해 주세요.',
        [
          {
            text: '확인',
            onPress: async () => {
              if (__DEV__) {
                Logger.warn('[Auth] 인증 실패 — 앱을 수동으로 재시작해 주세요.');
                return;
              }
              await Updates.reloadAsync();
            },
          },
        ],
        { cancelable: false },
      );
    }
  }, [authError]);

  if (!isAuthReady || authError === 'auth') {
    return <Loading fullScreen accessibilityLabel="인증 초기화 중" />;
  }

  if (authError === 'network') {
    return <AuthErrorScreen onRetry={retryAuth} />;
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
