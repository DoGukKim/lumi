import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface AffirmationFooterProps {
  textColor: string;
  iconColor: string;
}

export function AffirmationFooter({ textColor, iconColor }: AffirmationFooterProps) {
  return (
    <View style={styles.footer}>
      <View style={styles.hintContainer}>
        <Ionicons name="chevron-up" size={24} color={iconColor} />
        <Text style={[styles.hintText, { color: textColor }]}>위로 스와이프하여 다음 말씀</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingBottom: 50,
    alignItems: 'center',
  },
  hintContainer: {
    alignItems: 'center',
    gap: 5,
    opacity: 0.6,
  },
  hintText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
