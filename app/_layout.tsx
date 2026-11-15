import 'react-native-reanimated';

import * as Sentry from '@sentry/react-native';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Clock, SquarePen, Trash2, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { AppProviders } from '@/application';
import { useChatStore } from '@/features/chat-ai';
import { useThemeStore } from '@/features/toggle-theme';
import { useStreakStore } from '@/features/track-streak';
import { semantics, useSemanticColor } from '@/shared/config';
import { Logger } from '@/shared/lib';
import { HeaderButton } from '@/shared/ui';

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  enabled: !__DEV__,
  environment: __DEV__ ? 'development' : 'production',
  ignoreErrors: [
    // --- 1. 유저가 기존에 추가한 네트워크 통신 잡음 ---
    'Network request failed',
    'Failed to fetch',
    'Load failed',
    'NetworkError',
    'AbortError',
    'timeout',
    /ECONNABORTED/,
    /ETIMEDOUT/,
    /ENOTFOUND/,
    /ECONNREFUSED/,
    /ECONNRESET/,

    // --- 2. 사용자 의도적 행동 (취소) ---
    'User cancelled',
    'The user aborted a request',

    // --- 3. 이미지 피드백: Non-Error 노이즈 ---
    'Non-Error promise rejection captured',
    'Non-Error exception captured',

    // --- 4. 이미지 피드백: iOS 특유 환경 에러 ---
    'The Internet connection appears to be offline',
    "The operation couldn't be completed",
    /^(The request was )?cancelled$/i,

    // --- 5. 이미지 피드백: Android 특유 네트워크 연결 강제 종료 ---
    'Software caused connection abort',

    // --- 6. 이미지 피드백: React Native 브릿지/UI 노이즈 ---
    'Object Not Found Matching Id',
    'Java bridge is not connected',
  ],
});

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
      <HeaderButton onPress={() => router.dismiss()} icon={<X size={24} color={closeColor} />} />
    ),
  } as const;
}

function DefaultLayout() {
  const { isHydrated } = useThemeStore();
  const prepareNewRoom = useChatStore((s) => s.prepareNewRoom);
  const deleteAllRooms = useChatStore((s) => s.deleteAllRooms);
  useStreakStore();

  const colors = useSemanticColor();

  useEffect(() => {
    if (isHydrated) {
      SplashScreen.hide();
      return;
    }

    const timeout = setTimeout(() => {
      Logger.warn('Hydration took too long, forcing splash hide.');
      SplashScreen.hide();
    }, 4000);

    return () => clearTimeout(timeout);
  }, [isHydrated]);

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
          name="verse-category"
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
          options={{
            presentation: 'pageSheet',
            animation: 'default',
            ...iosModalHeader(colors.text.primary),
            headerRight: () => (
              <View style={styles.headerActionsRow}>
                <HeaderButton
                  onPress={() => {
                    Alert.alert('모든 채팅 삭제', '모든 대화 기록을 삭제할까요?', [
                      { text: '취소', style: 'cancel' },
                      { text: '삭제', style: 'destructive', onPress: deleteAllRooms },
                    ]);
                  }}
                  icon={<Trash2 size={24} color={colors.text.primary} />}
                />
                <HeaderButton
                  onPress={() => {
                    prepareNewRoom();
                    router.dismiss();
                  }}
                  icon={<SquarePen size={24} color={colors.text.primary} />}
                />
              </View>
            ),
          }}
        />
        <Stack.Screen
          name="ai-chat-feedback"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary),
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary),
          }}
        />
        <Stack.Screen
          name="subscription-success"
          options={{
            ...MODAL_BASE,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="storage-explorer"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary),
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

function RootLayout() {
  return (
    <AppProviders>
      <DefaultLayout />
    </AppProviders>
  );
}

export default Sentry.wrap(RootLayout);

const styles = StyleSheet.create({
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.xs,
  },
});
