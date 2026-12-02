import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

interface VerseEmptyLayoutProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
}

export function VerseEmptyLayout({ icon, title, subtitle }: VerseEmptyLayoutProps) {
  return (
    <View style={styles.container}>
      {icon}
      <View style={styles.textContainer}>
        <AppText typography="subtitle2" colorToken="secondary">
          {title}
        </AppText>
        <AppText typography="caption2" colorToken="secondary" style={styles.centeredText}>
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  textContainer: {
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  centeredText: {
    textAlign: 'center',
  },
});
