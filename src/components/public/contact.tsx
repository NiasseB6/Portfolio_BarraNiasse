import { Mail, MapPin, Phone, Linkedin, MessageCircle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { profile } from '@/data/profile';
import { Reveal } from '@/components/public/motion';
import ContactForm from '@/components/public/contact-form';

export default async function Contact() {
  const t = await getTranslations('contact');
  const items = [
    {
      icon: Mail,
      label: 'Email',
      value: profile.email,
      href: `mailto:${profile.email}`,
    },
    {
      icon: Phone,
      label: 'Téléphone',
      value: profile.phone,
      href: `tel:${profile.phone.replace(/\s/g, '')}`,
    },
    {
      icon: MapPin,
      label: 'Localisation',
      value: profile.location,
      href: undefined,
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: profile.linkedin,
      href: profile.linkedin,
    },
    {
      icon: MessageCircle,
      label: t('whatsappLabel'),
      value: profile.whatsapp,
      href: 'https://wa.me/221772653558',
    },
  ];

  return (
    <section id="contact" className="section-pad relative bg-surface/30">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Travaillons <span className="text-ember-500">ensemble</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <p className="leading-relaxed text-muted-foreground">
              [Un court paragraphe d’accroche : pourquoi me contacter, quels
              types d’opportunités vous recherchez, vos disponibilités.]
            </p>
            <ul className="mt-8 space-y-3">
              {items.map((item) => {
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
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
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
                Envoyez-moi un message
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Réponse sous quelques jours ouvrés.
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
