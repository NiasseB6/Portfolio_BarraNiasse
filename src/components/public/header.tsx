'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LanguageSwitch from '@/components/public/language-switch';
import { ThemeSwitch } from '@/components/public/theme';
import { useTranslations } from 'next-intl';

const navItems = [
  { id: 'accueil', label: 'home' },
  { id: 'apropos', label: 'about' },
  { id: 'competences', label: 'skills' },
  { id: 'realisations', label: 'projects' },
  { id: 'experiences', label: 'experience' },
  { id: 'formation', label: 'education' },
  { id: 'certifications', label: 'certifications' },
  { id: 'contact', label: 'contact' },
];

export default function Header({
  initials,
  cvUrl,
  hasCertifications,
}: {
  initials: string;
  cvUrl: string | null;
  hasCertifications: boolean;
}) {
  const tNav = useTranslations('nav');
  const tHeader = useTranslations('header');
  const displayedNavItems = hasCertifications
    ? navItems
    : navItems.filter((item) => item.id !== 'certifications');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('accueil');
  const [pendingNavId, setPendingNavId] = useState<string | null>(null);
  const lockRef = useRef<number | null>(null);

  const lockNav = (id: string) => {
    setActive(id);
    if (lockRef.current) window.clearTimeout(lockRef.current);
    const unlock = () => {
      lockRef.current = null;
    };
    window.addEventListener('scrollend', unlock, { once: true });
    lockRef.current = window.setTimeout(unlock, 1400);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const update = () => {
      if (lockRef.current) return;
      const marker = window.innerHeight * 0.35;
      const doc = document.documentElement;
      const atBottom =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
      let current = navItems[0].id;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= marker) {
          current = item.id;
        }
      }
      if (atBottom) current = navItems[navItems.length - 1].id;
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (open || !pendingNavId) return;

    window.history.pushState(null, '', `#${pendingNavId}`);
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(pendingNavId)
        ?.scrollIntoView({ block: 'start' });
      setPendingNavId(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [open, pendingNavId]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-edge/80 bg-night/85 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center gap-5 sm:h-[4.5rem] xl:gap-6">
        <Link
          href="#accueil"
          data-analytics-event="click"
          data-analytics-target="navigation:accueil"
          className="shrink-0 font-heading text-lg font-semibold tracking-tight"
          aria-label={tHeader('backToTopLabel')}
        >
          <span className="text-foreground">{initials}</span>
          <span className="text-ember-500">.</span>
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center xl:flex"
          aria-label={tNav('mainNavigationLabel')}
        >
          {displayedNavItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-analytics-event="click"
              data-analytics-target={`navigation:${item.id}`}
              onClick={() => lockNav(item.id)}
              aria-current={active === item.id ? 'true' : undefined}
              className={`group relative whitespace-nowrap rounded-full px-2.5 py-2 text-sm transition-colors duration-300 ease-out ${
                active === item.id
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {active === item.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full border border-edge bg-surface"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{tNav(item.label)}</span>
              <span
                aria-hidden
                className="absolute inset-x-2.5 bottom-1 h-px origin-left scale-x-0 bg-gradient-to-r from-brand-300 to-ember-400 transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <LanguageSwitch />
          <ThemeSwitch />
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden border-edge bg-transparent text-foreground hover:bg-surface hover:text-foreground xl:inline-flex"
          >
            <a
              href={cvUrl ?? '/cv-barra-niasse.pdf'}
              download
              data-analytics-event="download"
              data-analytics-target="download:cv"
              aria-label={tHeader('downloadCvLabel')}
              className="gap-2"
            >
              <Download className="h-4 w-4" aria-hidden />
              {tHeader('downloadCv')}
            </a>
          </Button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            data-analytics-event="click"
            data-analytics-target="menu:toggle"
            aria-expanded={open}
            aria-label={
              open ? tHeader('closeMenuLabel') : tHeader('openMenuLabel')
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-edge text-foreground xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-b border-edge bg-night/95 backdrop-blur-md xl:hidden"
          >
            <nav
              className="container-x flex flex-col gap-1 py-4"
              aria-label={tNav('mobileNavigationLabel')}
            >
              {displayedNavItems.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={`#${item.id}`}
                  data-analytics-event="click"
                  data-analytics-target={`navigation:${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    lockNav(item.id);
                    setPendingNavId(item.id);
                    setOpen(false);
                  }}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index }}
                  className={`rounded-xl px-4 py-3 text-base ${
                    active === item.id
                      ? 'bg-surface text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  {tNav(item.label)}
                </motion.a>
              ))}
              <a
                href={cvUrl ?? '/cv-barra-niasse.pdf'}
                download
                data-analytics-event="download"
                data-analytics-target="download:cv"
                aria-label={tHeader('downloadCvLabel')}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center gap-2 rounded-xl border border-edge px-4 py-3 text-base text-foreground"
              >
                <Download className="h-4 w-4" aria-hidden />
                {tHeader('downloadCv')}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
