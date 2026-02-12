import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';

/** Fixed card background color (unchanged by light/dark mode) */
const CARD_BG = '#3A3A3C';

interface WidgetCardProps {
  /** Slot for verse text or any content to display inside the widget card */
  children?: React.ReactNode;
}

export function WidgetCard({ children }: WidgetCardProps) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD_BG,
    borderRadius: semantics.radius.lg,
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: semantics.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
});
