import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';

interface VerseNotFoundViewProps {
  onBack: () => void;
}

export function VerseNotFoundView({ onBack }: VerseNotFoundViewProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AppText typography="subtitle1">말씀 데이터를 찾을 수 없습니다.</AppText>
      <Button size="medium" onPress={onBack} variant="secondary" style={styles.centeredButton}>
        돌아가기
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
