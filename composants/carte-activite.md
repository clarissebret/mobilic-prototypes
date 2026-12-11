# Carte d'activité

Ligne de la liste des activités d'une mission : type, durée et horaires, et bouton « Modifier ».

Code : `.carte-activite` dans `prototypes/salarie/app.css`, rendu par `carteActivite()` dans `prototypes/salarie/app.js`.

## Anatomie

Rond de 44 px de la couleur de l'activité (voir [Sélecteur d'activité](selecteur-activite.md)) avec l'icône blanche de 28 px, puis le type d'activité (Marianne Medium, 500) et, dessous en petit, une icône horloge, la durée en semi-gras bleu (Marianne Medium, 500) et les heures (« 30min 8:00 - 8:30 »). Une activité en cours affiche « En cours » en semi-gras bleu, puis « depuis [heure] ». À droite, le bouton tertiaire sans contour, petit format, « Modifier ».

## Tokens

| Élément | Token |
|---|---|
| Fond | `--background-alt-blue-france` |
| Durée, « En cours », horloge | `--text-action-high-blue-france` |

Espacements : padding 16 px, 12 px entre les éléments, 8 px entre deux cartes.

## Accessibilité

Liste `<ul>`. Le bouton « Modifier » porte un `title` qui nomme l'activité.
