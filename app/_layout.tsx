import 'react-native-reanimated';

import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Clock, SquarePen, Trash2, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { AppProviders } from '@/application';
import { useChatStore } from '@/entities/chat';
import { useThemeStore } from '@/features/toggle-theme';
import { useStreakStore } from '@/features/track-streak';
import { semantics, useSemanticColor } from '@/shared/config';
import { Logger } from '@/shared/lib/logger';
import { HeaderButton } from '@/shared/ui/header-button';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

const MODAL_BASE = {
  presentation: 'modal',
  animation: Platform.OS === 'android' ? 'slide_from_bottom' : 'default',
} as const;

function iosModalHeader(textColor: string) {
  if (Platform.OS !== 'ios') return { headerShown: false } as const;

  return {
    headerShown: true,
    headerTransparent: true,
    headerTitle: '',
    headerTitleStyle: { color: textColor },
    headerLeft: () => (
      <HeaderButton onPress={() => router.dismiss()} icon={<X size={24} color={textColor} />} />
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

export default RootLayout;

const styles = StyleSheet.create({
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.xs,
  },
});
