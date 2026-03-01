import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { type CategoryVerse, useLikedVerses } from '@/entities/verse';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  IS_ANDROID,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { SavedVerseCard } from './SavedVerseCard';

function Separator() {
  return <View style={styles.separator} />;
}

export function SavedVersesScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout();

  const likedVerses = useLikedVerses();

  const renderItem = useCallback(
    ({ item }: { item: CategoryVerse }) => <SavedVerseCard verse={item} />,
    [],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-outline" size={60} color={colors.text.muted} />
        <AppText typography="body2" colorToken="muted" style={styles.emptyText}>
          아직 저장한 말씀이 없어요
        </AppText>
        <AppText typography="body2" colorToken="muted" style={[styles.emptyText, { marginTop: 1 }]}>
          하트를 눌러 마음에 새길 말씀을 저장해 보세요
        </AppText>
      </View>
    ),
    [colors.text.muted],
  );

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg.base, paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
      ]}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="뒤로가기"
          />
        }
      />

      <FlatList
        data={likedVerses}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText typography="h1" style={styles.headerText}>
              마음에 새긴 말씀
            </AppText>
            <AppText typography="label" colorToken="muted" style={styles.subtitle}>
              좋아요한 말씀이 여기 모여요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.content, { paddingBottom }]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={Separator}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: semantics.spacing.xl,
  },
  headerText: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: semantics.spacing['2xs'],
  },
  separator: {
    height: semantics.spacing.sm,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: semantics.spacing['2xl'],
  },
  emptyText: {
    textAlign: 'center',
  },
});
