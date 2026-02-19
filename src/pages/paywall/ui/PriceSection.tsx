import React from 'react';
import { StyleSheet, View } from 'react-native';

import { PAYWALL_COPY, usePurchase } from '@/features/subscription';
import { semantics } from '@/shared';
import { AppText, Button } from '@/shared/ui';

export function PriceSection() {
  const { purchase, loading } = usePurchase();

  return (
    <View style={styles.container}>
      <AppText typography="h3" style={styles.price}>
        {PAYWALL_COPY.price}
      </AppText>
      <Button
        variant="primary"
        size="xlarge"
        shape="pill"
        display="full"
        loading={loading}
        onPress={purchase}
      >
        <AppText typography="bodyBold" colorToken="inverse">
          {PAYWALL_COPY.ctaButton}
        </AppText>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: semantics.spacing.xl,
    gap: semantics.spacing.md,
  },
  price: {
    textAlign: 'center',
  },
});
