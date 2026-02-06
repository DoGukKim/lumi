import React, { Suspense } from 'react';
import { StyleSheet, View } from 'react-native';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  return (
    <View style={styles.container}>
      <View>
        <Suspense fallback={'no data'}>
          <CategoryList />
        </Suspense>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'blue',
  },
  headerContainer: {
    flex: 1,
    backgroundColor: 'red',
  },
  headerContent: {
    flex: 1,
    backgroundColor: 'green',
    height: 50,
  },
});
