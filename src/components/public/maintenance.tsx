import { useTranslations } from 'next-intl';
import type { Locale } from '@/lib/content';
import type { Database } from '@/types/database';

type ParametresRow = Database['public']['Tables']['parametres']['Row'];

type MaintenanceProps = {
  locale: Locale;
  parametres: ParametresRow;
};

export default function Maintenance({
  locale,
  parametres,
}: MaintenanceProps) {
  const t = useTranslations('maintenance');
  const message =
    (locale === 'en'
      ? parametres.maintenance_message_en?.trim() ||
        parametres.maintenance_message_fr?.trim()
      : parametres.maintenance_message_fr?.trim() ||
        parametres.maintenance_message_en?.trim()) || t('defaultMessage');

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-16 text-foreground sm:px-8">
      <section className="card-surface w-full max-w-2xl p-8 text-center sm:p-12">
        <h1 className="font-heading text-3xl font-semibold leading-tight sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {message}
        </p>
      </section>
    </main>
  );
}
