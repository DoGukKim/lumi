import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Asset } from '@/shared/ui';

// =============================================================================
// Constants & Mock Data
// =============================================================================

const SAMPLE_IMAGE =
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop';
const SAMPLE_LOTTIE = 'https://assets9.lottiefiles.com/packages/lf20_rc67lj7p.json'; // Rocket animation

// =============================================================================
// AssetTestScreen Component
// =============================================================================

export default function AssetTestScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'Asset Component Test', headerShown: true }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Section: Shapes & Sizes */}
        <TestSection title="1. Shapes & Sizes (Square)">
          <View style={styles.row}>
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.SquareXSmall} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.SquareSmall} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.SquareMedium} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.SquareLarge} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.SquareXLarge} />
          </View>
        </TestSection>

        <TestSection title="2. Shapes & Sizes (Circle)">
          <View style={styles.row}>
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.CircleXSmall} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.CircleSmall} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.CircleMedium} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.CircleLarge} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.CircleXLarge} />
          </View>
        </TestSection>

        {/* Section: Content Types */}
        <TestSection title="3. Content Types (Icon, Lottie, Text)">
          <View style={styles.row}>
            {/* Icon */}
            <Asset.Icon
              name="heart"
              color="#FE4202"
              frameShape={Asset.frameShape.Rectangle3To4XLarge}
              backgroundColor="#FFF4ED"
            />
            {/* Lottie */}
            <Asset.Lottie
              src={SAMPLE_LOTTIE}
              frameShape={Asset.frameShape.SquareLarge}
              backgroundColor="#F5F5F5"
            />
            {/* Text (Initials) */}
            <Asset.Text
              frameShape={Asset.frameShape.CircleLarge}
              backgroundColor="#E8EDF4"
              color="#2C3E5B"
            >
              JD
            </Asset.Text>
          </View>
        </TestSection>

        {/* Section: Rectangles */}
        <TestSection title="4. Rectangles (Aspect Ratios)">
          <View style={styles.row}>
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.Rectangle2To3Large} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.Rectangle3To4Large} />
            <Asset.Image src={SAMPLE_IMAGE} frameShape={Asset.frameShape.Rectangle9To16Large} />
          </View>
        </TestSection>

        {/* Section: Accessory & Union */}
        <TestSection title="5. Accessories & Status">
          <View style={styles.row}>
            {/* Online Status Badge */}
            <Asset.Image
              src={SAMPLE_IMAGE}
              frameShape={Asset.frameShape.CircleLarge}
              acc={<View style={styles.statusBadge} />}
              accPosition="bottom-right"
            />
            {/* Notification Badge */}
            <Asset.Icon
              name="notifications"
              frameShape={Asset.frameShape.SquareLarge}
              backgroundColor="#F5F5F5"
              acc={
                <View style={styles.notificationBadge}>
                  <AppText typography="caption" style={{ color: 'white', fontSize: 10 }}>
                    5
                  </AppText>
                </View>
              }
              accPosition="top-right"
            />
          </View>
        </TestSection>

        {/* Section: Overlap */}
        <TestSection title="6. Overlap (Stacked List)">
          <View style={styles.row}>
            <Asset.Image
              src={SAMPLE_IMAGE}
              frameShape={Asset.frameShape.CircleLarge}
              overlap={{ color: 'white' }}
            />
            <Asset.Image
              src={SAMPLE_IMAGE}
              frameShape={Asset.frameShape.CircleLarge}
              overlap={{ color: 'white' }}
              style={{ marginLeft: -20 }}
            />
            <Asset.Image
              src={SAMPLE_IMAGE}
              frameShape={Asset.frameShape.CircleLarge}
              overlap={{ color: 'white' }}
              style={{ marginLeft: -20 }}
            />
          </View>
        </TestSection>
      </ScrollView>
    </View>
  );
}

// =============================================================================
// Sub-components
// =============================================================================

function TestSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText typography="body2" style={styles.sectionTitle}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 16,
    color: '#1D2A3F',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusBadge: {
    width: 14,
    height: 14,
    backgroundColor: '#10B981',
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  notificationBadge: {
    minWidth: 18,
    height: 18,
    backgroundColor: '#DC2626',
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
