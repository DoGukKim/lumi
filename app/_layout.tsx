import 'react-native-reanimated';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { AppProviders } from '@/app-layer';
import { useThemeStore } from '@/features/theme';
import { useSemanticColor } from '@/shared/hooks';
import { useWidgetSync } from '@/shared/hooks/use-widget-sync';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

function DefaultLayout() {
  const { updateWidgetText } = useWidgetSync();
  const { _hasHydrated } = useThemeStore();

  const colors = useSemanticColor();

  useEffect(() => {
    updateWidgetText('두려워 말라');
  }, [updateWidgetText]);

  useEffect(() => {
    if (_hasHydrated) {
      SplashScreen.hideAsync();
      SystemUI.setBackgroundColorAsync(colors.bg.base);
      return;
    }

    const timeout = setTimeout(() => {
      console.warn('Hydration took too long, forcing splash hide.');
      SplashScreen.hideAsync();
      SystemUI.setBackgroundColorAsync(colors.bg.base);
    }, 4000);

    return () => clearTimeout(timeout);
  }, [_hasHydrated, colors.bg.base]);

  return (
    <>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.bg.base },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen
          name="category-selection"
          options={{
            presentation: 'modal',
            headerShown: false,
            animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
          }}
        />
        <Stack.Screen
          name="share-verse"
          options={{
            presentation: 'modal',
            headerShown: false,
            animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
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
