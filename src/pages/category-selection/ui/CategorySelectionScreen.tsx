import React, { Suspense } from 'react';
import { View } from 'react-native';

import { AndroidBackButton, Loading, useSemanticColor } from '@/shared';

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
      <Suspense fallback={<Loading fullScreen size="large" />}>
        <CategoryList />
      </Suspense>

      <AndroidBackButton variant="close" />
    </View>
  );
}
