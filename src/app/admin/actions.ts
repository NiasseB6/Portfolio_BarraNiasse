'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();

  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error();
  } catch {
    throw new Error('La déconnexion n’a pas pu être effectuée. Réessayez.');
  }

  redirect('/admin/login');
}
