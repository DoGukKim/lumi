import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ErrorBoundary, ToastProvider, useColorScheme } from '@/shared';

import { useAnonymousAuth, useRevenueCatInit } from '../hooks';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

function AuthGate({ children }: { children: React.ReactNode }) {
  useAnonymousAuth();
  useRevenueCatInit();
  return <>{children}</>;
}

function NavigationThemeWrapper({ children }: { children: React.ReactNode }) {
  const theme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <NavigationThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
          <ToastProvider>{children}</ToastProvider>
        </NavigationThemeProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AppThemeProvider>
          <AuthGate>
            <NavigationThemeWrapper>{children}</NavigationThemeWrapper>
          </AuthGate>
        </AppThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
