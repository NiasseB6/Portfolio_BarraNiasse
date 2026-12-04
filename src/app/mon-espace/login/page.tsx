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
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-5 py-16 sm:px-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-pattern [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand-500/20 blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-ember-500/10 blur-[130px]"
      />

      <section className="card-surface relative z-10 w-full max-w-md space-y-6 p-6 shadow-[0_24px_80px_-32px_rgb(0_0_0_/_0.7)] sm:p-8">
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
