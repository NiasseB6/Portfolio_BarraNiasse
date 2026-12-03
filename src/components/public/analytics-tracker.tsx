'use client';

import { useEffect, useRef } from 'react';
import type { Locale } from '@/i18n/config';

type AnalyticsEvent = 'page_view' | 'section_view' | 'click' | 'download';

async function recordAnalyticsEvent(
  event: AnalyticsEvent,
  target: string,
  locale: Locale,
) {
  try {
    const response = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, target, locale }),
      keepalive: true,
    });
    if (!response.ok) {
      console.error('Analytics event was rejected.', response.status);
    }
  } catch (error) {
    console.error(
      'Analytics event could not be recorded.',
      error instanceof Error ? error.name : typeof error,
    );
  }
}

export default function AnalyticsTracker({ locale }: { locale: Locale }) {
  const pageViewSent = useRef(false);
  const seenSections = useRef(new Set<string>());

  useEffect(() => {
    if (!pageViewSent.current) {
      pageViewSent.current = true;
      void recordAnalyticsEvent('page_view', 'home', locale);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || !entry.target.id) return;
          const target = `section:${entry.target.id}`;
          if (seenSections.current.has(target)) return;
          seenSections.current.add(target);
          void recordAnalyticsEvent('section_view', target, locale);
        });
      },
      { threshold: 0.1 },
    );
    document.querySelectorAll('main section[id]').forEach((section) => {
      observer.observe(section);
    });

    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>('a, button');
      if (!element) return;

      const type = element.dataset.analyticsEvent ?? 'click';
      const target =
        element.dataset.analyticsTarget ??
        (element.tagName === 'A' ? 'link:other' : 'button:other');
      if (
        (type === 'click' || type === 'download') &&
        target &&
        /^[a-z0-9:_-]{1,100}$/.test(target)
      ) {
        void recordAnalyticsEvent(type, target, locale);
      }
    };

    document.addEventListener('click', handleClick);
    return () => {
      observer.disconnect();
      document.removeEventListener('click', handleClick);
    };
  }, [locale]);

  return null;
}
