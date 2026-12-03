import 'server-only';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

type Tables = Database['public']['Tables'];

export type AdminDashboardData = {
  profil: Tables['profil']['Row'] | null;
  competences: Tables['competences']['Row'][];
  projets: Tables['projets']['Row'][];
  experiences: Tables['experiences']['Row'][];
  liensSociaux: Tables['liens_sociaux']['Row'][];
  apparence: Tables['apparence']['Row'] | null;
  seo: Tables['seo']['Row'] | null;
  parametres: Tables['parametres']['Row'] | null;
  certifications: Tables['certifications']['Row'][];
  ressources: Tables['ressources']['Row'][];
  messages: Tables['messages']['Row'][];
  analytics: Database['public']['Functions']['get_admin_site_analytics']['Returns'];
  analyticsError: string | null;
};

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createSupabaseServerClient();

  try {
    const [
      profilResult,
      competencesResult,
      projetsResult,
      experiencesResult,
      liensResult,
      apparenceResult,
      seoResult,
      parametresResult,
      certificationsResult,
      ressourcesResult,
      messagesResult,
      analyticsResult,
    ] = await Promise.all([
      supabase.from('profil').select('*').eq('id', 1).maybeSingle(),
      supabase.from('competences').select('*').order('ordre'),
      supabase.from('projets').select('*').order('ordre'),
      supabase.from('experiences').select('*').order('ordre'),
      supabase.from('liens_sociaux').select('*').order('ordre'),
      supabase.from('apparence').select('*').eq('id', 1).maybeSingle(),
      supabase.from('seo').select('*').eq('id', 1).maybeSingle(),
      supabase.from('parametres').select('*').eq('id', 1).maybeSingle(),
      supabase.from('certifications').select('*').order('ordre'),
      supabase.from('ressources').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: false }),
      supabase.rpc('get_admin_site_analytics', { p_since: null }),
    ]);

    let analytics = analyticsResult.data ?? [];
    let analyticsError: string | null = null;
    if (analyticsResult.error) {
      console.error('Admin analytics query failed.', analyticsResult.error.code);
      analytics = [];
      analyticsError =
        analyticsResult.error.code === 'PGRST202' ||
        analyticsResult.error.code === '42P01'
          ? 'Appliquez la migration supabase/migrations/005_site_analytics.sql dans Supabase, puis actualisez cette page.'
          : 'Les statistiques ne peuvent pas être chargées. Vérifiez la migration et les droits Supabase.';
    }

    if (
      profilResult.error ||
      competencesResult.error ||
      projetsResult.error ||
      experiencesResult.error ||
      liensResult.error ||
      apparenceResult.error ||
      seoResult.error ||
      parametresResult.error ||
      certificationsResult.error ||
      ressourcesResult.error ||
      messagesResult.error
    ) {
      console.error('Admin dashboard content query failed.', {
        profil: profilResult.error?.code,
        competences: competencesResult.error?.code,
        projets: projetsResult.error?.code,
        experiences: experiencesResult.error?.code,
        liensSociaux: liensResult.error?.code,
        apparence: apparenceResult.error?.code,
        seo: seoResult.error?.code,
        parametres: parametresResult.error?.code,
        certifications: certificationsResult.error?.code,
        ressources: ressourcesResult.error?.code,
        messages: messagesResult.error?.code,
      });
      throw new Error('Échec du chargement des contenus.');
    }

    return {
      profil: profilResult.data,
      competences: competencesResult.data,
      projets: projetsResult.data,
      experiences: experiencesResult.data,
      liensSociaux: liensResult.data,
      apparence: apparenceResult.data,
      seo: seoResult.data,
      parametres: parametresResult.data,
      certifications: certificationsResult.data,
      ressources: ressourcesResult.data,
      messages: messagesResult.data,
      analytics,
      analyticsError,
    };
  } catch {
    throw new Error(
      'Impossible de charger le tableau de bord. Vérifiez la connexion puis réessayez.',
    );
  }
}
