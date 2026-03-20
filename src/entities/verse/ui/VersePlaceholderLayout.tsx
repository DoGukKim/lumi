import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, semantics } from '@/shared';

interface VersePlaceholderLayoutProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  footer?: ReactNode;
  variant?: 'default' | 'withFooter';
}

export function VersePlaceholderLayout({
  icon,
  title,
  subtitle,
  footer,
  variant = 'default',
}: VersePlaceholderLayoutProps) {
  return (
    <View style={variant === 'withFooter' ? styles.containerWithFooter : styles.containerDefault}>
      {icon}
      <View style={styles.textContainer}>
        <AppText typography="titleSmall" colorToken="secondary">
          {title}
        </AppText>
        <AppText typography="captionSmall" colorToken="secondary" style={styles.centeredText}>
          {subtitle}
        </AppText>
      </View>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  containerDefault: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  containerWithFooter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing.sm,
    paddingHorizontal: semantics.spacing.lg,
  },
  textContainer: {
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  centeredText: {
    textAlign: 'center',
  },
});
