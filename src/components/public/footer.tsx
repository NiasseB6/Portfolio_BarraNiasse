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
        <p className="text-sm text-muted-foreground">
          {t('copyright', {
            year: new Date().getFullYear(),
            name: nom,
          })}
        </p>
        <Link
          href="#accueil"
          className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t('backToTop')}
        </Link>
      </div>
    </footer>
  );
}
