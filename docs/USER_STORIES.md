# User Stories — Wearly

Ce document liste les **user stories** du projet Wearly, au format :

> « En tant que [utilisateur], je souhaite [action] afin de [bénéfice]. »

Chaque user story comprend :

- un **identifiant unique** (US-01, US-02…),
- un **titre**,
- une **description**,
- des **critères d'acceptation** au format *Étant donné / Quand / Alors*,
- une **priorité MoSCoW** (Must, Should, Could, Won't pour la V1),
- la **version concernée**,
- un **statut initial** (toujours « à faire »).

---

## Légende des priorités MoSCoW (pour la V1)

| Priorité | Signification | Usage dans Wearly |
|----------|---------------|-------------------|
| **Must** | Indispensable au rendu de cours | Fonctionnalités obligatoires de la V1 |
| **Should** | Important, à faire si possible | Bonus V1 (fortement recommandés) |
| **Could** | Optionnel, si le temps le permet | Bonus V1 (aperçu 3D notamment) |
| **Won't** | Hors périmètre V1 | Évolutions V2, V3, V4 |

---

## Vue d'ensemble

### ✅ Indispensables au rendu de cours (Must — V1)

Gestion complète du dressing (CRUD vêtements), gestion des catégories/marques/couleurs
multiples, filtrage par catégorie, composition/enregistrement/consultation/suppression des
tenues, et persistance des données en MySQL.

### ➕ Bonus V1 (Should / Could)

Dashboard, recherche et filtres supplémentaires, favoris, modification des tenues, avatar
féminin ou masculin, formulaire et sauvegarde des mensurations, aperçu 3D avec rotation et
zoom (si le temps le permet).

### 🚀 Évolutions futures (Won't pour la V1)

V2 : approfondissement de la personnalisation corporelle.
V3 : cabine d'essayage virtuelle avec vêtements 3D compatibles.
V4 : import photo, recommandations intelligentes, météo, calendrier et historique.

---

## Epic 1 — Accueil et tableau de bord

### US-01 — Accéder à l'application et naviguer entre les sections

- **Description** : En tant qu'utilisateur, je souhaite accéder à la page d'accueil de
  Wearly et naviguer vers les différentes sections (dressing, tenues, favoris, avatar) afin
  d'utiliser simplement l'application.
- **Critères d'acceptation** :
  - *Étant donné* que j'ouvre l'application,
  - *Quand* la page se charge,
  - *Alors* une page d'accueil s'affiche avec des liens de navigation vers les sections
    principales.
  - *Étant donné* que je suis sur une section,
  - *Quand* je clique sur un lien de navigation,
  - *Alors* la section correspondante s'affiche.
- **Priorité** : Must
- **Version** : V1
- **Statut** : à faire

### US-02 — Consulter un tableau de bord récapitulatif

- **Description** : En tant qu'utilisateur, je souhaite visualiser un tableau de bord
  récapitulatif de mon dressing (nombre de vêtements, de tenues, de favoris, dernières
  tenues créées) afin d'avoir une vue d'ensemble de ma garde-robe.
- **Critères d'acceptation** :
  - *Étant donné* que des vêtements et des tenues sont enregistrés,
  - *Quand* j'ouvre le tableau de bord,
  - *Alors* les compteurs (vêtements, tenues, favoris) reflètent les données en base et les
    dernières tenues créées sont listées.
- **Priorité** : Should
- **Version** : V1
- **Statut** : à faire

---

## Epic 2 — Gestion du dressing

### US-03 — Afficher la liste de mes vêtements

- **Description** : En tant qu'utilisateur, je souhaite afficher la liste de tous mes
  vêtements afin de visualiser mon dressing.
- **Critères d'acceptation** :
  - *Étant donné* que des vêtements sont enregistrés en base,
  - *Quand* j'accède à la page « Dressing »,
  - *Alors* la liste des vêtements s'affiche avec, pour chacun, son nom, sa catégorie, sa
    marque (le cas échéant), sa taille et ses couleurs.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-04 — Consulter le détail d'un vêtement

- **Description** : En tant qu'utilisateur, je souhaite consulter le détail d'un vêtement
  afin de connaître toutes ses informations.
- **Critères d'acceptation** :
  - *Étant donné* qu'un vêtement existe,
  - *Quand* je clique dessus,
  - *Alors* ses informations complètes (nom, catégorie, marque, taille, couleurs, statut
    favori, image) s'affichent.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-05 — Ajouter un vêtement

- **Description** : En tant qu'utilisateur, je souhaite ajouter un vêtement à mon dressing
  afin d'enrichir ma garde-robe.
- **Critères d'acceptation** :
  - *Étant donné* que je suis sur la page « Dressing »,
  - *Quand* je clique sur « Ajouter un vêtement » et que je remplis le formulaire (nom,
    catégorie, marque optionnelle, taille optionnelle, image, couleurs) puis valide,
  - *Alors* le vêtement est enregistré en base et apparaît dans la liste.
  - *Étant donné* qu'un champ obligatoire est vide,
  - *Quand* je valide,
  - *Alors* un message d'erreur m'indique le champ manquant et rien n'est enregistré.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-06 — Modifier un vêtement

- **Description** : En tant qu'utilisateur, je souhaite modifier les informations d'un
  vêtement existant afin de corriger ou mettre à jour mon dressing.
- **Critères d'acceptation** :
  - *Étant donné* qu'un vêtement existe,
  - *Quand* je le modifie (nom, catégorie, marque, taille, couleurs…) et que je valide,
  - *Alors* les nouvelles informations sont enregistrées en base et affichées.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-07 — Supprimer un vêtement

- **Description** : En tant qu'utilisateur, je souhaite supprimer un vêtement de mon
  dressing afin de ne conserver que les pièces que je possède réellement.
- **Critères d'acceptation** :
  - *Étant donné* qu'un vêtement existe,
  - *Quand* je demande sa suppression et que je confirme,
  - *Alors* le vêtement est retiré de la base et disparaît de la liste. Les tenues qui le
    contenaient sont mises à jour de façon cohérente (le vêtement en est retiré).
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-08 — Associer une catégorie, une marque et plusieurs couleurs à un vêtement

- **Description** : En tant qu'utilisateur, je souhaite associer à chaque vêtement une
  catégorie, éventuellement une marque, et une ou plusieurs couleurs afin de décrire
  précisément mes pièces.
- **Critères d'acceptation** :
  - *Étant donné* que je crée ou modifie un vêtement,
  - *Quand* je sélectionne une catégorie, une marque optionnelle et une ou plusieurs
    couleurs,
  - *Alors* ces associations sont enregistrées en base.
  - *Étant donné* qu'aucune couleur n'est sélectionnée,
  - *Quand* je valide,
  - *Alors* un message m'invite à choisir au moins une couleur.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-09 — Utiliser les listes de référence (catégories, marques, couleurs)

- **Description** : En tant qu'utilisateur, je souhaite disposer de listes de catégories,
  de marques et de couleurs prédéfinies afin de renseigner mes vêtements de façon homogène.
- **Critères d'acceptation** :
  - *Étant donné* que la base est initialisée,
  - *Quand* j'ouvre un formulaire de vêtement,
  - *Alors* les catégories, marques et couleurs disponibles sont proposées dans les listes
    de sélection.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

---

## Epic 3 — Recherche et filtrage

### US-10 — Filtrer le dressing par catégorie

- **Description** : En tant qu'utilisateur, je souhaite filtrer mes vêtements par catégorie
  afin de retrouver rapidement les pièces d'un type donné.
- **Critères d'acceptation** :
  - *Étant donné* que mon dressing contient des vêtements de plusieurs catégories,
  - *Quand* je sélectionne une catégorie dans le filtre,
  - *Alors* seuls les vêtements de cette catégorie sont affichés.
  - *Étant donné* qu'un filtre est actif,
  - *Quand* je le réinitialise,
  - *Alors* tous les vêtements sont à nouveau affichés.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-11 — Rechercher un vêtement par son nom

- **Description** : En tant qu'utilisateur, je souhaite rechercher un vêtement par son nom
  afin de le retrouver rapidement.
- **Critères d'acceptation** :
  - *Étant donné* que mon dressing contient plusieurs vêtements,
  - *Quand* je saisis un texte de recherche,
  - *Alors* seuls les vêtements dont le nom correspond au texte saisi sont affichés.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-12 — Appliquer des filtres supplémentaires (marque, couleur, favori)

- **Description** : En tant qu'utilisateur, je souhaite filtrer mes vêtements par marque,
  par couleur ou par favori afin d'affiner ma recherche.
- **Critères d'acceptation** :
  - *Étant donné* que mon dressing contient des vêtements variés,
  - *Quand* je combine un ou plusieurs filtres (marque, couleur, favori),
  - *Alors* seuls les vêtements correspondant à tous les filtres actifs sont affichés.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

---

## Epic 4 — Gestion des favoris

### US-13 — Marquer ou retirer un vêtement des favoris

- **Description** : En tant qu'utilisateur, je souhaite marquer un vêtement comme favori (ou
  le retirer) afin de mettre en avant mes pièces préférées.
