import { useLegalDocument } from '@/entities/legal-document';
import { type LegalDocumentType } from '@/entities/legal-document';

import { LegalMarkdownRenderer } from './LegalMarkdownRenderer';

interface LegalDocumentContentProps {
  type: LegalDocumentType;
  versionDate: string;
}

export function LegalDocumentContent({ type, versionDate }: LegalDocumentContentProps) {
  const { data } = useLegalDocument(type, versionDate);

  return <LegalMarkdownRenderer content={data.content} />;
}
