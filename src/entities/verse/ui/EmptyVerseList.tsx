import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { useSemanticColor } from '@/shared';

import { VersePlaceholderLayout } from './VersePlaceholderLayout';

export function EmptyVerseList() {
  const colors = useSemanticColor();

  return (
    <VersePlaceholderLayout
      icon={<Ionicons name="documents-outline" size={60} color={colors.text.secondary} />}
      title="이 주제에는 아직 말씀이 없어요"
      subtitle="다른 주제를 선택해보세요"
    />
  );
}
