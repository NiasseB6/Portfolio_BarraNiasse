# REGLES_DESIGN.md

Ce fichier définit l'identité visuelle complète de mon portfolio. L'IA doit le lire avant de produire la moindre interface et le respecter à chaque génération.

## 1. Identité et ambiance
- **Nom du portfolio** : Barra Niasse, Product Designer | Référent Digital
- **Public visé** : recruteurs, clients et entreprises, pour trouver un stage, un emploi ou des missions
- **3 mots qui décrivent l'ambiance** : moderne, sobre, chaleureux
- **Inspirations (3 sites que j'aime et pourquoi)** :
  1. [Personal Portfolio Website Animations (Dribbble)](https://dribbble.com/shots/26995447-Personal-Portfolio-Website-Animations) : j'aime l'animation de la souris et l'animation des textes.
  2. [Vadim Carazan Portfolio (Dribbble)](https://dribbble.com/shots/27807157-Vadim-Carazan-Portfolio) : j'aime beaucoup son aspect tech.
  3. [Portfolio Animation (Dribbble)](https://dribbble.com/shots/24003762-Portfolio-Animation) : j'aime l'animation des cartes et des textes.
  
  Point commun : des animations soignées et un rendu moderne avec une touche tech.
- **Ce que je ne veux surtout pas** : un site trop chargé, des couleurs criardes, des animations qui gênent la lecture ou ralentissent le site, du texte difficile à lire

## 2. Couleurs (codes hexadécimaux)
- **Couleur principale** : `#1B2A49` (bleu nuit)
- **Couleur secondaire** : `#F4EFE6` (sable clair)
- **Couleur d'accent (boutons, liens)** : `#C2410C` (terracotta)
- **Fond clair / Fond sombre** : `#FFFFFF` / `#0F1420`
- **Texte principal / Texte secondaire** : clair : `#111827` / `#4B5563` · sombre : `#F3F4F6` / `#9CA3AF`
- **Accent en mode sombre** : `#FB923C`
- **Couleurs d'état** : succès `#15803D` · erreur `#B91C1C` · avertissement `#B45309`
- **Règle de contraste** : le texte doit rester lisible sur chaque fond (minimum 4,5:1, voir section 8). Aucun texte clair sur fond clair, aucun texte sombre sur fond sombre.

## 3. Typographie
- **Police des titres** : IBM Plex Sans
- **Police du texte** : Inter
- **Tailles (mobile / ordinateur)** : titre 1 : 36 / 56 px · titre 2 : 28 / 40 px · titre 3 : 20 / 24 px · texte : 16 px · petit texte : 14 px
- **Graisses autorisées** : 400 (normal), 500 (moyen), 600 (semi-gras), 700 (gras)
- **Hauteur de ligne et longueur de ligne** : 1,6 pour le texte, 1,2 pour les titres · 70 caractères maximum par ligne

## 4. Espacements et grille
- **Unité d'espacement de base** : 8 px (tous les espaces sont des multiples de 8)
- **Largeur maximale du contenu** : 1200 px, centré
- **Marges et espaces entre sections** : marges latérales 16 px (mobile) / 32 px (ordinateur) · espace entre sections 64 px (mobile) / 96 px (ordinateur)
- **Grille** : 1 colonne (mobile) · 2 colonnes (tablette) · 3 colonnes (ordinateur)
- **Points de rupture réactifs** : mobile d'abord · tablette ≥ 768 px · ordinateur ≥ 1024 px · grand écran ≥ 1280 px

## 5. Composants
- **Boutons** :
  - Principal : fond accent `#C2410C`, texte blanc, coins arrondis 8 px, hauteur 48 px
  - Secondaire : contour couleur principale, fond transparent
  - Texte : lien souligné au survol
  - États : survol (assombri de 10 %), clic (légèrement enfoncé), désactivé (opacité 50 %, curseur interdit), focus visible (contour 2 px)
- **Cartes de projet** : image 16:9 en haut, titre, description courte, étiquettes de technologies, bouton « Voir le projet » · bords arrondis 12 px · ombre légère, plus marquée au survol
- **Formulaires** : étiquette visible au-dessus de chaque champ, champs de 48 px de haut, message d'erreur en couleur d'erreur sous le champ, sans jargon technique
- **Navigation** : barre fixe en haut · sur mobile : menu burger qui ouvre un panneau plein écran · boutons de changement de langue et de thème dans la barre
- **Pied de page** : fond couleur principale, nom, liens de navigation, icônes des réseaux, mention © année

## 6. Images et icônes
- **Style des images** : photo de profil nette et naturelle ; visuels de projets propres, sans filtre ni effet ajouté
- **Rapport largeur/hauteur des images de projet** : 16:9
- **Bibliothèque d'icônes unique** : Lucide (celle de shadcn/ui), aucune autre
- **Textes alternatifs** : obligatoires sur toutes les images

## 7. Animations et interactions
- **Animations autorisées** :
  - Animation des textes : apparition progressive (ligne par ligne ou mot par mot) sur le titre du Hero et les titres de section
  - Animation des cartes : apparition au défilement, léger soulèvement et ombre plus marquée au survol
  - Effet de souris : léger effet de suivi du curseur (ordinateur uniquement, jamais sur écran tactile)
  - Changement de couleur au survol des boutons et des liens
- **Durée maximale** : 600 ms par animation (300 ms pour les survols). Aucune animation en boucle infinie, sauf l'effet de curseur.
- **Règles** : un contenu ne reste jamais invisible tant qu'une animation n'est pas finie · une animation ne doit jamais empêcher de lire ou de cliquer
- **Bibliothèque d'animation unique** : Framer Motion
- **Préférence « réduire les animations »** : obligatoire. Si elle est activée, toutes les animations et l'effet de curseur sont désactivés et le contenu s'affiche directement.

## 8. Accessibilité et performance
- **Contraste minimal** : 4,5:1 pour le texte (norme WCAG AA), 3:1 pour les grands titres et les éléments d'interface
- **Navigation au clavier et focus visible** : obligatoires sur tous les éléments interactifs
- **Poids maximal d'une image** : 500 Ko (formats JPG, PNG, WebP)
- **Score Lighthouse minimal visé** : 90 en accessibilité et en bonnes pratiques · 85 en performance

## 9. Ton éditorial
- **Langue(s) du site** : français par défaut, anglais en version bilingue
- **Ton des textes** : professionnel et chaleureux, phrases courtes et claires
- **Personne utilisée** : « je »

## 10. Interdits
L'IA n'a PAS le droit de :
- Ajouter une couleur hors palette définie en section 2
- Utiliser une autre police que celles de la section 3
- Utiliser une autre bibliothèque d'icônes que Lucide
- Créer un composant sans respecter les règles des sections 4 et 5
- Ajouter des animations de plus de 600 ms, ajouter une autre bibliothèque d'animation, ou ignorer « réduire les animations »
- Activer l'effet de curseur sur mobile ou tablette tactile
- Mettre une image sans texte alternatif
- Écrire une couleur ou une police en dur dans un composant : tout passe par les variables Tailwind
- Modifier un autre module que celui demandé dans le prompt
- Remplacer mes textes par du texte inventé sans l'indiquer
