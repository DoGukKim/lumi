import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { Suspense } from 'react';
import { View } from 'react-native';

import { Loading, useSemanticColor } from '@/shared';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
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
        <CategoryList />
      </Suspense>
    </View>
  );
}
