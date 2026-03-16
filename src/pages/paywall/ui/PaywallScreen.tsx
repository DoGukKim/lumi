import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  Button,
  FixedBottomCTA,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { BenefitList } from './BenefitList';

export function PaywallScreen() {
  const colors = useSemanticColor();
  const { paddingTop } = useScreenLayout();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base, paddingTop }]}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />
      <View style={styles.content}>
        <BenefitList />
      </View>
      <FixedBottomCTA
        bottomAccessory={
          <View style={styles.actions}>
            <Pressable>
              <AppText typography="caption" colorToken="secondary">
                구매 복원
              </AppText>
            </Pressable>
            <AppText typography="caption" colorToken="muted">
              ·
            </AppText>
            <Pressable>
              <AppText typography="caption" colorToken="secondary">
                이용약관
              </AppText>
            </Pressable>
            <AppText typography="caption" colorToken="muted">
              ·
            </AppText>
            <Pressable>
              <AppText typography="caption" colorToken="secondary">
                개인정보 처리방침
              </AppText>
            </Pressable>
          </View>
        }
      >
        <Button display="block" size="large">
          <AppText typography="bodyBold" colorToken="inverse">
            결제하기
          </AppText>
        </Button>
      </FixedBottomCTA>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: semantics.spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: semantics.spacing.sm,
    gap: semantics.spacing.sm,
  },
});
