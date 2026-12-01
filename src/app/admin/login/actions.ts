'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { loginSchema, type LoginFormValues } from './schema';

export type LoginActionResult =
  | { success: true }
  | { success: false; error: string };

const invalidCredentialsMessage = 'Identifiants incorrects';
const unavailableMessage =
  'La connexion est momentanément indisponible. Réessayez.';

function logAuthFailure(stage: string, error: unknown) {
  const details =
    error instanceof Error
      ? { name: error.name, message: error.message }
      : typeof error === 'object' && error !== null
        ? {
            code: 'code' in error ? error.code : undefined,
            message: 'message' in error ? error.message : undefined,
          }
        : { type: typeof error };

  console.error(`Admin login failed during ${stage}.`, details);
}

async function rejectLogin(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<LoginActionResult> {
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      logAuthFailure('local session cleanup', error);
    }
  } catch (error) {
    logAuthFailure('local session cleanup', error);
  }

  return { success: false, error: invalidCredentialsMessage };
}

export async function loginAction(
  values: LoginFormValues,
): Promise<LoginActionResult> {
  const parsedValues = loginSchema.safeParse(values);

  if (!parsedValues.success) {
    return { success: false, error: invalidCredentialsMessage };
  }

  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    logAuthFailure('client initialization', error);
    return { success: false, error: unavailableMessage };
  }

  let signInError: Error | null;
  try {
    ({ error: signInError } = await supabase.auth.signInWithPassword(
      parsedValues.data,
    ));
  } catch (error) {
    logAuthFailure('password sign-in request', error);
    return { success: false, error: unavailableMessage };
  }

  if (signInError) {
    return rejectLogin(supabase);
  }

  let isAdmin: boolean | null;
  let adminError: Error | null;
  try {
    ({ data: isAdmin, error: adminError } = await supabase.rpc('is_admin'));
  } catch (error) {
    logAuthFailure('admin authorization check', error);
    await rejectLogin(supabase);
    return { success: false, error: unavailableMessage };
  }

  if (adminError) {
    logAuthFailure('admin authorization check', adminError);
    await rejectLogin(supabase);
    return { success: false, error: unavailableMessage };
  }

  if (!isAdmin) {
    return rejectLogin(supabase);
  }

  return { success: true };
}
