# Tests manuels — procédure navigateur (wearly_test)

Ce document décrit comment **tester soi-même** le frontend Wearly dans un navigateur,
connecté à une instance backend **dédiée à la base de test `wearly_test`** (jamais la base
principale `wearly`).

---

## 1. Préparer l'environnement de test

### 1.1 Backend de test (port 3001, base `wearly_test`)

```bash
cd backend
npm run build                 # compile TypeORM + entités
DB_NAME=wearly_test PORT=3001 node dist/backend/src/index.js
```

Vérifier la base réellement connectée (à faire avant toute écriture) :

```bash
# via MySQL (phpMyAdmin ou client)
mysql -u root -e "USE wearly_test; SELECT DATABASE();"   # doit afficher wearly_test
```

> Les scripts d'écriture `backend/scripts/check-rollback.cjs` et
> `check-outfit-rollback.cjs` vérifient déjà `SELECT DATABASE()` et ciblent en dur
> `wearly_test`.

### 1.2 Frontend de test (pointe vers le port 3001)

```bash
cd frontend
VITE_API_URL=http://localhost:3001 npm run dev
# → http://localhost:5173
```

> Sans `VITE_API_URL`, le frontend pointe par défaut sur `http://localhost:3000`
> (base principale). Toujours utiliser `http://localhost:3001` pour les tests d'écriture.

### 1.3 Réinitialiser les données de test (optionnel)

```bash
mysql -u root <<'SQL'
USE wearly_test;
DELETE FROM outfit_clothes; DELETE FROM outfits;
DELETE FROM clothing_colors; DELETE FROM clothes;
ALTER TABLE clothes AUTO_INCREMENT = 1;
ALTER TABLE outfits AUTO_INCREMENT = 1;
INSERT INTO clothes (id, user_id, category_id, brand_id, name, image_url, size, is_favorite) VALUES
  (1, 1, 1, NULL, 'Haut A', '/images/a.jpg', 'M', FALSE),
  (2, 1, 2, NULL, 'Bas A', '/images/b.jpg', 'M', FALSE);
INSERT INTO clothing_colors (clothes_id, color_id) VALUES (1,1),(2,2);
SQL
```

---

## 2. Procédure de test dans le navigateur

Ouvrir `http://localhost:5173` et suivre :

### 2.1 Navigation
- Cliquer sur **Accueil / Mon dressing / Mes tenues / Mon avatar**.
- Vérifier que `/tenues` et `/avatar` affichent « Bientôt disponible ».
- Saisir une URL inexistante (ex. `http://localhost:5173/xyz`) → page 404.
- Réduire la fenêtre (mobile) → la navigation passe sur 4 colonnes.

### 2.2 Ajout d'un vêtement
1. **Ajouter une pièce** (`/dressing/nouveau`).
2. Renseigner nom, catégorie, au moins une couleur, une image (`/images/veste.jpg`).
3. **Enregistrer** → retour sur le dressing + notification « Pièce enregistrée ».
4. Recharger la page → la pièce est toujours là (persistance MariaDB).

### 2.3 Consultation et modification
- Cliquer sur une carte → `/dressing/:id` prérempli.
- Modifier le nom, **Enregistrer** → la liste est mise à jour.
- Effacer la marque/taille → le champ est envoyé à `null` (vérifiable dans la réponse).

### 2.4 Suppression et erreur 409
- **Supprimer** une pièce libre → confirmation → 204, la pièce disparaît.
- **Supprimer** une pièce qui est la seule d'une tenue → notification
  « Suppression impossible : cette pièce est indispensable à une tenue. » (409), la
  pièce reste affichée.

### 2.5 Favoris persistants
- Cliquer sur le **cœur** d'une carte → notification + bascule.
- Ouvrir **Favoris** (`/dressing/favoris`) → seuls les favoris apparaissent.
- Recharger → le statut favori est conservé.

### 2.6 Filtres et recherche
- Rechercher par nom (champ « Rechercher une pièce »).
- Filtrer par **catégorie** (filtre serveur `?categoryId=`), **marque**, **couleur**.
- Vérifier le compteur « X pièces » et le bouton **Réinitialiser les filtres**.

### 2.7 États d'interface
- Dressing vide → message « Ton dressing est vide ».
- Aucun résultat après filtre → « Aucune pièce trouvée ».
- Image indisponible → repli « Image indisponible ».
- Backend arrêté → page en erreur avec bouton « Réessayer ».

### 2.8 Responsive
- Tester en largeur ~360 px (mobile) et ~768 px (tablette) : grille 2 colonnes,
  formulaires empilés, navigation compacte.

### 2.9 Tenues (lookbook)
- `/tenues` : la galerie affiche les tenues existantes (nom, description ou nombre de
  pièces, aperçu composé des images des vêtements).
