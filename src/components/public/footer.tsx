import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function Footer({
  nom,
  initials,
}: {
  nom: string;
  initials: string;
}) {
  const t = await getTranslations('footer');

  return (
    <footer className="border-t border-edge bg-night">
      <div className="container-x flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <p className="font-heading text-sm font-semibold">
          {initials}
          <span className="text-ember-500">.</span>
        </p>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {t('copyright', {
              year: new Date().getFullYear(),
              name: nom,
            })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('privacyAnalytics')}
          </p>
        </div>
        <Link
          href="#accueil"
          data-analytics-event="click"
          data-analytics-target="navigation:accueil"
          className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t('backToTop')}
        </Link>
      </div>
    </footer>
  );
}
