import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { components, primitives } from '@/shared/config/tokens';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

// Helper to check if a value is a string (color code)
const isColorCode = (value: unknown): value is string =>
  typeof value === 'string' &&
  (value.startsWith('#') || value.startsWith('rgb') || value === 'transparent');

// Helper to flatten nested objects for display
const flattenTokens = (obj: Record<string, unknown>, prefix = ''): Record<string, string> => {
  let result: Record<string, string> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (isColorCode(value)) {
        result[newKey] = value;
      } else if (typeof value === 'object' && value !== null) {
        // Skip array-like objects if they are not colors (sanity check)
        result = { ...result, ...flattenTokens(value as Record<string, unknown>, newKey) };
      }
    }
  }
  return result;
};

function ColorSwatch({ name, color }: { name: string; color: string }) {
  return (
    <View style={styles.swatchContainer}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <View style={styles.swatchInfo}>
        <AppText typography="captionBold" numberOfLines={1}>
          {name}
        </AppText>
        <AppText typography="caption" style={{ color: '#888' }}>
          {color}
        </AppText>
      </View>
    </View>
  );
}

function TokenSection({ title, tokens }: { title: string; tokens: Record<string, string> }) {
  const colors = useSemanticColor();
  return (
    <View style={styles.section}>
      <AppText typography="h4" style={{ color: colors.text.primary, marginBottom: 12 }}>
        {title}
      </AppText>
      <View style={styles.grid}>
        {Object.entries(tokens).map(([name, color]) => (
          <ColorSwatch key={name} name={name} color={color} />
        ))}
      </View>
    </View>
  );
}

export function ColorTokenScreen() {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  // 1. Primitives
  const primitiveTokens = flattenTokens(primitives.color);

  // 2. Semantics (Current Theme via Hook)
  const semanticTokens = flattenTokens(colors);

  // 3. Components (All)
  const componentTokens = flattenTokens(components);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base, paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'Color Tokens', headerBackTitle: 'Test' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppText typography="h2" style={{ color: colors.text.primary, marginBottom: 8 }}>
          Color Tokens
        </AppText>
        <AppText
          typography="body1"
          style={{ color: primitives.color.slate[400], marginBottom: 24 }}
        >
          Visual Reference for Primitives, Semantics, and Component Tokens.
        </AppText>

        <TokenSection title="Primitives" tokens={primitiveTokens} />
        <View style={styles.divider} />
        <TokenSection title="Semantics (Current Theme)" tokens={semanticTokens} />
        <View style={styles.divider} />
        <TokenSection title="Components (All)" tokens={componentTokens} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swatchContainer: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  swatchInfo: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 24,
  },
});
