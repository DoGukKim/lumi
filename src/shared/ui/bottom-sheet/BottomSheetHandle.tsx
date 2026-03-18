import type { BottomSheetHandleProps } from '@gorhom/bottom-sheet';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { components } from '../../config';
import { useComponentTokens } from '../../hooks';
import { AppText } from '../app-text/AppText';

const handleTokens = components.bottomSheet.handle;

export function BottomSheetHandle(_props: BottomSheetHandleProps) {
  const backgroundColor = useComponentTokens(handleTokens.backgroundColor);

  return (
    <View style={styles.handleContainer}>
      <View style={[styles.handleIndicator, { backgroundColor }]} />
    </View>
  );
}

export function createBottomSheetHandleWithTitle(title: string) {
  function BottomSheetHandleWithTitle(_props: BottomSheetHandleProps) {
    const backgroundColor = useComponentTokens(handleTokens.backgroundColor);

    return (
      <View style={styles.titledHandleContainer}>
        <View style={[styles.handleIndicator, { backgroundColor }]} />
        <AppText typography="titleMedium" style={styles.title}>
          {title}
        </AppText>
      </View>
    );
  }

  return BottomSheetHandleWithTitle;
}

const styles = StyleSheet.create({
  handleContainer: {
    alignItems: 'center',
    paddingTop: handleTokens.marginTop,
    paddingBottom: 8,
  },
  handleIndicator: {
    width: handleTokens.width,
    height: handleTokens.height,
    borderRadius: handleTokens.borderRadius,
  },
  titledHandleContainer: {
    alignItems: 'center',
    paddingTop: handleTokens.marginTop,
    paddingBottom: 16,
  },
  title: {
    marginTop: 12,
  },
});
