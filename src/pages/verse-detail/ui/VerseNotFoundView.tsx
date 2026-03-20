import { StyleSheet, View } from 'react-native';

import { AppText, Button, useSemanticColor } from '@/shared';

interface VerseNotFoundViewProps {
  onBack: () => void;
}

export function VerseNotFoundView({ onBack }: VerseNotFoundViewProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AppText typography="titleMedium">말씀 데이터를 찾을 수 없습니다.</AppText>
      <Button size="medium" onPress={onBack} variant="dark" style={styles.centeredButton}>
        <AppText typography="labelLarge" style={{ color: colors.text.inverse }}>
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
    gap: 10,
  },
  centeredButton: {
    alignSelf: 'center',
  },
});
