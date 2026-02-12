import { Href, router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';

import { MenuItem } from './MenuItem';
import type { ProfileMenuGroup } from './profileMenuConfig';

interface MenuGroupProps {
  group: ProfileMenuGroup;
}

export function MenuGroup({ group }: MenuGroupProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.bg.surface,
            borderRadius: semantics.radius['2xl'],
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
    padding: semantics.spacing.xs,
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.01)',
  },
});
