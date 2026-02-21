import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AndroidBackButton, semantics, useScreenLayout, useSemanticColor } from '@/shared';

import { BenefitsList } from './BenefitsList';
import { PaywallFooter } from './PaywallFooter';
import { PaywallHero } from './PaywallHero';
import { PriceSection } from './PriceSection';

export function PaywallScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout({ headerOffset: 0, topFallback: 80 });

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton variant="close" />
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
