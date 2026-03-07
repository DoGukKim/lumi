import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import {
  useAnonymousAuth,
  useDeviceFingerprint,
  usePushNotifications,
  useRevenueCatInit,
} from '@/features';
import {
  AppText,
  Button,
  ErrorBoundary,
  Loading,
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
      <AppText typography="body1" style={authErrorStyles.message}>
        {'연결에 실패했습니다.\n네트워크를 확인하고 다시 시도해 주세요.'}
      </AppText>
      <Button onPress={onRetry} size="medium">
        <AppText typography="label" style={{ color: colors.primary.onPrimary }}>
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

function AppInit({ children }: { children: React.ReactNode }) {
  const { isAuthReady, authError, retryAuth } = useAnonymousAuth();
  useRevenueCatInit();
  useDeviceFingerprint();
  usePushNotifications();

  if (!isAuthReady) {
    return <Loading fullScreen accessibilityLabel="인증 초기화 중" />;
  }

  if (authError) {
    return <AuthErrorScreen onRetry={retryAuth} />;
  }

  return <>{children}</>;
}

function NavigationThemeWrapper({ children }: { children: React.ReactNode }) {
  const theme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
