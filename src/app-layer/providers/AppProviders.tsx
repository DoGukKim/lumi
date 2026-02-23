import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { ErrorBoundary, Loading, ToastProvider, useColorScheme } from '@/shared';

import { useAnonymousAuth, useDeviceFingerprint, useRevenueCatInit } from '../hooks';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

function AppInit({ children }: { children: React.ReactNode }) {
  const { isAuthReady } = useAnonymousAuth();
  useRevenueCatInit();
  useDeviceFingerprint();

  if (!isAuthReady) {
    return <Loading fullScreen accessibilityLabel="인증 초기화 중" />;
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
        <AppThemeProvider>
          <AppInit>
            <NavigationThemeWrapper>{children}</NavigationThemeWrapper>
          </AppInit>
        </AppThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
