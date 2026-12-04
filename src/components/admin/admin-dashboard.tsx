'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  BarChart3,
  BriefcaseBusiness,
  BookOpen,
  Check,
  Circle,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Palette,
  Pencil,
  Plus,
  Search,
  Share2,
  Settings,
  Trash2,
  UserRound,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  deleteRecord,
  updateMessageRead,
  type AdminActionResult,
} from '@/app/mon-espace/(dashboard)/actions';
import type { AdminDashboardData } from '@/app/mon-espace/(dashboard)/queries';
import {
  accentColorOptions,
  brandColorOptions,
  type ContentTable,
} from '@/app/mon-espace/(dashboard)/schemas';
import { logoutAction } from '@/app/mon-espace/actions';
import { AnalyticsPanel } from './analytics-panel';
import { AdminRecordForm } from './admin-record-form';
import type { AdminField } from './field-types';

type ModuleId = 'overview' | 'statistics' | ContentTable | 'messages';
type DeletableTable =
  | 'competences'
  | 'projets'
  | 'experiences'
  | 'liens_sociaux'
  | 'certifications'
  | 'ressources'
  | 'messages';

type ModuleConfig = {
  title: string;
  singular: string;
  description: string;
  titleField: string;
  subtitleField: string;
  fields: AdminField[];
  singleton?: boolean;
};

type ResourceFilters = {
  title: string;
  type: string;
  module: string;
  thematique: string;
  competenceId: string;
};

const initialResourceFilters: ResourceFilters = {
  title: '',
  type: '',
  module: '',
  thematique: '',
  competenceId: '',
};

function getUniqueResourceValues(values: (string | null)[]) {
  return Array.from(
    new Set(
      values
        .map((value) => value?.trim() ?? '')
        .filter(Boolean),
    ),
  ).sort((first, second) => first.localeCompare(second));
}

