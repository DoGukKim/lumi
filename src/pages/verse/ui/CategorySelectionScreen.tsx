import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Category, CategoryCard, categoryQueries } from '@/entities/category';
import { useLikedVersesStore } from '@/entities/verse';
import { AppText } from '@/shared';
import { useSemanticColor } from '@/shared/hooks';

import { useVerseCategoryState } from '../model/useVerseCategoryState';
import { DefaultCategoryCard } from './DefaultCategoryCard';
import { styles as verseStyles } from './VerseScreen.styles';

export function CategorySelectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const { data: categories } = categoryQueries.useCategories();

  // State from hook
  const {
    isAllSelected,
    isLikedSelected,
    isCategorySelected,
    handleAllCategorySelect,
    handleLikedCategorySelect,
    handleCategorySelect,
  } = useVerseCategoryState();

  // Liked count from store
  const likedVerses = useLikedVersesStore((state) => state.likedVerses);

  // Handlers
  const handleSelect = useCallback(
    (category: Category | null) => {
      handleCategorySelect(category);
      router.back();
    },
    [handleCategorySelect, router],
  );

  const handleAllSelect = useCallback(() => {
    handleAllCategorySelect();
    router.back();
  }, [handleAllCategorySelect, router]);

  const handleLikedSelect = useCallback(() => {
    handleLikedCategorySelect();
    router.back();
  }, [handleLikedCategorySelect, router]);

  // Render Items
  const renderItem = useCallback(
    ({ item }: { item: Category }) => (
      <View style={verseStyles.categoryCardWrapper}>
        <CategoryCard
          category={item}
          isSelected={isCategorySelected(item.id)}
          onPress={handleSelect}
        />
      </View>
    ),
    [handleSelect, isCategorySelected],
  );

  const keyExtractor = useCallback((item: Category) => item.id.toString(), []);

  const ListHeader = useMemo(
    () => (
      <>
        <AppText>asdasd</AppText>
        <View style={verseStyles.defaultCategorySection}>
          <DefaultCategoryCard type="all" isSelected={isAllSelected} onPress={handleAllSelect} />
          <DefaultCategoryCard
            type="liked"
            isSelected={isLikedSelected}
            onPress={handleLikedSelect}
            likedCount={likedVerses.length}
          />
        </View>
        <View
          style={[verseStyles.sectionDivider, { backgroundColor: colors.text.muted, opacity: 0.2 }]}
        />
      </>
    ),
    [
      isAllSelected,
      handleAllSelect,
      isLikedSelected,
      handleLikedSelect,
      likedVerses.length,
      colors.text.muted,
    ],
  );

  return (
    <View style={[verseStyles.flex1, { backgroundColor: colors.bg.base }]}>
      <FlatList<Category>
        data={categories}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={verseStyles.categoryGrid}
        contentContainerStyle={[
          verseStyles.bottomSheetContentContainer,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
        ListHeaderComponent={ListHeader}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}
