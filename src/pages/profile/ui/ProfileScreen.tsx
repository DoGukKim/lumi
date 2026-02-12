import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { StreakBoard } from '@/features/streak';
import { logoV3_300 } from '@/shared/assets';
import { semantics } from '@/shared/config';
import {
  IS_ANDROID,
  useFloatingAnimation,
  useScreenPadding,
  useSemanticColor,
} from '@/shared/hooks';
import { AndroidBackButton } from '@/shared/ui';

import { MenuGroup } from './MenuGroup';
import { PROFILE_MENU_GROUPS } from './profileMenuConfig';

export function ProfileScreen() {
  const colors = useSemanticColor();
  const { paddingTop, insets } = useScreenPadding({ headerOffset: -10, topFallback: 80 });
  const paddingBottom = IS_ANDROID ? insets.bottom + 20 : insets.bottom;
  const { floatingStyle } = useFloatingAnimation();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton variant="close" />

      <ScrollView
        contentContainerStyle={[styles.contentContainer, { paddingTop, paddingBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.logoContainer, { marginTop: semantics.spacing['sm'] }]}>
          <Animated.View style={floatingStyle}>
            <Image source={logoV3_300} style={styles.logo} contentFit="contain" />
          </Animated.View>
        </View>

        <StreakBoard />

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
