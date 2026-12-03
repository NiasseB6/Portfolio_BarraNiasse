import { z } from 'zod';

export const analyticsEventSchema = z
  .object({
    event: z.enum(['page_view', 'section_view', 'click', 'download']),
    target: z.string().regex(/^[a-z0-9:_-]{1,100}$/),
    locale: z.enum(['fr', 'en']),
  })
  .strict();

export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
