import { z } from 'zod';

import { AppError, parseResponse, supabase } from '@/shared';

import { type LegalDocument, type LegalDocumentType, type LegalDocumentVersion } from '../model';

const VersionResponseSchema = z.object({
  id: z.number(),
  version_date: z.string(),
});

const DocumentResponseSchema = z.object({
  id: z.number(),
  type: z.string(),
  version_date: z.string(),
  content: z.string(),
});

function toVersion(dto: z.infer<typeof VersionResponseSchema>): LegalDocumentVersion {
  return {
    id: dto.id,
    versionDate: dto.version_date,
  };
}

function toDocument(dto: z.infer<typeof DocumentResponseSchema>): LegalDocument {
  return {
    id: dto.id,
    type: dto.type as LegalDocumentType,
    versionDate: dto.version_date,
    content: dto.content,
  };
}

export async function fetchLegalDocumentVersions(
  type: LegalDocumentType,
): Promise<LegalDocumentVersion[]> {
  const { data, error } = await supabase
    .from('legal_documents')
    .select('id, version_date')
    .eq('type', type)
    .eq('is_active', true)
    .order('version_date', { ascending: false });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  const dtos = parseResponse(
    z.array(VersionResponseSchema),
    data ?? [],
    'fetchLegalDocumentVersions',
  );
  return dtos.map(toVersion);
}

export async function fetchLegalDocument(
  type: LegalDocumentType,
  versionDate: string,
): Promise<LegalDocument> {
  const { data, error } = await supabase
    .from('legal_documents')
    .select('id, type, version_date, content')
    .eq('type', type)
    .eq('version_date', versionDate)
    .eq('is_active', true)
    .single();

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  const dto = parseResponse(DocumentResponseSchema, data, 'fetchLegalDocument');
  return toDocument(dto);
}
