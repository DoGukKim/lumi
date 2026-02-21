import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { semantics, useScreenLayout, useSemanticColor } from '@/shared';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui';

import { BenefitsList } from './BenefitsList';
import { PaywallFooter } from './PaywallFooter';
import { PaywallHero } from './PaywallHero';
import { PriceSection } from './PriceSection';

export function PaywallScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout({ headerOffset: 0 });

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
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
        contentContainerStyle={[styles.content, { paddingTop, paddingBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <PaywallHero />
        <BenefitsList />
        <PriceSection />
        <PaywallFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: semantics.spacing.md,
  },
});
