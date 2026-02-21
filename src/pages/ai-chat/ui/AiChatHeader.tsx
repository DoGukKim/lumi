import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Clock } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '@/shared/config';
import { IS_ANDROID, useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

interface AiChatHeaderProps {
  title: string;
}

export function AiChatHeader({ title }: AiChatHeaderProps) {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  if (!IS_ANDROID) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + semantics.safeArea.header.offset }]}>
      <Pressable onPress={() => router.back()} style={styles.button} hitSlop={10}>
        <Ionicons name="close" size={24} color={colors.text.primary} />
      </Pressable>

      <AppText typography="h4" colorToken="primary" style={styles.title} numberOfLines={1}>
        {title}
      </AppText>

      <Pressable onPress={() => router.push('/ai-chat-history')} style={styles.button} hitSlop={10}>
        <Clock size={22} color={colors.text.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
