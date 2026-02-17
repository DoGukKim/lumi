import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Platform } from 'react-native';

import { HeaderButton, useSemanticColor } from '@/shared';

function getSettingsScreenOptions(colors: ReturnType<typeof useSemanticColor>) {
  return {
    headerShown: Platform.OS === 'ios',
    headerTransparent: true,
    headerTitle: '',
    headerLeft: () => (
      <HeaderButton
        onPress={() => router.back()}
        icon={<ChevronLeft size={24} color={colors.text.primary} />}
      />
    ),
  } as const;
}

export default function ProfileLayout() {
  const colors = useSemanticColor();
  const settingsOptions = getSettingsScreenOptions(colors);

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
            <HeaderButton
              onPress={() => router.back()}
              icon={<Ionicons name="close" size={24} color={colors.text.primary} />}
            />
          ),
        }}
      />
      <Stack.Screen name="settings/theme" options={settingsOptions} />
      <Stack.Screen name="settings/saved-verses" options={settingsOptions} />
      <Stack.Screen name="settings/widget" options={settingsOptions} />
      <Stack.Screen name="settings/notification" options={settingsOptions} />
    </Stack>
  );
}
