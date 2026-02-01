import 'react-native-reanimated';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProviders } from '@/app-layer';
import { usePushNotifications } from '@/features/notification';
import { useWidgetSync } from '@/shared/hooks/use-widget-sync';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

function DefaultLayout() {
  const { expoPushToken } = usePushNotifications();
  const { updateWidgetText } = useWidgetSync();

  useEffect(() => {
    updateWidgetText('두려워 말라');

    // Hide splash screen when the navigation layout is mounted (meaning providers are ready)
    SplashScreen.hideAsync();
  }, [updateWidgetText]);

  // 개발 중 토큰 확인용 (프로덕션에서는 제거)
  if (__DEV__ && expoPushToken) {
    console.log('Push Token:', expoPushToken);
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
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
