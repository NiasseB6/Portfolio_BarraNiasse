'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Project } from '@/types/content';

export default function ProjectModal({
  project,
  categoryLabel,
  onClose,
  onNavigate,
}: {
  project: Project | null;
  categoryLabel: string | null;
  onClose: () => void;
  onNavigate: (direction: 1 | -1) => void;
}) {
  const t = useTranslations('projects');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    setLightbox(null);
  }, [project?.slug]);

  const gallery = project?.gallery ?? [];
  const count = gallery.length;
  const title = project?.title ?? '';

  const step = useCallback(
    (dir: 1 | -1) => {
      if (count === 0) return;
      setIndex((i) => (i + dir + count) % count);
    },
    [count]
  );

  return (
    <>
      <Dialog open={Boolean(project)} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-edge bg-night p-0 sm:max-w-3xl sm:rounded-2xl">
          {project && categoryLabel && (
            <div>
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-2xl">
                {gallery[index] && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={gallery[index].src}
                        alt={gallery[index].alt}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 768px"
                      />
                    </motion.div>
                  </AnimatePresence>
                )}

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label={t('previousImage')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-edge bg-night/80 p-2 text-foreground backdrop-blur transition hover:bg-surface"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label={t('nextImage')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-edge bg-night/80 p-2 text-foreground backdrop-blur transition hover:bg-surface"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </button>
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                      {gallery.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={t('goToImage', { number: i + 1 })}
                          onClick={() => setIndex(i)}
                          className={`h-1.5 rounded-full transition-all ${
                            i === index ? 'w-5 bg-ember-500' : 'w-1.5 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}

                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => setLightbox(index)}
                    aria-label={t('enlargeImage')}
                    className="absolute right-3 top-3 rounded-full border border-edge bg-night/80 p-2 text-foreground backdrop-blur transition hover:bg-surface"
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>

              <div className="p-6 sm:p-8">
                <DialogHeader className="text-left">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full border border-edge px-3 py-1 uppercase tracking-wider">
                      {categoryLabel}
                    </span>
                    {project.period && <span>{project.period}</span>}
                  </div>
                  <DialogTitle className="mt-3 font-heading text-2xl font-semibold">
                    {title}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    {t('dialogDescription', { title })}
                  </DialogDescription>
                </DialogHeader>

                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {project.description}
                </p>

                {(project.role || (project.tools && project.tools.length > 0)) && (
                  <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                    {project.role && (
                      <div className="card-surface p-4">
                        <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                          {t('roleLabel')}
                        </dt>
                        <dd className="mt-1.5 text-sm text-foreground">
                          {project.role}
                        </dd>
                      </div>
                    )}
                    {project.tools && project.tools.length > 0 && (
                      <div className="card-surface p-4">
                        <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                          {t('toolsLabel')}
                        </dt>
                        <dd className="mt-2 flex flex-wrap gap-1.5">
                          {project.tools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full border border-edge bg-surface px-2.5 py-1 text-xs text-muted-foreground"
                            >
                              {tool}
                            </span>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}

                {count > 1 && (
                  <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {gallery.map((image, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-label={t('viewImage', { number: i + 1 })}
                        className={`relative aspect-square overflow-hidden rounded-lg border transition ${
                          i === index
                            ? 'border-ember-500'
                            : 'border-edge opacity-70 hover:opacity-100'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image.src}
                          alt={image.alt}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {project.projectUrl && (
                  <a
                    href={project.projectUrl}
                    data-analytics-event="click"
                    data-analytics-target="project:visit"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ember-700 transition hover:text-ember-700 dark:text-ember-400 dark:hover:text-ember-300"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    {t('viewProject')}
                  </a>
                )}
                {project.codeUrl && (
                  <a
                    href={project.codeUrl}
                    data-analytics-event="click"
                    data-analytics-target="project:source"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ember-700 transition hover:text-ember-700 dark:text-ember-400 dark:hover:text-ember-300"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    {t('viewCode')}
                  </a>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AnimatePresence>
        {lightbox !== null && project && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4 backdrop-blur"
            role="dialog"
            aria-modal="true"
            aria-label={t('lightboxLabel')}
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              aria-label={t('closeLightbox')}
              onClick={() => setLightbox(null)}
              className="absolute right-5 top-5 rounded-full border border-edge bg-surface p-2.5 text-foreground"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            <motion.img
              key={lightbox}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={gallery[lightbox]?.src}
              alt={gallery[lightbox]?.alt ?? project.title}
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label={t('previousImage')}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((i) => ((i ?? 0) - 1 + count) % count);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-edge bg-surface p-3 text-foreground"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={t('nextImage')}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((i) => ((i ?? 0) + 1) % count);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-edge bg-surface p-3 text-foreground"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
