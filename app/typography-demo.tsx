import { Stack } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Colors, Typography } from '@/shared/config';
import { CustomText } from '@/shared/ui';

const DEMO_SECTIONS = [
  {
    title: 'Display',
    items: [
      { variant: 'display-h1', weight: 'bold', label: 'H1 인재 함께', description: '30px Bold' },
      {
        variant: 'display-h2',
        weight: 'medium',
        label: 'H2 안계 함축',
        description: '30px Medium',
      },
      { variant: 'display-h3', weight: 'bold', label: 'H3 안계 함축', description: '20px Bold' },
      {
        variant: 'display-h4',
        weight: 'medium',
        label: 'H4 안계 함축',
        description: '20px Medium',
      },
      {
        variant: 'display-h5',
        weight: 'regular',
        label: 'H5 안계 함축 (Inter)',
        description: '16px Regular',
        style: { fontFamily: Typography.family.eng },
      },
    ],
  },
  {
    title: 'Headline',
    items: [
      { variant: 'headline-h1', weight: 'bold', label: 'H1 인계 함', description: '20px Bold' },
      {
        variant: 'headline-h2',
        weight: 'bold',
        label: 'H2 인계 함',
        description: '20px Bold +0.5s',
      },
      { variant: 'headline-b3', weight: 'medium', label: 'B3 안계 함', description: '16px Medium' },
      {
        variant: 'headline-b4',
        weight: 'regular',
        label: 'B4 안계 함',
        description: '12px Regular',
      },
    ],
  },
  {
    title: 'Body',
    items: [
      { variant: 'body-b1', weight: 'bold', label: 'B1 전잭합', description: '20px Bold' },
      { variant: 'body-b2', weight: 'medium', label: 'B2 전잭합', description: '15px Medium' },
      { variant: 'body-b3', weight: 'medium', label: 'B3 전잭 합', description: '12px Medium' },
      { variant: 'body-b4', weight: 'regular', label: 'B4 인재 합', description: '20px Regular' },
    ],
  },
  {
    title: 'Label & Caption',
    items: [
      { variant: 'label-b1', weight: 'medium', label: 'Label B1', description: '25px Medium' },
      {
        variant: 'caption-c1',
        weight: 'regular',
        label: 'Caption C1',
        description: '16px Regular',
      },
      {
        variant: 'caption-c2',
        weight: 'regular',
        label: 'Caption C2',
        description: '10px Regular',
      },
    ],
  },
];

export default function TypographyDemo() {
  return (
    <>
      <Stack.Screen options={{ title: 'Typography Demo' }} />
      <ScrollView contentContainerStyle={styles.container}>
        {DEMO_SECTIONS.map((section) => (
          <View key={section.title}>
            <CustomText variant="display-h1" style={styles.header}>
              {section.title}
            </CustomText>
            <View style={styles.section}>
              {section.items.map((item, index) => (
                <View key={index} style={styles.row}>
                  <CustomText variant={item.variant} weight={item.weight as any} style={item.style}>
                    {item.label}
                  </CustomText>
                  <CustomText variant={item.variant} weight={item.weight as any}>
                    {item.description}
                  </CustomText>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
    backgroundColor: '#fff',
  },
  header: {
    marginTop: 20,
    marginBottom: 10,
    color: Colors.light.tint,
  },
  section: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 10,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
});
