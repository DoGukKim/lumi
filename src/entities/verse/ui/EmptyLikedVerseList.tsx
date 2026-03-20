import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { useSemanticColor } from '@/shared';

import { VersePlaceholderLayout } from './VersePlaceholderLayout';

export function EmptyLikedVerseList() {
  const colors = useSemanticColor();

  return (
    <VersePlaceholderLayout
      icon={<Ionicons name="heart-outline" size={60} color={colors.text.secondary} />}
      title="아직 저장한 말씀이 없어요"
      subtitle="하트를 눌러 말씀을 저장해 보세요"
    />
  );
}
