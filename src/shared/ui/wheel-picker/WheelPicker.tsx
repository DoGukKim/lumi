import React, { useCallback, useRef } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { semantics, useSemanticColor } from '../../config';
import type { WheelPickerProps } from './types';

const DEFAULT_ITEM_HEIGHT = 50;
const DEFAULT_VISIBLE_ITEMS = 2;

interface WheelItemProps {
  label: string;
  index: number;
  itemHeight: number;
  scrollY: SharedValue<number>;
  textColor: string;
}

function WheelItem({ label, index, itemHeight, scrollY, textColor }: WheelItemProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const center = index * itemHeight;
    const distance = Math.abs(scrollY.value - center) / itemHeight;

    const opacity = interpolate(distance, [0, 1, 2], [1, 0.4, 0.2], 'clamp');
    const scale = interpolate(distance, [0, 1, 2], [1, 0.9, 0.85], 'clamp');

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View style={[styles.item, { height: itemHeight }, animatedStyle]}>
      <Animated.Text style={[styles.itemText, { color: textColor }]}>{label}</Animated.Text>
    </Animated.View>
  );
}

export function WheelPicker({
  items,
  selectedIndex = 0,
  onValueChange,
  itemHeight = DEFAULT_ITEM_HEIGHT,
  visibleItems = DEFAULT_VISIBLE_ITEMS,
  width,
}: WheelPickerProps) {
  const colors = useSemanticColor();
  const scrollY = useSharedValue(selectedIndex * itemHeight);
  const lastIndex = useRef(selectedIndex);

  const paddingVertical = visibleItems * itemHeight;
  const containerHeight = itemHeight + paddingVertical * 2;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const handleMomentumScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      const index = Math.round(offsetY / itemHeight);
      const clampedIndex = Math.max(0, Math.min(index, items.length - 1));

      if (clampedIndex !== lastIndex.current) {
        lastIndex.current = clampedIndex;
        onValueChange?.(clampedIndex);
      }
    },
    [itemHeight, items.length, onValueChange],
  );

  const getItemLayout = useCallback(
    (_data: unknown, index: number) => ({
      length: itemHeight,
      offset: itemHeight * index,
      index,
    }),
    [itemHeight],
  );

  const containerStyle: ViewStyle = {
    height: containerHeight,
    ...(width !== undefined && { width }),
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <Animated.FlatList
        data={items as unknown as readonly string[]}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <WheelItem
            label={item}
            index={index}
            itemHeight={itemHeight}
            scrollY={scrollY}
            textColor={colors.text.primary}
          />
        )}
        getItemLayout={getItemLayout}
        initialScrollIndex={selectedIndex}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={Platform.OS === 'android'}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        contentContainerStyle={{ paddingVertical }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  item: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontSize: semantics.typography.title3.size,
    fontWeight: semantics.typography.title3.weight,
  },
});
