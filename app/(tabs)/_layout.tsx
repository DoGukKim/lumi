import { Tabs } from 'expo-router';
import React from 'react';

import { useSemanticColor } from '@/shared/hooks';
import { HapticTab, IconSymbol } from '@/shared/ui';

export default function TabLayout() {
  const colors = useSemanticColor();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.action.primary,
        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
