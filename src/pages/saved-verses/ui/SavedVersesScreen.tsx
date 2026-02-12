import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { type CategoryVerse, useLikedVerses } from '@/entities/verse';
import { semantics } from '@/shared/config';
import { useScreenPadding, useSemanticColor } from '@/shared/hooks';
import { AndroidBackButton, AppText } from '@/shared/ui';

import { SavedVerseCard } from './SavedVerseCard';

export function SavedVersesScreen() {
  const colors = useSemanticColor();
  const { paddingTop, insets } = useScreenPadding({ headerOffset: 10, topFallback: 70 });

  const likedVerses = useLikedVerses();

  const renderItem = ({ item }: { item: CategoryVerse }) => <SavedVerseCard verse={item} />;

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart-outline" size={64} color={colors.text.muted} />
      <AppText typography="body1" colorToken="muted" style={styles.emptyText}>
        아직 저장된 말씀이 없습니다
      </AppText>
      <AppText typography="body2" colorToken="muted" style={styles.emptyText}>
        말씀 카드에서 하트를 눌러 저장해 보세요
      </AppText>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton />

      <FlatList
        data={likedVerses}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop }]}>
            <AppText typography="h1">마음에 새긴 말씀</AppText>
            <AppText typography="body2" colorToken="secondary" style={styles.subtitle}>
              좋아요한 말씀을 모아볼 수 있어요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + 20 },
          likedVerses.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing.xl,
  },
  subtitle: {
    marginTop: semantics.spacing.xs,
  },
  separator: {
    height: semantics.spacing.md,
  },
  emptyList: {
    flexGrow: 1,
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
