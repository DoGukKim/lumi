import 'react-native-reanimated';

import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Clock, SquarePen, Trash2, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Alert, Platform, View } from 'react-native';

import { AppProviders } from '@/app-layer';
import { useChatStore } from '@/features/ai-chat';
import { useStreakStore } from '@/features/streak-tracking';
import { useThemeStore } from '@/features/theme-toggle';
import { HeaderButton, Logger, useSemanticColor, useWidgetSync } from '@/shared';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

const MODAL_BASE = {
  presentation: 'modal',
  animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
} as const;

function iosModalHeader(closeColor: string, onClose: () => void) {
  if (Platform.OS !== 'ios') return { headerShown: false } as const;

  return {
    headerShown: true,
    headerTransparent: true,
    headerTitle: '',
    headerLeft: () => <HeaderButton onPress={onClose} icon={<X size={24} color={closeColor} />} />,
  } as const;
}

function DefaultLayout() {
  const { updateWidgetText } = useWidgetSync();
  const { _hasHydrated } = useThemeStore();
  const prepareNewRoom = useChatStore((s) => s.prepareNewRoom);
  const deleteAllRooms = useChatStore((s) => s.deleteAllRooms);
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
          options={{ ...MODAL_BASE, ...iosModalHeader(colors.text.primary, () => router.back()) }}
        />
        <Stack.Screen
          name="category-selection"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary, () => router.back()),
          }}
        />
        <Stack.Screen
          name="ai-chat"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary, () => router.back()),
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
            ...iosModalHeader(colors.text.primary, () => router.back()),
            headerRight: () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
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
                    router.back();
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
            ...iosModalHeader(colors.text.primary, () => router.back()),
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            ...iosModalHeader(colors.text.primary, () => router.back()),
          }}
        />
        <Stack.Screen
          name="storage-explorer"
          options={{
            ...MODAL_BASE,
            ...iosModalHeader(colors.text.primary, () => router.back()),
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
