import { Image } from 'expo-image';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { PaywallBanner } from '@/features/subscribe';
import { StreakBoard } from '@/features/track-streak';
import { logoProfile } from '@/shared/assets';
import { semantics, useSemanticColor } from '@/shared/config';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';

import { MenuGroup } from './MenuGroup';
import { PROFILE_MENU_GROUPS } from './profileMenuConfig';

export function ProfileScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout();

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
        <View style={styles.logoContainer}>
          <Image source={logoProfile} style={styles.logo} contentFit="contain" />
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
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
    gap: semantics.spacing.sm,
  },
  logoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: '56%',
    aspectRatio: 1,
  },
});
