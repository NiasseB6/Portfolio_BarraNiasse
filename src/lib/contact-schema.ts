import { z } from 'zod';

export type ContactValidationMessages = {
  nameMin: string;
  nameMax: string;
  emailInvalid: string;
  emailMax: string;
  subjectMin: string;
  subjectMax: string;
  messageMin: string;
  messageMax: string;
};

const frenchValidationMessages: ContactValidationMessages = {
  nameMin: 'Veuillez saisir votre nom (2 caractères minimum).',
  nameMax: 'Le nom ne peut pas dépasser 100 caractères.',
  emailInvalid: 'Veuillez saisir une adresse email valide.',
  emailMax: 'L’adresse email ne peut pas dépasser 150 caractères.',
  subjectMin: 'Veuillez préciser un sujet (3 caractères minimum).',
  subjectMax: 'Le sujet ne peut pas dépasser 150 caractères.',
  messageMin: 'Votre message est trop court (20 caractères minimum).',
  messageMax: 'Votre message ne peut pas dépasser 2000 caractères.',
};

export function createContactSchema(messages: ContactValidationMessages) {
  return z.object({
    name: z.string().trim().min(2, messages.nameMin).max(100, messages.nameMax),
    email: z
      .string()
      .trim()
      .email(messages.emailInvalid)
      .max(150, messages.emailMax),
    subject: z
      .string()
      .trim()
      .min(3, messages.subjectMin)
      .max(150, messages.subjectMax),
    message: z
      .string()
      .trim()
      .min(20, messages.messageMin)
      .refine((value) => Array.from(value).length <= 2000, messages.messageMax),
    honeypot: z.string().max(0).optional(),
  });
}

export const contactSchema = createContactSchema(frenchValidationMessages);
