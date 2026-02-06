import 'react-native-reanimated';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProviders } from '@/app-layer';
import { useThemeStore } from '@/features/theme';
import { useWidgetSync } from '@/shared/hooks/use-widget-sync';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

function DefaultLayout() {
  const { updateWidgetText } = useWidgetSync();
  const { _hasHydrated } = useThemeStore();

  useEffect(() => {
    updateWidgetText('두려워 말라');
  }, [updateWidgetText]);

  useEffect(() => {
    if (_hasHydrated) {
      SplashScreen.hideAsync();
    }
  }, [_hasHydrated]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      console.warn('Hydration took too long, forcing splash hide.');
      SplashScreen.hideAsync();
    }, 3000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen
          name="category-selection"
          options={{
            presentation: 'modal',
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <DefaultLayout />
    </AppProviders>
  );
}
