import { router } from 'expo-router';
import { Clock, X } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useChatStore } from '@/entities/chat';
import { semantics, useSemanticColor } from '@/shared/config';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';

export function AiChatHeader() {
  const colors = useSemanticColor();
  const roomTitle = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return room?.title ?? '';
  });

  return (
    <AndroidModalHeader
      left={
        <AndroidHeaderButton
          icon={<X size={24} color={colors.text.primary} />}
          onPress={() => router.back()}
          accessibilityLabel="닫기"
        />
      }
      title={roomTitle}
      right={
        <View style={styles.headerActionsRow}>
          <AndroidHeaderButton
            icon={<Clock size={24} color={colors.text.primary} />}
            onPress={() => router.push('/ai-chat-history')}
            accessibilityLabel="채팅 히스토리"
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.xs,
  },
});
