'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  appearanceSchema,
  certificationSchema,
  competenceSchema,
  contentMutationSchema,
  experienceSchema,
  maintenanceSchema,
  messageUpdateSchema,
  profileSchema,
  projectSchema,
  resourceSchema,
  seoSchema,
  socialLinkSchema,
  type ContentTable,
} from './schemas';

export type AdminActionResult =
  | { success: true; message: string; url?: string }
  | { success: false; message: string };

type MutationResponse = { error: { code: string } | null };
type AdminAccessResult =
  | { supabase: Awaited<ReturnType<typeof createSupabaseServerClient>> }
  | { error: AdminActionResult };

const invalidFieldsMessage = 'Vérifiez les champs du formulaire.';
const saveErrorMessage =
  'Enregistrement impossible. Vérifiez les champs puis réessayez.';
const deleteErrorMessage =
  'Suppression impossible. Actualisez la page puis réessayez.';
const adminAccessErrorMessage =
  'Vérification de la session impossible. Actualisez la page puis réessayez.';

function logActionFailure(stage: string, error: unknown) {
  const details =
    error instanceof Error
      ? { name: error.name }
      : typeof error === 'object' && error !== null && 'code' in error
        ? { code: error.code }
        : { type: typeof error };

  console.error(`Admin action failed during ${stage}.`, details);
}

async function requireAdmin(): Promise<AdminAccessResult> {
  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    logActionFailure('client initialization', error);
    return {
      error: { success: false, message: adminAccessErrorMessage },
    };
  }

  let userResult: Awaited<ReturnType<typeof supabase.auth.getUser>>;
  try {
    userResult = await supabase.auth.getUser();
  } catch (error) {
    logActionFailure('session verification', error);
    return {
      error: { success: false, message: adminAccessErrorMessage },
    };
  }

  const {
    data: { user },
    error: userError,
  } = userResult;
  if (userError || !user) {
    redirect('/mon-espace/login');
  }

  let adminResult: Awaited<ReturnType<typeof supabase.rpc<'is_admin'>>>;
  try {
    adminResult = await supabase.rpc('is_admin');
  } catch (error) {
    logActionFailure('admin authorization check', error);
    return {
      error: { success: false, message: adminAccessErrorMessage },
    };
  }

  const { data: isAdmin, error: adminError } = adminResult;
  if (adminError || !isAdmin) {
    redirect('/mon-espace/login');
  }

  return { supabase };
}

async function runMutation(
  request: PromiseLike<MutationResponse>,
  successMessage: string,
  errorMessage = saveErrorMessage,
): Promise<AdminActionResult> {
  try {
    const { error } = await request;
    if (error) {
      logActionFailure('database mutation', error);
      return {
        success: false,
        message:
          error.code === '23505'
            ? 'Une valeur identique existe déjà.'
            : errorMessage,
      };
    }

    revalidatePath('/mon-espace');
    revalidatePath('/');
    return { success: true, message: successMessage };
  } catch (error) {
    logActionFailure('database mutation', error);
    return { success: false, message: errorMessage };
  }
}

export async function saveRecord(
  input: unknown,
  recordId?: string,
): Promise<AdminActionResult> {
  const mutation = contentMutationSchema.safeParse(input);
  if (!mutation.success) {
    return { success: false, message: invalidFieldsMessage };
  }

  const { table, values } = mutation.data;
  const access = await requireAdmin();
  if ('error' in access) return access.error;
  const { supabase } = access;

  switch (table) {
    case 'profil': {
      const parsed = profileSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      return runMutation(
        supabase
          .from('profil')
          .upsert({ id: 1, ...parsed.data }, { onConflict: 'id' }),
        'Profil enregistré.',
      );
    }
    case 'competences': {
      const parsed = competenceSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('competences')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Compétence mise à jour.',
        );
      }
      return runMutation(
        supabase.from('competences').insert(parsed.data).select('id').single(),
        'Compétence créée.',
      );
    }
    case 'projets': {
      const parsed = projectSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('projets')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Projet mis à jour.',
        );
      }
      return runMutation(
        supabase.from('projets').insert(parsed.data).select('id').single(),
        'Projet créé. Il reste masqué tant qu’il n’est pas publié.',
      );
    }
    case 'experiences': {
      const parsed = experienceSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('experiences')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Expérience ou formation mise à jour.',
        );
      }
      return runMutation(
        supabase.from('experiences').insert(parsed.data).select('id').single(),
        'Expérience ou formation créée.',
      );
    }
    case 'liens_sociaux': {
      const parsed = socialLinkSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('liens_sociaux')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Lien social mis à jour.',
        );
      }
      return runMutation(
        supabase
          .from('liens_sociaux')
          .insert(parsed.data)
          .select('id')
          .single(),
        'Lien social créé.',
      );
    }
    case 'apparence': {
      const parsed = appearanceSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      return runMutation(
        supabase
          .from('apparence')
          .upsert({ id: 1, ...parsed.data }, { onConflict: 'id' }),
        'Apparence enregistrée.',
      );
    }
    case 'seo': {
      const parsed = seoSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      return runMutation(
        supabase
          .from('seo')
          .upsert({ id: 1, ...parsed.data }, { onConflict: 'id' }),
        'Paramètres SEO enregistrés.',
      );
    }
    case 'parametres': {
      const parsed = maintenanceSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      const t = await getTranslations('maintenanceAdmin');
      return runMutation(
        supabase
          .from('parametres')
          .upsert({ id: 1, ...parsed.data }, { onConflict: 'id' }),
        t('saved'),
      );
    }
    case 'certifications': {
      const parsed = certificationSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('certifications')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Certification mise à jour.',
        );
      }
      return runMutation(
        supabase
          .from('certifications')
          .insert(parsed.data)
          .select('id')
          .single(),
        'Certification créée.',
      );
    }
    case 'ressources': {
      const parsed = resourceSchema.safeParse(values);
      if (!parsed.success) {
        return { success: false, message: invalidFieldsMessage };
      }
      if (recordId) {
        const validId = z.string().uuid().safeParse(recordId);
        if (!validId.success) {
          return { success: false, message: invalidFieldsMessage };
        }
        return runMutation(
          supabase
            .from('ressources')
            .update(parsed.data)
            .eq('id', validId.data)
            .select('id')
            .single(),
          'Ressource mise à jour.',
        );
      }
      return runMutation(
        supabase.from('ressources').insert(parsed.data).select('id').single(),
        'Ressource créée.',
      );
    }
  }
}

