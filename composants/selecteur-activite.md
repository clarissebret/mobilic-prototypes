# Sélecteur d'activité

Bandeau de couleur et trois boutons ronds pour choisir l'activité en cours (conduite, autre tâche, pause) pendant une mission.

Code : `.bandeau-activite` et `.bouton-activite` dans `prototypes/salarie/app.css`, rendu par `boutonsActivite()` dans `prototypes/salarie/app.js`.

## Anatomie

- **Bandeau** : pleine largeur sous l'en-tête, texte centré en blanc. Au départ de la mission, une consigne ; pendant la mission, le bouton « Accès contrôleur » (secondaire, petit, contour blanc, icône QR code à droite), le temps écoulé (les secondes à 70 % d'opacité) et la durée de la mission.
- **Boutons d'activité** : trois boutons côte à côte, un rond avec l'icône de l'activité et le libellé dessous.

## États

| État | Rond | Libellé |
|---|---|---|
| Départ (aucune activité) | 72 px, couleur de l'activité, icône blanche | 14 px, bleu France |
| Autre activité en cours | 72 px, `--background-contrast-blue-france`, icône bleu France | 14 px, bleu France |
| Activité en cours (`aria-pressed="true"`) | 96 px, couleur de l'activité, icône blanche 56 px | 16 px gras |
| Survol | Teinte `-hover` du fond | — |
| Appui | Rond réduit à 96 % (150 ms) | — |

## Couleurs des activités

| Activité | Token |
|---|---|
| Conduite | `--background-action-high-green-archipel` |
| Accompagnement | `--background-action-high-green-emeraude` |
| Autre tâche | `--background-action-high-pink-tuile` |
| Pause | `--purple-glycine-main-494` |
| Bandeau sans activité (départ, récapitulatif) | `--background-action-high-blue-cumulus` |

Le bandeau prend la couleur de l'activité en cours (variable `--activite`). Un accompagnement s'affiche sur le bouton « Conduite », avec sa propre couleur.

Icônes (Remix Icon) : `truck-fill` (conduite, accompagnement), `dropbox-fill` (autre tâche), `cup-fill` (pause).

Espacements : bandeau 16 px en haut, 24 px sur les côtés, 32 px en bas, hauteur minimale 216 px ; 8 px entre le rond et le libellé.

## Accessibilité

`<button>` natifs groupés (`role="group"` avec un nom). Pendant la mission, `aria-pressed` indique l'activité en cours. Le temps écoulé n'est pas annoncé à chaque seconde (`aria-live="off"`). L'animation d'appui est supprimée si le système demande de réduire les mouvements.
