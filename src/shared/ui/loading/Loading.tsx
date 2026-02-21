import { ActivityIndicator, type ActivityIndicatorProps, StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';

interface LoadingProps extends Omit<ActivityIndicatorProps, 'color'> {
  fullScreen?: boolean;
  color?: string;
  accessibilityLabel?: string;
}

export function Loading({
  fullScreen,
  style,
  color,
  size = 'small',
  accessibilityLabel = '로딩 중',
  testID = 'loading-indicator',
  ...props
}: LoadingProps) {
  const colors = useSemanticColor();
  const indicatorColor = color ?? colors.primary.main;

  const containerStyle = [
    fullScreen && styles.fullScreen,
    fullScreen && { backgroundColor: colors.bg.base },
    style,
  ];
  const containerTestID = fullScreen ? testID : `${testID}-container`;

  return (
    <View testID={containerTestID} style={containerStyle}>
      <ActivityIndicator
        testID={fullScreen ? undefined : testID}
        size={size}
        color={indicatorColor}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="progressbar"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: semantics.zIndex.overlay,
  },
});
