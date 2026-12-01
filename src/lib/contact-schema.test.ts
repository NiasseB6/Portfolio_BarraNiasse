import { describe, expect, it } from 'vitest';
import { contactSchema } from './contact-schema';

describe('contact form validation', () => {
  it('rejects messages longer than 2000 characters', () => {
    const result = contactSchema.safeParse({
      name: 'Barra',
      email: 'visitor@example.com',
      subject: 'Portfolio enquiry',
      message: 'A'.repeat(2001),
      honeypot: '',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a populated honeypot', () => {
    const result = contactSchema.safeParse({
      name: 'Barra',
      email: 'visitor@example.com',
      subject: 'Portfolio enquiry',
      message: 'A valid portfolio enquiry.',
      honeypot: 'bot',
    });

    expect(result.success).toBe(false);
  });

  it('counts Unicode characters consistently', () => {
    const result = contactSchema.safeParse({
      name: 'Barra',
      email: 'visitor@example.com',
      subject: 'Portfolio enquiry',
      message: '😀'.repeat(1001),
      honeypot: '',
    });

    expect(result.success).toBe(true);
  });
});
