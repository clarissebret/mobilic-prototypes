# Liste d'adresses

Liste qui s'ouvre sous un champ d'adresse vide pour proposer la position actuelle et les adresses enregistrées de l'entreprise.

Code : `.adresses` dans `prototypes/salarie/app.css`, rendue par `ouvrirAdresses()` dans `prototypes/salarie/app.js`.

## Anatomie

Sous le champ, un panneau superposé au contenu :
1. « Adresses proches » (petit texte gris), le bouton secondaire petit « Utiliser ma position actuelle » (icône repère), et le message d'information DSFR « Vos déplacements ne seront pas géolocalisés » ;
2. un séparateur ;
3. « Adresses enregistrées », puis une adresse par ligne : nom en gras, adresse en très petit gris.

## Comportement

S'ouvre quand on touche le champ vide ; se referme dès qu'on tape, qu'on choisit une adresse, qu'on touche ailleurs ou qu'on appuie sur Retour. Choisir une ligne remplit le champ avec l'adresse.

## Tokens

| Élément | Token |
|---|---|
| Fond | `--background-overlap-grey` |
| Ombre | `--overlap-shadow` |
| Ligne survolée | `--background-default-grey-hover` |

Espacements : padding 16 px, 4 px sous le champ, 8 px de padding vertical par ligne.

## Accessibilité

Le champ a `role="combobox"`, `aria-controls` vers la liste et `aria-expanded`. Chaque ligne est un `<button>`.
