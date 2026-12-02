import { type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { BenefitPopover } from './BenefitPopover';

interface BenefitItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
  popover?: string;
}

export function BenefitItem({ icon: Icon, title, description, popover }: BenefitItemProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.row}>
      <View style={[styles.iconFrame, { backgroundColor: colors.bg.surface }]}>
        <Icon size={22} color={colors.primary.main} strokeWidth={1.8} />
      </View>

      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <AppText typography="body1" numberOfLines={1} style={styles.titleText}>
            {title}
          </AppText>

          {popover && <BenefitPopover content={popover} />}
        </View>

        <AppText typography="caption1" colorToken="secondary" numberOfLines={1}>
          {description}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.sm,
  },
  iconFrame: {
    width: 44,
    height: 44,
    borderRadius: semantics.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  titleText: {
    flexShrink: 0,
  },
});
