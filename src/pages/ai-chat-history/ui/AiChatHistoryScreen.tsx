import { router } from 'expo-router';
import { MessageSquare } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { type ChatRoom, useChatStore } from '@/features/ai-chat';
import {
  AndroidBackButton,
  AppText,
  IS_IOS,
  semantics,
  useScreenPadding,
  useSemanticColor,
} from '@/shared';

import { ChatHistoryItem } from './ChatHistoryItem';

export function AiChatHistoryScreen() {
  const colors = useSemanticColor();
  const { paddingTop, insets } = useScreenPadding({ headerOffset: 10, topFallback: 70 });

  const rooms = useChatStore((s) => s.rooms);
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const deleteRoom = useChatStore((s) => s.deleteRoom);

  const sortedRooms = useMemo(
    () => [...rooms].filter((r) => r.messages.length > 0).sort((a, b) => b.updatedAt - a.updatedAt),
    [rooms],
  );

  const handlePress = useCallback(
    (id: string) => {
      setActiveRoom(id);
      router.back();
    },
    [setActiveRoom],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteRoom(id);
    },
    [deleteRoom],
  );

  const renderItem = useCallback(
    ({ item }: { item: ChatRoom }) => (
      <ChatHistoryItem
        title={item.title}
        updatedAt={item.updatedAt}
        onPress={() => handlePress(item.id)}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [handlePress, handleDelete],
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MessageSquare size={60} color={colors.text.muted} />
      <AppText typography="body2" colorToken="muted" style={styles.emptyText}>
        아직 대화 기록이 없어요
      </AppText>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton variant="close" />

      <FlatList
        data={sortedRooms}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop }]}>
            <AppText typography={IS_IOS ? 'h1' : 'h2'} style={styles.headerText}>
              대화 기록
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
  separator: {
    height: semantics.spacing.sm,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: semantics.spacing['2xl'],
    gap: semantics.spacing.md,
  },
  emptyText: {
    textAlign: 'center',
  },
});
