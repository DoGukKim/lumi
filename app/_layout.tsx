import 'react-native-reanimated';

import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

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
      return;
    }

    const timeout = setTimeout(() => {
      console.warn('Hydration took too long, forcing splash hide.');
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

        <Stack.Screen name="profile" options={{ headerShown: false }} />

        <Stack.Screen
          name="category-selection"
          options={{
            presentation: 'modal',
            headerShown: Platform.OS === 'ios',
            headerTransparent: Platform.OS === 'ios',
            headerTitle: '',
            headerLeft: () => (
              <Pressable onPress={() => router.back()} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </Pressable>
            ),
            animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
          }}
        />

        <Stack.Screen
          name="share-verse"
          options={{
            presentation: 'modal',
            headerShown: Platform.OS === 'ios',
            headerTransparent: Platform.OS === 'ios',
            headerTitle: '',
            headerLeft: () => (
              <Pressable onPress={() => router.back()} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </Pressable>
            ),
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

const styles = StyleSheet.create({
  closeButton: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
