import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { primitives, semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText, ThemeToggle } from '@/shared/ui';

// ============================================================================
// Color Swatch Component
// ============================================================================

interface ColorSwatchProps {
  color: string;
  label: string;
  showLabel?: boolean;
}

function ColorSwatch({ color, label, showLabel = true }: ColorSwatchProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.swatchContainer}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      {showLabel && (
        <AppText typography="caption" style={{ color: colors.text.secondary }}>
          {label}
        </AppText>
      )}
    </View>
  );
}

// ============================================================================
// Palette Row Component
// ============================================================================

interface PaletteRowProps {
  name: string;
  palette: Record<string, string>;
}

function PaletteRow({ name, palette }: PaletteRowProps) {
  const colors = useSemanticColor();
  const entries = Object.entries(palette);

  return (
    <View style={styles.paletteRow}>
      <AppText typography="label" style={[styles.paletteName, { color: colors.text.primary }]}>
        {name}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.swatchRow}>
        {entries.map(([key, value]) => (
          <ColorSwatch key={key} color={value} label={key} />
        ))}
      </ScrollView>
    </View>
  );
}

// ============================================================================
// Section Header Component
// ============================================================================

function SectionHeader({ title }: { title: string }) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.sectionHeader, { borderBottomColor: colors.border.default }]}>
      <AppText typography="h3" style={{ color: colors.text.primary }}>
        {title}
      </AppText>
    </View>
  );
}

// ============================================================================
// Semantic Color Card Component
// ============================================================================

interface SemanticColorCardProps {
  name: string;
  colorEntries: [string, string][];
}

