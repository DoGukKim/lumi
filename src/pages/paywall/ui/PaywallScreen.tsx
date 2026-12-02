import { Image } from 'expo-image';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useIsPremium } from '@/entities/subscription';
import { openSubscriptionManagement, usePurchase, useRestorePurchases } from '@/features/subscribe';
import { logo } from '@/shared/assets';
import { semantics, useSemanticColor } from '@/shared/config';
import { IS_IOS } from '@/shared/lib/device';
import { useFloatingAnimation } from '@/shared/lib/useFloatingAnimation';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';
import { type BottomCTARef, FixedBottomCTA } from '@/shared/ui/bottom-cta';
import { Button } from '@/shared/ui/button';

import { BenefitList } from './BenefitList';
import { PromotionBanner } from './PromotionBanner';
import { ReviewCarousel } from './ReviewCarousel';

export function PaywallScreen() {
  const colors = useSemanticColor();
  const { paddingTop } = useScreenLayout();
  const ctaRef = useRef<BottomCTARef>(null);
  const [ctaHeight, setCtaHeight] = useState(0);
  const { restore, loading: restoreLoading } = useRestorePurchases();
  const { purchase, loading: purchaseLoading } = usePurchase();
  const isPremium = useIsPremium();
  const { floatingStyle } = useFloatingAnimation();

  function handleCTALayout(event: LayoutChangeEvent) {
    setCtaHeight(event.nativeEvent.layout.height);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />
      <ScrollView
        scrollEventThrottle={16}
        onScroll={(e) => ctaRef.current?.onScroll(e)}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: IS_IOS ? paddingTop : 0,
            paddingBottom: ctaHeight + semantics.spacing['3xl'],
          },
        ]}
      >
        <View style={styles.header}>
          <AppText typography="title2">하나님께 한 걸음 더 가까워지세요</AppText>
          <AppText typography="subtitle1" colorToken="secondary">
            묵상 메이트 루미가 함께할게요
          </AppText>
        </View>

        <View style={styles.logoContainer}>
          <Animated.View style={floatingStyle}>
            <Image source={logo} style={styles.logo} contentFit="contain" />
          </Animated.View>
        </View>

        <View style={styles.benefitSection}>
          <BenefitList />
        </View>

        <View style={styles.promotionSection}>
          <PromotionBanner />
        </View>

        <View style={styles.reviewSection}>
          <ReviewCarousel />
        </View>
      </ScrollView>

      <FixedBottomCTA
        ref={ctaRef}
        hideOnScroll
        showAfterDelay={{ animation: 'slide', delay: 350 }}
        onLayout={handleCTALayout}
        topAccessory={
          isPremium ? undefined : (
            <AppText typography="caption1" colorToken="secondary" style={styles.renewalNotice}>
              6개월 후 월 7,000원 자동 갱신 · 언제든 해지 가능해요
            </AppText>
          )
        }
        bottomAccessory={
          <View style={styles.actions}>
            {!isPremium && (
              <>
                <Pressable onPress={restore} disabled={restoreLoading}>
                  <AppText typography="caption1" colorToken="secondary">
                    구독 복원
                  </AppText>
                </Pressable>
                <AppText typography="caption1" colorToken="muted">
                  ·
                </AppText>
              </>
            )}
            <Pressable
              onPress={() =>
                router.push({ pathname: '/profile/legal/[type]', params: { type: 'terms' } })
              }
            >
              <AppText typography="caption1" colorToken="secondary">
                이용약관
              </AppText>
            </Pressable>
            <AppText typography="caption1" colorToken="muted">
              ·
            </AppText>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/profile/legal/[type]', params: { type: 'privacy' } })
              }
            >
              <AppText typography="caption1" colorToken="secondary">
                개인정보 처리방침
              </AppText>
            </Pressable>
          </View>
        }
      >
        <Button
          display="block"
          size="xlarge"
          onPress={isPremium ? openSubscriptionManagement : purchase}
          loading={!isPremium && purchaseLoading}
        >
          {isPremium ? '내 구독 관리하기' : '월 4,900원으로 구독하기'}
        </Button>
      </FixedBottomCTA>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  header: {},
  logoContainer: {
    alignItems: 'center',
    marginTop: semantics.spacing['3xl'],
    marginBottom: semantics.spacing['2xl'],
  },
  logo: {
    width: '60%',
    aspectRatio: 1,
  },
  scrollContent: {
    paddingHorizontal: semantics.spacing.lg,
  },
  benefitSection: {
    marginBottom: semantics.spacing['6xl'],
  },
  promotionSection: {
    marginBottom: semantics.spacing['6xl'],
  },
  reviewSection: {},
  renewalNotice: {
    textAlign: 'center',
    marginBottom: semantics.spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: semantics.spacing.sm,
    gap: semantics.spacing.sm,
  },
});
