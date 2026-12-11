# Sélecteur d'activité

Bandeau de couleur et trois boutons ronds pour choisir l'activité en cours (conduite, autre tâche, pause) pendant une mission.

Code : `.bandeau-activite` et `.bouton-activite` dans `prototypes/salarie/app.css`, rendu par `boutonsActivite()` dans `prototypes/salarie/app.js`.

## Anatomie

- **Bandeau** : pleine largeur sous l'en-tête, texte centré en blanc. Au départ de la mission, une consigne ; pendant la mission, le bouton « Accès contrôleur » (secondaire, petit, contour blanc, icône QR code à droite), le temps écoulé (les secondes à 70 % d'opacité) et la durée de la mission.
- **Boutons d'activité** : trois activités côte à côte. Seul le rond (avec l'icône) est un bouton, et seul lui réagit au survol ; le libellé dessous est un texte qui le nomme.

## États

| État | Rond | Libellé |
|---|---|---|
| Départ (aucune activité) | 72 px, couleur de l'activité, icône blanche | 14 px, bleu France |
| Autre activité en cours | 72 px, `--background-contrast-blue-france`, icône bleu France | 14 px, bleu France |
| Activité en cours (`aria-pressed="true"`) | Couleur de l'activité, icône blanche, agrandi à 96 px par `transform: scale(1.3333)` | 16 px gras |
| Survol du rond | Teinte `-hover` du fond (rond de l'activité en cours : inchangé) | — |
| Appui sur le rond | Réduit à 96 % (100 ms) | — |

## Animation

Quand une activité devient l'activité en cours, son rond grandit (scale de 1 à 1,3333) et celui de l'activité précédente revient à sa taille, en 300 ms, courbe `cubic-bezier(.23, 1, .32, 1)` ; la couleur change en 200 ms. Le scale ne déplace rien : le rond de 72 px garde 12 px de marge au-dessus et en dessous, que l'agrandissement occupe. À l'ouverture de la mission, le rond de la première activité grandit aussi. Si le système demande de réduire les mouvements, la taille change sans transition.

## Couleurs des activités

| Activité | Token |
|---|---|
| Conduite | `--background-action-high-green-archipel` |
| Accompagnement | `--background-action-high-green-emeraude` |
| Autre tâche | `--background-action-high-pink-tuile` |
| Pause | `--purple-glycine-main-494` |
| Bandeau sans activité (départ, récapitulatif) | `--mobilic-500` (bleu de marque Mobilic, `shared/mobilic.css`) |

Le bandeau prend la couleur de l'activité en cours (variable `--activite`). Un accompagnement s'affiche sur le bouton « Conduite », avec sa propre couleur.

Icônes (Remix Icon) : `truck-fill` (conduite, accompagnement), `dropbox-fill` (autre tâche), `cup-fill` (pause).

Espacements : bandeau 16 px en haut, 24 px sur les côtés, 32 px en bas, hauteur minimale 216 px ; 8 px entre le rond et le libellé.

## Accessibilité

Ronds en `<button>` natifs, nommés par leur libellé (`aria-labelledby`), groupés (`role="group"` avec un nom). Pendant la mission, `aria-pressed` indique l'activité en cours. Le temps écoulé n'est pas annoncé à chaque seconde (`aria-live="off"`). L'animation de taille est supprimée si le système demande de réduire les mouvements.
