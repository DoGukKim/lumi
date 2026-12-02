import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { router, Stack } from 'expo-router';
import { ChevronLeft, X } from 'lucide-react-native';
import { Platform } from 'react-native';

import { useSemanticColor } from '@/shared/config';
import { HeaderButton } from '@/shared/ui/header-button';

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
    <BottomSheetModalProvider>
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
                onPress={() => router.dismiss()}
                icon={<X size={24} color={colors.text.primary} />}
              />
            ),
          }}
        />
        <Stack.Screen name="settings/theme" options={settingsOptions} />
        <Stack.Screen name="settings/saved-verses" options={settingsOptions} />
        <Stack.Screen name="settings/notification" options={settingsOptions} />
        <Stack.Screen name="legal/[type]" options={settingsOptions} />
      </Stack>
    </BottomSheetModalProvider>
  );
}
