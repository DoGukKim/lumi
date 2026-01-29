import 'react-native-reanimated';

import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { QueryProvider } from '@/app-layer/providers';
import {
  ThemeProvider as AppThemeProvider,
  useThemeContext,
} from '@/app-layer/providers/ThemeProvider';
import { usePushNotifications } from '@/features/notification';
import { ErrorBoundary } from '@/shared/ui/error-boundary/ErrorBoundary';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const { theme } = useThemeContext();
  const { expoPushToken } = usePushNotifications();

  // 개발 중 토큰 확인용 (프로덕션에서는 제거)
  if (__DEV__ && expoPushToken) {
    console.log('Push Token:', expoPushToken);
  }

  return (
    <ThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
    // Ensure the path matches your actual file structure
    Pretendard: require('../assets/fonts/PretendardVariable.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <QueryProvider>
        <AppThemeProvider>
          <RootLayoutNav />
        </AppThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
