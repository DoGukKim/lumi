import { Stack } from 'expo-router';
import React from 'react';
import { ActionSheetIOS, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { primitives } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks/use-semantic-color';
import { useThemeStore } from '@/shared/model/use-theme-store';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';

export default function ButtonDemoScreen() {
  const { userTheme, setTheme } = useThemeStore();
  const colors = useSemanticColor();

  const handleToggleTheme = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Light', 'Dark', 'System'],
          cancelButtonIndex: 0,
        },
        (index) => {
          if (index === 1) setTheme('light');
          if (index === 2) setTheme('dark');
          if (index === 3) setTheme('system');
        },
      );
    } else {
      setTheme(userTheme === 'light' ? 'dark' : 'light');
    }
  };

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
          <Button onPress={handleToggleTheme} display="block" shape="pill" variant="primary">
            <AppText typography="bodyBold" style={{ color: colors.primary.onPrimary }}>
              Change Theme (Current: {userTheme.toUpperCase()})
            </AppText>
          </Button>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <AppText typography="h3" style={{ color: colors.text.primary, marginBottom: 16 }}>
            Display Types
          </AppText>

          <View style={{ gap: 12 }}>
            <View>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Inline (Default)
              </AppText>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button display="inline" variant="primary">
                  <AppText typography="bodyBold" style={{ color: 'white' }}>
                    Button A
                  </AppText>
                </Button>
                <Button display="inline" variant="dark">
                  <AppText typography="bodyBold" style={{ color: 'white' }}>
                    Button B
                  </AppText>
                </Button>
              </View>
            </View>

            <View>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Block (Width 100%)
              </AppText>
              <Button display="block" variant="primary">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Block Button
                </AppText>
              </Button>
            </View>

            <View>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Full (Width 100%)
              </AppText>
              <Button display="full" variant="primary">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Full Button
                </AppText>
              </Button>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <AppText typography="h3" style={{ color: colors.text.primary, marginBottom: 16 }}>
            Disabled State (White Overlay)
          </AppText>

          <View style={styles.row}>
            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Active
              </AppText>
              <Button variant="primary">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Primary
                </AppText>
              </Button>
            </View>

            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Disabled
              </AppText>
              <Button variant="primary" disabled>
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Primary
                </AppText>
              </Button>
            </View>
          </View>

          <View style={[styles.row, { marginTop: 16 }]}>
            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Active (Dark)
              </AppText>
              <Button variant="dark">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Dark
                </AppText>
              </Button>
            </View>

            <View style={styles.item}>
              <AppText
                typography="label"
                style={{ color: primitives.color.slate[400], marginBottom: 8 }}
              >
                Disabled (Dark)
              </AppText>
              <Button variant="dark" disabled>
                <AppText typography="bodyBold" style={{ color: 'white' }}>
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
              <Button size="xlarge" variant="primary">
                <AppText typography="h4" style={{ color: 'white' }}>
                  XLarge
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Large
              </AppText>
              <Button size="large" variant="primary">
                <AppText typography="bodyBold" style={{ color: 'white' }}>
                  Large
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Medium
              </AppText>
              <Button size="medium" variant="primary">
                <AppText typography="body2" style={{ color: 'white' }}>
                  Medium
                </AppText>
              </Button>
            </View>

            <View style={styles.rowItem}>
              <AppText typography="label" style={{ color: primitives.color.slate[400], width: 60 }}>
                Small
              </AppText>
              <Button size="small" variant="primary">
                <AppText typography="captionBold" style={{ color: 'white' }}>
                  Small
                </AppText>
              </Button>
            </View>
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
    backgroundColor: '#E5E5E5',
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
