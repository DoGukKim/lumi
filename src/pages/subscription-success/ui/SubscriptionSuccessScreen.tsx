import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { logoHeart } from '@/shared/assets';
import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';
import { BottomCTA } from '@/shared/ui/bottom-cta';
import { Button } from '@/shared/ui/button';

const { spacing } = semantics;

export function SubscriptionSuccessScreen() {
  const colors = useSemanticColor();

  function handleStart() {
    router.dismissAll();
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <Image source={logoHeart} style={styles.image} contentFit="contain" />
        </View>
        <AppText typography="title2" style={styles.title}>
          프리미엄 구독이 시작되었어요
        </AppText>
        <AppText typography="body1" colorToken="secondary" style={styles.description}>
          루미가 가진 모든 기능을 자유롭게 쓸 수 있어요.{'\n'}지금 바로 풍성한 묵상을 시작해 볼까요?
        </AppText>
      </View>
      <BottomCTA>
        <Button variant="primary" size="xlarge" display="block" onPress={handleStart}>
          시작하기
        </Button>
      </BottomCTA>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: '65%',
    aspectRatio: 1,
  },
  title: {
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  description: {
    marginTop: spacing['2xs'],
    textAlign: 'center',
  },
});