const moduleConfigs: Record<ContentTable, ModuleConfig> = {
  profil: {
    title: 'Profil',
    singular: 'profil',
    description: 'Coordonnées, présentation, centres d’intérêt, photo et CV.',
    titleField: 'nom',
    subtitleField: 'titre_fr',
    singleton: true,
    fields: [
      { name: 'nom', label: 'Nom', kind: 'text', required: true, maxLength: 100 },
      { name: 'titre_fr', label: 'Titre (français)', kind: 'text', required: true, maxLength: 150 },
      { name: 'titre_en', label: 'Titre (anglais)', kind: 'text', maxLength: 150 },
      { name: 'accroche_fr', label: 'Accroche (français)', kind: 'textarea', required: true, maxLength: 300 },
      { name: 'accroche_en', label: 'Accroche (anglais)', kind: 'textarea', maxLength: 300 },
      { name: 'a_propos_fr', label: 'À propos (français)', kind: 'textarea', required: true, maxLength: 5000 },
      { name: 'a_propos_en', label: 'À propos (anglais)', kind: 'textarea', maxLength: 5000 },
      { name: 'centres_interet_fr', label: 'Centres d’intérêt (français)', kind: 'lines' },
      { name: 'centres_interet_en', label: 'Centres d’intérêt (anglais)', kind: 'lines' },
      { name: 'localisation', label: 'Localisation', kind: 'text', maxLength: 100 },
      {
        name: 'statut_disponibilite',
        label: 'Statut',
        kind: 'select',
        options: [
          { value: '', label: 'Aucun badge' },
          { value: 'en_poste', label: 'En poste' },
          { value: 'en_stage', label: 'En stage' },
          { value: 'disponible', label: 'Disponible' },
          { value: 'freelance', label: 'Disponible en freelance' },
        ],
      },
      { name: 'email', label: 'Adresse e-mail', kind: 'email', required: true },
      { name: 'whatsapp', label: 'WhatsApp', kind: 'tel', maxLength: 20 },
      { name: 'photo_url', label: 'Photo de profil', kind: 'url', uploadKind: 'image' },
      { name: 'cv_url', label: 'CV (PDF)', kind: 'url', uploadKind: 'document' },
    ],
  },
  competences: {
    title: 'Compétences',
    singular: 'compétence',
    description: 'Compétences, outils, niveau et ordre d’affichage.',
    titleField: 'nom_fr',
    subtitleField: 'categorie_fr',
    fields: [
      { name: 'nom_fr', label: 'Nom (français)', kind: 'text', required: true, maxLength: 100 },
      { name: 'nom_en', label: 'Nom (anglais)', kind: 'text', maxLength: 100 },
      { name: 'categorie_fr', label: 'Catégorie (français)', kind: 'text', required: true, maxLength: 100 },
      { name: 'categorie_en', label: 'Catégorie (anglais)', kind: 'text', maxLength: 100 },
      { name: 'niveau', label: 'Niveau (0 à 100)', kind: 'number', optional: true, min: 0, max: 100 },
      { name: 'outils', label: 'Outils', kind: 'lines' },
      { name: 'ordre', label: 'Ordre', kind: 'number', defaultValue: 0 },
    ],
  },
  projets: {
    title: 'Projets et réalisations',
    singular: 'projet',
    description: 'Contenus bilingues, médias, liens, publication et ordre.',
    titleField: 'titre_fr',
    subtitleField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', kind: 'text', required: true, maxLength: 80 },
      { name: 'titre_fr', label: 'Titre (français)', kind: 'text', required: true, maxLength: 150 },
      { name: 'titre_en', label: 'Titre (anglais)', kind: 'text', maxLength: 150 },
      { name: 'description_courte_fr', label: 'Description courte (français)', kind: 'textarea', required: true, maxLength: 300 },
      { name: 'description_courte_en', label: 'Description courte (anglais)', kind: 'textarea', maxLength: 300 },
      { name: 'description_longue_fr', label: 'Description longue (français)', kind: 'textarea', maxLength: 8000 },
      { name: 'description_longue_en', label: 'Description longue (anglais)', kind: 'textarea', maxLength: 8000 },
      { name: 'categorie', label: 'Catégorie', kind: 'text', maxLength: 60 },
      { name: 'periode', label: 'Période', kind: 'text', maxLength: 60 },
      { name: 'images', label: 'Images', kind: 'lines', uploadKind: 'image' },
      { name: 'technologies', label: 'Technologies', kind: 'lines' },
      { name: 'lien_projet', label: 'Lien du projet', kind: 'text' },
      { name: 'lien_code', label: 'Lien du code', kind: 'url' },
      {
        name: 'publie',
        label: 'Projet publié',
        kind: 'checkbox',
        defaultValue: true,
      },
      { name: 'ordre', label: 'Ordre', kind: 'number', defaultValue: 0 },
    ],
  },
  experiences: {
    title: 'Expériences et formations',
    singular: 'expérience ou formation',
    description: 'Parcours professionnel et formations, affichés selon leur ordre.',
    titleField: 'intitule_fr',
    subtitleField: 'organisation',
    fields: [
      {
        name: 'type',
        label: 'Type',
        kind: 'select',
        required: true,
        defaultValue: 'experience',
        options: [
          { value: 'experience', label: 'Expérience' },
          { value: 'formation', label: 'Formation' },
        ],
      },
      { name: 'intitule_fr', label: 'Intitulé (français)', kind: 'text', required: true, maxLength: 150 },
      { name: 'intitule_en', label: 'Intitulé (anglais)', kind: 'text', maxLength: 150 },
      { name: 'organisation', label: 'Organisation', kind: 'text', required: true, maxLength: 150 },
      { name: 'annee_debut', label: 'Année de début', kind: 'number', required: true, min: 1950, max: 2100 },
      { name: 'annee_fin', label: 'Année de fin (vide si en cours)', kind: 'number', optional: true, min: 1950, max: 2100 },
      { name: 'description_fr', label: 'Description (français)', kind: 'textarea', maxLength: 2000 },
      { name: 'description_en', label: 'Description (anglais)', kind: 'textarea', maxLength: 2000 },
      { name: 'ordre', label: 'Ordre', kind: 'number', defaultValue: 0 },
    ],
  },
  liens_sociaux: {
    title: 'Liens sociaux',
    singular: 'lien social',
    description: 'Réseaux et liens HTTPS affichés dans les contacts.',
    titleField: 'reseau',
    subtitleField: 'url',
    fields: [
      { name: 'reseau', label: 'Réseau', kind: 'text', required: true, maxLength: 40 },
      { name: 'url', label: 'URL HTTPS', kind: 'url', required: true },
      { name: 'ordre', label: 'Ordre', kind: 'number', defaultValue: 0 },
    ],
  },
  apparence: {
    title: 'Apparence',
    singular: 'apparence',
    description: 'Couleurs de marque, polices et thème autorisés par le schéma.',
    titleField: 'police_titres',
    subtitleField: 'police_texte',
    singleton: true,
    fields: [
      {
        name: 'couleur_principale',
        label: 'Couleur principale',
        kind: 'select',
        required: true,
        options: [...brandColorOptions],
      },
      {
        name: 'couleur_accent',
        label: 'Couleur accent',
        kind: 'select',
        required: true,
        options: [...accentColorOptions],
      },
      {
        name: 'police_titres',
        label: 'Police des titres',
        kind: 'select',
        required: true,
        options: [
          { value: 'Poppins', label: 'Poppins' },
          { value: 'Inter', label: 'Inter' },
        ],
        defaultValue: 'Poppins',
      },
      {
        name: 'police_texte',
        label: 'Police du texte',
        kind: 'select',
        required: true,
        options: [
          { value: 'Inter', label: 'Inter' },
          { value: 'Poppins', label: 'Poppins' },
        ],
        defaultValue: 'Inter',
      },
      { name: 'mode_sombre_actif', label: 'Activer le thème sombre', kind: 'checkbox', defaultValue: true },
    ],
  },
  seo: {
    title: 'SEO',
    singular: 'paramètres SEO',
    description:
      'Titre, description et image de partage du site. Les données structurées des sections reprennent les contenus des modules Profil, Compétences, Projets, Expériences, Certifications et Liens sociaux.',
    titleField: 'titre_site',
    subtitleField: 'description_site',
    singleton: true,
    fields: [
      { name: 'titre_site', label: 'Titre SEO du site', kind: 'text', required: true, maxLength: 70 },
      { name: 'description_site', label: 'Description SEO du site', kind: 'textarea', required: true, maxLength: 200 },
      { name: 'image_partage_url', label: 'Image de partage (Open Graph)', kind: 'url', uploadKind: 'image' },
    ],
  },
  parametres: {
    title: 'Maintenance',
    singular: 'maintenance',
    description: 'Mode maintenance et messages affichés aux visiteurs.',
    titleField: 'maintenance_active',
    subtitleField: 'maintenance_message_fr',
    singleton: true,
    fields: [
      { name: 'maintenance_active', label: 'maintenanceActiveLabel', kind: 'checkbox', defaultValue: false },
      { name: 'maintenance_message_fr', label: 'messageFrLabel', kind: 'textarea', maxLength: 300 },
      { name: 'maintenance_message_en', label: 'messageEnLabel', kind: 'textarea', maxLength: 300 },
    ],
  },
  certifications: {
    title: 'Certifications',
    singular: 'certification',
    description: 'Certifications, attestations et visibilité sur le portfolio.',
    titleField: 'titre_fr',
    subtitleField: 'organisme',
    fields: [
      { name: 'titre_fr', label: 'Titre (français)', kind: 'text', required: true, maxLength: 150 },
      { name: 'titre_en', label: 'Titre (anglais)', kind: 'text', maxLength: 150 },
      { name: 'organisme', label: 'Organisme', kind: 'text', required: true, maxLength: 150 },
      { name: 'date_obtention', label: 'Date d’obtention', kind: 'date', required: true },
      { name: 'lien_verification', label: 'Lien de vérification (HTTPS)', kind: 'url' },
      {
        name: 'attestation_path',
        label: 'Attestation',
        kind: 'text',
        readOnly: true,
        uploadKind: 'attestation',
      },
      { name: 'affichee', label: 'Afficher sur le portfolio', kind: 'checkbox', defaultValue: false },
      { name: 'ordre', label: 'Ordre', kind: 'number', defaultValue: 0 },
    ],
  },
  ressources: {
    title: 'Ressources',
    singular: 'ressource',
    description: 'Cours, documents et liens privés réservés à l’administration.',
    titleField: 'titre',
    subtitleField: 'source',
    fields: [
      {
        name: 'type',
        label: 'Type',
        kind: 'select',
        required: true,
        defaultValue: 'lien',
        options: [
          { value: 'lien', label: 'Lien' },
          { value: 'fichier', label: 'Fichier' },
        ],
      },
      { name: 'titre', label: 'Titre', kind: 'text', required: true, maxLength: 150 },
      { name: 'url', label: 'URL HTTPS', kind: 'url' },
      {
        name: 'fichier_path',
        label: 'Fichier',
        kind: 'text',
        readOnly: true,
        uploadKind: 'resource',
      },
      { name: 'description', label: 'Description', kind: 'textarea', maxLength: 1000 },
      { name: 'source', label: 'Source', kind: 'text', maxLength: 60 },
      { name: 'module', label: 'Module', kind: 'text', maxLength: 100 },
      { name: 'thematique', label: 'Thématique', kind: 'text', maxLength: 100 },
      {
        name: 'competence_id',
        label: 'Compétence associée',
        kind: 'select',
        options: [{ value: '', label: 'Aucune compétence' }],
      },
    ],
  },
};

