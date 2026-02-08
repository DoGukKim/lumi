import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { Suspense } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme, useHaptic, useSemanticColor } from '@/shared';
import { primitives } from '@/shared/config/tokens/primitives';
import { Loading } from '@/shared/ui';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  const colors = useSemanticColor();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isAndroid = Platform.OS === 'android';
  const headerHeight = isAndroid ? 56 : 60; // Approximate or exact
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const haptic = useHaptic();

  const closeButtonBg = isDark ? primitives.color.gray[700] : primitives.color.base.white;
  const closeIconColor = isDark ? primitives.color.base.white : primitives.color.slate[700];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
      <Suspense fallback={<Loading fullScreen size="large" />}>
        <CategoryList contentContainerStyle={{ paddingTop: headerHeight + (isAndroid ? 0 : 0) }} />
      </Suspense>

      {isAndroid ? (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
          <View
            style={{
              paddingTop: insets.top,
              height: 56 + insets.top,
              paddingHorizontal: 16,
              justifyContent: 'center',
            }}
          >
            <Pressable
              onPress={() => {
                haptic('light');
                router.back();
              }}
              hitSlop={10}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 9999,
                  backgroundColor: closeButtonBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 1px rgba(0, 0, 0, 0.06)',
                }}
              >
                <Ionicons name="close" size={24} color={closeIconColor} />
              </View>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
