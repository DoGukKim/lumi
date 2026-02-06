import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CategoryCard,
  categoryQueries,
  type CategorySelection,
  useCategorySettingStore,
} from '@/entities/category';
import { useSemanticColor } from '@/shared';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

export function CategoryList() {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: colors.bg.base },
      ]}
    >
      {LOCAL_CATEGORIES.map((category) => (
        <View key={category.selection} style={styles.cardWrapper}>
          <CategoryCard
            name={category.name}
            isSelected={categorySelection === category.selection}
            onPress={() => setCategorySelection(category.selection)}
          />
        </View>
      ))}

      {categories.map((category) => (
        <View key={category.id} style={styles.cardWrapper}>
          <CategoryCard
            name={category.name}
            isSelected={categorySelection === category.id}
            onPress={() => setCategorySelection(category.id)}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardWrapper: {
    width: '48%',
  },
});
