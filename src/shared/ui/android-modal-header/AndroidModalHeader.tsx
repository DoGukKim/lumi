import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '../../config';
import { IS_ANDROID } from '../../lib/device';
import { AppText } from '../app-text';

interface AndroidModalHeaderProps {
  left?: ReactNode;
  title?: string | ReactNode;
  right?: ReactNode;
}

export const ANDROID_HEADER_HEIGHT = 50;

export function AndroidModalHeader({ left, title, right }: AndroidModalHeaderProps) {
  const insets = useSafeAreaInsets();

  if (!IS_ANDROID) return null;

  const titleNode =
    title === undefined ? null : typeof title === 'string' ? (
      <AppText typography="subtitle1" colorToken="primary" numberOfLines={1}>
        {title}
      </AppText>
    ) : (
      title
    );

  const hasTitle = titleNode !== null;

  const hasRight = right !== undefined;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, height: ANDROID_HEADER_HEIGHT + insets.top },
      ]}
    >
      <View style={styles.slot}>{left ?? null}</View>

      {hasTitle ? (
        <View style={styles.titleContainer}>{titleNode}</View>
      ) : (
        hasRight && <View style={styles.spacer} />
      )}

      {(hasTitle || hasRight) && <View style={styles.slot}>{right ?? null}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: semantics.spacing.sm,
  },
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
});
