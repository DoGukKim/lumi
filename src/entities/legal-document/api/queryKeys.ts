import { type LegalDocumentType } from '../model';

const LEGAL_DOCUMENT_BASE = ['legal-documents'] as const;

export const legalDocumentKeys = {
  all: LEGAL_DOCUMENT_BASE,
  versions: (type: LegalDocumentType) => [...LEGAL_DOCUMENT_BASE, 'versions', type] as const,
  detail: (type: LegalDocumentType, versionDate: string) =>
    [...LEGAL_DOCUMENT_BASE, 'detail', type, versionDate] as const,
} as const;