const deletableTableSchema = z.enum([
  'competences',
  'projets',
  'experiences',
  'liens_sociaux',
  'messages',
  'certifications',
  'ressources',
]);

export async function deleteRecord(
  tableValue: unknown,
  recordIdValue: unknown,
): Promise<AdminActionResult> {
  const table = deletableTableSchema.safeParse(tableValue);
  const recordId = z.string().uuid().safeParse(recordIdValue);
  if (!table.success || !recordId.success) {
    return { success: false, message: invalidFieldsMessage };
  }

  const access = await requireAdmin();
  if ('error' in access) return access.error;
  const { supabase } = access;
  const tableName = table.data;
  const successMessage =
    tableName === 'messages' ? 'Message supprimé.' : 'Contenu supprimé.';

  switch (tableName) {
    case 'competences':
      return runMutation(
        supabase
          .from('competences')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'projets':
      return runMutation(
        supabase
          .from('projets')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'experiences':
      return runMutation(
        supabase
          .from('experiences')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'liens_sociaux':
      return runMutation(
        supabase
          .from('liens_sociaux')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'messages':
      return runMutation(
        supabase
          .from('messages')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'certifications':
      return runMutation(
        supabase
          .from('certifications')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        successMessage,
        deleteErrorMessage,
      );
    case 'ressources': {
      let resource: { type: 'fichier' | 'lien'; fichier_path: string | null };
      try {
        const result = await supabase
          .from('ressources')
          .select('type, fichier_path')
          .eq('id', recordId.data)
          .single();
        if (result.error || !result.data) {
          if (result.error) logActionFailure('resource lookup', result.error);
          return { success: false, message: deleteErrorMessage };
        }
        resource = result.data;
      } catch (error) {
        logActionFailure('resource lookup', error);
        return { success: false, message: deleteErrorMessage };
      }

      if (resource.type === 'fichier') {
        const filePath = resourceSchema.shape.fichier_path.safeParse(
          resource.fichier_path,
        );
        if (!filePath.success || !filePath.data) {
          return { success: false, message: deleteErrorMessage };
        }
        try {
          const { error } = await supabase.storage
            .from('ressources')
            .remove([filePath.data]);
          if (error) {
            logActionFailure('resource file deletion', error);
            return { success: false, message: deleteErrorMessage };
          }
        } catch (error) {
          logActionFailure('resource file deletion', error);
          return { success: false, message: deleteErrorMessage };
        }
      }

      return runMutation(
        supabase
          .from('ressources')
          .delete()
          .eq('id', recordId.data)
          .select('id')
          .single(),
        'Ressource supprimée.',
        deleteErrorMessage,
      );
    }
  }

  return { success: false, message: invalidFieldsMessage };
}

export async function updateMessageRead(
  input: unknown,
): Promise<AdminActionResult> {
  const parsed = messageUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: invalidFieldsMessage };
  }

  const access = await requireAdmin();
  if ('error' in access) return access.error;
  const { supabase } = access;
  return runMutation(
    supabase
      .from('messages')
      .update({ lu: parsed.data.lu })
      .eq('id', parsed.data.id)
      .select('id')
      .single(),
    parsed.data.lu ? 'Message marqué comme lu.' : 'Message marqué comme non lu.',
  );
}

export type { ContentTable };
