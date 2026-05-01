import React from 'react';

import { useVerseData } from '../model/useVerseData';
import { VerseContent } from './VerseContent';
import { VerseFloatingButtons } from './VerseFloatingButtons';

export function VersePageContent() {
  const verseData = useVerseData();

  return (
    <>
      <VerseContent {...verseData} />
      <VerseFloatingButtons currentVerse={verseData.currentVerse} />
    </>
  );
}
