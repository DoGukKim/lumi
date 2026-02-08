import 'react-native-reanimated';

import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { AppProviders } from '@/app-layer';
import { useThemeStore } from '@/features/theme';
import { useSemanticColor, useWidgetSync } from '@/shared/hooks';
import { Logger } from '@/shared/utils';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

function DefaultLayout() {
  const { updateWidgetText } = useWidgetSync();
  const { _hasHydrated } = useThemeStore();

  const colors = useSemanticColor();
  const modalOptions = getModalScreenOptions(colors);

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

        <Stack.Screen name="profile" options={modalOptions} />
        <Stack.Screen name="verse-detail/[id]" options={modalOptions} />
        <Stack.Screen name="verse-share/index" options={modalOptions} />
        <Stack.Screen name="category-selection" options={modalOptions} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

function getModalScreenOptions(colors: ReturnType<typeof useSemanticColor>) {
  return {
    presentation: 'modal' as const,
    headerShown: Platform.OS === 'ios',
    headerTransparent: Platform.OS === 'ios',
    headerTitle: '',
    headerLeft: () => (
      <Pressable onPress={() => router.back()} style={styles.closeButton}>
        <Ionicons name="close" size={24} color={colors.text.primary} />
      </Pressable>
    ),
    animation: Platform.OS === 'android' ? ('slide_from_bottom' as const) : ('default' as const),
  };
}

export default function RootLayout() {
  return (
    <AppProviders>
      <DefaultLayout />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  closeButton: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