const navigation: {
  id: ModuleId;
  label: string;
  Icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Vue d’ensemble', Icon: LayoutDashboard },
  { id: 'statistics', label: 'Statistiques', Icon: BarChart3 },
  { id: 'profil', label: 'Profil', Icon: UserRound },
  { id: 'competences', label: 'Compétences', Icon: Wrench },
  { id: 'projets', label: 'Projets', Icon: FolderKanban },
  { id: 'experiences', label: 'Expériences et formations', Icon: BriefcaseBusiness },
  { id: 'liens_sociaux', label: 'Liens sociaux', Icon: Share2 },
  { id: 'apparence', label: 'Apparence', Icon: Palette },
  { id: 'seo', label: 'SEO', Icon: Search },
  { id: 'parametres', label: 'Maintenance', Icon: Settings },
  { id: 'certifications', label: 'Certifications', Icon: Check },
  { id: 'ressources', label: 'Ressources', Icon: BookOpen },
  { id: 'messages', label: 'Messages reçus', Icon: Mail },
];

function readValue(record: object, key: string): unknown {
  return Object.getOwnPropertyDescriptor(record, key)?.value;
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string').join(', ') || '—';
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  return '—';
}

function getStringValues(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
}

function getRecords(
  data: AdminDashboardData,
  module: ContentTable | 'messages',
): object[] {
  switch (module) {
    case 'profil':
      return data.profil ? [data.profil] : [];
    case 'competences':
      return data.competences;
    case 'projets':
      return data.projets;
    case 'experiences':
      return data.experiences;
    case 'liens_sociaux':
      return data.liensSociaux;
    case 'apparence':
      return data.apparence ? [data.apparence] : [];
    case 'seo':
      return data.seo ? [data.seo] : [];
    case 'parametres':
      return data.parametres ? [data.parametres] : [];
    case 'certifications':
      return data.certifications;
    case 'ressources':
      return data.ressources;
    case 'messages':
      return data.messages;
  }
}

