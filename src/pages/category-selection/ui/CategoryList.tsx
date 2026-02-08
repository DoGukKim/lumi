import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CategoryCard,
  categoryQueries,
  type CategorySelection,
  useCategorySettingStore,
} from '@/entities/category';
import { useLikedVerses, verseQueries } from '@/entities/verse';
import { useSemanticColor } from '@/shared';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

interface CategoryListProps {
  contentContainerStyle?: ViewStyle;
}

export function CategoryList({ contentContainerStyle }: CategoryListProps) {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const queryClient = useQueryClient();
  const likedVerses = useLikedVerses();
  const likedCount = likedVerses.length;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 30,
          backgroundColor: colors.bg.base,
        },
        contentContainerStyle,
      ]}
    >
      {LOCAL_CATEGORIES.map((category) => (
        <View key={category.selection} style={styles.cardWrapper}>
          <CategoryCard
            name={category.name}
            description={category.selection === 'liked' ? `${likedCount}개 말씀 저장됨` : undefined}
            isSelected={categorySelection === category.selection}
            onPress={() => {
              if (category.selection !== 'liked') {
                const categoryId = category.selection === 'all' ? null : category.selection;
                verseQueries.prefetchCategoryVerses(queryClient, categoryId);
              }
              setCategorySelection(category.selection);
              router.back();
            }}
          />
        </View>
      ))}

      {categories.map((category) => (
        <View key={category.id} style={styles.cardWrapper}>
          <CategoryCard
            name={category.name}
            isSelected={categorySelection === category.id}
            onPress={() => {
              verseQueries.prefetchCategoryVerses(queryClient, category.id);
              setCategorySelection(category.id);
              router.back();
            }}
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
