import React, { Suspense } from 'react';
import { Text, View } from 'react-native';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  return (
    <View>
      <Suspense fallback={<Text>no categories found</Text>}>
        <CategoryList />
      </Suspense>
    </View>
  );
}
