import { z } from 'zod';

export const LegalDocumentTypeSchema = z.union([z.literal('privacy'), z.literal('terms')]);
export type LegalDocumentType = z.infer<typeof LegalDocumentTypeSchema>;

export const LegalDocumentVersionSchema = z.object({
  id: z.number(),
  versionDate: z.string(),
});
export type LegalDocumentVersion = z.infer<typeof LegalDocumentVersionSchema>;

export const LegalDocumentSchema = z.object({
  id: z.number(),
  type: LegalDocumentTypeSchema,
  versionDate: z.string(),
  content: z.string(),
});
export type LegalDocument = z.infer<typeof LegalDocumentSchema>;
