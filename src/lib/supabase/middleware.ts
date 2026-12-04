import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database';

function getSupabaseCredentials() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Configuration Supabase manquante : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }

  return { url, anonKey };
}

export async function updateSession(request: NextRequest) {
  const { url, anonKey } = getSupabaseCredentials();
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoginPage = request.nextUrl.pathname === '/mon-espace/login';
  const redirectWithCookies = (pathname: string) => {
    const redirectResponse = NextResponse.redirect(
      new URL(pathname, request.url),
    );
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  };

  if (!user) {
    return isLoginPage
      ? response
      : redirectWithCookies('/mon-espace/login');
  }

  const { data: isAdmin, error } = await supabase.rpc('is_admin');

  if (!error && isAdmin) {
    return isLoginPage
      ? redirectWithCookies('/mon-espace')
      : response;
  }

  await supabase.auth.signOut();

  return isLoginPage
    ? response
    : redirectWithCookies('/mon-espace/login');
}
