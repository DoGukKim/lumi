import { Clock, X } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { useChatStore } from '@/features/ai-chat';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  useAppNavigation,
  useSemanticColor,
} from '@/shared';

export function AiChatHeader() {
  const colors = useSemanticColor();
  const router = useAppNavigation();
  const roomTitle = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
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
