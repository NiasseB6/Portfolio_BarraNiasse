'use client';

import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createContactSchema } from '@/lib/contact-schema';

type ContactFormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
};

type Status = 'idle' | 'sending' | 'success' | 'error';

export default function ContactForm() {
  const t = useTranslations('contact');
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const validationSchema = useMemo(
    () =>
      createContactSchema({
        nameMin: t('validation.nameMin'),
        nameMax: t('validation.nameMax'),
        emailInvalid: t('validation.emailInvalid'),
        emailMax: t('validation.emailMax'),
        subjectMin: t('validation.subjectMin'),
        subjectMax: t('validation.subjectMax'),
        messageMin: t('validation.messageMin'),
        messageMax: t('validation.messageMax'),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(validationSchema),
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
          honeypot: values.honeypot,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setStatus('error');
        setServerMessage(
          data?.message ??
            t('sendFailed')
        );
        return;
      }
      setStatus('success');
      setServerMessage(
        data?.message ?? t('successMessage')
      );
      reset();
    } catch {
      setStatus('error');
      setServerMessage(t('networkError'));
    }
  };

  const fieldClass =
    'border-edge bg-night/60 text-foreground placeholder:text-muted-ink focus-visible:ring-ember-500/60';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{t('nameLabel')}</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            maxLength={100}
            placeholder={t('namePlaceholder')}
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
          <Label htmlFor="contact-email">{t('emailLabel')}</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            maxLength={150}
            placeholder={t('emailPlaceholder')}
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
        <Label htmlFor="contact-subject">{t('subjectLabel')}</Label>
        <Input
          id="contact-subject"
          placeholder={t('subjectPlaceholder')}
          maxLength={150}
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
        <Label htmlFor="contact-message">{t('messageLabel')}</Label>
        <Textarea
          id="contact-message"
          rows={6}
          maxLength={2000}
          aria-describedby="contact-message-limit"
          placeholder={t('messagePlaceholder')}
          className={`${fieldClass} resize-y`}
          aria-invalid={Boolean(errors.message)}
          {...register('message')}
        />
        <p id="contact-message-limit" className="text-xs text-muted-foreground">
          {t('characterLimit')}
        </p>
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
          data-analytics-event="click"
          data-analytics-target="contact:submit"
          disabled={status === 'sending'}
          className="bg-ember-500 text-[#0B0D12] hover:bg-ember-400 disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              {t('sendingMessage')}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden />
              {t('sendMessage')}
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
