import {
  BottomSheetBackdropProps,
  BottomSheetModal,
  type BottomSheetModalProps,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useRef } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from './Backdrop';
import { BottomSheetHandle } from './BottomSheetHandle';
import { BottomSheetHeader } from './BottomSheetHeader';
import { useBottomSheetScale } from './use-bottom-sheet-scale';
import { useBottomSheetTokens } from './use-bottom-sheet-tokens';

interface CustomBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialSnapIndex?: number;
  enableBackdropDismiss?: boolean;
  borderRadius?: number;
  backdropOpacity?: number;
  contentPaddingHorizontal?: number;
  contentPaddingBottom?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  /** 스위치 상단에 고정될 헤더 컴포넌트 */
  header?: React.ReactNode;
}

export interface BottomSheetProps
  extends
    CustomBottomSheetProps,
    Omit<BottomSheetModalProps, 'ref' | 'index' | 'onDismiss' | 'backdropComponent' | 'children'> {}

export function BottomSheetComponent({
  isOpen,
  onClose,
  initialSnapIndex = 0,
  enableBackdropDismiss = true,
  borderRadius,
  backdropOpacity,
  contentPaddingHorizontal = 16,
  contentPaddingBottom = 16,
  contentContainerStyle,
  children,
  snapPoints: customSnapPoints,
  enableDynamicSizing = false,
  handleComponent: _handleComponent = BottomSheetHandle,
  header,
  enableContentPanningGesture: _enableContentPanningGesture = false, // 콘텐츠 영역 드래그로 닫히지 않도록 기본값 false
  enableHandlePanningGesture: _enableHandlePanningGesture = true, // 핸들(상단 바) 드래그로만 닫기 가능
  ...rest
}: BottomSheetProps) {
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const tokens = useBottomSheetTokens();
  const insets = useSafeAreaInsets(); // Safe Area Insets 가져오기

  const activeBorderRadius = borderRadius ?? tokens.container.borderRadius;
  const activeBackdropOpacity = backdropOpacity ?? 0.2;

  const snapPoints = customSnapPoints ?? ['30%', '50%', '80%', '100%'];

  const animatedIndex = useSharedValue(0);
  const { containerAnimatedStyle } = useBottomSheetScale(animatedIndex);

  useEffect(() => {
    if (isOpen) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.dismiss();
    }
  }, [isOpen]);

  const handleDismiss = () => {
    onClose();
  };

  const renderBackdrop = (props: BottomSheetBackdropProps) => (
    <Backdrop {...props} opacity={activeBackdropOpacity} enableDismiss={enableBackdropDismiss} />
  );

  // Handle와 Background를 Content 내부로 통합하여 '하나의 카드'로 스케일링되도록 변경
  // 이를 위해 라이브러리의 기본 Handle/Background는 투명하게 처리하거나 비활성화함
  const renderEmptyHandle = useCallback(() => <View />, []);
  const renderEmptyBackground = useCallback(() => <View pointerEvents="none" />, []);

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={initialSnapIndex}
      snapPoints={enableDynamicSizing ? undefined : snapPoints}
      enableDynamicSizing={enableDynamicSizing}
      enableContentPanningGesture={true} // Handle이 없으므로 Content 드래그 활성화
      enableHandlePanningGesture={false}
      backgroundComponent={renderEmptyBackground}
      handleComponent={renderEmptyHandle}
      animatedIndex={animatedIndex}
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      {...rest}
    >
      <BottomSheetView style={[contentContainerStyle, styles.bottomSheetContent]}>
        <Animated.View style={containerAnimatedStyle}>
          {/* 1. Visual Background */}
          <View
            style={[
              {
                ...StyleSheet.absoluteFillObject,
                backgroundColor: tokens.container.backgroundColor,
                borderTopLeftRadius: activeBorderRadius,
                borderTopRightRadius: activeBorderRadius,
              },
              rest.backgroundStyle,
            ]}
          />

          {/* 2. Visual Handle & Header */}
          <View style={styles.handleArea}>
            <View
              style={{
                width: tokens.handle.width,
                height: tokens.handle.height,
                borderRadius: tokens.handle.borderRadius,
                backgroundColor: tokens.handle.backgroundColor,
                marginBottom: header ? 12 : 0,
              }}
            />
            {header && (
              <View style={[styles.headerWrapper, { paddingHorizontal: contentPaddingHorizontal }]}>
                {header}
              </View>
            )}
          </View>

          {/* 3. Content */}
          <View
            style={{
              paddingHorizontal: contentPaddingHorizontal,
              paddingBottom: contentPaddingBottom + insets.bottom, // Safe Area만큼 추가 여백 확보
            }}
          >
            {children}
          </View>
        </Animated.View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  bottomSheetContent: { paddingHorizontal: 0, paddingBottom: 0 },
  handleArea: { alignItems: 'center', paddingTop: 8, paddingBottom: 12 },
  headerWrapper: { width: '100%' },
});

export const BottomSheet = Object.assign(BottomSheetComponent, {
  Header: BottomSheetHeader,
});
