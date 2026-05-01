import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';

import { type LegalDocumentType } from '../model/types';
import { fetchLegalDocument, fetchLegalDocumentVersions } from './fetchLegalDocument';
import { legalDocumentKeys } from './queryKeys';

function legalDocumentVersionsOptions(type: LegalDocumentType) {
  return queryOptions({
    queryKey: legalDocumentKeys.versions(type),
    queryFn: () => fetchLegalDocumentVersions(type),
    staleTime: Infinity,
  });
}

function legalDocumentOptions(type: LegalDocumentType, versionDate: string) {
  return queryOptions({
    queryKey: legalDocumentKeys.detail(type, versionDate),
    queryFn: () => fetchLegalDocument(type, versionDate),
    staleTime: Infinity,
  });
}

export function useLegalDocumentVersions(type: LegalDocumentType) {
  return useSuspenseQuery(legalDocumentVersionsOptions(type));
}

export function useLegalDocument(type: LegalDocumentType, versionDate: string) {
  return useSuspenseQuery(legalDocumentOptions(type, versionDate));
}
