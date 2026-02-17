import { View } from 'react-native';

import { AndroidBackButton, useSemanticColor } from '@/shared';

export function AiChatScreen() {
  const colors = useSemanticColor();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
      <AndroidBackButton variant="close" />
    </View>
  );
}
