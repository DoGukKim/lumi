import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { lightTheme, TYPOGRAPHY_CONFIG, TypoToken } from '@/shared/config';
import { AppText } from '@/shared/ui';

interface DemoItem {
  token: TypoToken;
  label: string;
  description: string;
}

const DEMO_ITEMS: DemoItem[] = [
  { token: 't1', label: '매우 큰 제목', description: '30px / 40 Bold' },
  { token: 't2', label: '큰 제목', description: '26px / 35 Bold' },
  { token: 't3', label: '일반 제목', description: '22px / 31 SemiBold' },
  { token: 't4', label: '작은 제목', description: '20px / 29 Medium' },
  { token: 't5', label: '일반 본문', description: '17px / 25.5 Regular' },
  { token: 't6', label: '작은 본문', description: '15px / 22.5 Regular' },
  { token: 't7', label: '보조 텍스트', description: '13px / 19.5 Regular' },
];

export default function TypographyDemo() {
  return (
    <>
      <Stack.Screen options={{ title: 'Typography Demo' }} />
      <ScrollView contentContainerStyle={styles.container}>
        <AppText variant="t1" style={styles.header}>
          Typo Tokens
        </AppText>
        <View style={styles.section}>
          {DEMO_ITEMS.map((item) => (
            <View key={item.token} style={styles.row}>
              <View style={styles.tokenInfo}>
                <AppText variant="t6" style={{ color: lightTheme.action.primary }}>
                  {item.token}
                </AppText>
                <AppText variant={item.token}>{item.label}</AppText>
              </View>
              <AppText variant="t7" colorToken="secondary">
                {item.description}
              </AppText>
            </View>
          ))}
        </View>

        <AppText variant="t2" style={styles.header}>
          Weight Overrides
        </AppText>
        <View style={styles.section}>
          <AppText variant="t5" style={{ fontWeight: '400' }}>
            Regular (400)
          </AppText>
          <AppText variant="t5" style={{ fontWeight: '500' }}>
            Medium (500)
          </AppText>
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            SemiBold (600)
          </AppText>
          <AppText variant="t5" style={{ fontWeight: '700' }}>
            Bold (700)
          </AppText>
        </View>

        <AppText variant="t2" style={styles.header}>
          Token Details
        </AppText>
        <View style={styles.section}>
          {(Object.keys(TYPOGRAPHY_CONFIG) as TypoToken[]).map((token) => (
            <View key={token} style={styles.detailRow}>
              <AppText variant="t6" style={{ fontWeight: '600' }}>
                {token}:
              </AppText>
              <AppText variant="t7" colorToken="secondary">
                {`size: ${TYPOGRAPHY_CONFIG[token].size}, lineHeight: ${TYPOGRAPHY_CONFIG[token].lineHeight}, weight: ${TYPOGRAPHY_CONFIG[token].weight}`}
              </AppText>
            </View>
          ))}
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
    marginBottom: 12,
    color: lightTheme.action.primary,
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
  },
  detailRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'baseline',
  },
});
