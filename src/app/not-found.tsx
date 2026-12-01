import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <main
      id="contenu"
      tabIndex={-1}
      className="container-x flex min-h-screen items-center justify-center py-24"
    >
      <div className="card-surface w-full max-w-xl p-8 text-center sm:p-12">
        <p className="text-sm font-semibold tracking-[0.22em] text-muted-foreground">
          404
        </p>
        <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          {t('description')}
        </p>
        <Button asChild className="mt-8">
          <Link href="/">{t('backHome')}</Link>
        </Button>
      </div>
    </main>
  );
}
