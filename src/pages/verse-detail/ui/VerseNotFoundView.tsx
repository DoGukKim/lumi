import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText, Button } from '@/shared/ui';

interface VerseNotFoundViewProps {
  onBack: () => void;
}

export function VerseNotFoundView({ onBack }: VerseNotFoundViewProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AppText typography="subtitle1">말씀 데이터를 찾을 수 없습니다.</AppText>
      <Button size="medium" onPress={onBack} variant="dark" style={styles.centeredButton}>
        <AppText typography="label" style={{ color: colors.text.inverse }}>
          돌아가기
        </AppText>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing.sm,
  },
  centeredButton: {
    alignSelf: 'center',
  },
});
