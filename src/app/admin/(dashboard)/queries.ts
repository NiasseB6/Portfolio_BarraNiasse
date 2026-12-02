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
    ]);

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
    };
  } catch {
    throw new Error(
      'Impossible de charger le tableau de bord. Vérifiez la connexion puis réessayez.',
    );
  }
}
