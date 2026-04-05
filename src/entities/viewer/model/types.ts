import { z } from 'zod';

export const ViewerSchema = z.object({
  id: z.string(),
});

export type Viewer = z.infer<typeof ViewerSchema>;
