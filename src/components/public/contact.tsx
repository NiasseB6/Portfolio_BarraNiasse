import {
  ExternalLink,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/public/motion';
import ContactForm from '@/components/public/contact-form';
import type { ProfilContent } from '@/lib/content';
import type { Database } from '@/types/database';

type SocialLink = Database['public']['Tables']['liens_sociaux']['Row'];

export default async function Contact({
  profil,
  liensSociaux,
}: {
  profil: ProfilContent;
  liensSociaux: SocialLink[];
}) {
  const t = await getTranslations('contact');
  const items: {
    icon: LucideIcon;
    label: string;
    value: string;
    href?: string;
    analyticsTarget: string;
  }[] = [
    {
      icon: Mail,
      label: t('emailLabel'),
      value: profil.email,
      href: `mailto:${profil.email}`,
      analyticsTarget: 'contact:email',
    },
    ...(profil.whatsapp
      ? [
          {
            icon: Phone,
            label: t('whatsappLabel'),
            value: profil.whatsapp,
            href: `https://wa.me/${profil.whatsapp.replace(/\D/g, '')}`,
            analyticsTarget: 'contact:whatsapp',
          },
        ]
      : []),
    ...(profil.localisation
      ? [
          {
            icon: MapPin,
            label: t('locationLabel'),
            value: profil.localisation,
            analyticsTarget: 'contact:location',
          },
        ]
      : []),
    ...liensSociaux.map((link) => ({
      icon: link.reseau.toLowerCase().includes('linkedin')
        ? Linkedin
        : link.reseau.toLowerCase().includes('whatsapp')
          ? MessageCircle
          : ExternalLink,
      label: link.reseau,
      value: link.url,
      href: link.url,
      analyticsTarget: 'contact:social',
    })),
  ];

  return (
    <section id="contact" className="section-pad relative bg-surface/30">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('headingLead')}{' '}
            <span className="text-ember-500">{t('headingHighlight')}</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <p className="leading-relaxed text-muted-foreground">
              {profil.accroche}
            </p>
            <ul className="mt-8 space-y-3">
              {items.map((item, index) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-edge bg-night/60 text-brand-500 dark:text-brand-300">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="block truncate text-sm text-foreground">
                        {item.value}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={`${item.label}-${index}`}>
                    {item.href ? (
                      <a
                        href={item.href}
                        data-analytics-event="click"
                        data-analytics-target={item.analyticsTarget}
                        target={item.href.startsWith('http') ? '_blank' : undefined}
                        rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="card-surface flex items-center gap-4 p-4 transition-colors hover:border-brand-400/50"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="card-surface flex items-center gap-4 p-4">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal>
            <div className="card-surface p-6 sm:p-8">
              <h3 className="font-heading text-xl font-semibold">
                {t('formHeading')}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t('responseTime')}
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
