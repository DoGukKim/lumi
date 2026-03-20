import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { AppText, Button, useSemanticColor } from '@/shared';

import { VersePlaceholderLayout } from './VersePlaceholderLayout';

interface VerseErrorViewProps {
  onRetry: () => void;
}

export function VerseErrorView({ onRetry }: VerseErrorViewProps) {
  const colors = useSemanticColor();

  return (
    <VersePlaceholderLayout
      variant="withFooter"
      icon={<Ionicons name="cloud-offline-outline" size={60} color={colors.text.secondary} />}
      title="말씀을 불러오지 못했어요"
      subtitle="네트워크 연결을 확인하고 다시 시도해주세요"
      footer={
        <Button variant="dark" size="xlarge" shape="pill" display="block" onPress={onRetry}>
          <AppText typography="titleSmall" style={{ color: colors.text.inverse }}>
            다시 시도
          </AppText>
        </Button>
      }
    />
  );
}
