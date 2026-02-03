import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Switch } from '@/shared/ui';

export default function SwitchTestPage() {
  const [checked1, setChecked1] = useState(false);
  const [checked2, setChecked2] = useState(true);
  const [checked3, setChecked3] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: 'Switch Test' }} />
      <View style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.title}>Basic Toggle</Text>
          <View style={styles.row}>
            <Text>Value: {checked1 ? 'ON' : 'OFF'}</Text>
            <Switch checked={checked1} onChange={setChecked1} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Default ON</Text>
          <View style={styles.row}>
            <Text>Value: {checked2 ? 'ON' : 'OFF'}</Text>
            <Switch checked={checked2} onChange={setChecked2} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Disabled</Text>
          <View style={styles.row}>
            <Text>Disabled OFF</Text>
            <Switch checked={false} disabled />
          </View>
          <View style={styles.row}>
            <Text>Disabled ON</Text>
            <Switch checked={true} disabled />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>No Touch Effect</Text>
          <View style={styles.row}>
            <Text>No Haptic/Scale</Text>
            <Switch checked={checked3} onChange={setChecked3} hasTouchEffect={false} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.title}>Variant: Dark</Text>
          <View style={styles.row}>
            <Text>Dark ON (Slate/Gray)</Text>
            <Switch checked={true} variant="dark" />
          </View>
          <View style={styles.row}>
            <Text>Dark OFF</Text>
            <Switch checked={false} variant="dark" />
          </View>
        </View>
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
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