function SemanticColorCard({ name, colorEntries }: SemanticColorCardProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.semanticCard, { backgroundColor: colors.bg.surface }]}>
      <AppText
        typography="label"
        style={[styles.semanticCardTitle, { color: colors.text.primary }]}
      >
        {name}
      </AppText>
      <View style={styles.semanticSwatches}>
        {colorEntries.map(([key, value]) => (
          <View key={key} style={styles.semanticSwatchItem}>
            <View style={[styles.semanticSwatch, { backgroundColor: value }]} />
            <AppText typography="caption" style={{ color: colors.text.secondary }}>
              {key}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

// ============================================================================
// Button Demo Component
// ============================================================================

function ButtonDemo() {
  const colors = useSemanticColor();

  return (
    <View style={styles.buttonDemoContainer}>
      {/* Primary Button */}
      <Pressable style={[styles.demoButton, { backgroundColor: colors.primary.main }]}>
        <AppText typography="label" style={{ color: colors.text.inverse }}>
          Primary
        </AppText>
      </Pressable>

      {/* Secondary Button */}
      <Pressable style={[styles.demoButton, { backgroundColor: colors.secondary.container }]}>
        <AppText typography="label" style={{ color: colors.secondary.onContainer }}>
          Secondary
        </AppText>
      </Pressable>

      {/* Tertiary Button */}
      <Pressable style={[styles.demoButton, { backgroundColor: colors.tertiary.container }]}>
        <AppText typography="label" style={{ color: colors.tertiary.onContainer }}>
          Tertiary
        </AppText>
      </Pressable>

      {/* Outline Button */}
      <Pressable
        style={[styles.demoButton, styles.outlineButton, { borderColor: colors.primary.main }]}
      >
        <AppText typography="label" style={{ color: colors.primary.main }}>
          Outline
        </AppText>
      </Pressable>
    </View>
  );
}

// ============================================================================
// Feedback Demo Component
// ============================================================================

function FeedbackDemo() {
  const colors = useSemanticColor();

  const feedbackItems = [
    { label: 'Success', bg: colors.feedback.successContainer, text: colors.feedback.success },
    { label: 'Warning', bg: colors.feedback.warningContainer, text: colors.feedback.warning },
    { label: 'Error', bg: colors.feedback.errorContainer, text: colors.feedback.error },
    { label: 'Info', bg: colors.feedback.infoContainer, text: colors.feedback.info },
  ];

  return (
    <View style={styles.feedbackContainer}>
      {feedbackItems.map((item) => (
        <View key={item.label} style={[styles.feedbackItem, { backgroundColor: item.bg }]}>
          <AppText typography="caption" style={{ color: item.text }}>
            {item.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

// ============================================================================
// Interactive Demo Component
// ============================================================================

function InteractiveDemo() {
  const colors = useSemanticColor();
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <View style={styles.interactiveContainer}>
      <Pressable style={styles.iconButtonDemo} onPress={() => setLiked(!liked)}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={32}
          color={liked ? colors.interactive.liked : colors.icon.default}
        />
        <AppText typography="caption" style={{ color: colors.text.secondary }}>
          {liked ? 'Liked' : 'Like'}
        </AppText>
      </Pressable>

      <Pressable style={styles.iconButtonDemo} onPress={() => setBookmarked(!bookmarked)}>
        <Ionicons
          name={bookmarked ? 'bookmark' : 'bookmark-outline'}
          size={32}
          color={bookmarked ? colors.interactive.bookmark : colors.icon.default}
        />
        <AppText typography="caption" style={{ color: colors.text.secondary }}>
          {bookmarked ? 'Saved' : 'Save'}
        </AppText>
      </Pressable>
    </View>
  );
}

// ============================================================================
// Main Screen
// ============================================================================

export default function DesignSystemScreen() {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  // Primitive color palettes
  const primitivePalettes = [
    { name: 'Cream (Background)', palette: primitives.color.cream },
    { name: 'Gold (Highlight)', palette: primitives.color.gold },
    { name: 'Blaze (Primary)', palette: primitives.color.blaze },
    { name: 'Slate (Text/Dark)', palette: primitives.color.slate },
  ];

  // Semantic color groups
  const semanticGroups = [
    {
      name: 'Background',
      entries: Object.entries(colors.bg) as [string, string][],
    },
    {
      name: 'Text',
      entries: Object.entries(colors.text) as [string, string][],
    },
    {
      name: 'Primary',
      entries: Object.entries(colors.primary) as [string, string][],
    },
    {
      name: 'Secondary',
      entries: Object.entries(colors.secondary) as [string, string][],
    },
    {
      name: 'Tertiary',
      entries: Object.entries(colors.tertiary) as [string, string][],
    },
    {
      name: 'Border',
      entries: Object.entries(colors.border) as [string, string][],
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <Stack.Screen
        options={{
          title: 'Design System',
          headerShown: true,
          headerStyle: { backgroundColor: colors.bg.surface },
          headerTintColor: colors.text.primary,
        }}
      />
      <StatusBar style="auto" />
      <ThemeToggle />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingTop: 16, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Design System Title */}
        <View style={styles.titleSection}>
          <AppText typography="h1" style={{ color: colors.text.primary }}>
            Lume Design System
          </AppText>
          <AppText typography="body2" style={{ color: colors.text.secondary }}>
            &quot;따뜻한 촛불&quot; - 성경 구절 큐레이션 서비스를 위한 디자인 시스템
          </AppText>
        </View>

        {/* Primitive Colors */}
        <SectionHeader title="1. Primitive Colors" />
        <View style={styles.section}>
          {primitivePalettes.map((p) => (
            <PaletteRow key={p.name} name={p.name} palette={p.palette} />
          ))}
        </View>

        {/* Semantic Colors */}
        <SectionHeader title="2. Semantic Colors" />
        <View style={styles.section}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.semanticCardsContainer}
          >
            {semanticGroups.map((group) => (
              <SemanticColorCard key={group.name} name={group.name} colorEntries={group.entries} />
            ))}
          </ScrollView>
        </View>

        {/* Component Tokens - Buttons */}
        <SectionHeader title="3. Component Tokens" />
        <View style={styles.section}>
          <AppText
            typography="label"
            style={[styles.subsectionTitle, { color: colors.text.primary }]}
          >
            Buttons
          </AppText>
          <ButtonDemo />

          <AppText
            typography="label"
            style={[styles.subsectionTitle, { color: colors.text.primary, marginTop: 24 }]}
          >
            Feedback States
          </AppText>
          <FeedbackDemo />

          <AppText
            typography="label"
            style={[styles.subsectionTitle, { color: colors.text.primary, marginTop: 24 }]}
          >
            Interactive States
          </AppText>
          <InteractiveDemo />
        </View>

        {/* Typography Preview */}
        <SectionHeader title="4. Typography" />
        <View style={styles.section}>
          <View style={[styles.typographyCard, { backgroundColor: colors.bg.surface }]}>
            <AppText typography="h1" style={{ color: colors.text.primary }}>
              H1 Heading
            </AppText>
            <AppText typography="h2" style={{ color: colors.text.primary }}>
              H2 Heading
            </AppText>
            <AppText typography="h3" style={{ color: colors.text.primary }}>
              H3 Heading
            </AppText>
            <AppText typography="h4" style={{ color: colors.text.primary }}>
              H4 Heading
            </AppText>
            <AppText typography="body1" style={{ color: colors.text.primary }}>
              Body1 - 본문 텍스트 (md, 400)
            </AppText>
            <AppText typography="body2" style={{ color: colors.text.secondary }}>
              Body2 - 보조 텍스트 (sm, 400)
            </AppText>
            <AppText typography="label" style={{ color: colors.text.primary }}>
              Label - 라벨 텍스트 (sm, 500)
            </AppText>
            <AppText typography="caption" style={{ color: colors.text.muted }}>
              Caption - 캡션 텍스트 (xs, 400)
            </AppText>
          </View>
        </View>

        {/* Accessibility Info */}
        <SectionHeader title="6. Accessibility" />
        <View style={styles.section}>
          <View style={[styles.accessibilityCard, { backgroundColor: colors.bg.surface }]}>
            <View style={styles.accessibilityItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.feedback.success} />
              <AppText typography="body2" style={{ color: colors.text.primary, marginLeft: 8 }}>
                WCAG AA 대비 기준 준수
              </AppText>
            </View>
            <View style={styles.accessibilityItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.feedback.success} />
              <AppText typography="body2" style={{ color: colors.text.primary, marginLeft: 8 }}>
                최소 터치 영역: 48x48dp
              </AppText>
            </View>
            <View style={styles.accessibilityItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.feedback.success} />
              <AppText typography="body2" style={{ color: colors.text.primary, marginLeft: 8 }}>
                기본 폰트 크기: 16px
              </AppText>
            </View>
            <View style={styles.accessibilityItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.feedback.success} />
              <AppText typography="body2" style={{ color: colors.text.primary, marginLeft: 8 }}>
                시니어 친화적 부드러운 대비
              </AppText>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
  },
  titleSection: {
    marginBottom: 24,
    gap: 8,
  },
  sectionHeader: {
    paddingVertical: 16,
    marginTop: 8,
    borderBottomWidth: 1,
  },
  section: {
    paddingVertical: 16,
  },
  // Palette Row
  paletteRow: {
    marginBottom: 16,
  },
  paletteName: {
    marginBottom: 8,
  },
  swatchRow: {
    flexDirection: 'row',
  },
  // Color Swatch
  swatchContainer: {
    alignItems: 'center',
    marginRight: 8,
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginBottom: 4,
  },
  // Semantic Card
  semanticCardsContainer: {
    paddingRight: 16,
    gap: 12,
  },
  semanticCard: {
    padding: 16,
    borderRadius: 16,
    minWidth: 160,
  },
  semanticCardTitle: {
    marginBottom: 12,
  },
  semanticSwatches: {
    gap: 8,
  },
  semanticSwatchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  semanticSwatch: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  // Button Demo
  buttonDemoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  demoButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
  },
  // Feedback Demo
  feedbackContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  feedbackItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  // Interactive Demo
  interactiveContainer: {
    flexDirection: 'row',
    gap: 32,
  },
  iconButtonDemo: {
    alignItems: 'center',
    gap: 4,
  },
  // Subsection
  subsectionTitle: {
    marginBottom: 12,
  },
  // Typography Card
  typographyCard: {
    padding: 20,
    borderRadius: 16,
    gap: 12,
  },
  // Gradient Preview
  gradientPreviewContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  gradientPreview: {
    alignItems: 'center',
    gap: 8,
  },
  gradientCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
  },
  // Accessibility Card
  accessibilityCard: {
    padding: 20,
    borderRadius: 16,
    gap: 12,
  },
  accessibilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
