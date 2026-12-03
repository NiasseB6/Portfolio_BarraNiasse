import { NextResponse } from 'next/server';
import { analyticsEventSchema } from '@/lib/analytics-schema';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 4096) {
    return NextResponse.json({ message: 'Requête trop volumineuse.' }, { status: 413 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ message: 'Requête invalide.' }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ message: 'Événement invalide.' }, { status: 400 });
  }

  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    console.error(
      'Analytics event could not initialize Supabase.',
      error instanceof Error ? error.name : typeof error,
    );
    return NextResponse.json(
      { message: 'Statistique indisponible.' },
      { status: 503 },
    );
  }

  try {
    const { error } = await supabase.from('site_analytics_events').insert({
      event_type: parsed.data.event,
      target: parsed.data.target,
      locale: parsed.data.locale,
    });
    if (error) {
      console.error('Analytics event could not be saved.', error.code);
      return NextResponse.json(
        { message: 'Statistique indisponible.' },
        { status: 503 },
      );
    }
  } catch (error) {
    console.error(
      'Analytics event could not be saved.',
      error instanceof Error ? error.name : typeof error,
    );
    return NextResponse.json(
      { message: 'Statistique indisponible.' },
      { status: 503 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
