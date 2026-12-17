# Frontend Wearly — Documentation pédagogique

Cette documentation explique l'architecture du frontend React de Wearly, construit à
partir du prototype Figma Make (`figma-reference/`) et connecté à notre API REST.

---

## 1. Architecture générale

```
frontend/src/
├── api/               # Client HTTP + fonctions d'accès à l'API
│   ├── client.ts      # wrapper fetch (GET/POST/PATCH/DELETE)
│   ├── clothes.api.ts # routes /api/clothes
│   └── references.api.ts # /api/categories, /api/brands, /api/colors
├── components/
│   ├── layout/        # Header, Footer, Layout (structure générale)
│   ├── ui/            # composants génériques (Icon, Photo, Modal, Toast…)
│   └── dressing/      # composants métier du dressing (GarmentCard, GarmentForm…)
├── pages/             # une page par route React Router
├── hooks/             # états et comportements réutilisables
├── App.tsx            # définition des routes
├── main.tsx           # point d'entrée React
├── index.css          # design system Tailwind
└── types.ts           # ré-export des contrats partagés (shared/)
```

**Séparation des responsabilités** :

- **pages/** orchestrent l'affichage (données + navigation) ;
- **components/** présentent les données (aucun appel API) ;
- **hooks/** gèrent les états/requêtes réutilisables ;
- **api/** communique avec le backend ;
- **shared/** fournit les contrats TypeScript (DTOs, Inputs, Presenters).

---

## 2. Design system Tailwind

`src/index.css` reprend fidèlement le prototype : les couleurs (`cream`, `beige`,
`taupe`, `wine`, `ink`, `muted`, `linen`, `paper`), les polices (**Playfair Display**
pour les titres, **Inter** pour le texte), le `@theme` Tailwind 4, le focus visible et
`prefers-reduced-motion`.

Les classes réutilisables sont centralisées dans `components/ui/classes.ts` :

```ts
export const primary = 'inline-flex min-h-11 items-center justify-center gap-3 bg-wine px-5 …'
export const field = 'min-h-11 w-full border border-beige bg-paper px-3 …'
```

---

## 3. React Router

`main.tsx` enveloppe l'application dans `<BrowserRouter>`. `App.tsx` déclare les routes :

```tsx
<Routes>
  <Route element={<Layout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/dressing" element={<DressingPage />} />
    <Route path="/dressing/favoris" element={<DressingPage favorites />} />
    <Route path="/dressing/nouveau" element={<GarmentFormPage />} />
    <Route path="/dressing/:id" element={<GarmentFormPage />} />
    <Route path="/tenues" element={<ComingSoonPage … />} />
    <Route path="/avatar" element={<ComingSoonPage … />} />
    <Route path="/bientot" element={<UpcomingPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
</Routes>
```

Le `Layout` partagé fournit le `Header`, le `Footer` et le défilement vers le haut à
chaque changement de route. La navigation utilise `NavLink` (état actif) et `Link`.

---

## 4. Client API (`api/client.ts`)

Un wrapper `fetch` centralisé lit `VITE_API_URL` (ex. `http://localhost:3000`) et
complète le chemin `/api/…` :

```ts
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
```

Il gère :

- `GET`, `POST`, `PATCH`, `DELETE` ;
- les réponses JSON et **204** (sans corps) ;
- le format d'erreur partagé `ApiError` (`{ error: { code, message, details? } }`) ;
- les erreurs réseau (serveur injoignable).

```ts
export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, string>
}
```

Les fonctions métier (`clothes.api.ts`, `references.api.ts`) l'utilisent et renvoient
des **types partagés** :

```ts
export function getClothes(categoryId?: number): Promise<ClothingPresenter[]> { … }
```

> Aucun secret ni dépendance backend (TypeORM, Express…) n'est importé côté frontend.

---

## 5. Hooks

- **`useReferences`** (provider) : charge une fois catégories, marques et couleurs et les
  partage dans toute l'application.
- **`useClothes(categoryId?)`** : charge la liste des vêtements (filtre serveur optionnel
  par catégorie), avec **annulation des requêtes obsolètes** (drapeau `cancelled` dans le
  `useEffect`) et fonction `reload`.

```ts
useEffect(() => {
  let cancelled = false
  getClothes(categoryId).then((data) => { if (!cancelled) setClothes(data) })
  return () => { cancelled = true }
}, [categoryId, version])
```

---

## 6. États de chargement et d'erreur

Chaque page gère trois états :

- **chargement** : composant `Loading` ;
- **erreur** : composant `ErrorMessage` (avec bouton « Réessayer ») ;
- **vide** : composant `Empty` (dressing vide, aucun résultat…).

Le backend indisponible (503, erreur réseau) produit une `ErrorMessage`, jamais de
données fictives de secours.

---

## 7. Formulaires contrôlés

`GarmentForm` est un **formulaire contrôlé** : chaque champ est piloté par `useState`.

- Validation locale (nom, catégorie, au moins une couleur, image valide).
- Sélection multiple des couleurs (boutons à bascule).
- Préremplissage en modification.
- En modification, `buildUpdateInput` n'envoie **que les champs modifiés** (un champ
  nettoyé → `null` explicite ; un champ inchangé → absent), respectant la sémantique
  PATCH « absent ≠ null ».
- Désactivation du bouton pendant la soumission (anti double-clic).
- Erreurs métier de l'API affichées (`ApiRequestError.message`).

---

## 8. DTOs, Inputs et Presenters

Le frontend importe les contrats partagés via `src/types.ts`
(`export type * from '../../shared'`) :

```ts
import type { ClothingPresenter, CreateClothingInput, UpdateClothingInput } from '../types'
```

- **Presenters** (`ClothingPresenter`, `CategoryPresenter`…) : données lues.
- **Inputs** (`CreateClothingInput`, `UpdateClothingInput`) : données envoyées.
- Le frontend n'importe **jamais** d'entité TypeORM (côté backend uniquement).

---

## 9. Différences entre le prototype Figma et notre application réelle

| Prototype Figma Make | Application Wearly réelle |
|---|---|
| Données fictives (`seed`, `Garment`, `Look`) | Données réelles de l'API (`ClothingPresenter`…) |
| Navigation par hash (`#/dressing`) | React Router (`/dressing`) |
| Identifiants `crypto.randomUUID()` | Identifiants générés par MySQL (jamais côté client) |
| Catégories/couleurs en dur | Référentiels `GET /api/categories`, `/api/colors`… |
| Marque en texte libre | Sélection parmi `GET /api/brands` (id) |
| Prénom en dur + modal « profil » | Supprimé (pas d'authentification) |
| Mention « Modifications conservées jusqu'au rechargement » | Supprimée : les données persistent via MariaDB |
| Un seul fichier `App.tsx` | Découpage en pages/composants/hooks/api |

---

## 10. Persistance des données

Toute création, modification, suppression ou bascule de favori appelle l'API puis
**recharge** la liste (`reload`). Les données sont stockées dans **MariaDB** : elles
persistent après rechargement de la page (contrairement au prototype).

---

## 11. Images manquantes

Le composant `Photo` affiche un repli élégant (« Image indisponible ») quand le fichier
n'existe pas. Le dossier `frontend/public/images/` est prévu pour recevoir les vraies
images ; la liste des fichiers attendus est documentée dans
`frontend/public/images/README.md`.

---

## 12. Le lookbook (tenues)

Les pages des tenues sont connectées à l'API (`GET/POST/PATCH/DELETE /api/outfits` +
`GET /api/clothes`) :

- **`/tenues`** (`OutfitsPage`) : galerie des tenues (cartes `OutfitCard`), suppression
  avec confirmation.
- **`/tenues/vue/:id`** (`OutfitDetailPage`) : détail d'une tenue (composition visuelle +
  liste des pièces liées vers le dressing).
- **`/tenues/nouvelle`** et **`/tenues/:id`** (`OutfitFormPage`) : atelier de création /
  modification (`OutfitForm`), sélection/désélection de vêtements, aperçu de la composition.

### `OutfitPresenter` et association tenue ↔ vêtements

Un **`OutfitPresenter`** est un `OutfitDto` enrichi du tableau `clothes` :

```ts
export type OutfitPresenter = OutfitDto & { clothes: ClothingPresenter[] }
```

En base, l'association entre une tenue et plusieurs vêtements est une relation
**plusieurs-à-plusieurs** matérialisée par la table de jointure `outfit_clothes`
(`outfit_id`, `clothes_id`). L'API renvoie directement les vêtements complets
(`ClothingPresenter[]`) ; le frontend n'a donc jamais à manipuler la table de jointure.

### `CreateOutfitInput` / `UpdateOutfitInput`

```ts
export type CreateOutfitInput = Omit<OutfitDto, 'id' | 'userId' | 'createdAt' | 'description'> & {
  description?: string | null
  clothingIds: number[]
}
export type UpdateOutfitInput = Partial<CreateOutfitInput>
```

- Le client fournit `name`, `description?` et **`clothingIds: number[]`** (jamais `id`,
  `userId` ni `createdAt`).
- En modification, `OutfitForm` ne renvoie que les champs modifiés (nom, description ou
  vêtements), en distinguant `description` **absente** (inchangée) et **null** (effacée).

### Affichage des descriptions longues

- **Galerie** (`OutfitCard`) : aperçu limité à deux lignes (`line-clamp-2`) ; la
  description complète reste stockée et récupérable via l'API.
- **Détail** (`OutfitDescription`) : texte plié sur quelques lignes par défaut
  (`line-clamp-6`), bouton accessible **« Lire la suite » / « Réduire »** affiché
  uniquement si le contenu déborde (détection via `scrollHeight`), `whitespace-pre-wrap`
  pour conserver les retours à la ligne et `overflow-wrap: anywhere` pour couper les
  chaînes sans espaces ; hauteur maximale et défilement vertical local une fois développé.

---

## 13. Accueil (dashboard dynamique)

La page d'accueil (`HomePage`) est entièrement dynamique : elle consomme
`GET /api/clothes` (hook `useClothes`) et `GET /api/outfits` (hook `useOutfits`) et réutilise
`GarmentCard`, `OutfitCard` et `Composition`.

- **Hero** : identité éditoriale (image `/images/editorial.webp` avec repli du composant
  `Photo` tant que l'asset n'est pas fourni).
- **Statistiques** : pièces, tenues et favoris calculés côté client à partir des données
  réelles. Aucun faux zéro : `—` pendant le chargement ou en cas d'erreur.
- **Dernières pièces** : 4 vêtements maximum. La table `clothes` n'a pas de `created_at` :
  le tri par `id` décroissant sert d'approximation de l'ordre d'ajout (limite temporaire).
- **Dernières tenues** : 3 tenues maximum, triées par `createdAt` décroissant puis `id`
  décroissant.
- Chaque section gère indépendamment chargement / erreur / vide : si les vêtements se
  chargent mais pas les tenues, les données disponibles restent affichées et seule la
  section concernée signale l'erreur (avec « Réessayer »).

---

## 14. Avatar et mensurations (page « Mon avatar »)

La page `/avatar` (`AvatarPage`) connecte le mannequin procédural au backend
(`GET/POST/PATCH/DELETE /api/avatar` + `GET/PUT/DELETE /api/avatar/measurements`).

- **Chargement** : le hook `useAvatar` récupère l'avatar et les mensurations en parallèle ;
  un `404` (absence) est traité comme un état normal (`null`), jamais comme une erreur.
- **Brouillon dérivé** : le formulaire n'initialise **pas** d'état via un `useEffect`.
  Le brouillon affiché est dérivé pendant le rendu = `buildDraft(avatar, measurements)`
  (données sauvegardées) + surcouche `edits` (modifications non enregistrées).
  « Annuler les changements » vide simplement la surcouche.
- **Valeurs null** : chaque mensuration est `number | null`. Quand elle est `null`, le
  curseur affiche une valeur d'aperçu (`DEFAULT_MEASUREMENTS`) mais le libellé indique
  « Non renseigné » ; ces valeurs d'aperçu **ne sont jamais enregistrées** (le corps PUT
  envoie `null`). Un bouton « Effacer » ramène une mensuration à `null`.
- **Mannequin procédural** (`components/avatar/Mannequin.tsx`) : canvas 2D (aucune
  dépendance 3D), repris du prototype Figma. Il projette des anneaux 3D sur le plan, triés
  par profondeur, et adapte approximativement la silhouette à `baseModel`, `morphology`,
  `skinColor` et aux cinq mensurations. C'est une **représentation indicative**, pas une
  simulation anatomique.
- **Enregistrement** : `POST` (création) ou `PATCH` (modification) de l'avatar, puis
  `PUT` des mensurations. En cas d'échec du `PUT` après un avatar enregistré, l'avatar est
  conservé et les modifications de mensurations restent dans le brouillon pour réessayer.
- **Suppression** : `DELETE /api/avatar` (cascade des mensurations), avec confirmation.
- **Réinitialisation** : « Réinitialiser la vue » (caméra : rotation/zoom) est distincte
  de « Annuler les changements » (données).

---

## 15. Mannequin 3D procédural (Three.js / React Three Fiber)

La page Avatar affiche un **mannequin 3D procédural** (`components/avatar/three/`) :

- `buildMannequinGeometry.ts` : construit le maillage (`BufferGeometry`) à partir des
  anneaux du corps et des réglages — **réagit réellement** à la silhouette, à la
  morphologie et aux cinq mensurations.
- `ProceduralMannequin.tsx` : reconstruit la géométrie quand la forme change, applique la
  couleur de peau sur un matériau satiné, et libère les buffers GPU obsolètes.
- `MannequinScene.tsx` : la scène `<Canvas>` (éclairage studio, ombre `ContactShadows`).
- `CameraRig.tsx` : synchronise les curseurs Rotation/Zoom avec `OrbitControls`.
- `MannequinView.tsx` : affiche le 3D par défaut et **bascule automatiquement** vers le
  Canvas 2D (`Mannequin.tsx`) en cas d'absence de WebGL ou d'erreur de rendu (via
  `ThreeErrorBoundary`).
- `constants.ts` : hauteur cible et constantes de cadrage.
- `anatomy.ts` : repères anatomiques typés (cou, épaules, poitrine, taille, hanches,
  coudes, poignets, genoux, chevilles) et profils de sections, pour un futur habillage.

La page `/avatar` est chargée en `React.lazy` : Three.js/R3F/Drei ne sont téléchargés
que sur cette page. Le détail pédagogique (géométrie procédurale, meshes, matériaux,
normales, caméra, secours) est documenté dans `docs/AVATAR_3D.md`.
