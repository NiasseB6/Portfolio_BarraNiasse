import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { defaultLocale, localeCookieName, locales, type Locale } from './config';

function isLocale(value: string | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

export default getRequestConfig(async () => {
  const cookieLocale = (await cookies()).get(localeCookieName)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
  const messages = {
    fr: () => import('../../messages/fr.json'),
    en: () => import('../../messages/en.json'),
  };

  return {
    locale,
    messages: (await messages[locale]()).default,
  };
});
