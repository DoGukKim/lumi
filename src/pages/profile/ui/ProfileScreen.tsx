import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingActionButton } from '@/shared';
import { logoV3_300 } from '@/shared/assets';
import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';

import { MenuGroup } from './MenuGroup';
import { PROFILE_MENU_GROUPS } from './profileMenuConfig';

export function ProfileScreen() {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const paddingTop = headerHeight > 0 ? headerHeight - 10 : insets.top + 70;
  const isAndroid = Platform.OS === 'android';

  const floatY = useSharedValue(0);
  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(-7, {
        duration: 1300,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [floatY]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      {isAndroid && (
        <FloatingActionButton
          icon={(color) => <Ionicons name="close" size={24} color={color} />}
          onPress={() => router.back()}
          size={46}
          positionStyle={{ position: 'absolute', top: insets.top + 20, left: 20, zIndex: 10 }}
        />
      )}

      <ScrollView
        style={{ paddingTop }}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: isAndroid ? insets.bottom + 40 : insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.logoContainer, { marginTop: semantics.spacing['sm'] }]}>
          <Animated.View style={floatingStyle}>
            <Image source={logoV3_300} style={styles.logo} contentFit="contain" />
          </Animated.View>
        </View>

        {PROFILE_MENU_GROUPS.map((group) => (
          <MenuGroup key={group.id} group={group} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    gap: semantics.spacing.md,
  },
  logoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: '48%',
    maxWidth: 110,
    aspectRatio: 1,
  },
});
