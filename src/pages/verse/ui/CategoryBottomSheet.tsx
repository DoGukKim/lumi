import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import React from 'react';
import { View } from 'react-native';

import { Category, CategoryCard } from '@/entities/category';
import { useSemanticColor } from '@/shared/hooks';
import { BottomSheet, createBottomSheetHandleWithTitle } from '@/shared/ui';

import { DefaultCategoryCard } from './DefaultCategoryCard';
import { styles } from './VerseScreen.styles';

// 카테고리 타이틀이 포함된 핸들 컴포넌트
const CategoryBottomSheetHandle = createBottomSheetHandleWithTitle('카테고리');

interface CategoryBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[] | undefined;
  likedCount: number;
  isAllSelected: boolean;
  isLikedSelected: boolean;
  isCategorySelected: (id: number) => boolean;
  onAllCategorySelect: () => void;
  onLikedCategorySelect: () => void;
  onCategorySelect: (category: Category | null) => void;
}

/**
 * 카테고리 선택 바텀시트
 */
export function CategoryBottomSheet({
  isOpen,
  onClose,
  categories,
  likedCount,
  isAllSelected,
  isLikedSelected,
  isCategorySelected,
  onAllCategorySelect,
  onLikedCategorySelect,
  onCategorySelect,
}: CategoryBottomSheetProps) {
  const colors = useSemanticColor();

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      snapPoints={['80%']}
      initialSnapIndex={0}
      contentPaddingHorizontal={0}
      handleComponent={CategoryBottomSheetHandle}
    >
      <BottomSheetFlatList<Category>
        data={categories}
        keyExtractor={(item: Category) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.categoryGrid}
        contentContainerStyle={styles.bottomSheetContentContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* 상단 기본 카테고리 섹션 */}
            <View style={styles.defaultCategorySection}>
              <DefaultCategoryCard
                type="all"
                isSelected={isAllSelected}
                onPress={onAllCategorySelect}
              />
              <DefaultCategoryCard
                type="liked"
                isSelected={isLikedSelected}
                onPress={onLikedCategorySelect}
                likedCount={likedCount}
              />
            </View>

            {/* 구분선 */}
            <View style={[styles.sectionDivider, { backgroundColor: colors.text.muted }]} />
          </>
        }
        renderItem={({ item }: { item: Category }) => (
          <View style={styles.categoryCardWrapper}>
            <CategoryCard
              category={item}
              isSelected={isCategorySelected(item.id)}
              onPress={onCategorySelect}
            />
          </View>
        )}
      />
    </BottomSheet>
  );
}
