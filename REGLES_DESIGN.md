# REGLES_DESIGN.md

Ce fichier décrit l'identité visuelle réelle de mon portfolio, telle qu'elle est construite dans le code. L'IA doit le lire avant de produire la moindre interface et le respecter à chaque génération.

## 1. Identité et ambiance
- **Nom du portfolio** : Barra Niasse, Product Designer | Référent Digital
- **Public visé** : recruteurs, clients et entreprises, pour trouver un stage, un emploi ou des missions
- **3 mots qui décrivent l'ambiance** : moderne, sobre, chaleureux, avec une touche tech
- **Inspirations (3 sites que j'aime et pourquoi)** :
  1. [Personal Portfolio Website Animations (Dribbble)](https://dribbble.com/shots/26995447-Personal-Portfolio-Website-Animations) : j'aime l'animation de la souris et l'animation des textes.
  2. [Vadim Carazan Portfolio (Dribbble)](https://dribbble.com/shots/27807157-Vadim-Carazan-Portfolio) : j'aime beaucoup son aspect tech.
  3. [Portfolio Animation (Dribbble)](https://dribbble.com/shots/24003762-Portfolio-Animation) : j'aime l'animation des cartes et des textes.

  Point commun : des animations soignées et un rendu moderne avec une touche tech.
- **Ce que je ne veux surtout pas** : un site trop chargé, des couleurs criardes, des animations qui gênent la lecture ou ralentissent le site, du texte difficile à lire
- **Thème par défaut** : sombre. Un interrupteur permet de passer au thème clair, et le choix est mémorisé.

## 2. Couleurs (codes hexadécimaux)
Toutes les couleurs passent par les variables CSS de `globals.css` et par les noms de couleurs de `tailwind.config.ts`. Aucune couleur n'est écrite en dur dans un composant, sauf les couleurs des logos d'outils dans `tool-icons.tsx`.

- **Couleur principale (bleu de marque)** : `#2C4D9D`. Échelle : 50 `#EEF2FA` · 100 `#D9E1F2` · 200 `#B3C2E4` · 300 `#8CA2D3` · 400 `#5B7ABF` · 500 `#2C4D9D` · 600 `#24407F` · 700 `#1C3263` · 800 `#142347` · 900 `#0D1730`
- **Couleur d'accent (orange « ember », boutons et liens)** : `#ED6D21`. Échelle : 50 `#FEF3EC` · 100 `#FCE2CE` · 200 `#F9C4A0` · 300 `#F5A06C` · 400 `#F28840` · 500 `#ED6D21` · 600 `#D5590F` · 700 `#B0470B` · 800 `#8A3809` · 900 `#5F2706`
- **Thème sombre** : fond `#0B0D12` · surface des cartes `#111722` · texte principal `#F5F5F5` · texte secondaire `#A0A8B5` · bordures `#252B36`
- **Thème clair** : fond `#FAFAFA` · surface des cartes `#EFF1F5` · texte principal `#0F111A` · texte secondaire `#494F5A` · bordures `#D0D4DC` · accent des boutons `#E55A10`
- **Couleurs d'état** : erreur `#DC2626`. Succès `#15803D` et avertissement `#B45309` sont réservés : on les ajoute à la configuration Tailwind le jour où on les utilise.
- **Règle de contraste** : le texte doit rester lisible sur chaque fond (minimum 4,5:1, voir section 8). Exceptions interdites :
  - en thème clair, ne jamais écrire du texte en `ember-400` ni en `brand-300` (environ 2,4:1) ; utiliser `ember-700` (`#B0470B`, 5,4:1) pour le texte orange et `brand-500` pour le texte bleu ;
  - l'orange `#E55A10` du thème clair sert aux boutons, aux icônes et aux grands titres (3,5:1), jamais à du texte courant ;
  - les placeholders des champs utilisent le texte secondaire et non `muted-ink` (3,2:1 en thème sombre).
- **Textes sur boutons** : texte sombre sur fond orange (environ 6:1) ; texte clair sur fond bleu (environ 8:1).

## 3. Typographie
- **Police des titres** : Poppins (variable `--font-poppins`, classe `font-heading`)
- **Police du texte** : Inter (variable `--font-inter`, classe `font-body`)
- **Tailles (mobile / tablette / ordinateur)** :
  - Titre 1 (Hero) : 36 / 48 / 60 px, graisse 600, interligne 1,12
  - Titre 2 (sections) : 30 / 36 / 36 px, graisse 600
  - Titre 3 (cartes) : 18 à 20 px, graisse 600
  - Texte : 16 px (18 px pour l'introduction du Hero) · petit texte : 14 px · très petit texte et étiquettes : 12 px
- **Graisses autorisées** : 400, 500, 600, 700
- **Hauteur de ligne et longueur de ligne** : interligne confortable (`leading-relaxed`) pour le texte, interligne serré pour les titres · 70 caractères maximum par ligne
- **Étiquette de section (eyebrow)** : 12 px, majuscules, espacement des lettres 0,22 em, couleur orange (en thème clair : `ember-700`)

## 4. Espacements et grille
- **Unité d'espacement de base** : 4 px (échelle Tailwind standard, indispensable aux composants shadcn/ui). On privilégie les valeurs paires : 8, 16, 24, 32 px.
- **Largeur maximale du contenu** : 1152 px (`max-w-6xl`), centré, classe `container-x`
- **Marges et espaces entre sections** : marges latérales 20 px (mobile) / 32 px (à partir de 640 px) · espace vertical entre sections 96 / 112 / 128 px (classe `section-pad`)
- **Grille** :
  - cartes de projets et de compétences : 1 colonne (mobile), 2 (≥ 640 px), 3 (≥ 1024 px)
  - formations : 1 colonne, 2 à partir de 768 px
  - Hero, À propos, Contact : 1 colonne puis deux colonnes asymétriques à partir de 1024 px
- **Points de rupture réactifs** : mobile d'abord · 640 px · 768 px · 1024 px · 1280 px (valeurs par défaut de Tailwind)

## 5. Composants
- **Boutons** (shadcn/ui, `button.tsx`) :
  - Principal : fond orange, texte sombre, coins arrondis, hauteur 40 px (44 px en grande taille), souligné par une légère élévation au survol
  - Secondaire : contour, fond transparent, texte du thème
  - Texte : lien souligné au survol
  - États : survol (élévation de 2 px et ombre légère), clic (retour à la position), désactivé (opacité 50 %, pas de clic), focus visible (anneau de 2 px couleur `ring`)
- **Cartes** (`card-surface`) : coins arrondis 16 px, bordure fine, fond surface semi-transparent avec léger flou. Au survol : élévation de 4 px, bordure bleue, ombre bleutée.
- **Cartes de projet** : image au format 16:10, étiquette de catégorie en haut à gauche, titre, période, description courte limitée à 2 lignes, bouton rond orange en haut à droite au survol, ouverture d'une fenêtre de détail
- **Formulaires** : étiquette visible au-dessus de chaque champ, message d'erreur sous le champ, sans jargon technique, champ piège anti-spam invisible
- **Navigation** : barre fixe en haut, liens avec indicateur de section active, bouton de langue (FR/EN) et interrupteur de thème dans la barre, menu burger avec panneau sur mobile
- **Pied de page** : bordure haute, initiales, mention © avec l'année, lien « Retour en haut »

## 6. Images et icônes
- **Style des images** : photo de profil nette et naturelle ; visuels de projets propres, sans filtre
- **Rapport largeur/hauteur des images de projet** : 16:10
- **Bibliothèque d'icônes unique** : Lucide, avec les logos d'outils de `tool-icons.tsx` comme seule exception
- **Textes alternatifs** : obligatoires sur toutes les images
- **Arrière-plans décoratifs du Hero** : motif de grille et halos flous bleu et orange, toujours en retrait du texte

## 7. Animations et interactions
- **Animations autorisées** :
  - Apparition des blocs au défilement (fondu et glissement de 28 px, 550 ms, une seule fois, décalage de 90 ms entre éléments)
  - Survol des cartes et des boutons (300 ms), zoom de l'image d'une carte au survol (500 ms)
  - Icônes flottantes décoratives du Hero et flèche de défilement : boucles lentes, uniquement décoratives
  - Effet de suivi de la souris : souhaité, ordinateur uniquement, jamais sur écran tactile
- **Durée maximale** : 700 ms pour une animation d'interaction ou d'apparition. Les boucles décoratives du Hero sont les seules animations répétées.
- **Préférence « réduire les animations »** : obligatoire. Si elle est activée, toutes les animations s'arrêtent : transitions CSS, apparitions Framer Motion, boucles décoratives et effet de souris. Le contenu s'affiche directement.
- **Bibliothèque d'animation unique** : Framer Motion

## 8. Accessibilité et performance
- **Contraste minimal** : 4,5:1 pour le texte (WCAG AA), 3:1 pour les grands titres, les icônes et les éléments d'interface (bordures des champs de formulaire comprises)
- **Navigation au clavier et focus visible** : obligatoires sur tous les éléments interactifs, avec un lien d'évitement « Aller au contenu » en premier
- **Poids maximal d'une image** : 500 Ko (JPG, PNG, WebP), avec optimisation des images activée
- **Score Lighthouse minimal visé** : 90 en accessibilité et en bonnes pratiques

## 9. Ton éditorial
- **Langue(s) du site** : français par défaut, anglais disponible
- **Ton des textes** : professionnel et chaleureux, phrases courtes et claires
- **Personne utilisée** : « je »

## 10. Interdits
L'IA n'a PAS le droit de :
- Ajouter une couleur hors palette de la section 2, ni écrire un code hexadécimal dans un composant
- Utiliser une autre police que Poppins et Inter
- Utiliser une autre bibliothèque d'icônes que Lucide
- Créer un composant sans respecter les sections 4 et 5
- Ajouter une animation sans prévoir sa désactivation avec « réduire les animations »
- Mettre une image sans texte alternatif
- Écrire du texte orange ou bleu clair sur fond clair en dehors des couleurs autorisées en section 2
- Modifier un autre module que celui demandé dans le prompt
- Remplacer mes textes par du texte inventé sans l'indiquer