- **Critères d'acceptation** :
  - *Étant donné* qu'un vêtement n'est pas favori,
  - *Quand* je le marque comme favori,
  - *Alors* il est enregistré comme favori en base et signalé visuellement.
  - *Étant donné* qu'un vêtement est favori,
  - *Quand* je le retire des favoris,
  - *Alors* il n'est plus considéré comme favori.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-14 — Afficher uniquement mes favoris

- **Description** : En tant qu'utilisateur, je souhaite afficher uniquement mes vêtements
  favoris afin de retrouver mes pièces préférées en un coup d'œil.
- **Critères d'acceptation** :
  - *Étant donné* que des vêtements sont marqués favoris,
  - *Quand* j'active le filtre « favoris »,
  - *Alors* seuls les favoris sont affichés.
- **Priorité** : Could
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

---

## Epic 5 — Création et gestion des tenues

### US-15 — Composer une tenue avec les vêtements existants

- **Description** : En tant qu'utilisateur, je souhaite composer une tenue en assemblant des
  vêtements de mon dressing afin de préparer un look.
- **Critères d'acceptation** :
  - *Étant donné* que mon dressing contient des vêtements,
  - *Quand* je crée une tenue et que je sélectionne un ou plusieurs vêtements,
  - *Alors* la tenue est composée des vêtements choisis.
  - *Étant donné* qu'aucun vêtement n'est sélectionné,
  - *Quand* je valide,
  - *Alors* un message m'indique qu'une tenue doit contenir au moins un vêtement.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-16 — Enregistrer une tenue

