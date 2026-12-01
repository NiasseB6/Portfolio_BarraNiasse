'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { loginSchema, type LoginFormValues } from './schema';

export type LoginActionResult = {
  error?: string;
};

const invalidCredentialsMessage = 'Identifiants incorrects';
const unavailableMessage =
  'La connexion est momentanément indisponible. Réessayez.';

async function rejectLogin(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<LoginActionResult> {
  try {
    await supabase.auth.signOut();
  } catch {
    return { error: invalidCredentialsMessage };
  }

  return { error: invalidCredentialsMessage };
}

export async function loginAction(
  values: LoginFormValues,
): Promise<LoginActionResult> {
  const parsedValues = loginSchema.safeParse(values);

  if (!parsedValues.success) {
    return { error: invalidCredentialsMessage };
  }

  const supabase = await createSupabaseServerClient();

  let signInError: Error | null;
  try {
    ({ error: signInError } = await supabase.auth.signInWithPassword(
      parsedValues.data,
    ));
  } catch {
    return { error: unavailableMessage };
  }

  if (signInError) {
    return rejectLogin(supabase);
  }

  let isAdmin: boolean | null;
  let adminError: Error | null;
  try {
    ({ data: isAdmin, error: adminError } = await supabase.rpc('is_admin'));
  } catch {
    await rejectLogin(supabase);
    return { error: unavailableMessage };
  }

  if (adminError) {
    await rejectLogin(supabase);
    return { error: unavailableMessage };
  }

  if (!isAdmin) {
    return rejectLogin(supabase);
  }

  redirect('/admin');
}
