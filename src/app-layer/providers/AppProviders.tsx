import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColorScheme } from '@/shared/hooks';
import { ErrorBoundary } from '@/shared/ui';

import { QueryProvider } from './QueryProvider';
import { ThemeProvider as AppThemeProvider } from './ThemeProvider';

function NavigationThemeWrapper({ children }: { children: React.ReactNode }) {
  const theme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <NavigationThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
          {children}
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
          <NavigationThemeWrapper>{children}</NavigationThemeWrapper>
        </AppThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
