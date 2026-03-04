import { Image } from 'expo-image';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { StreakBoard } from '@/features/streak-tracking';
import { PaywallBanner } from '@/features/subscription';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  logoV3_300,
  semantics,
  useFloatingAnimation,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { MenuGroup } from './MenuGroup';
import { PROFILE_MENU_GROUPS } from './profileMenuConfig';

export function ProfileScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout();
  const { floatingStyle } = useFloatingAnimation();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <ScrollView
        contentContainerStyle={[styles.contentContainer, { paddingTop, paddingBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.logoContainer]}>
          <Animated.View style={floatingStyle}>
            <Image source={logoV3_300} style={styles.logo} contentFit="contain" />
          </Animated.View>
        </View>

        <PaywallBanner />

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
    gap: semantics.spacing.sm,
  },
  logoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: '50%',
    maxWidth: 110,
    aspectRatio: 1,
  },
});
