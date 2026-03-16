import { useLocalSearchParams } from 'expo-router';

import { type LegalDocumentType } from '@/entities/legal-document';
import { LegalDocumentScreen } from '@/pages/legal-document';

export default function LegalDocumentRoute() {
  const { type } = useLocalSearchParams<{ type: string }>();

  return <LegalDocumentScreen type={type as LegalDocumentType} />;
}
