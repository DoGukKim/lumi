import { ShieldAlert } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, primitives, semantics, useSemanticColor } from '@/shared';

export function ReportedMessage() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: primitives.color.gray[800] }]}>
      <ShieldAlert size={18} color={colors.text.inverse} />
      <AppText typography="bodyMedium" style={{ color: colors.text.inverse }}>
        신고된 답변입니다.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.xs,
    paddingVertical: semantics.spacing.sm,
    paddingHorizontal: semantics.spacing.md,
    borderRadius: semantics.radius.sm,
  },
});
