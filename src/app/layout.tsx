import './globals.css';
import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const siteUrl = process.env.SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Barra Niasse — Référent Digital | Product Designer',
    template: '%s — Barra Niasse',
  },
  description:
    'Portfolio de Barra Niasse, référent digital et product designer : communication digitale, marketing et création visuelle.',
  keywords: [
    'portfolio',
    'communication digitale',
    'community management',
    'design graphique',
    'marketing digital',
  ],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: siteUrl,
    siteName: 'Barra Niasse',
    title: 'Barra Niasse — Référent Digital | Product Designer',
    description:
      'Portfolio de Barra Niasse, référent digital et product designer : communication digitale, marketing et création visuelle.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Barra Niasse — Référent Digital | Product Designer',
    description:
      'Portfolio de Barra Niasse, référent digital et product designer : communication digitale, marketing et création visuelle.',
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${poppins.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.add('light');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-body">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
