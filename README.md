# Portfolio — Barra Niasse, Product Designer | Référent Digital

Portfolio personnel avec espace Admin privé. Toute la charte est définie dans
`REGLES_DESIGN.md` et toutes les règles techniques dans `REGLES_PROJET.md` :


## Stack

- Next.js (App Router) + TypeScript strict
- Tailwind CSS v4 (couleurs et polices en variables, aucune couleur en dur)
- shadcn/ui + icônes Lucide
- Supabase (base de données, authentification, stockage de fichiers)
- Framer Motion (animations), next-themes (mode sombre), next-intl (bilingue FR/EN)

## Démarrer en local

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier d'environnement à partir de l'exemple
cp .env.example .env.local
# puis remplir NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3. Lancer le serveur de développement
npm run dev
```

Le site est visible sur http://localhost:3000.

## Base de données Supabase

Pour une nouvelle base, exécutez le schéma
[001_schema (2).sql](./.github/supabase/migrations/001_schema%20(2).sql)
dans le SQL Editor de Supabase. Pour une base existante, exécutez les migrations
[002_contact_messages.sql](./.github/supabase/migrations/002_contact_messages.sql)
et [003_competence_tools.sql](./.github/supabase/migrations/003_competence_tools.sql)
pour mettre à jour les messages et ajouter les outils aux compétences.

## Vérifier les couleurs et les polices

1. Lancez `npm run dev` et ouvrez http://localhost:3000.
2. Ouvrez les outils de développement (F12) et inspectez le fond de la page :
   en mode clair la valeur doit être `#FFFFFF`, en mode sombre `#0F1420`.
3. Les couleurs se règlent uniquement dans `src/app/globals.css`
   (section `@theme`) : changez une valeur là et tout le site suit.
4. Les polices (IBM Plex Sans pour les titres, Inter pour le texte) sont
   chargées dans `src/app/layout.tsx` avec `next/font` : elles s'affichent
   même sans connexion aux services de Google au moment de la visite.

## Structure
