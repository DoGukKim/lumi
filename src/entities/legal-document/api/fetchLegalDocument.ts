import { z } from 'zod';

import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib/errors';
import { parseResponse } from '@/shared/lib/validation';

import {
  type LegalDocument,
  type LegalDocumentType,
  LegalDocumentTypeSchema,
  type LegalDocumentVersion,
} from '../model/types';

const LegalDocumentVersionDtoSchema = z.object({
  id: z.number(),
  version_date: z.string(),
});

const LegalDocumentDtoSchema = z.object({
  id: z.number(),
  type: LegalDocumentTypeSchema,
  version_date: z.string(),
  content: z.string(),
});

function toVersion(dto: z.infer<typeof LegalDocumentVersionDtoSchema>): LegalDocumentVersion {
  return {
    id: dto.id,
    versionDate: dto.version_date,
  };
}

function toDocument(dto: z.infer<typeof LegalDocumentDtoSchema>): LegalDocument {
  return {
    id: dto.id,
    type: dto.type,
    versionDate: dto.version_date,
    content: dto.content,
  };
}

export async function fetchLegalDocumentVersions(
  type: LegalDocumentType,
): Promise<LegalDocumentVersion[]> {
  const { data, error } = await supabase.rpc('get_legal_document_versions', {
    p_type: type,
  });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  return parseResponse(
    z.array(LegalDocumentVersionDtoSchema),
    data ?? [],
    'fetchLegalDocumentVersions',
  ).map(toVersion);
}

export async function fetchLegalDocument(
  type: LegalDocumentType,
  versionDate: string,
): Promise<LegalDocument> {
  const { data, error } = await supabase.rpc('get_legal_document', {
    p_type: type,
    p_version_date: versionDate,
  });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  const dtos = parseResponse(z.array(LegalDocumentDtoSchema), data ?? [], 'fetchLegalDocument');

  if (dtos.length === 0) {
    throw new AppError('문서를 찾을 수 없습니다', 'NOT_FOUND');
  }

  return toDocument(dtos[0]);
}
