import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { PAYWALL_COPY } from '@/features/subscription';
import { semantics, useSemanticColor } from '@/shared';
import { AppText } from '@/shared/ui';

export function BenefitsList() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.surface }]}>
      {PAYWALL_COPY.benefits.map((benefit, index) => (
        <View key={benefit.title}>
          <View style={styles.benefitRow}>
            <Ionicons
              name={benefit.icon}
              size={22}
              color={colors.primary.main}
              style={styles.icon}
            />
            <View style={styles.textContainer}>
              <AppText typography="bodyBold" colorToken="primary">
                {benefit.title}
              </AppText>
              <AppText typography="body2" colorToken="secondary">
                {benefit.description}
              </AppText>
            </View>
          </View>
          {index < PAYWALL_COPY.benefits.length - 1 && (
            <View style={[styles.separator, { backgroundColor: colors.text.disabled }]} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: semantics.radius.lg,
    padding: semantics.spacing.md,
    marginTop: semantics.spacing.xl,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: semantics.spacing.sm,
  },
  icon: {
    marginRight: semantics.spacing.sm,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    opacity: 0.3,
  },
});
