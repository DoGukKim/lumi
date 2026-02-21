import { router } from 'expo-router';
import { Clock, X } from 'lucide-react-native';
import React from 'react';

import { useSemanticColor } from '@/shared/hooks';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui';

interface AiChatHeaderProps {
  title: string;
}

export function AiChatHeader({ title }: AiChatHeaderProps) {
  const colors = useSemanticColor();

  return (
    <AndroidModalHeader
      left={
        <AndroidHeaderButton
          icon={<X size={24} color={colors.text.primary} />}
          onPress={() => router.back()}
          accessibilityLabel="닫기"
        />
      }
      title={title}
      right={
        <AndroidHeaderButton
          icon={<Clock size={22} color={colors.text.primary} />}
          onPress={() => router.push('/ai-chat-history')}
          accessibilityLabel="채팅 히스토리"
        />
      }
    />
  );
}
