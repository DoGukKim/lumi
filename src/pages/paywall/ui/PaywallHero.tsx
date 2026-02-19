import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { PAYWALL_COPY } from '@/features/subscription';
import { logoV2_200, semantics, useSemanticColor } from '@/shared';
import { AppText } from '@/shared/ui';

export function PaywallHero() {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Image source={logoV2_200} style={styles.logo} resizeMode="contain" />
      <AppText typography="h2" style={{ color: colors.primary.main }}>
        {PAYWALL_COPY.heroTitle}
      </AppText>
      <AppText typography="body1" colorToken="secondary" style={styles.subtitle}>
        {PAYWALL_COPY.heroSubtitle}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: semantics.spacing.xl,
    gap: semantics.spacing.sm,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: semantics.spacing.sm,
  },
  subtitle: {
    textAlign: 'center',
  },
});
