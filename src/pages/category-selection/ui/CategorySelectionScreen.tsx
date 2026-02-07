import React, { Suspense } from 'react';
import { View } from 'react-native';

import { useSemanticColor } from '@/shared';
import { Loading } from '@/shared/ui';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  const colors = useSemanticColor();
  const backgroundColor = colors.bg.base;

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <Suspense fallback={<Loading fullScreen size="large" />}>
        <CategoryList />
      </Suspense>
    </View>
  );
}
