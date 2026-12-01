import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Connexion administrateur',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main
      id="contenu"
      tabIndex={-1}
      className="container-x flex min-h-screen items-center justify-center py-16"
    >
      <section className="card-surface w-full max-w-md space-y-6 p-6 sm:p-8">
        <div className="space-y-2">
          <p className="eyebrow">Espace privé</p>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Connexion administrateur
          </h1>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
