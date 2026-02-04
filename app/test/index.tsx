import { Link, Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/hooks/use-semantic-color';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';

export default function TestIndexScreen() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
      <Stack.Screen options={{ title: 'Component Tests' }} />
      <AppText typography="h2" style={{ color: colors.text.primary, marginBottom: 24 }}>
        Component Tests
      </AppText>

      <View style={styles.list}>
        <Link href="/test/button" asChild>
          <Button display="block">
            <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
              Button Test
            </AppText>
          </Button>
        </Link>

        <Link href="/test/colors" asChild>
          <Button display="block">
            <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
              Color Tokens
            </AppText>
          </Button>
        </Link>

        <Link href="/test/switch" asChild>
          <Button display="block">
            <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
              Switch Test
            </AppText>
          </Button>
        </Link>

        <Link href="/test/bottom-sheet" asChild>
          <Button display="block">
            <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
              BottomSheet Test
            </AppText>
          </Button>
        </Link>

        <Link href="/test/asset" asChild>
          <Button display="block">
            <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
              Asset Test
            </AppText>
          </Button>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  list: {
    gap: 16,
  },
});
