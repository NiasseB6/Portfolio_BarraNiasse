import { describe, expect, it } from 'vitest';
import { analyticsEventSchema } from './analytics-schema';

describe('analyticsEventSchema', () => {
  it('accepts known events and safe aggregate labels', () => {
    expect(
      analyticsEventSchema.safeParse({
        event: 'section_view',
        target: 'section:realisations',
        locale: 'fr',
      }).success,
    ).toBe(true);
  });

  it('rejects unknown event types and labels that could contain personal data', () => {
    expect(
      analyticsEventSchema.safeParse({
        event: 'visitor_identified',
        target: 'person@example.com',
        locale: 'fr',
      }).success,
    ).toBe(false);
    expect(
      analyticsEventSchema.safeParse({
        event: 'click',
        target: 'mailto:person@example.com',
        locale: 'fr',
      }).success,
    ).toBe(false);
  });
});
