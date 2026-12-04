'use server';

import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();

  let signOutError: unknown;
  try {
    ({ error: signOutError } = await supabase.auth.signOut());
  } catch (error) {
    signOutError = error;
  }

  if (signOutError) {
    if (!isAuthRetryableFetchError(signOutError)) {
      throw new Error('La déconnexion n’a pas pu être effectuée. Réessayez.');
    }

    console.warn(
      'La révocation distante a échoué ; suppression de la session locale.',
    );

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error && !isAuthRetryableFetchError(error)) {
        throw error;
      }
    } catch (error) {
      if (!isAuthRetryableFetchError(error)) {
        throw new Error('La déconnexion n’a pas pu être effectuée. Réessayez.');
      }
    }
  }

  redirect('/mon-espace/login');
}
