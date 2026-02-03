import { Stack } from 'expo-router';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/shared/ui/bottom-sheet';

export default function BottomSheetTestPage() {
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [isOpen3, setIsOpen3] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: 'BottomSheet Test' }} />
      <View style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.title}>Basic BottomSheet</Text>
          <Text style={styles.description}>TDS dim (20%) and radius (28px) applied.</Text>
          <Button title="Open Basic Sheet" onPress={() => setIsOpen1(true)} />
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Dynamic Sizing</Text>
          <Text style={styles.description}>Sheet height adjusts to content.</Text>
          <Button title="Open Dynamic Sheet" onPress={() => setIsOpen2(true)} />
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Header Sheet</Text>
          <Text style={styles.description}>Sheet with fixed header.</Text>
          <Button title="Open Header Sheet" onPress={() => setIsOpen3(true)} />
        </View>

        {/* Basic Sheet */}
        <BottomSheet
          isOpen={isOpen1}
          onClose={() => setIsOpen1(false)}
          initialSnapIndex={1} // 50%
          snapPoints={['30%', '50%']}
        >
          <View style={styles.content}>
            <Text style={styles.sheetTitle}>Basic Sheet</Text>
            <Text>Check the corner radius and backdrop opacity.</Text>
            <Button title="Close" onPress={() => setIsOpen1(false)} />
          </View>
        </BottomSheet>

        {/* Dynamic Sheet */}
        <BottomSheet isOpen={isOpen2} onClose={() => setIsOpen2(false)} enableDynamicSizing>
          <View style={styles.content}>
            <Text style={styles.sheetTitle}>Dynamic Content</Text>
            <Text>This sheet has auto height.</Text>
            <View style={{ height: 100, backgroundColor: '#eee', marginVertical: 10 }} />
            <Text>More content...</Text>
            <Button title="Close" onPress={() => setIsOpen2(false)} />
          </View>
        </BottomSheet>

        {/* Header Sheet */}
        <BottomSheet
          isOpen={isOpen3}
          onClose={() => setIsOpen3(false)}
          enableDynamicSizing
          header={<BottomSheet.Header>저는 BottomSheet 제목이에요.</BottomSheet.Header>}
        >
          <View style={styles.content}>
            <Text>The header above is fixed and draggable.</Text>
            <View style={{ height: 200, backgroundColor: '#f0f0f0' }} />
            <Text>Scrollable content area...</Text>
            <Button title="Close" onPress={() => setIsOpen3(false)} />
          </View>
        </BottomSheet>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    gap: 30,
  },
  section: {
    gap: 10,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  description: {
    color: '#666',
    marginBottom: 10,
  },
  content: {
    gap: 20,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});
