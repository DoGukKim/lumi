import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';

export default function ProfileLayout() {
  const colors = useSemanticColor();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.bg.base },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: Platform.OS === 'ios',
          headerTransparent: Platform.OS === 'ios',
          headerTitle: '',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </Pressable>
          ),
        }}
      />
      <Stack.Screen
        name="settings/theme"
        options={{
          headerShown: Platform.OS === 'ios',
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ChevronLeft size={24} color={colors.text.primary} />
            </Pressable>
          ),
        }}
      />
      <Stack.Screen
        name="settings/saved-verses"
        options={{
          headerShown: Platform.OS === 'ios',
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ChevronLeft size={24} color={colors.text.primary} />
            </Pressable>
          ),
        }}
      />
      <Stack.Screen
        name="settings/widget"
        options={{
          headerShown: Platform.OS === 'ios',
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ChevronLeft size={24} color={colors.text.primary} />
            </Pressable>
          ),
        }}
      />
      <Stack.Screen
        name="settings/notification"
        options={{
          headerShown: Platform.OS === 'ios',
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ChevronLeft size={24} color={colors.text.primary} />
            </Pressable>
          ),
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  closeButton: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
