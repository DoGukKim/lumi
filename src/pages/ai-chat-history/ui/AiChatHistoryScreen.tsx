import { router } from 'expo-router';
import { ArrowLeft, MessageSquare, SquarePen, Trash2 } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/shallow';

import { type ChatRoom, useChatStore } from '@/entities/chat';
import { semantics, useSemanticColor } from '@/shared/config';
import { IS_ANDROID, IS_IOS } from '@/shared/lib/device';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';

import { ChatHistoryItem } from './ChatHistoryItem';

const HEADER_EXPANDED_OFFSET = 72;

function Separator() {
  return <View style={styles.separator} />;
}

export function AiChatHistoryScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout({
    headerOffset: IS_ANDROID ? HEADER_EXPANDED_OFFSET : 0,
  });
  const rooms = useChatStore(useShallow((s) => Object.values(s.roomsMap)));
  const prepareNewRoom = useChatStore((s) => s.prepareNewRoom);
  const deleteAllRooms = useChatStore((s) => s.deleteAllRooms);

  const sortedRooms = useMemo(
    () =>
      [...rooms].filter((r) => r.totalMessageCount > 0).sort((a, b) => b.updatedAt - a.updatedAt),
    [rooms],
  );

  const renderItem = useCallback(
    ({ item }: { item: ChatRoom }) => <ChatHistoryItem room={item} />,
    [],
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
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
        right={
          <View style={styles.headerRight}>
            <AndroidHeaderButton
              icon={<Trash2 size={24} color={colors.text.primary} />}
              onPress={() => {
                Alert.alert('모든 채팅 삭제', '모든 대화 기록을 삭제할까요?', [
                  { text: '취소', style: 'cancel' },
                  { text: '삭제', style: 'destructive', onPress: deleteAllRooms },
                ]);
              }}
              accessibilityLabel="모든 채팅 삭제"
            />
            <AndroidHeaderButton
              icon={<SquarePen size={24} color={colors.text.primary} />}
              onPress={() => {
                prepareNewRoom();
                router.back();
              }}
              accessibilityLabel="새 채팅"
            />
          </View>
        }
      />

      <FlatList
        data={sortedRooms}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop: IS_ANDROID ? 0 : paddingTop }]}>
            <AppText typography={IS_IOS ? 'title1' : 'title2'} style={styles.headerText}>
              대화 기록
            </AppText>
            <AppText typography="label" colorToken="muted" style={styles.subtitle}>
              이전 대화 내역이 여기 모여요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.contentContainer, { paddingBottom }]}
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
  contentContainer: {
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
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
    gap: semantics.spacing.md,
  },
  emptyText: {
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
  },
});
