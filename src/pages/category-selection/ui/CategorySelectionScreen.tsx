import React, { Suspense } from 'react';
import { View } from 'react-native';

import { useSemanticColor } from '@/shared';
import { AndroidBackButton, Loading } from '@/shared/ui';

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
