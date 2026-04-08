import { StyleSheet } from 'react-native';

import { AppText, semantics } from '@/shared';

import { formatVerseReference } from '../lib';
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
