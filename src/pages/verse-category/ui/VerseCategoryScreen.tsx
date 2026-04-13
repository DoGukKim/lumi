import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { Suspense } from 'react';
import { View } from 'react-native';

import { AndroidHeaderButton, AndroidModalHeader, Loading, useSemanticColor } from '@/shared';

import { VerseCategoryList } from './VerseCategoryList';

export function VerseCategoryScreen() {
  const colors = useSemanticColor();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg.base,
      }}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <Suspense fallback={<Loading fullScreen size="large" />}>
        <VerseCategoryList />
      </Suspense>
    </View>
  );
}
