import { NextResponse } from 'next/server';
import { getTranslations } from 'next-intl/server';
import { getParametres } from '@/lib/content';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { contactSchema } from '@/lib/contact-schema';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(request: Request) {
  const t = await getTranslations('contact');
  let maintenanceActive: boolean;
  try {
    maintenanceActive = (await getParametres()).maintenance_active;
  } catch (error) {
    console.error('Contact submission could not check maintenance mode.', error);
    return NextResponse.json(
      { message: t('serviceUnavailable') },
      { status: 503, headers: corsHeaders },
    );
  }
  if (maintenanceActive) {
    return NextResponse.json(
      { message: t('maintenanceActive') },
      { status: 503, headers: corsHeaders },
    );
  }

  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > 64 * 1024) {
    return NextResponse.json(
      { message: t('requestTooLarge') },
      { status: 413, headers: corsHeaders },
    );
  }

  let input: unknown;
  try {
    if (!request.body) {
      throw new Error('Missing request body');
    }

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      receivedBytes += value.byteLength;
      if (receivedBytes > 64 * 1024) {
        await reader.cancel();
        return NextResponse.json(
          { message: t('requestTooLarge') },
          { status: 413, headers: corsHeaders },
        );
      }
      chunks.push(value);
    }

    const body = new Uint8Array(receivedBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }

    input = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return NextResponse.json(
      { message: t('invalidRequest') },
      { status: 400, headers: corsHeaders }
    );
  }

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      { message: t('invalidFields') },
      { status: 400, headers: corsHeaders }
    );
  }

  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    console.error('Contact submission could not connect to Supabase.', error);
    return NextResponse.json(
      {
        message:
          t('serviceUnavailable'),
      },
      { status: 503, headers: corsHeaders },
    );
  }

  const { error } = await supabase.from('messages').insert({
    nom: parsed.data.name,
    email: parsed.data.email,
    sujet: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    console.error('Contact message could not be saved.', error);
    return NextResponse.json(
      {
        message:
          t('saveFailed'),
      },
      { status: 500, headers: corsHeaders },
    );
  }

  return NextResponse.json(
    { message: t('successMessage') },
    { status: 201, headers: corsHeaders },
  );
}
