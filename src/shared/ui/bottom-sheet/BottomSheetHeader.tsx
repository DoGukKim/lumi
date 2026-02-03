import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

interface BottomSheetHeaderProps {
  children: React.ReactNode;
}

export function BottomSheetHeader({ children }: BottomSheetHeaderProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <AppText typography="h3" style={[styles.title, { color: colors.text.primary }]}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  title: {},
});
