import { StyleSheet } from 'react-native';

import { semantics } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { formatVerseReference } from '../lib/formatVerseReference';
import type { Verse } from '../model/types';

interface VerseReferenceProps {
  verse: Verse;
}

export function VerseReference({ verse }: VerseReferenceProps) {
  return (
    <AppText typography="subtitle1" colorToken="secondary" style={styles.reference}>
      - {formatVerseReference(verse)} -
    </AppText>
  );
}

const styles = StyleSheet.create({
  reference: {
    marginTop: semantics.spacing['xs'],
  },
});
