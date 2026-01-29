import { View, type ViewProps } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const colors = useSemanticColor();
  // Use provided colors or fall back to semantic token
  const backgroundColor = lightColor || darkColor ? undefined : colors.bg.surface;

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
