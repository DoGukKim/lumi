import { Star } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, semantics, useSemanticColor } from '@/shared';

interface ReviewCardProps {
  title: string;
  rating: number;
  body: string;
  width: number;
}

export function ReviewCard({ title, rating, body, width }: ReviewCardProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.card, { width, backgroundColor: colors.bg.surface }]}>
      <AppText typography="titleSmall" style={styles.title}>
        {title}
      </AppText>
      <View style={styles.stars}>
        {Array.from({ length: rating }, function (_, i) {
          return (
            <Star
              key={i}
              size={18}
              color={colors.feedback.warning}
              fill={colors.feedback.warning}
            />
          );
        })}
      </View>

      <AppText typography="bodyMedium" colorToken="primary">
        {body}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: semantics.radius.xl,
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
  },
  title: {
    marginBottom: semantics.spacing['2xs'],
  },
  stars: {
    flexDirection: 'row',
    gap: semantics.spacing['3xs'],
    marginBottom: semantics.spacing.lg,
  },
});
