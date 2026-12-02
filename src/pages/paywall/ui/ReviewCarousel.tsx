import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  StyleSheet,
  View,
} from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { ReviewCard } from './ReviewCard';
import { PAYWALL_REVIEWS, type ReviewItem } from './reviewConstants';

const HORIZONTAL_PADDING = semantics.spacing.lg;
const PEEK_WIDTH = 40;
const CARD_GAP = semantics.spacing.sm;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - PEEK_WIDTH;
const SNAP_INTERVAL = CARD_WIDTH + CARD_GAP;
const INDICATOR_SIZE = semantics.spacing.xs;

export function ReviewCarousel() {
  const colors = useSemanticColor();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<ReviewItem>>(null);

  const handleMomentumScrollEnd = useCallback(function (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SNAP_INTERVAL);
    setActiveIndex(index);
  }, []);

  function renderItem({ item }: { item: ReviewItem }) {
    return (
      <ReviewCard title={item.title} rating={item.rating} body={item.body} width={CARD_WIDTH} />
    );
  }

  function keyExtractor(item: ReviewItem) {
    return item.id;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText typography="title3">많은 분들이 이런 변화를 경험하고 있어요</AppText>
      </View>

      <FlatList
        ref={flatListRef}
        data={PAYWALL_REVIEWS}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={SNAP_INTERVAL}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Separator}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      />
      <View style={styles.indicators}>
        {PAYWALL_REVIEWS.map(function (item, index) {
          return (
            <View
              key={item.id}
              style={[
                styles.dot,
                {
                  backgroundColor: index === activeIndex ? colors.text.primary : colors.text.muted,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  container: {
    gap: semantics.spacing.md,
  },
  header: {},
  listContent: {},
  separator: {
    width: CARD_GAP,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: semantics.spacing.xs,
  },
  dot: {
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    borderRadius: INDICATOR_SIZE / 2,
  },
});
