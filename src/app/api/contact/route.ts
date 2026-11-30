import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: 'Requête invalide.' },
      { status: 400, headers: corsHeaders }
    );
  }

  const { name, email, subject, message } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    typeof email !== 'string' ||
    !emailPattern.test(email) ||
    typeof subject !== 'string' ||
    subject.trim().length < 3 ||
    typeof message !== 'string' ||
    message.trim().length < 20 ||
    message.length > 2000
  ) {
    return NextResponse.json(
      { message: 'Merci de vérifier les champs du formulaire.' },
      { status: 400, headers: corsHeaders }
    );
  }

  // Service d'envoi non configuré : le message est validé mais pas transmis.
  // Pour activer l'envoi réel, connectez Resend ici (variable RESEND_API_KEY)
  // via resend.emails.send({ from, to: [adresse du portfolio], ... }).
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      {
        message:
          'Le service d’envoi n’est pas encore connecté : votre message n’a pas été transmis. Merci de me contacter directement par email.',
      },
      { status: 503, headers: corsHeaders }
    );
  }

  return NextResponse.json(
    { message: 'Votre message a bien été envoyé. Merci !' },
    { status: 200, headers: corsHeaders }
  );
}
