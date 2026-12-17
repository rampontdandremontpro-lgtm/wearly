# Mannequin 3D procédural — explication technique (Three.js / R3F / Drei)

Ce document explique comment Wearly génère un **mannequin de mode 3D lisse et
paramétrique** (sans fichier externe), afin de pouvoir présenter et défendre ces
notions devant le professeur.

---

## 1. Le principe : géométrie procédurale

Le mannequin n'est **pas chargé depuis un fichier** (GLB) : il est **construit
localement** par le code, à partir des paramètres de l'utilisateur. C'est une
**géométrie procédurale** : le programme calcule les sommets et les triangles.

- `buildMannequinGeometry(settings)` construit un `THREE.BufferGeometry`.
- Les paramètres d'entrée (`MannequinSettings`) : silhouette (`baseModel`), morphologie
  (A/V/H/X/O), couleur de peau et **cinq mensurations** (taille, poids, poitrine, taille,
  hanches).
- À chaque changement, la géométrie est **recalculée** — le mannequin **réagit donc
  réellement** à la morphologie et aux mensurations (contrairement à un modèle figé).

**Convention d'échelle** : `1 unité monde = 1 mètre`. La hauteur réelle du mannequin est
`heightCm / 100` (168 cm → 1,68 m), les pieds à `y = 0`, `+x` = droite, `+y` = haut,
`+z` = avant (antérieur). Le curseur de taille modifie donc **réellement** la hauteur
 géométrique, indépendamment du cadrage caméra (qui s'adapte).

---

## 2. La construction du corps

### Anneaux (rings) et sections

Le corps est décrit par des **anneaux** empilés le long de l'axe vertical. Chaque anneau
est défini par `[hauteur, rayonX, rayonZ, décalageX?, décalageZ?]` : une **ellipse**
située à une hauteur donnée, éventuellement décalée latéralement (pour les membres).

- **Tronc** (14 anneaux) : des hanches au cou — les rayons varient selon `hip`, `waist`,
  `chest`, `shoulders`.
- **Tête** (8 anneaux) : un œuf lisse au-dessus du cou.
- **Jambes** (14 anneaux × 2) : des pieds aux hanches, décalées de part et d'autre.
- **Bras** (12 anneaux × 2) : des épaules aux mains, décalés latéralement.

### Balayage (sweep) et lissage des profils

Pour chaque partie, on échantillonne chaque anneau en `N` points (64) répartis sur
l'ellipse, puis on relie les anneaux consécutifs par des **quads** (2 triangles chacun).
On obtient un **tube fermé** qui épouse la silhouette.

Entre deux anneaux consécutifs, les **profils (rayons et décalages) sont interpolés par
une courbe de Catmull-Rom** (`smoothRings`) : les transitions verticales (épaules,
bassin, cou) sont des courbes douces, et non des segments de droite — c'est ce qui
supprime l'aspect « géométrique ».

### Finitions anatomiques

- **Pente d'épaules naturelle** : le deltoïde descend en douceur vers le cou (trapèze),
  plus de cassure anguleuse au niveau des épaules.
- **Extrémités arrondies** (plus de pointes) : tête, mains et pieds se terminent par un
  rayon non nul — pieds légèrement avancés, mains en « moufle » neutre.
- **Entrejambe et haut de cuisses** adoucis (plus de pointe au bassin).
- **Cou continu** : le cou ne se pince plus entre le tronc et la tête.
- **Bras en légère « pose A »** (écartés du torse) : posture naturelle, symétrique et
  élégante, laissant de l'espace pour un futur habillage (manches).
- Aucun détail anatomique intime : esthétique « mannequin de vitrine », neutre et lisse.

### Proportions (réutilisées du mannequin Canvas 2D)

Les formules initiales sont conservées à l'identique :

```ts
bulk      = 1 + (poidsKg − 59) / 245               // corpulence
épaules   = (homme ? 50 : 44) × bulk × facteur[morphologie]
taille    = (27 + (tailleCm − 68) × 0.22) × bulk × facteur[morphologie]
hanches   = (41 + (hanchesCm − 94) × 0.24) × bulk × facteur[morphologie]
poitrine  = (39 + (poitrineCm − 88) × 0.2) × bulk
```

- `baseModel` choisit l'échelle des épaules (44 femme / 50 homme) ;
- `morphology` module épaules/taille/hanches (A, V, H, X, O) ;
- les cinq mensurations font varier les rayons correspondants.

---

## 3. Pourquoi l'ancien rendu était « cubique », et comment c'est corrigé

| Cause de l'aspect facetté (Canvas 2D) | Correction en 3D |
|---|---|
| **Ombrage plat** (une couleur uniforme par facette) | **Normales lissées** (`computeVertexNormals`) → dégradé continu |
| Faible résolution angulaire (32 segments) | **64 segments** par anneau |
| Projection 2D + tri par profondeur approximatif | **Vraie 3D** (perspective, éclairage, matériau) |
| Pas de matériau PBR | **`MeshStandardMaterial`** satiné (roughness 0,62) |

Le maillage final fait ~**8 700 triangles** et ~**4 700 sommets**, avec des **normales
lissées** : la surface est douce et continue, plus de facettes.

---

## 4. Three.js, React Three Fiber, Drei

- **Three.js** : moteur de rendu **WebGL** (scène, caméra, géométries, matériaux, lumières).
- **@react-three/fiber (R3F)** : *renderer* React pour Three.js — on décrit la scène en
  JSX déclaratif (`<mesh>`, `<meshStandardMaterial>`, …) au lieu du Three.js impératif.
- **@react-three/drei** : helpers prêts à l'emploi (`OrbitControls`, `ContactShadows`).
- Versions : `three@0.187`, `@react-three/fiber@9.8` (React 19), `@react-three/drei@10.7`.

```tsx
<Canvas>
  <ambientLight />
  <ProceduralMannequin settings={settings} />
  <OrbitControls />
</Canvas>
```

---

## 5. Meshes, matériaux, normales

- Un **mesh** = une **géométrie** (positions + indices de triangles) + un **matériau**.
- Le **matériau PBR** (`MeshStandardMaterial`) définit l'apparence : couleur de base
  (teinte de peau), rugosité (0,62 → aspect satiné), métallicité (0).
- Les **normales** sont les vecteurs perpendiculaires à la surface ; elles déterminent la
  réflexion de la lumière. Des normales **lissées** (moyennées entre faces adjacentes)
  donnent une surface douce, le contraire de l'ombrage par facette.

Le composant `ProceduralMannequin` :
- reconstruit la **géométrie** quand la **forme** change (silhouette, morphologie,
  mensurations) — mémorisée par `useMemo` sur ces champs ;
- met à jour uniquement la **couleur** du matériau quand la peau change (sans recalculer
  la géométrie) ;
- **libère** les buffers GPU de l'ancienne géométrie (`geometry.dispose()`) pour éviter
  les fuites mémoire.

---

## 6. Caméra et lumières

- **Caméra** `PerspectiveCamera` (fov 40°).
- **Cadrage de référence fixe** (par défaut) : la cible verticale et la distance sont
  **constantes** (elles encadrent toute la plage 0 → 2,05 m). Les pieds restent ancrés au
  même endroit à l'écran : **140 cm apparaît réellement plus petit que 205 cm** (aucune
  mise à l'échelle automatique ne masque la taille).
- **Règle graduée** (`HeightRuler`) : repère vertical en centimètres (50/100/150/200) à
  côté du mannequin.
- **« Ajuster la vue »** : recadre manuellement sur le mannequin courant (cible au centre,
  distance ajustée). **« Réinitialiser la vue »** : revient au cadrage de référence +
  rotation 20° + zoom 100 %.
- `OrbitControls` (via `CameraRig`) : rotation horizontale libre (360°), rotation
  verticale limitée, **zoom borné** (synchronisé au curseur « Zoom »).
- **Éclairage de studio** : lumière **hémisphérique** chaude (ciel crème / sol beige) +
  lumière directionnelle clé + contre-jour + **ombre portée discrète** (`ContactShadows`).
  Cet éclairage doux révèle les volumes et les courbes, y compris avec les peaux foncées.

---

## 6 bis. Repères anatomiques et profils de sections (préparation habillage)

Le module `three/anatomy.ts` calcule, à partir des mêmes proportions, des **repères
anatomiques typés** (en mètres) et des **profils de sections** exploitables par de futurs
vêtements :

- **Repères** : cou, épaules gauche/droite, poitrine, taille, hanches gauche/droite,
  coudes, poignets, genoux, chevilles.
- **Profils de sections** (ellipses) : cou, poitrine, taille, hanches — chacun avec sa
  hauteur, sa demi-largeur et sa demi-profondeur.
- Ces points et profils **évoluent** avec la morphologie et les mensurations (ils dérivent
  de `computeProportions`). Les conventions de coordonnées et d'échelle sont documentées
  dans le module (`1 unité = 1 m`, `+x` droite, `+y` haut, `+z` avant).
- **Aucun vêtement 3D n'est encore développé** : c'est une préparation technique.

---

## 7. Système de secours (Canvas 2D)

- Le **mannequin 3D** est l'affichage par défaut.
- Un **sélecteur discret** (« Mannequin 3D » / « Aperçu paramétrique ») permet de basculer
  manuellement vers l'ancien **Canvas 2D**.
- En cas de **WebGL indisponible** ou d'**erreur de rendu**, un `ErrorBoundary`
  (`ThreeErrorBoundary`) bascule **automatiquement** vers le Canvas 2D avec un message —
  la page Avatar reste toujours utilisable.

---

## 8. Performance

- **Code splitting** : la page `/avatar` est chargée en `React.lazy` → Three.js/R3F/Drei
  (~254 Ko gzip) ne sont téléchargés **que** sur cette page.
- **Résolution mobile** : `dpr={[1, 2]}` limite la densité de pixels.
- **Géométrie légère** (~8 700 triangles), recalculée uniquement quand la forme change ;
  les anciens buffers GPU sont libérés (`dispose`).

---

## 9. Limites et perspectives

- La silhouette est une **représentation indicative** (pas une simulation anatomique, pas
  un outil de prédiction de taille).
- Les extrémités (mains, pieds) sont simplifiées en pointes — conforme à l'esthétique
  « mannequin de vitrine », et le corps est **neutre et sans vêtements** pour pouvoir être
  habillé ultérieurement.
- **Morph targets** (shape keys) : non nécessaires ici puisque la géométrie est
  **recalculée à la demande** ; une version future pourrait sculpter des shape keys plus
  fines dans Blender.
- L'**habillage 3D** (cabine d'essayage) est une évolution à venir.