- `/tenues/nouvelle` : sélectionner une ou plusieurs pièces du dressing (cartes à
  bascule), donner un nom, éventuellement une description, **Enregistrer** → redirection
  vers le détail.
- Refus : tenue sans nom, tenue sans vêtement (messages d'erreur).
- `/tenues/vue/:id` : détail avec la composition et la liste des pièces (liens vers
  `/dressing/:id`).
- `/tenues/:id` : formulaire prérempli ; modifier le nom/la description, ajouter/retirer
  des vêtements ; vérifier que la modification du nom seul conserve les vêtements.
- Suppression : bouton **Supprimer** (avec confirmation) → retour à la galerie ; les
  vêtements restent dans le dressing.
- Persistance : actualiser la page après création/modification/suppression.

### 2.10 Accueil (dashboard dynamique)
- `/` : le hero s'affiche (image éditoriale avec repli « Image indisponible » tant que
  l'asset manque).
- Statistiques : pièces, tenues et favoris correspondent aux données réelles ; pendant le
  chargement ou en cas d'erreur, le chiffre est remplacé par « — » (jamais un faux 0).
- « Dernières pièces » : 4 vêtements maximum, triés par id décroissant (la table
  `clothes` n'a pas de `created_at`).
- « Dernières tenues » : 3 tenues maximum, triées par date de création décroissante.
- Dressing vide → « Un dressing à inventer » ; aucune tenue → « Ton lookbook commence ici ».
- Backend arrêté → chaque section affiche son erreur avec « Réessayer » ; les données
  encore disponibles restent visibles.
- Responsive : hero empilé sur mobile, statistiques en colonne puis en ligne.

### 2.11 Avatar et mensurations
- `/avatar` : le mannequin s'affiche (repli « représentation approximative » sans image).
- Sans avatar en base : l'interface affiche les valeurs par défaut et « Non renseigné »
  pour les mensurations ; aucun avatar n'est créé automatiquement au chargement.
- Sélectionner « Féminin »/« Masculin », une morphologie, une couleur de peau : le
  mannequin se met à jour **avant** l'enregistrement.
- Déplacer les curseurs de mensurations : la silhouette s'adapte ; « Effacer » remet une
  mensuration à « Non renseigné ».
- Rotation (−180° à 180°) et zoom (65 % à 128 %) ; « Réinitialiser la vue » remet 20°/100 %
  sans toucher aux données.
- **Enregistrer mon avatar** : création (première fois) puis modification ; après
  rechargement de la page, les données sont restaurées depuis MariaDB (pas de localStorage).
- « Annuler les changements » restaure les valeurs sauvegardées ; le message « Modifications
  non enregistrées » disparaît.
- **Supprimer** (avec confirmation) : l'avatar et ses mensurations sont supprimés, l'état
  revient à « aucun avatar ».
- Backend arrêté → page en erreur avec « Réessayer ».
- Responsive : aperçu au-dessus du formulaire sur mobile, deux colonnes sur grand écran.

### 2.12 Mannequin 3D (avatar)
- `/avatar` : le mannequin 3D procédural s'affiche (aucun chargement externe).
- Rotation à la souris (glisser) et au tactile ; zoom à la molette/pincement ; rotation
  verticale limitée (ne passe pas sous le sol).
- Les curseurs « Rotation » et « Zoom » pilotent le même point de vue ; « Réinitialiser
  la vue » remet 20°/100 %.
- Sélection Féminin/Masculin : la silhouette change immédiatement (épaules, proportions).
- Morphologie A/V/H/X/O et les cinq mensurations : le mannequin 3D **se déforme** en direct
  (taille, poids, poitrine, taille, hanches).
- **Taille** : le mannequin devient réellement plus grand/petit (1 unité = 1 m) ; avec le
  **cadrage de référence fixe** et la **règle graduée** (50/100/150/200 cm), 140 cm est
  clairement plus petit que 205 cm à l'écran.
- **« Ajuster la vue »** recadre sur le mannequin courant ; **« Réinitialiser la vue »**
  revient au cadrage de référence + rotation 20° + zoom 100 %.
- **Posture** : bras légèrement écartés du torse (pose A), épaules en pente douce, pieds et
  mains arrondis (pas de pointes), silhouette lisse et neutre.
- Couleur de peau : le matériau change de teinte en direct (y compris peaux foncées,
  volumes toujours lisibles grâce à l'éclairage).
- Basculement manuel « Mannequin 3D » ↔ « Aperçu paramétrique » (sous l'aperçu).
- WebGL indisponible ou erreur de rendu : l'aperçu paramétrique s'affiche automatiquement
  avec un message, et la page reste utilisable.
- Qualité : silhouette lisse (pas de facettes), proportions naturelles, éclairage doux,
  ombre discrète.
- Responsive 360 px / 768 px / desktop : l'aperçu reste cadré.
