import { BellPlus, LockOpen, type LucideIcon, MessageCirclePlus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { PAYWALL_BENEFITS } from './benefitConstants';
import { BenefitItem } from './BenefitItem';

const BENEFIT_ICON_MAP: Record<string, LucideIcon> = {
  'message-circle-plus': MessageCirclePlus,
  'bell-plus': BellPlus,
  'lock-open': LockOpen,
};

export function BenefitList() {
  return (
    <>
      <View style={styles.header}>
        <AppText typography="title3">구독하면 이런 점이 달라져요</AppText>
      </View>
      <View style={styles.container}>
        {PAYWALL_BENEFITS.map(function (benefit) {
          const IconComponent = BENEFIT_ICON_MAP[benefit.icon];
          if (IconComponent == null) return null;

          return (
            <BenefitItem
              key={benefit.icon}
              icon={IconComponent}
              title={benefit.title}
              description={benefit.description}
              popover={'popover' in benefit ? benefit.popover : undefined}
            />
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: semantics.spacing.md,
  },
  header: {
    marginBottom: semantics.spacing.sm,
  },
});
