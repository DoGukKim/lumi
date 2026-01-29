import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  getBaseLineHeight,
  primitives,
  PrimitiveTypoToken,
  semantics,
  SemanticTypoToken,
} from '@/shared/config';
import { AppText } from '@/shared/ui';

interface DemoItem {
  token: SemanticTypoToken;
  label: string;
}

const SEMANTIC_DEMO_ITEMS: DemoItem[] = [
  { token: 'h1', label: '대제목 (Heading 1)' },
  { token: 'h2', label: '중제목 (Heading 2)' },
  { token: 'h3', label: '소제목 (Heading 3)' },
  { token: 'h4', label: '작은 제목 (Heading 4)' },
  { token: 'body1', label: '본문 (Body 1)' },
  { token: 'body2', label: '작은 본문 (Body 2)' },
  { token: 'label', label: '레이블 (Label)' },
  { token: 'caption', label: '캡션 (Caption)' },
  { token: 'bodyBold', label: '강조 본문 (Body Bold)' },
  { token: 'captionBold', label: '강조 캡션 (Caption Bold)' },
];

export default function TypographyDemo() {
  return (
    <>
      <Stack.Screen options={{ title: 'Typography Demo' }} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Semantic Tokens Section */}
        <AppText
          typography="h1"
          style={[styles.header, { color: semantics.color.light.action.primary }]}
        >
          Semantic Tokens
        </AppText>
        <AppText typography="body2" colorToken="secondary" style={styles.description}>
          용도별로 정의된 시멘틱 토큰입니다. weight가 자동으로 적용됩니다.
        </AppText>
        <View style={styles.section}>
          {SEMANTIC_DEMO_ITEMS.map((item) => {
            const config = semantics.typography[item.token];
            return (
              <View key={item.token} style={styles.row}>
                <View style={styles.tokenInfo}>
                  <AppText
                    typography="caption"
                    style={{ color: semantics.color.light.action.primary }}
                  >
                    {item.token}
                  </AppText>
                  <AppText typography={item.token}>{item.label}</AppText>
                </View>
                <AppText typography="caption" colorToken="secondary">
                  {`${config.size}px / ${Math.round(getBaseLineHeight(config))} / ${config.weight}`}
                </AppText>
              </View>
            );
          })}
        </View>

        {/* Primitive Tokens Section */}
        <AppText
          typography="h2"
          style={[styles.header, { color: semantics.color.light.action.primary }]}
        >
          Primitive Tokens
        </AppText>
        <AppText typography="body2" colorToken="secondary" style={styles.description}>
          원시 토큰은 크기 값만 정의합니다. 시멘틱 토큰에서 참조합니다.
        </AppText>
        <View style={styles.section}>
          {(Object.keys(primitives.typography.size) as PrimitiveTypoToken[]).map((token) => {
            const config = primitives.typography.size[token];
            return (
              <View key={token} style={styles.detailRow}>
                <AppText typography="label" style={{ minWidth: 80 }}>
                  {token}
                </AppText>
                <AppText typography="caption" colorToken="secondary">
                  {`size: ${config.size}, ratio: ${config.lineHeightRatio}, limit: ${config.scaleLimit}`}
                </AppText>
              </View>
            );
          })}
        </View>

        {/* Weight Override Section */}
        <AppText
          typography="h2"
          style={[styles.header, { color: semantics.color.light.action.primary }]}
        >
          Weight Overrides
        </AppText>
        <AppText typography="body2" colorToken="secondary" style={styles.description}>
          weight prop으로 기본 weight를 오버라이드할 수 있습니다.
        </AppText>
        <View style={styles.section}>
          <AppText typography="body1" weight="400">
            Regular (400)
          </AppText>
          <AppText typography="body1" weight="500">
            Medium (500)
          </AppText>
          <AppText typography="body1" weight="600">
            SemiBold (600)
          </AppText>
          <AppText typography="body1" weight="700">
            Bold (700)
          </AppText>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
    backgroundColor: '#fff',
  },
  header: {
    marginTop: 24,
    marginBottom: 4,
  },
  description: {
    marginBottom: 12,
  },
  section: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  tokenInfo: {
    gap: 4,
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'baseline',
  },
});
