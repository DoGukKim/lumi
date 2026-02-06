import React, { Suspense } from 'react';
import { View } from 'react-native';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  return (
    <View>
      <Suspense fallback={'no data'}>
        <CategoryList />
      </Suspense>
    </View>
  );
}