- **Description** : En tant qu'utilisateur, je souhaite enregistrer une tenue (avec un nom
  et éventuellement une description) afin de la conserver pour plus tard.
- **Critères d'acceptation** :
  - *Étant donné* que j'ai composé une tenue,
  - *Quand* je lui donne un nom et que je l'enregistre,
  - *Alors* la tenue est persistée en base et apparaît dans ma liste de tenues.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-17 — Consulter mes tenues enregistrées

- **Description** : En tant qu'utilisateur, je souhaite consulter la liste de mes tenues
  enregistrées afin de retrouver mes looks.
- **Critères d'acceptation** :
  - *Étant donné* que des tenues sont enregistrées,
  - *Quand* j'accède à la page « Tenues »,
  - *Alors* la liste des tenues s'affiche avec leur nom, leur description et les vêtements
    qui les composent.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-18 — Supprimer une tenue

- **Description** : En tant qu'utilisateur, je souhaite supprimer une tenue enregistrée afin
  de ne conserver que les tenues qui me sont utiles.
- **Critères d'acceptation** :
  - *Étant donné* qu'une tenue existe,
  - *Quand* je demande sa suppression et que je confirme,
  - *Alors* la tenue est supprimée de la base (les vêtements qui la composaient ne sont pas
    supprimés) et disparaît de la liste.
- **Priorité** : Must
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-19 — Modifier une tenue

- **Description** : En tant qu'utilisateur, je souhaite modifier une tenue existante (nom,
  description, vêtements) afin de la faire évoluer.
- **Critères d'acceptation** :
  - *Étant donné* qu'une tenue existe,
  - *Quand* je modifie son nom, sa description ou sa composition et que je valide,
  - *Alors* les modifications sont enregistrées en base et affichées.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

---

## Epic 6 — Personnalisation de l'avatar

### US-20 — Choisir un avatar féminin ou masculin

- **Description** : En tant qu'utilisateur, je souhaite choisir un avatar de base féminin ou
  masculin afin de disposer d'une représentation proche de moi.
- **Critères d'acceptation** :
  - *Étant donné* que j'accède à la section « Avatar »,
  - *Quand* je choisis un modèle de base (féminin ou masculin) et que je valide,
  - *Alors* mon choix est enregistré en base.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-21 — Visualiser mon avatar en 3D (rotation et zoom)

- **Description** : En tant qu'utilisateur, je souhaite visualiser mon avatar en 3D et le
  faire pivoter/zoomer afin d'en observer l'apparence sous tous les angles.
- **Critères d'acceptation** :
  - *Étant donné* qu'un avatar 3D est disponible,
  - *Quand* j'affiche l'aperçu 3D,
  - *Alors* l'avatar s'affiche et je peux le faire pivoter et zoomer à la souris ou au
    tactile.
- **Priorité** : Could
- **Version** : V1
- **Statut** : à faire

### US-22 — Personnaliser finement mon corps (évolution V2)

- **Description** : En tant qu'utilisateur, je souhaite ajuster finement la silhouette de
  mon avatar (morphologie, proportions) afin d'obtenir une représentation fidèle de mon
  corps.
- **Critères d'acceptation** : à préciser lors de la conception V2.
- **Priorité** : Won't (V1) — prévu en V2
- **Version** : V2
- **Statut** : à faire

---

## Epic 7 — Gestion des mensurations

