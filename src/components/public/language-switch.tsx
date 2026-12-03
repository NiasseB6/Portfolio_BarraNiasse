'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { localeCookieName } from '@/i18n/config';

export default function LanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations('language');
  const nextLocale = locale === 'fr' ? 'en' : 'fr';

  const switchLanguage = () => {
    document.cookie = `${localeCookieName}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={switchLanguage}
      data-analytics-event="click"
      data-analytics-target="language:toggle"
      aria-label={t('switchLabel')}
      title={t('switchTitle')}
      className="inline-flex h-9 items-center justify-center rounded-full border border-edge bg-surface/80 px-3 text-sm text-foreground"
    >
      {nextLocale.toUpperCase()}
    </button>
  );
}
