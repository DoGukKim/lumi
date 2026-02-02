import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { primitives } from '@/shared/config';
import { useThemeContext } from '@/shared/context/ThemeContext';
import { useSemanticColor } from '@/shared/hooks/use-semantic-color';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';

export default function ButtonDemoScreen() {
  const { toggleTheme, theme } = useThemeContext();
  const colors = useSemanticColor();

  return (
    <>
      <Stack.Screen options={{ title: 'Button Demo' }} />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.bg.base }]}
        contentContainerStyle={styles.content}
      >
        <View style={styles.section}>
          <AppText typography="h2" style={{ color: colors.text.primary, marginBottom: 16 }}>
            Theme Control
          </AppText>
          <Button onPress={toggleTheme} fullWidth shape="pill">
            <AppText typography="bodyBold" style={{ color: colors.primary.onPrimary }}>
              Toggle Theme (Current: {theme.toUpperCase()})
            </AppText>
          </Button>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <AppText typography="h3" style={{ color: colors.text.primary, marginBottom: 16 }}>
            Variants
          </AppText>

          <View style={styles.row}>
            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Primary (Blaze)
              </AppText>
              <Button variant="primary">
                <AppText
                  typography="bodyBold"
                  style={{
                    color:
                      theme === 'light' ? primitives.color.cream[100] : primitives.color.cream[50],
                  }}
                >
                  Primary
                </AppText>
              </Button>
            </View>

            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Dark
              </AppText>
              <Button variant="dark">
                <AppText
                  typography="bodyBold"
                  style={{
                    color:
                      theme === 'light' ? primitives.color.cream[100] : primitives.color.cream[50],
                  }}
                >
                  Dark
                </AppText>
              </Button>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <AppText typography="h3" style={{ color: colors.text.primary, marginBottom: 16 }}>
            Sizes
          </AppText>
          <View style={styles.column}>
            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                XLarge
              </AppText>
              <Button size="xlarge">
                <AppText typography="h4" style={{ color: 'white' }}>
                  XLarge
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Large
              </AppText>
              <Button size="large">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Large
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Medium
              </AppText>
              <Button size="medium">
                <AppText typography="body2" style={{ color: 'white' }}>
                  Medium
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Small
              </AppText>
              <Button size="small">
                <AppText typography="captionBold" style={{ color: 'white' }}>
                  Small
                </AppText>
              </Button>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={{ marginTop: 16 }}>
            <AppText
              typography="label"
              style={{ color: primitives.color.slate[400], marginBottom: 8 }}
            >
              Full Width
            </AppText>
            <Button fullWidth>
              <AppText typography="bodyBold" style={{ color: 'white' }}>
                Full Width Button
              </AppText>
            </Button>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5E5', // Should use semantic border color ideally, but simple for now
    marginVertical: 24,
    opacity: 0.2,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  column: {
    gap: 16,
  },
  item: {
    alignItems: 'flex-start',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
