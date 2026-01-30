import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Category } from '@/entities/category';

interface CategorySelectorModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelectCategory: (categoryId: number | null) => void;
  selectedCategoryId: number | null;
  categories: Category[] | undefined;
}

const BACKGROUND_COLOR = '#FFF8F0';
const CONTENT_COLOR = '#2D3436';
const ACCENT_COLOR = '#FFBE98';

export function CategorySelectorModal({
  isVisible,
  onClose,
  onSelectCategory,
  selectedCategoryId,
  categories,
}: CategorySelectorModalProps) {
  return (
    <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>카테고리 선택</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={CONTENT_COLOR} />
            </Pressable>
          </View>

          <FlashList
            data={[{ id: -1, name: '전체', slug: 'all' } as Category, ...(categories || [])]}
            renderItem={({ item }) => {
              const isAllOption = item.id === -1;
              const categoryId = isAllOption ? null : item.id;
              const isSelected = selectedCategoryId === categoryId;

              return (
                <Pressable
                  style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
                  onPress={() => onSelectCategory(categoryId)}
                >
                  <Text
                    style={[styles.categoryItemText, isSelected && styles.categoryItemTextSelected]}
                  >
                    {item.name}
                  </Text>
                  {isSelected && <Ionicons name="checkmark" size={20} color={CONTENT_COLOR} />}
                </Pressable>
              );
            }}
            // @ts-ignore: estimatedItemSize is required by FlashList
            estimatedItemSize={56}
            contentContainerStyle={styles.categoryList}
          />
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
    backgroundColor: BACKGROUND_COLOR,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: CONTENT_COLOR,
  },
  categoryList: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryItemSelected: {
    backgroundColor: ACCENT_COLOR,
  },
  categoryItemText: {
    fontSize: 16,
    color: CONTENT_COLOR,
  },
  categoryItemTextSelected: {
    fontWeight: '600',
  },
});
