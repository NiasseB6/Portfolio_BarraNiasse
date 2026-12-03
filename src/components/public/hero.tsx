'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { fadeUp, staggerContainer } from '@/components/public/motion';
import type { ProfilContent } from '@/lib/content';
import {
  FigmaIcon,
  IllustratorIcon,
  TrelloIcon,
  NotionIcon,
  PhotoshopIcon,
} from '@/components/public/tool-icons';

const availabilityLabelKeys = {
  en_poste: 'availabilityEmployed',
  en_stage: 'availabilityInterning',
  disponible: 'availabilityAvailable',
  freelance: 'availabilityFreelance',
} as const;

export default function Hero({ profil }: { profil: ProfilContent }) {
  const t = useTranslations('hero');
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="accueil"
      className="relative flex min-h-screen items-center overflow-hidden pt-24"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-grid-pattern [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <div
        aria-hidden
        className="absolute -top-32 right-[-10%] h-[480px] w-[480px] rounded-full bg-brand-500/25 blur-[130px]"
      />
      <div
        aria-hidden
        className="absolute bottom-[-20%] left-[-8%] h-[420px] w-[420px] rounded-full bg-ember-500/15 blur-[130px]"
      />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          variants={staggerContainer}
          initial={shouldReduceMotion ? false : 'hidden'}
          animate={shouldReduceMotion ? undefined : 'visible'}
        >
          <motion.p variants={fadeUp} className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {t('eyebrow')}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="mt-5 font-heading text-4xl font-semibold leading-[1.12] tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            {profil.nom}
            <span className="text-ember-500">.</span>
            <span className="mt-3 block bg-gradient-to-r from-brand-300 via-brand-200 to-ember-400 bg-clip-text text-2xl font-medium text-transparent sm:text-3xl lg:text-4xl">
              {profil.titre}
            </span>
          </motion.h1>

          {profil.statut_disponibilite && (
            <motion.p
              variants={fadeUp}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1.5 text-sm text-foreground"
            >
              <span
                aria-hidden
                className="h-2 w-2 rounded-full bg-ember-500"
              />
              {t(availabilityLabelKeys[profil.statut_disponibilite])}
            </motion.p>
          )}

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {profil.accroche}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-ember-500 text-[#0B0D12] hover:bg-ember-400"
            >
              <a
                href="#realisations"
                data-analytics-event="click"
                data-analytics-target="cta:projects"
                className="gap-2"
              >
                {t('viewProjects')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-edge bg-transparent text-foreground hover:bg-surface hover:text-foreground"
            >
              <a
                href="#contact"
                data-analytics-event="click"
                data-analytics-target="cta:contact"
                className="gap-2"
              >
                <Mail className="h-4 w-4" aria-hidden />
                {t('contactMe')}
              </a>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 0.7, delay: 0.25, ease: 'easeOut' }
          }
          className="relative mx-auto hidden aspect-square w-full max-w-sm lg:block"
          aria-hidden
        >
          <div className="absolute inset-0 rounded-3xl border border-edge bg-surface/40 backdrop-blur-sm" />
          <div
            aria-hidden
            className="absolute inset-8 rounded-2xl bg-grid-pattern [background-size:32px_32px] opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]"
          />

          {[
            {
              Icon: FigmaIcon,
              label: 'Figma',
              className: 'left-8 top-8 h-20 w-20',
              iconClass: 'h-8 w-8',
              float: { y: [0, -12, 0] },
              duration: 6.5,
              delay: 0,
            },
            {
              Icon: IllustratorIcon,
              label: 'Illustrator',
              className: 'right-8 top-16 h-16 w-16',
              iconClass: 'h-7 w-7',
              float: { y: [0, 10, 0], rotate: [0, 4, 0] },
              duration: 7.5,
              delay: 0.6,
            },
            {
              Icon: TrelloIcon,
              label: 'Trello',
              className: 'bottom-10 left-14 h-16 w-16',
              iconClass: 'h-7 w-7',
              float: { y: [0, 12, 0] },
              duration: 5.8,
              delay: 1.1,
            },
            {
              Icon: PhotoshopIcon,
              label: 'Photoshop',
              className: 'left-1/2 top-1/2 h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2',
              iconClass: 'h-9 w-9',
              float: { y: [0, -8, 0], rotate: [0, 3, 0] },
              duration: 6.2,
              delay: 0.9,
            },
            {
              Icon: NotionIcon,
              label: 'Notion',
              className: 'bottom-16 right-12 h-[4.5rem] w-[4.5rem]',
              iconClass: 'h-9 w-9',
              float: { y: [0, -10, 0], rotate: [0, -5, 0] },
              duration: 7,
              delay: 0.4,
            },
          ].map(({ Icon, label, className, iconClass, float, duration, delay }) => (
            <motion.div
              key={label}
              className={`absolute flex items-center justify-center rounded-2xl border border-edge bg-night/80 shadow-[0_16px_40px_-16px_rgb(44_77_157_/_0.6)] backdrop-blur ${className}`}
              animate={shouldReduceMotion ? undefined : { ...float }}
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay,
                    }
              }
            >
              <Icon className={iconClass} />
              <span className="sr-only">{label}</span>
            </motion.div>
          ))}

          <motion.div
            className={`absolute bottom-28 left-8 h-2 w-2 rounded-full bg-ember-400 ${
              shouldReduceMotion ? '' : 'animate-pulse-soft'
            }`}
          />
          <motion.div
            className={`absolute right-24 top-8 h-1.5 w-1.5 rounded-full bg-brand-300 ${
              shouldReduceMotion ? '' : 'animate-pulse-soft'
            }`}
          />
        </motion.div>
      </div>

      <motion.a
        href="#apropos"
        aria-label={t('scrollToAboutLabel')}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-muted-foreground sm:flex"
        animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <span className="text-xs uppercase tracking-[0.2em]">{t('scroll')}</span>
        <ArrowRight className="h-4 w-4 rotate-90" aria-hidden />
      </motion.a>
    </section>
  );
}
