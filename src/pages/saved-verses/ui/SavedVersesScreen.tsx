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
      <Ionicons name="heart-outline" size={60} color={colors.text.muted} />
      <AppText typography="body2" colorToken="muted" style={styles.emptyText}>
        아직 저장된 말씀이 없어요
      </AppText>
      <AppText typography="caption" colorToken="muted" style={[styles.emptyText, { marginTop: 1 }]}>
        말씀 카드에서 하트 버튼을 눌러 저장할 수 있어요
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
            <AppText typography="h1" style={styles.headerText}>
              마음에 새긴 말씀
            </AppText>
            <AppText typography="caption" colorToken="muted" style={styles.subtitle}>
              좋아요한 말씀을 모아볼 수 있어요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 20 }]}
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
    marginBottom: semantics.spacing.xl,
  },
  headerText: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  separator: {
    height: semantics.spacing.md,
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
