# public/images

Ce dossier recevra les **véritables images** des vêtements (et l'éditorial de la page
d'accueil). Il est actuellement **vide** : le composant `Photo` affiche un repli élégant
(« Image indisponible ») tant que les fichiers ne sont pas présents.

## Images attendues

Les données de démonstration (`database/seed.sql`) référencent :

| Chemin attendu | Utilisé par |
|---|---|
| `/images/tshirt.jpg` | « T-shirt blanc » |
| `/images/jean.jpg` | « Jean bleu » |
| `/images/pull.jpg` | « Pull rayé » |

Le prototype Figma référençait (fichiers non fournis dans le ZIP) :

| Chemin | Usage |
|---|---|
| `/images/editorial.webp` | Portrait éditorial de la page d'accueil |
| `/images/blazer.webp`, `/images/chemise.webp`, `/images/jean.webp`, `/images/sac.webp` | Données fictives du prototype (non utilisées) |
| `/images/rive-gauche.webp`, `/images/dimanche.webp` | Couvertures de tenues fictives (non utilisées) |

> Aucune image n'est téléchargée automatiquement. Les chemins `/images/…` des données de
> démonstration restent tels quels : la base principale n'est pas modifiée pour compenser
> les images manquantes.