### US-23 — Saisir mes mensurations via un formulaire

- **Description** : En tant qu'utilisateur, je souhaite saisir mes mensurations (taille,
  poids, tours de poitrine/taille/hanches) via un formulaire afin de renseigner mon profil.
- **Critères d'acceptation** :
  - *Étant donné* que j'accède au formulaire de mensurations,
  - *Quand* je saisis des valeurs valides et que je valide,
  - *Alors* les mensurations sont enregistrées.
  - *Étant donné* qu'une valeur est négative ou nulle,
  - *Quand* je valide,
  - *Alors* un message d'erreur m'invite à corriger la valeur.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

### US-24 — Sauvegarder et consulter mes mensurations

- **Description** : En tant qu'utilisateur, je souhaite que mes mensurations soient
  sauvegardées et consultables afin de ne pas avoir à les ressaisir à chaque visite.
- **Critères d'acceptation** :
  - *Étant donné* que j'ai saisi mes mensurations,
  - *Quand* je reviens sur la page des mensurations,
  - *Alors* les valeurs sauvegardées sont affichées et modifiables.
- **Priorité** : Should
- **Version** : V1
- **Statut** : API faite · Frontend implémenté

---

## Epic 8 — Cabine d'essayage 3D

### US-25 — Essayer des vêtements 3D sur mon avatar (évolution V3)

- **Description** : En tant qu'utilisateur, je souhaite essayer virtuellement des vêtements
  3D compatibles sur mon avatar afin de visualiser le rendu avant de porter une tenue.
- **Critères d'acceptation** : à préciser lors de la conception V3.
- **Priorité** : Won't (V1) — prévu en V3
- **Version** : V3
- **Statut** : à faire

---

## Epic 9 — Dressing intelligent

### US-26 — Recevoir des recommandations intelligentes (évolution V4)

- **Description** : En tant qu'utilisateur, je souhaite recevoir des recommandations de
  vêtements ou de tenues adaptées à mes goûts et à ma morphologie afin de m'inspirer.
- **Critères d'acceptation** : à préciser lors de la conception V4.
- **Priorité** : Won't (V1) — prévu en V4
- **Version** : V4
- **Statut** : à faire

### US-27 — Importer une photo de mes vêtements (évolution V4)

- **Description** : En tant qu'utilisateur, je souhaite importer une photo d'un vêtement
  afin d'enrichir ma garde-robe à partir d'une image.
- **Critères d'acceptation** : à préciser lors de la conception V4.
- **Priorité** : Won't (V1) — prévu en V4
- **Version** : V4
- **Statut** : à faire

---

## Epic 10 — Calendrier et historique

### US-28 — Consulter un calendrier et l'historique de mes tenues (évolution V4)

- **Description** : En tant qu'utilisateur, je souhaite consulter un calendrier et
  l'historique des tenues portées afin de planifier et de retrouver mes looks passés.
- **Critères d'acceptation** : à préciser lors de la conception V4.
- **Priorité** : Won't (V1) — prévu en V4
- **Version** : V4
- **Statut** : à faire

### US-29 — Prendre en compte la météo (évolution V4)

- **Description** : En tant qu'utilisateur, je souhaite que la météo soit prise en compte
  pour proposer des tenues adaptées aux conditions du jour.
- **Critères d'acceptation** : à préciser lors de la conception V4.
- **Priorité** : Won't (V1) — prévu en V4
- **Version** : V4
- **Statut** : à faire

---

## Exigences transverses (non user stories)

Ces points techniques transverses encadrent la V1 sans être des user stories à part entière.

### Persistance MySQL

- Toutes les données (vêtements, tenues, catégories, marques, couleurs, avatar,
  mensurations) sont persistées dans la base **MySQL `wearly`** via l'API. Aucune donnée
  métier ne doit être stockée uniquement dans le navigateur.
- **Version** : V1 — **Priorité** : Must.

### Compte de démonstration sans authentification

- Il n'y a **pas d'authentification** pendant le cours. L'API fonctionne avec un compte de
  démonstration prédéfini côté backend (`demo`), toutes les données étant rattachées à ce
  compte.
- **Version** : V1 — **Priorité** : Must (contrainte de cadrage).

---

## Récapitulatif MoSCoW

| Priorité (V1) | User stories |
|---------------|--------------|
| **Must** | US-01, US-03, US-04, US-05, US-06, US-07, US-08, US-09, US-10, US-15, US-16, US-17, US-18 |
| **Should** | US-02, US-11, US-12, US-13, US-19, US-20, US-23, US-24 |
| **Could** | US-14, US-21 |
| **Won't (V1)** | US-22 (V2), US-25 (V3), US-26 (V4), US-27 (V4), US-28 (V4), US-29 (V4) |
