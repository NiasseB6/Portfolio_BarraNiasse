'use client';

import { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Eye,
  Layers3,
  Mail,
  MousePointerClick,
} from 'lucide-react';
import type { Database, SiteAnalyticsEventType } from '@/types/database';

type AnalyticsRow =
  Database['public']['Functions']['get_admin_site_analytics']['Returns'][number];
type EventType = SiteAnalyticsEventType;
type Period = '7' | '30' | '90' | '365' | 'all';

const countFormatter = new Intl.NumberFormat('fr-FR');
const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const eventLabels: Record<EventType, string> = {
  page_view: 'Visites de la page',
  section_view: 'Sections consultées',
  click: 'Clics',
  download: 'Clics de téléchargement',
  message_sent: 'Messages envoyés',
};

const targetLabels: Record<string, string> = {
  home: 'Page d’accueil',
  'section:accueil': 'Accueil',
  'section:apropos': 'À propos',
  'section:competences': 'Compétences',
  'section:realisations': 'Réalisations',
  'section:experiences': 'Expériences',
  'section:formation': 'Formation',
  'section:certifications': 'Certifications',
  'section:contact': 'Contact',
  'contact:form': 'Formulaire de contact',
  'contact:email': 'Adresse e-mail',
  'contact:whatsapp': 'WhatsApp',
  'contact:location': 'Localisation',
  'contact:social': 'Réseaux sociaux',
  'contact:submit': 'Clic sur « Envoyer »',
  'cta:projects': 'Bouton « Voir les projets »',
  'cta:contact': 'Bouton « Me contacter »',
  'download:cv': 'CV',
  'language:toggle': 'Changement de langue',
  'theme:toggle': 'Changement de thème',
  'project:filter': 'Filtre des projets',
  'project:visit': 'Lien vers un projet',
  'project:source': 'Lien vers le code',
  'project:open': 'Ouverture d’un projet',
  'certification:verify': 'Vérification d’une certification',
  'menu:toggle': 'Ouverture du menu mobile',
  'button:other': 'Autre bouton',
  'link:other': 'Autre lien',
};

function formatTarget(target: string) {
  if (targetLabels[target]) return targetLabels[target];
  if (target.startsWith('navigation:')) {
    const section = targetLabels[`section:${target.slice('navigation:'.length)}`];
    return section ? `Navigation — ${section}` : target;
  }
  if (target.startsWith('project:open:')) {
    return `Ouverture du projet « ${target.slice('project:open:'.length)} »`;
  }
  return target.replaceAll(':', ' — ');
}

function formatCount(value: number) {
  return countFormatter.format(value);
}

