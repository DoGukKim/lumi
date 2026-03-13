import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AndroidHeaderButton, AndroidModalHeader, semantics, useSemanticColor } from '@/shared';

export function PaywallScreen() {
  const colors = useSemanticColor();
  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: semantics.spacing.md,
  },
});
