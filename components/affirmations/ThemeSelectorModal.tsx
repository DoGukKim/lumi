import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Theme } from '@/src/hooks/useThemes';

interface ThemeSelectorModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelectTheme: (themeId: number | null) => void;
  selectedThemeId: number | null;
  themes: Theme[] | undefined;
}

const BACKGROUND_COLOR = '#FFF8F0';
const CONTENT_COLOR = '#2D3436';
const ACCENT_COLOR = '#FFBE98';

export function ThemeSelectorModal({
  isVisible,
  onClose,
  onSelectTheme,
  selectedThemeId,
  themes,
}: ThemeSelectorModalProps) {
  return (
    <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>테마 선택</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={CONTENT_COLOR} />
            </Pressable>
          </View>

          <ScrollView style={styles.themeList}>
            {/* All themes option */}
            <Pressable
              style={[styles.themeItem, selectedThemeId === null && styles.themeItemSelected]}
              onPress={() => onSelectTheme(null)}
            >
              <Text
                style={[
                  styles.themeItemText,
                  selectedThemeId === null && styles.themeItemTextSelected,
                ]}
              >
                전체
              </Text>
              {selectedThemeId === null && (
                <Ionicons name="checkmark" size={20} color={CONTENT_COLOR} />
              )}
            </Pressable>

            {/* Individual themes */}
            {themes?.map((theme) => (
              <Pressable
                key={theme.id}
                style={[styles.themeItem, selectedThemeId === theme.id && styles.themeItemSelected]}
                onPress={() => onSelectTheme(theme.id)}
              >
                <Text
                  style={[
                    styles.themeItemText,
                    selectedThemeId === theme.id && styles.themeItemTextSelected,
                  ]}
                >
                  {theme.name}
                </Text>
                {selectedThemeId === theme.id && (
                  <Ionicons name="checkmark" size={20} color={CONTENT_COLOR} />
                )}
              </Pressable>
            ))}
          </ScrollView>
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
  themeList: {
    padding: 16,
  },
  themeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  themeItemSelected: {
    backgroundColor: ACCENT_COLOR,
  },
  themeItemText: {
    fontSize: 16,
    color: CONTENT_COLOR,
  },
  themeItemTextSelected: {
    fontWeight: '600',
  },
});
