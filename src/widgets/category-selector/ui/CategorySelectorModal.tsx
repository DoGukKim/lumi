import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { type Category } from '@/entities/category';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

interface CategorySelectorModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelectCategory: (category: Category | null) => void;
  selectedCategoryId: number | null;
  categories: Category[] | undefined;
}

export function CategorySelectorModal({
  isVisible,
  onClose,
  onSelectCategory,
  selectedCategoryId,
  categories,
}: CategorySelectorModalProps) {
  const colors = useSemanticColor();

  return (
    <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.bg.surface }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.text.muted }]}>
            <AppText typography="h3">카테고리 선택</AppText>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </Pressable>
          </View>

          <View style={{ flex: 1, minHeight: 200 }}>
            <FlashList<Category | { id: number; name: string; slug: string }>
              data={[{ id: -1, name: '전체', slug: 'all' }, ...(categories || [])]}
              renderItem={({ item }) => {
                const category = item.id === -1 ? null : (item as Category);
                const isSelected = selectedCategoryId === (category?.id ?? null);

                return (
                  <Pressable
                    style={[
                      styles.categoryItem,
                      isSelected && [
                        styles.categoryItemSelected,
                        { backgroundColor: colors.primary.light },
                      ],
                    ]}
                    onPress={() => onSelectCategory(category)}
                  >
                    <AppText
                      typography={isSelected ? 'bodyBold' : 'body1'}
                      style={{ color: colors.text.primary }}
                    >
                      {item.name}
                    </AppText>
                    {isSelected && (
                      <Ionicons name="checkmark" size={20} color={colors.primary.main} />
                    )}
                  </Pressable>
                );
              }}
              // @ts-ignore
              estimatedItemSize={56}
              contentContainerStyle={styles.categoryList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  categoryList: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryItemSelected: {
    // Background dynamic
  },
});
