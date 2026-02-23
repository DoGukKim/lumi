import { type Href } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PAYWALL_COPY, useRestorePurchases } from '@/features/subscription';
import { AppText, semantics, useAppNavigation } from '@/shared';

export function PaywallFooter() {
  const router = useAppNavigation();
  const { restore, loading } = useRestorePurchases();

  return (
    <View style={styles.container}>
      <View style={styles.links}>
        <Pressable onPress={restore} disabled={loading}>
          <AppText typography="caption" colorToken="muted">
            {loading ? '복원 중...' : PAYWALL_COPY.restorePurchases}
          </AppText>
        </Pressable>
        <AppText typography="caption" colorToken="disabled">
          ·
        </AppText>
        <Pressable onPress={() => router.push('/legal/terms' as Href)}>
          <AppText typography="caption" colorToken="muted">
            {PAYWALL_COPY.terms}
          </AppText>
        </Pressable>
        <AppText typography="caption" colorToken="disabled">
          ·
        </AppText>
        <Pressable onPress={() => router.push('/legal/privacy' as Href)}>
          <AppText typography="caption" colorToken="muted">
            {PAYWALL_COPY.privacy}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: semantics.spacing.xl,
    paddingBottom: semantics.spacing.xl,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing.sm,
  },
});
