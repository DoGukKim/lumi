import { Star } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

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
      <AppText typography="subtitle2" style={styles.title}>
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

      <AppText typography="body2" colorToken="primary">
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