export function AnalyticsPanel({
  rows,
  errorMessage,
}: {
  rows: AnalyticsRow[];
  errorMessage: string | null;
}) {
  const [period, setPeriod] = useState<Period>('30');
  const filteredRows = useMemo(() => {
    if (period === 'all') return rows;
    const days = Number(period);
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return rows.filter((row) => row.event_day >= cutoff);
  }, [period, rows]);

  const totals = useMemo(() => {
    const result: Record<EventType, number> = {
      page_view: 0,
      section_view: 0,
      click: 0,
      download: 0,
      message_sent: 0,
    };
    filteredRows.forEach((row) => {
      if (row.event_type in result) {
        result[row.event_type] += Number(row.total);
      }
    });
    return result;
  }, [filteredRows]);

  const targetTotals = useMemo(() => {
    const result = new Map<string, number>();
    filteredRows.forEach((row) => {
      if (row.event_type === 'section_view' || row.event_type === 'click' || row.event_type === 'download') {
        const key = `${row.event_type}:${row.target}`;
        result.set(key, (result.get(key) ?? 0) + Number(row.total));
      }
    });
    return Array.from(result.entries()).sort((first, second) => second[1] - first[1]);
  }, [filteredRows]);

  const dailyRows = useMemo(() => {
    const days = new Map<string, Record<EventType, number>>();
    filteredRows.forEach((row) => {
      const daily = days.get(row.event_day) ?? {
        page_view: 0,
        section_view: 0,
        click: 0,
        download: 0,
        message_sent: 0,
      };
      if (row.event_type in daily) {
        daily[row.event_type] += Number(row.total);
      }
      days.set(row.event_day, daily);
    });
    return Array.from(days.entries()).sort((first, second) =>
      second[0].localeCompare(first[0]),
    );
  }, [filteredRows]);

  const cards = [
    { type: 'page_view', Icon: Eye },
    { type: 'section_view', Icon: Layers3 },
    { type: 'click', Icon: MousePointerClick },
    { type: 'download', Icon: Download },
    { type: 'message_sent', Icon: Mail },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Statistiques du site
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Statistiques agrégées : elles ne stockent ni nom, ni adresse IP, ni
            identifiant de visiteur. Une visite correspond à un chargement de
            la page.
          </p>
        </div>
        <label className="space-y-2">
          <span className="text-sm text-foreground">Période</span>
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
            className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">90 derniers jours</option>
            <option value="365">12 derniers mois</option>
            <option value="all">Historique disponible</option>
          </select>
        </label>
      </div>

      {errorMessage && (
        <p
          className="rounded-xl border border-ember-500/30 bg-ember-500/10 p-4 text-sm text-foreground"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ type, Icon }) => (
          <article key={type} className="card-surface relative overflow-hidden p-5">
            <Icon
              className="absolute right-4 top-4 h-5 w-5 text-ember-500/70"
              aria-hidden
            />
            <p className="text-sm text-muted-foreground">{eventLabels[type]}</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-foreground">
              {formatCount(totals[type])}
            </p>
          </article>
        ))}
      </div>

      {filteredRows.length === 0 ? (
        <p className="card-surface p-6 text-muted-foreground">
          Aucune activité pour cette période. La collecte commence dès que la
          migration des statistiques est appliquée à Supabase.
        </p>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="card-surface p-5">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Sections et actions les plus consultées
              </h3>
              <div className="mt-4 max-h-[28rem] divide-y divide-edge overflow-auto">
                {targetTotals.map(([key, count]) => {
                  const separator = key.indexOf(':');
                  const type = key.slice(0, separator) as EventType;
                  const target = key.slice(separator + 1);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-foreground">
                          {formatTarget(target)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {eventLabels[type]}
                        </span>
                      </span>
                      <span className="font-medium tabular-nums text-foreground">
                        {formatCount(count)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card-surface overflow-hidden">
              <div className="flex items-center gap-2 border-b border-edge p-5">
                <BarChart3 className="h-5 w-5 text-ember-500" aria-hidden />
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Activité jour par jour
                </h3>
              </div>
              <div className="max-h-[28rem] overflow-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-surface text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-3 py-3 text-right font-medium">Visites</th>
                      <th className="px-3 py-3 text-right font-medium">Sections</th>
                      <th className="px-3 py-3 text-right font-medium">Clics</th>
                      <th className="px-3 py-3 text-right font-medium">Téléch. (clics)</th>
                      <th className="px-4 py-3 text-right font-medium">Messages</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {dailyRows.map(([day, counts]) => (
                      <tr key={day}>
                        <td className="whitespace-nowrap px-4 py-3 text-foreground">
                          {dayFormatter.format(new Date(`${day}T00:00:00.000Z`))}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatCount(counts.page_view)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatCount(counts.section_view)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatCount(counts.click)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatCount(counts.download)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatCount(counts.message_sent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <p className="text-xs text-muted-foreground">
            Les messages déjà présents sont repris par la migration; chaque
            nouvel envoi réussi est compté automatiquement. Les autres
            statistiques commencent à l’application de la migration et ne
            permettent pas d’identifier une personne. Les téléchargements
            correspondent aux clics sur le lien, pas à une confirmation
            d’enregistrement du fichier.
          </p>
        </>
      )}
    </div>
  );
}
