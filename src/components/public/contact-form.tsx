'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Veuillez saisir votre nom (2 caractères minimum).'),
  email: z.string().trim().email('Veuillez saisir une adresse email valide.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Veuillez préciser un sujet (3 caractères minimum).'),
  message: z
    .string()
    .trim()
    .min(20, 'Votre message est trop court (20 caractères minimum).')
    .max(2000, 'Votre message ne peut pas dépasser 2000 caractères.'),
  honeypot: z.string().max(0).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

type Status = 'idle' | 'sending' | 'success' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', honeypot: '' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (values.honeypot) return;
    setStatus('sending');
    setServerMessage(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          subject: values.subject,
          message: values.message,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setStatus('error');
        setServerMessage(
          data?.message ??
            'L’envoi a échoué. Vous pouvez me joindre directement par email.'
        );
        return;
      }
      setStatus('success');
      setServerMessage(
        data?.message ?? 'Votre message a bien été envoyé. Merci !'
      );
      reset();
    } catch {
      setStatus('error');
      setServerMessage(
        'Une erreur réseau est survenue. Merci de réessayer dans un instant.'
      );
    }
  };

  const fieldClass =
    'border-edge bg-night/60 text-foreground placeholder:text-muted-ink focus-visible:ring-ember-500/60';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Nom</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="Votre nom"
            className={fieldClass}
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
          {errors.name && (
            <p className="text-sm text-red-400" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
            className={fieldClass}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email && (
            <p className="text-sm text-red-400" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject">Sujet</Label>
        <Input
          id="contact-subject"
          placeholder="Objet de votre message"
          className={fieldClass}
          aria-invalid={Boolean(errors.subject)}
          {...register('subject')}
        />
        {errors.subject && (
          <p className="text-sm text-red-400" role="alert">
            {errors.subject.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder="Votre message…"
          className={`${fieldClass} resize-y`}
          aria-invalid={Boolean(errors.message)}
          {...register('message')}
        />
        {errors.message && (
          <p className="text-sm text-red-400" role="alert">
            {errors.message.message}
          </p>
        )}
      </div>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register('honeypot')}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          size="lg"
          disabled={status === 'sending'}
          className="bg-ember-500 text-[#0B0D12] hover:bg-ember-400 disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Envoi en cours…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden />
              Envoyer le message
            </>
          )}
        </Button>

        {status === 'success' && serverMessage && (
          <p className="text-sm font-medium text-emerald-400" role="status">
            {serverMessage}
          </p>
        )}
        {status === 'error' && serverMessage && (
          <p className="text-sm font-medium text-red-400" role="alert">
            {serverMessage}
          </p>
        )}
      </div>
    </form>
  );
}
