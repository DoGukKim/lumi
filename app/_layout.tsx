import 'react-native-reanimated';

import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Clock } from 'lucide-react-native';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { AppProviders } from '@/app-layer';
import { useStreakStore } from '@/features/streak';
import { useThemeStore } from '@/features/theme';
import { HeaderButton, Logger, useSemanticColor, useWidgetSync } from '@/shared';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

const MODAL_BASE = {
  presentation: 'modal',
  animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
} as const;

function iosModalHeader(closeColor: string) {
  if (Platform.OS !== 'ios') return { headerShown: false } as const;

  return {
    headerShown: true,
    headerTransparent: true,
    headerTitle: '',
    headerLeft: () => (
      <HeaderButton
        onPress={() => router.back()}
        icon={<Ionicons name="close" size={24} color={closeColor} />}
      />
    ),
  } as const;
}

function DefaultLayout() {
  const { updateWidgetText } = useWidgetSync();
  const { _hasHydrated } = useThemeStore();
  useStreakStore();

  const colors = useSemanticColor();

  useEffect(() => {
    updateWidgetText('두려워 말라');
  }, [updateWidgetText]);

  useEffect(() => {
    if (_hasHydrated) {
      SplashScreen.hideAsync();
      return;
    }

    const timeout = setTimeout(() => {
      Logger.warn('Hydration took too long, forcing splash hide.');
      SplashScreen.hideAsync();
    }, 4000);

    return () => clearTimeout(timeout);
  }, [_hasHydrated]);

  return (
    <>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.bg.base },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ ...MODAL_BASE, headerShown: false }} />
        <Stack.Screen
          name="verse-detail"
          options={{ ...MODAL_BASE, ...iosModalHeader(colors.text.primary) }}
        />
        <Stack.Screen
          name="share-verse"
          options={{ ...MODAL_BASE, ...iosModalHeader(colors.text.primary) }}
        />
        <Stack.Screen
          name="category-selection"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary),
          }}
        />
        <Stack.Screen
          name="ai-chat"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary),
            headerRight: () => (
              <HeaderButton
                onPress={() => router.push('/ai-chat-history')}
                icon={<Clock size={24} color={colors.text.primary} />}
              />
            ),
          }}
        />
        <Stack.Screen
          name="ai-chat-history"
          options={{ ...MODAL_BASE, ...iosModalHeader(colors.text.primary) }}
        />
        <Stack.Screen
          name="paywall"
          options={{ ...MODAL_BASE, ...iosModalHeader(colors.text.primary) }}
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
