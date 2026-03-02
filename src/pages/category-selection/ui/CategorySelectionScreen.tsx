import { X } from 'lucide-react-native';
import React, { Suspense } from 'react';
import { View } from 'react-native';

import {
  AndroidHeaderButton,
  AndroidModalHeader,
  Loading,
  useAppNavigation,
  useSemanticColor,
} from '@/shared';

import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  const colors = useSemanticColor();
  const navigation = useAppNavigation();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg.base,
      }}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => navigation.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <Suspense fallback={<Loading fullScreen size="large" />}>
        <CategoryList />
      </Suspense>
    </View>
  );
}
