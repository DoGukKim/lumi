import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { primitives } from '@/shared/config';

/** Fixed colors for the phone frame (unchanged by light/dark mode) */
const FRAME_BG = '#2C2C2E';
const DYNAMIC_ISLAND_BG = '#1C1C1E';
const ICON_BG = '#3A3A3C';

const FRAME_BORDER_RADIUS = primitives.radius[28];
const ICON_BORDER_RADIUS = primitives.radius[10];

const ICON_COLUMNS = 4;
const ICON_ROWS = 2;

interface PhoneFrameProps {
  children?: React.ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  const { width: screenWidth } = useWindowDimensions();

  const frameWidth = screenWidth * 0.85;
  const frameHeight = frameWidth * 1.65;

  const dynamicIslandWidth = frameWidth * 0.3;
  const dynamicIslandHeight = dynamicIslandWidth * 0.3;

  const iconSize = frameWidth * 0.15;
  const iconGap = (frameWidth * 0.78 - iconSize * ICON_COLUMNS) / (ICON_COLUMNS - 1);

  return (
    <View
      style={[
        styles.frame,
        {
          width: frameWidth,
          height: frameHeight,
          borderRadius: FRAME_BORDER_RADIUS,
        },
      ]}
    >
      {/* Dynamic Island */}
      <View
        style={[
          styles.dynamicIsland,
          {
            width: dynamicIslandWidth,
            height: dynamicIslandHeight,
            borderRadius: dynamicIslandHeight / 2,
          },
        ]}
      />

      {/* Widget Card Slot */}
      <View style={styles.cardSlot}>{children}</View>

      {/* App Icon Grid */}
      <View style={styles.iconGrid}>
        {Array.from({ length: ICON_ROWS }).map((_, rowIdx) => (
          <View key={rowIdx} style={[styles.iconRow, { gap: iconGap }]}>
            {Array.from({ length: ICON_COLUMNS }).map((_, colIdx) => (
              <View
                key={colIdx}
                style={[
                  styles.iconPlaceholder,
                  {
                    width: iconSize,
                    height: iconSize,
                    borderRadius: ICON_BORDER_RADIUS,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: FRAME_BG,
    alignItems: 'center',
    paddingTop: 12,
    overflow: 'hidden',
  },
  dynamicIsland: {
    backgroundColor: DYNAMIC_ISLAND_BG,
    marginBottom: 16,
  },
  cardSlot: {
    width: '82%',
    marginBottom: 16,
  },
  iconGrid: {
    width: '82%',
    gap: 12,
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    backgroundColor: ICON_BG,
  },
});
