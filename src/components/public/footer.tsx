import Link from 'next/link';
import { profile } from '@/data/profile';

export default function Footer() {
  return (
    <footer className="border-t border-edge bg-night">
      <div className="container-x flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <p className="font-heading text-sm font-semibold">
          {profile.initials}
          <span className="text-ember-500">.</span>
        </p>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {profile.fullName} — Tous droits réservés.
        </p>
        <Link
          href="#accueil"
          className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Retour en haut
        </Link>
      </div>
    </footer>
  );
}
