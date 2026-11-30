# REGLES_PROJET.md

Ce fichier contient les règles techniques de mon portfolio. L'IA doit le lire, avec `REGLES_DESIGN.md`, avant chaque session de travail.

## 1. Contexte
- **Projet** : mon portfolio de Product Designer et Référent Digital, avec un espace Admin privé.
- **Objectif** : tout contenu visible sur le site est modifiable depuis `/admin`, sans toucher au code.
- **Flux de travail** : génération avec Bolt, import dans VS Code pour modifier, dépôt GitHub (`portfolio_refbarra`), déploiement automatique sur Vercel.

## 2. Stack technique
| Domaine | Choix |
|---|---|
| Framework | Next.js (App Router) + TypeScript, dernière version stable |
| Style | Tailwind CSS, couleurs et polices définies dans `REGLES_DESIGN.md` |
| Composants | shadcn/ui, icônes Lucide uniquement |
| Base de données | Supabase (PostgreSQL) avec RLS activé sur toutes les tables |
| Authentification | Supabase Auth, un seul compte administrateur |
| Stockage de fichiers | Supabase Storage (photos, images de projets, CV en PDF) |
| Formulaires et validation | React Hook Form + Zod (même schéma côté client et côté serveur) |
| Animations | Framer Motion (seule bibliothèque autorisée) |
| Mode sombre | next-themes |
| Bilingue FR/EN | next-intl |
| Versionnement | Git + GitHub |
| Hébergement | Vercel |

Si Bolt ne produit pas Next.js (App Router) + TypeScript, je justifie par écrit la stack alternative dans le README avant de continuer.

## 3. Structure des dossiers
```
/
├── REGLES_DESIGN.md
├── REGLES_PROJET.md
├── README.md
├── docs/                      # cadrage, journal de prompts, rapports (sécurité, Lighthouse)
├── supabase/migrations/       # scripts SQL versionnés (tables, RLS, storage)
├── messages/                  # fr.json, en.json (version bilingue)
├── public/
└── src/
    ├── app/
    │   ├── (public)/          # page d'accueil, projets/[slug], contact
    │   ├── admin/
    │   │   ├── login/
    │   │   └── (dashboard)/   # profil, a-propos, competences, projets, experiences,
    │   │                      # contact, cv, apparence, seo, messages, securite
    │   ├── api/contact/       # route serveur du formulaire de contact
    │   ├── not-found.tsx      # page 404 personnalisée
    │   └── layout.tsx
    ├── components/
    │   ├── ui/                # composants shadcn/ui
    │   ├── public/            # Hero, About, Skills, Projects, Experience, Contact...
    │   └── admin/             # composants de l'espace Admin
    ├── lib/
    │   ├── supabase/          # client navigateur, client serveur, middleware
    │   ├── validations/       # schémas Zod
    │   └── utils.ts
    ├── types/                 # types TypeScript (tables Supabase)
    └── middleware.ts          # protection des routes /admin
```

## 4. Conventions de code
- Fichiers et dossiers : `kebab-case` (ex. `project-card.tsx`).
- Composants React : `PascalCase` (ex. `ProjectCard`), un composant par fichier.
- Variables et fonctions : `camelCase`. Tables et colonnes SQL : `snake_case`, noms en français (`profil`, `competences`, `projets`...).
- TypeScript strict, pas de `any`.
- Commentaires du code : en français, courts, qui expliquent le pourquoi.
- Textes de l'interface : jamais écrits en dur dans les composants, ils viennent de la base ou de `messages/*.json`.
- Couleurs et polices : jamais en dur, uniquement via les variables Tailwind de `REGLES_DESIGN.md`.
- Commits : un commit après chaque étape validée, au format `type: description`.
  Exemples : `feat: section hero`, `feat: admin projets`, `fix: contraste du bouton`, `docs: règles du projet`.

## 5. Règles de sécurité
- **Aucun secret dans le code, dans un prompt ou sur GitHub.** Les clés sont dans `.env.local` (ignoré par Git) et dans les réglages Vercel. Un fichier `.env.example` sans valeurs est versionné.
- Variables publiques autorisées : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` uniquement.
- La clé `service_role` de Supabase n'est jamais utilisée côté navigateur et n'est jamais versionnée. Par défaut, on n'en a pas besoin.
- **Accès Admin** : toutes les routes `/admin` sont protégées par le middleware et vérifiées côté serveur. Sans connexion, redirection vers `/admin/login`. Un seul compte administrateur, inscription publique désactivée.
- **RLS activé sur toutes les tables** : lecture publique uniquement du contenu publié ; écriture réservée à l'administrateur. La sécurité repose sur la base de données, pas seulement sur l'interface.
- **Validation des saisies** côté formulaire et côté serveur (Zod). Les contenus sont échappés pour empêcher l'injection de code.
- **Envoi de fichiers** : JPG, PNG, WebP uniquement pour les images (500 Ko maximum), PDF pour le CV. Type et poids vérifiés côté serveur.
- **Formulaire de contact** : champ piège invisible (honeypot) et limitation du nombre d'envois par visiteur. Les messages sont validés avant d'être enregistrés.
- **Messages d'erreur** : clairs pour l'utilisateur, sans détail technique, sans trace d'erreur affichée.
- Mots de passe : jamais écrits dans le code ni dans les prompts.

## 6. Règles de gestion du contenu
- Seul l'administrateur connecté peut créer, modifier ou supprimer du contenu.
- Le public lit uniquement ce qui est publié. Un projet masqué n'apparaît jamais sur le site public (ni dans la liste, ni via son adresse directe).
- Toute suppression demande une confirmation.
- Si un contenu est visible sur le site, il doit être modifiable depuis l'Admin.
- Les réseaux sociaux vides ne sont pas affichés sur le site public.
- Mes projets sont des projets de conception : « lien démo » devient « lien du projet » (PDF, Behance ou Figma), « lien code » est facultatif.
- Chaque module Admin a : formulaire, validation, confirmation avant suppression, message de succès ou d'erreur.
- Les modules Compétences et Projets permettent de réordonner les éléments.
- **Bilingue** : les champs de texte du contenu existent en deux versions (`titre_fr`, `titre_en`, etc.). Le français est obligatoire, l'anglais est facultatif au départ.

## 7. Interdits
L'IA n'a PAS le droit de :
- Modifier un module ou un fichier autre que celui demandé dans le prompt.
- Supprimer un fichier, une table ou des données sans ma confirmation explicite.
- Écrire une clé, un mot de passe ou une URL privée dans le code.
- Désactiver le RLS, même temporairement « pour tester ».
- Utiliser la clé `service_role` côté client.
- Ajouter une bibliothèque ou une dépendance non listée en section 2 sans me demander.
- Ignorer `REGLES_DESIGN.md` (couleur, police, icône, animation hors règles).
- Inventer du contenu personnel (expérience, diplôme, projet) sans l'indiquer comme fictif.
- Livrer du code sans expliquer ce qui a changé et comment le tester.

## 8. Méthode de prompting (CREATE)
Chaque prompt suit la méthode CREATE, avec la structure demandée en cours :
- **C**ontext : étape en cours, fichiers de règles à lire.
- **R**ole : développeur front-end / full-stack senior Next.js, Tailwind, Supabase.
- **E**xplicit : contraintes (stack, design, sécurité) et interdits.
- **A**ction : une seule tâche par prompt.
- **T**one : explications pédagogiques et simples.
- **E**xpected output : fichiers modifiés, explication des changements, comment tester.
