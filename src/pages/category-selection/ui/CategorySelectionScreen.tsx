import React, { Suspense } from 'react';
import { Platform, View } from 'react-native';

import { useSemanticColor } from '@/shared';
import { Loading } from '@/shared/ui';

// import { CategoryHeader } from './CategoryHeader';
import { CategoryList } from './CategoryList';

export function CategorySelectionScreen() {
  const colors = useSemanticColor();
  const isAndroid = Platform.OS === 'android';
  // Android 헤더 높이(56 + top inset) vs iOS 버튼 위치(60) 고려
  // Android의 경우 헤더가 불투명하므로 리스트의 패딩을 헤더 높이만큼 줘야 함
  const headerHeight = isAndroid ? 56 : 60; // Approximate or exact

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
      <Suspense fallback={<Loading fullScreen size="large" />}>
        {/* 헤더 높이만큼 패딩 추가 (Safe Area는 헤더 컴포넌트나 리스트 내부에서 처리 필요할 수 있음) */}
        {/* isAndroid일 경우: 헤더가 상단에 고정되므로 리스트에 top padding 필요 (헤더 높이 + inset) */}
        {/* !isAndroid일 경우: 헤더가 투명하게 떠 있으므로 버튼 안 겹치게 padding 필요 */}
        <CategoryList contentContainerStyle={{ paddingTop: headerHeight + (isAndroid ? 0 : 0) }} />
      </Suspense>

      {/* 플랫폼에 맞는 헤더 렌더링 (절대 위치) */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
        {/* <CategoryHeader variant={isAndroid ? 'android' : 'default'} /> */}
      </View>
    </View>
  );
}
