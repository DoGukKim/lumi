import React, { Suspense } from 'react';
import { View } from 'react-native';

import { Loading } from '@/shared/ui';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  return (
    <View style={{ flex: 1 }}>
      <Suspense fallback={<Loading fullScreen size="large" />}>
        <CategoryList />
      </Suspense>
    </View>
  );
}
