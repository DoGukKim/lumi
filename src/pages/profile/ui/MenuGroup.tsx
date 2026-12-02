import { type Href, router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useElevation, useSemanticColor } from '@/shared/config';

import { MenuItem } from './MenuItem';
import type { ProfileMenuGroup } from './profileMenuConfig';

interface MenuGroupProps {
  group: ProfileMenuGroup;
}

export function MenuGroup({ group }: MenuGroupProps) {
  const colors = useSemanticColor();
  const elevation = useElevation();

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.bg.surface,
            boxShadow: elevation.card,
            borderRadius: semantics.radius['xl'],
          },
        ]}
      >
        {group.items.map((item, index) => {
          const isLastItem = index === group.items.length - 1;
          return (
            <MenuItem
              key={item.id}
              label={item.label}
              icon={item.icon}
              onPress={() => {
                if ('action' in item) {
                  item.action();
                } else {
                  router.push(item.route as Href);
                }
              }}
              showSeparator={!isLastItem}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: semantics.spacing.xs,
  },
  card: {
    padding: semantics.spacing['3xs'],
  },
});
