import { ShieldAlert } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

export function ReportedMessage() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.secondary.main }]}>
      <ShieldAlert size={18} color={colors.secondary.onSecondary} />
      <AppText typography="body2" style={{ color: colors.secondary.onSecondary }}>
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