function getRecordId(record: object) {
  const value = readValue(record, 'id');
  return typeof value === 'string' ? value : undefined;
}

type AdminDashboardProps = {
  data: AdminDashboardData;
};

export function AdminDashboard({ data }: AdminDashboardProps) {
  const router = useRouter();
  const tMaintenance = useTranslations('maintenanceAdmin');
  const tResources = useTranslations('resourcesAdmin');
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [resourceFilters, setResourceFilters] =
    useState<ResourceFilters>(initialResourceFilters);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<object | null>(null);
  const [notice, setNotice] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const selectedConfigBase =
    activeModule !== 'overview' &&
    activeModule !== 'statistics' &&
    activeModule !== 'messages'
      ? moduleConfigs[activeModule]
      : null;
  const maintenanceFieldLabels: Record<string, string> = {
    maintenance_active: tMaintenance('maintenanceActiveLabel'),
    maintenance_message_fr: tMaintenance('messageFrLabel'),
    maintenance_message_en: tMaintenance('messageEnLabel'),
  };
  const selectedConfig =
    selectedConfigBase && activeModule === 'parametres'
      ? {
          ...selectedConfigBase,
          title: tMaintenance('title'),
          singular: tMaintenance('singular'),
          description: tMaintenance('description'),
          fields: selectedConfigBase.fields.map((field) => ({
            ...field,
            label: maintenanceFieldLabels[field.name] ?? field.label,
          })),
        }
      : selectedConfigBase && activeModule === 'ressources'
        ? {
            ...selectedConfigBase,
            fields: selectedConfigBase.fields.map((field) =>
              field.name === 'competence_id'
                ? {
                    ...field,
                    options: [
                      { value: '', label: 'Aucune compétence' },
                      ...data.competences.map((competence) => ({
                        value: competence.id,
                        label: competence.nom_fr,
                      })),
                    ],
                  }
                : field,
            ),
          }
        : selectedConfigBase;
  const getNavigationLabel = (id: ModuleId, label: string) =>
    id === 'parametres' ? tMaintenance('navigationLabel') : label;
  const resourceTypes = Array.from(
    new Set(data.ressources.map((resource) => resource.type)),
  ).sort();
  const resourceModules = getUniqueResourceValues(
    data.ressources.map((resource) => resource.module),
  );
  const resourceThematics = getUniqueResourceValues(
    data.ressources.map((resource) => resource.thematique),
  );
  const resourceCompetenceIds = new Set(
    data.ressources
      .map((resource) => resource.competence_id)
      .filter((id): id is string => id !== null),
  );
  const resourceCompetences = data.competences
    .filter((competence) => resourceCompetenceIds.has(competence.id))
    .sort((first, second) => first.nom_fr.localeCompare(second.nom_fr));
  const normalizedTitleFilter = resourceFilters.title.trim().toLocaleLowerCase();
  const filteredResources = data.ressources.filter(
    (resource) =>
      (!normalizedTitleFilter ||
        resource.titre.toLocaleLowerCase().includes(normalizedTitleFilter)) &&
      (!resourceFilters.type || resource.type === resourceFilters.type) &&
      (!resourceFilters.module ||
        resource.module?.trim() === resourceFilters.module) &&
      (!resourceFilters.thematique ||
        resource.thematique?.trim() === resourceFilters.thematique) &&
      (!resourceFilters.competenceId ||
        resource.competence_id === resourceFilters.competenceId),
  );
  const hasActiveResourceFilters = Object.values(resourceFilters).some(Boolean);
  const records =
    activeModule === 'overview' || activeModule === 'statistics'
      ? []
      : activeModule === 'ressources'
        ? filteredResources
        : getRecords(data, activeModule);
  const isSingleton = selectedConfig?.singleton === true;

  function openEditor(record: object | null) {
    setEditingRecord(record);
    setEditorOpen(true);
  }

  function handleSaved(message: string) {
    setEditorOpen(false);
    setNotice({ success: true, message });
    router.refresh();
  }

  async function handleDelete(table: DeletableTable, record: object) {
    const titleField = table === 'messages' ? 'nom' : moduleConfigs[table].titleField;
    const title = displayValue(readValue(record, titleField));
    if (!window.confirm(`Supprimer cet élément (${title}) ? Cette action est définitive.`)) {
      return;
    }

    const id = getRecordId(record);
    if (!id) {
      setNotice({ success: false, message: 'Identifiant introuvable.' });
      return;
    }

    let result: AdminActionResult;
    try {
      result = await deleteRecord(table, id);
    } catch (error) {
      console.error(
        'Admin delete action failed.',
        error instanceof Error ? error.name : typeof error,
      );
      setNotice({
        success: false,
        message: 'Suppression impossible. Actualisez la page puis réessayez.',
      });
      return;
    }
    setNotice({ success: result.success, message: result.message });
    if (result.success) router.refresh();
  }

  async function handleMessageRead(record: object) {
    const id = getRecordId(record);
    if (!id) {
      setNotice({ success: false, message: 'Identifiant introuvable.' });
      return;
    }

    let result: AdminActionResult;
    try {
      result = await updateMessageRead({
        id,
        lu: readValue(record, 'lu') !== true,
      });
    } catch (error) {
      console.error(
        'Admin message update action failed.',
        error instanceof Error ? error.name : typeof error,
      );
      setNotice({
        success: false,
        message: 'Mise à jour impossible. Actualisez la page puis réessayez.',
      });
      return;
    }
    setNotice({ success: result.success, message: result.message });
    if (result.success) router.refresh();
  }

  const contentModule =
    activeModule === 'overview' ||
    activeModule === 'statistics' ||
    activeModule === 'messages'
      ? null
      : activeModule;
  const editorRecordId =
    editingRecord && contentModule && !moduleConfigs[contentModule].singleton
      ? getRecordId(editingRecord)
      : undefined;
  const deletableModule: DeletableTable | undefined =
    activeModule === 'competences' ||
    activeModule === 'projets' ||
    activeModule === 'experiences' ||
    activeModule === 'liens_sociaux' ||
    activeModule === 'certifications' ||
    activeModule === 'ressources'
      ? activeModule
      : undefined;
  const activeNavigationItem = navigation.find(
    ({ id }) => id === activeModule,
  );
  const ActiveIcon = activeNavigationItem?.Icon ?? LayoutDashboard;

  return (
    <main
      id="contenu"
      tabIndex={-1}
      className="relative isolate min-h-screen overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-pattern [background-size:56px_56px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,black,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-500/15 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-ember-500/10 blur-[140px]"
      />
      <div className="container-x relative z-10 py-10 sm:py-14">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-edge pb-6">
        <div>
          <p className="eyebrow">
            <ActiveIcon className="h-3.5 w-3.5" aria-hidden />
            Espace privé
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
            {activeModule === 'overview'
              ? 'Tableau de bord'
              : activeModule === 'statistics'
                ? 'Statistiques'
                : activeModule === 'messages'
                  ? 'Messages reçus'
                  : moduleConfigs[activeModule].title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {activeModule === 'statistics'
              ? 'Consultez les visites, interactions et messages du portfolio.'
              : 'Gérez les contenus de votre portfolio depuis un seul espace.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/" prefetch={false}>
              <ExternalLink className="mr-2 h-4 w-4" aria-hidden />
              Voir le site
            </Link>
          </Button>
          <form action={logoutAction}>
            <Button type="submit" variant="outline">
              <LogOut className="mr-2 h-4 w-4" aria-hidden />
              Se déconnecter
            </Button>
          </form>
        </div>
      </header>

      {notice && (
        <p
          className={`mt-5 rounded-xl border border-edge bg-surface px-4 py-3 text-sm ${
            notice.success ? 'text-foreground' : 'text-destructive'
          }`}
          role={notice.success ? 'status' : 'alert'}
        >
          {notice.message}
        </p>
      )}

      {data.parametres?.maintenance_active && (
        <p
          className="mt-5 rounded-xl border border-ember-500/30 bg-ember-500/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          {tMaintenance('activeBanner')}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav
          className="card-surface flex gap-2 overflow-x-auto p-2 lg:sticky lg:top-6 lg:h-fit lg:flex-col lg:overflow-visible"
          aria-label="Navigation du tableau de bord"
        >
          {navigation.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveModule(id);
                setNotice(null);
              }}
              aria-current={activeModule === id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeModule === id
                  ? 'bg-surface text-foreground'
                  : 'text-muted-foreground hover:bg-surface/70 hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {getNavigationLabel(id, label)}
              {id === 'messages' && data.messages.filter((message) => !message.lu).length > 0 && (
                <span className="ml-auto rounded-full border border-edge px-2 py-0.5 text-xs text-foreground">
                  {data.messages.filter((message) => !message.lu).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <section className="min-w-0" aria-live="polite">
          {activeModule === 'overview' ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Projets', value: data.projets.length, Icon: FolderKanban },
                  { label: 'Compétences', value: data.competences.length, Icon: Wrench },
                  { label: 'Expériences et formations', value: data.experiences.length, Icon: BriefcaseBusiness },
                  {
                    label: 'Messages non lus',
                    value: data.messages.filter((message) => !message.lu).length,
                    Icon: Mail,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="card-surface relative overflow-hidden p-5"
                  >
                    <item.Icon
                      className="absolute right-4 top-4 h-5 w-5 text-ember-500/70"
                      aria-hidden
                    />
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="mt-2 font-heading text-3xl font-semibold text-foreground">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="card-surface p-5 sm:p-6">
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  Contenus administrables
                </h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  Sélectionnez un module pour consulter et gérer ses entrées. Les nouveaux projets restent masqués tant que vous ne les publiez pas.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {navigation
                    .filter(({ id }) => id !== 'overview' && id !== 'statistics')
                    .map(({ id, label, Icon }) => (
                      <Button
                        key={id}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveModule(id)}
                      >
                        <Icon className="mr-2 h-4 w-4" aria-hidden />
                        {getNavigationLabel(id, label)}
                      </Button>
                    ))}
                </div>
              </div>
            </div>
          ) : activeModule === 'statistics' ? (
            <AnalyticsPanel
              rows={data.analytics}
              errorMessage={data.analyticsError}
            />
          ) : activeModule === 'messages' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-foreground">
                    Messages reçus
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {records.length} message{records.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              {records.length === 0 ? (
                <div className="card-surface p-6 text-muted-foreground">
                  Aucun message reçu.
                </div>
              ) : (
                records.map((record) => {
                  const id = getRecordId(record);
                  const isRead = readValue(record, 'lu') === true;
                  const createdAt = readValue(record, 'created_at');
                  return (
                    <article key={id} className="card-surface space-y-4 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-heading text-lg font-semibold text-foreground">
                            {displayValue(readValue(record, 'nom'))}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-foreground">
                            {displayValue(readValue(record, 'sujet'))}
                          </p>
                          <a
                            href={`mailto:${displayValue(readValue(record, 'email'))}`}
                            className="text-sm text-ember-700 underline underline-offset-4 dark:text-ember-400"
                          >
                            {displayValue(readValue(record, 'email'))}
                          </a>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleMessageRead(record)}
                            aria-label={isRead ? 'Marquer comme non lu' : 'Marquer comme lu'}
                          >
                            {isRead ? <Circle className="mr-2 h-4 w-4" aria-hidden /> : <Check className="mr-2 h-4 w-4" aria-hidden />}
                            {isRead ? 'Non lu' : 'Marquer comme lu'}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete('messages', record)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" aria-hidden />
                            Supprimer
                          </Button>
                        </div>
                      </div>
                      {typeof createdAt === 'string' && (
                        <time
                          dateTime={createdAt}
                          className="block text-xs text-muted-foreground"
                        >
                          {new Date(createdAt).toLocaleString('fr-FR')}
                        </time>
                      )}
                      <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                        {displayValue(readValue(record, 'message'))}
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          ) : selectedConfig ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-foreground">
                    {selectedConfig.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedConfig.description}
                  </p>
                </div>
                <Button type="button" onClick={() => openEditor(null)}>
                  <Plus className="mr-2 h-4 w-4" aria-hidden />
                  {isSingleton
                    ? records.length
                      ? 'Modifier'
                      : 'Créer'
                    : `Ajouter ${selectedConfig.singular}`}
                </Button>
              </div>

              {activeModule === 'ressources' && (
                <div className="card-surface grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-6">
                    <label className="space-y-2">
                      <span className="text-sm text-foreground">
                        {tResources('searchLabel')}
                      </span>
                      <span className="relative block">
                        <Search
                          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden
                        />
                        <Input
                          value={resourceFilters.title}
                          onChange={(event) =>
                            setResourceFilters((current) => ({
                              ...current,
                              title: event.target.value,
                            }))
                          }
                          placeholder={tResources('searchPlaceholder')}
                          className="pl-9"
                        />
                      </span>
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm text-foreground">
                        {tResources('typeLabel')}
                      </span>
                      <select
                        value={resourceFilters.type}
                        onChange={(event) =>
                          setResourceFilters((current) => ({
                            ...current,
                            type: event.target.value,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="">{tResources('allTypes')}</option>
                        {resourceTypes.map((type) => (
                          <option key={type} value={type}>
                            {type === 'lien'
                              ? tResources('linkType')
                              : tResources('fileType')}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm text-foreground">
                        {tResources('moduleLabel')}
                      </span>
                      <select
                        value={resourceFilters.module}
                        onChange={(event) =>
                          setResourceFilters((current) => ({
                            ...current,
                            module: event.target.value,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="">{tResources('allModules')}</option>
                        {resourceModules.map((moduleName) => (
                          <option key={moduleName} value={moduleName}>
                            {moduleName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm text-foreground">
                        {tResources('thematiqueLabel')}
                      </span>
                      <select
                        value={resourceFilters.thematique}
                        onChange={(event) =>
                          setResourceFilters((current) => ({
                            ...current,
                            thematique: event.target.value,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="">{tResources('allThematics')}</option>
                        {resourceThematics.map((thematique) => (
                          <option key={thematique} value={thematique}>
                            {thematique}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-2">
                      <span className="text-sm text-foreground">
                        {tResources('competenceLabel')}
                      </span>
                      <select
                        value={resourceFilters.competenceId}
                        onChange={(event) =>
                          setResourceFilters((current) => ({
                            ...current,
                            competenceId: event.target.value,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="">{tResources('allCompetences')}</option>
                        {resourceCompetences.map((competence) => (
                          <option key={competence.id} value={competence.id}>
                            {competence.nom_fr}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 w-full self-end"
                      disabled={!hasActiveResourceFilters}
                      onClick={() => setResourceFilters(initialResourceFilters)}
                    >
                      {tResources('resetFilters')}
                    </Button>
                </div>
              )}

              {records.length === 0 ? (
                <div className="card-surface p-6 text-muted-foreground">
                    {activeModule === 'ressources' && data.ressources.length > 0
                      ? tResources('noResults')
                      : 'Aucun contenu pour le moment. Ajoutez une entrée pour commencer.'}
                </div>
              ) : (
                <div className="grid gap-4 xl:grid-cols-2">
                  {records.map((record) => {
                    const id = getRecordId(record) ?? selectedConfig.title;
                    const tools =
                      activeModule === 'competences'
                        ? getStringValues(readValue(record, 'outils'))
                        : [];
                    return (
                      <article key={id} className="card-surface space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate font-heading text-lg font-semibold text-foreground">
                              {displayValue(readValue(record, selectedConfig.titleField))}
                            </h3>
                            <p className="mt-1 truncate text-sm text-muted-foreground">
                              {displayValue(readValue(record, selectedConfig.subtitleField))}
                            </p>
                          </div>
                          {activeModule === 'projets' && (
                            <span className="shrink-0 rounded-full border border-edge px-2.5 py-1 text-xs text-muted-foreground">
                              {readValue(record, 'publie') === true ? 'Publié' : 'Brouillon'}
                            </span>
                          )}
                        </div>

                        {activeModule === 'experiences' && (
                          <p className="text-sm text-muted-foreground">
                            {readValue(record, 'type') === 'formation'
                              ? 'Formation'
                              : 'Expérience'}{' '}
                            · {displayValue(readValue(record, 'annee_debut'))}
                            {readValue(record, 'annee_fin')
                              ? ` – ${displayValue(readValue(record, 'annee_fin'))}`
                              : ''}
                          </p>
                        )}

                        {tools.length > 0 && (
                          <ul
                            aria-label="Outils"
                            className="flex flex-wrap gap-2"
                          >
                            {tools.map((tool, index) => (
                              <li
                                key={`${tool}-${index}`}
                                className="rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-xs text-foreground"
                              >
                                {tool}
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="flex flex-wrap justify-end gap-2 border-t border-edge pt-3">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEditor(record)}
                          >
                            <Pencil className="mr-2 h-4 w-4" aria-hidden />
                            Modifier
                          </Button>
                          {deletableModule && (
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleDelete(deletableModule, record)
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" aria-hidden />
                              Supprimer
                            </Button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>

      {contentModule && selectedConfig && (
        <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
          <DialogContent
            closeLabel="Fermer"
            className="max-h-[90vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle>
                {editingRecord
                  ? `Modifier : ${selectedConfig.singular}`
                  : `Ajouter : ${selectedConfig.singular}`}
              </DialogTitle>
              <DialogDescription>
                Les champs suivent la structure enregistrée dans Supabase.
              </DialogDescription>
            </DialogHeader>
            {editorOpen && (
              <AdminRecordForm
                key={`${contentModule}:${editorRecordId ?? 'nouveau'}`}
                table={contentModule}
                recordId={editorRecordId}
                record={editingRecord}
                fields={selectedConfig.fields}
                onCancel={() => setEditorOpen(false)}
                onSaved={handleSaved}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
      </div>
    </main>
  );
}
