# Specs : interface salarié

Ce document décrit le comportement attendu de l'interface salarié. Il fait foi pour l'implémentation.

Le travailleur mobile d'une entreprise de transport routier léger ou de déménagement (chauffeur, accompagnateur, agent) saisit son temps de travail dans Mobilic au fil de sa journée, sur son téléphone, souvent dans son véhicule ou en tournée. Il peut saisir pour lui seul ou pour toute son équipe. Il arrive sur l'interface après s'être connecté avec son adresse e-mail et son mot de passe Mobilic (interface gestionnaire, CNX-10).

<details>
<summary><h2 id="parcours--saisie-du-temps-de-travail">Parcours : saisie du temps de travail</h2></summary>

Le salarié enregistre en temps réel les activités d'une mission, de la prise de service à la fin de service, puis valide la mission.

### 1. Accueil

Le salarié connecté, sans mission en cours, arrive sur l'accueil.

**ACC-01** L'accueil occupe tout l'écran, sur fond bleu, sous l'en-tête : le logo Mobilic et son illustration, puis le bouton principal « Commencer une mission », le bouton « Renseigner une indisponibilité » et le lien « Voir mon historique ». En bas, une section repliable « Informations ».

**ACC-02** « Commencer une mission » ouvre la création de la mission (2). « Renseigner une indisponibilité », « Voir mon historique » et « Informations » ne font pas partie de ce parcours.

**ACC-03** Quand une mission est en cours, le logo Mobilic de l'en-tête ramène à la mission en cours (5) plutôt qu'à l'accueil.

### 2. Informations de la mission

Le salarié nomme la mission et indique où il prend son service.

**DEB-01** L'écran « Commencer une mission » commence par le lien « Fermer », qui ramène à l'accueil, et la mention « * Informations obligatoires ».

**DEB-02** Les champs sont, dans l'ordre :

| Champ | Obligatoire | Aide |
|---|---|---|
| Nom de la mission | Oui | — |
| Lieu de prise de service | Oui | « Exemple : 8 avenue Victor Hugo, 69003 Lyon » |
| Véhicule utilisé | Non | « Nom ou immatriculation du véhicule » |
| Relevé kilométrique (en km) | Non | — |

**DEB-06** Dans une entreprise de transport sanitaire, un ambulancier peut travailler en délégation SAMU, souvent pour un après-midi. Mobilic doit le savoir, parce que les pauses y sont décomptées différemment. Une délégation SAMU est une mission à part entière : un ambulancier en délégation l'après-midi termine sa mission du matin et en commence une nouvelle. Le type de mission est une propriété de la mission, pas une activité : pendant la délégation, il conduit, accompagne, fait d'autres tâches et prend des pauses comme d'habitude.

Selon l'activité :

| Activité | Type de mission |
|---|---|
| Transport sanitaire (TRS) | Après « Nom de la mission », la case à cocher « Délégation SAMU », décochée par défaut. Cochée, la mission est une délégation SAMU ; sinon, c'est une mission classique. |
| Autres activités | Pas de case |

**DEB-03** Le champ « Relevé kilométrique (en km) » n'apparaît qu'une fois un véhicule saisi : sans véhicule, il n'y a rien à relever.

**DEB-04** Quand le champ « Lieu de prise de service » est vide et que le salarié le touche, une liste d'adresses s'ouvre sous le champ :
- « Adresses proches » : le bouton « Utiliser ma position actuelle », qui remplit le champ avec l'adresse du lieu où se trouve le salarié, puis le message d'information « Vos déplacements ne seront pas géolocalisés » ;
- « Adresses enregistrées » : les adresses enregistrées par l'entreprise, chacune avec son nom et son adresse. En choisir une remplit le champ avec son adresse.

La liste se referme dès que le salarié tape une adresse, choisit une adresse, touche ailleurs ou appuie sur Retour.

**DEB-05** Le bouton « Continuer » est actif quand les champs obligatoires sont remplis. Il mène au choix de l'équipe (3).

### 3. Équipe

Le salarié indique s'il saisit pour lui seul ou pour son équipe.

**EQU-01** L'écran « Commencer une mission » commence par le lien « Retour », qui ramène aux informations de la mission (2), et la mention « * Informations obligatoires ».

**EQU-02** La question obligatoire « Pour qui enregistrez-vous le temps de travail ? » propose deux choix :
- « Moi » : « Je saisis uniquement mon temps de travail » ;
- « Moi et mon équipe » : « Je saisis le temps de travail pour moi et mes coéquipiers ».

**EQU-03** Quand « Moi et mon équipe » est choisi, un avertissement s'affiche sous les choix : « Je m'assure que mes coéquipiers ne saisissent pas leur temps de travail de leur côté. J'intègre dans mon équipe seulement mes coéquipiers qui le souhaitent. » Deux saisies pour la même personne donneraient deux temps de travail différents.

**EQU-04** « Continuer » est actif quand un choix est fait. « Moi » mène directement au choix de la première activité (4) ; « Moi et mon équipe » mène au choix des coéquipiers.

**EQU-05** Le choix des coéquipiers a le même en-tête (« Retour » ramène à la question précédente). La question obligatoire « Qui sont vos coéquipiers ? » liste, en cases à cocher, les salariés de l'entreprise. « Continuer » est actif quand au moins un coéquipier est coché ; il mène au choix de la première activité (4).

### 4. Première activité

Le salarié démarre la mission en choisissant ce qu'il fait.

**ACT-01** Sous l'en-tête, un bandeau bleu affiche « Commencez la mission en sélectionnant la première activité ». Dessous, trois boutons d'activité, chacun de sa couleur : « Conduite », « Autre tâche » et « Pause ».

**ACT-02** « Autre tâche » et « Pause » démarrent la mission et l'activité à l'heure du choix, et ouvrent la mission en cours (5).

**ACT-03** « Conduite », ici comme pendant la mission, ouvre d'abord la fenêtre « Démarrer la conduite », sauf si le salarié saisit pour lui seul et que le véhicule de la mission est connu : il est alors forcément le conducteur, et la « Conduite » démarre directement. La fenêtre contient :
- « Quel véhicule utilisez-vous ? », prérempli avec le véhicule de la mission ;
- « Relevé kilométrique (en km) », qui n'apparaît qu'une fois un véhicule saisi ;
- « Qui est le conducteur ? » : le salarié lui-même, ses coéquipiers, puis « Une autre personne ». La question n'est posée que si le salarié saisit pour son équipe : seul, il est forcément le conducteur.

« Continuer » est actif quand un conducteur est choisi, ou d'emblée si le salarié est seul. Si le salarié conduit, l'activité est une « Conduite » ; sinon, c'est un « Accompagnement ». Le véhicule saisi devient celui de la mission, et le relevé kilométrique devient celui de la prise de service s'il n'y en avait pas.

**ACT-04** Le bouton Retour ramène au choix des coéquipiers, ou à la question de l'équipe si le salarié saisit pour lui seul.

### 5. Mission en cours

Le salarié suit sa mission et change d'activité au fil de la journée.

#### Bandeau et activités

**MIS-01** Sous l'en-tête, un bandeau de la couleur de l'activité en cours affiche le temps écoulé depuis son début, à la seconde (les secondes en plus clair), et depuis le début de la mission :

| Activité en cours | Texte du bandeau |
|---|---|
| Conduite | « Vous conduisez depuis [durée] » |
| Accompagnement | « Vous accompagnez depuis [durée] » |
| Autre tâche | « Autre tâche commencée depuis [durée] » |
| Pause | « Vous êtes en pause depuis [durée] » |

Dessous : « Mission [nom] démarrée depuis [durée] ».

**MIS-02** En haut du bandeau, le bouton « Accès contrôleur » ouvre la fenêtre « Donner accès à votre historique » : « En cas de contrôle par des personnes habilitées, vous pouvez leur montrer ce QR code qui leur permettra de consulter les données de votre historique. », puis le QR code.

**MIS-03** Les trois boutons d'activité restent sous le bandeau. Celui de l'activité en cours est plus grand, de sa couleur ; un accompagnement est rattaché au bouton « Conduite ». Choisir une autre activité termine l'activité en cours et démarre la nouvelle à la même heure ; « Conduite » passe par « Démarrer la conduite » (ACT-03).

**MIS-15** Une mission en délégation SAMU (DEB-06) affiche, sous l'en-tête de l'écran de la mission, le bandeau d'information « Mission en délégation SAMU », qui ne se ferme pas. Ses détails commencent par la section « Type de mission » (MIS-05), qui reste visible au récapitulatif et dans l'historique. Son bouton « Annuler la délégation » ouvre la fenêtre « Annuler la délégation SAMU » : « La mission deviendra une mission classique : ses pauses seront décomptées comme pour toute mission. », avec « Annuler la délégation » et « Garder la délégation ». Une fois l'annulation confirmée, le bandeau et la section disparaissent, et le message « Délégation SAMU annulée » le confirme.

**MIS-04** Le bouton « Terminer la mission » ouvre la fin de mission (6).

#### Détail de la mission

**MIS-05** Sous les boutons, la mission se détaille en sections, chacune avec son titre et, à droite, son bouton d'action :

| Section | Contenu | Action |
|---|---|---|
| Type de mission | « Délégation SAMU », en délégation seulement (MIS-15) | « Annuler la délégation » |
| Activités | Les activités, de la plus ancienne à la plus récente | « Ajouter » |
| Coéquipiers | Le prénom de chaque coéquipier et l'heure de son ajout : « ajouté(e) à [heure] » | « Modifier » |
| Véhicule | Le véhicule | « Modifier » |
| Prise de service | L'adresse, puis le relevé kilométrique avec son bouton « Modifier » | — |
| Entreprise | Le nom de l'entreprise et son SIREN | — |

La section « Coéquipiers » n'apparaît que si le salarié saisit pour son équipe ; « Véhicule », que si un véhicule est connu.

**MIS-06** Au-dessus de la liste des activités, un choix d'affichage « Liste », « Frise », « Global ». Seule la liste fait partie de ce parcours.

**MIS-07** Chaque activité donne son type, sa durée et ses heures de début et de fin (« 30min 8:00 - 8:30 ») ; l'activité en cours affiche « En cours depuis [heure] ». Son bouton « Modifier » ouvre la modification de l'activité (MIS-11).

**MIS-08** Dans la section « Coéquipiers », le bandeau d'information « Vos saisies s'appliquent à toute l'équipe. Tout coéquipier qui modifie sa propre activité en sera exclu. » précède la liste. « Modifier » ouvre « Modifier l'équipe » : le lien « Fermer », la question « Qui sont vos coéquipiers ? » avec les coéquipiers actuels cochés, et le bouton « Valider ». Un coéquipier ajouté l'est à l'heure de la validation ; les autres gardent leur heure d'ajout.

**MIS-09** « Modifier » du véhicule ouvre la fenêtre « Modifier le véhicule » : « Ce véhicule remplacera l'actuel sur toute la durée de la mission. », le champ « Nom ou immatriculation du véhicule », et les boutons « Remplacer le véhicule » et « Annuler ».

**MIS-10** « Modifier » du relevé kilométrique ouvre la fenêtre « Relevé kilométrique de prise de service » : le champ « Kilométrage de départ » et les boutons « Enregistrer » et « Annuler ». Un relevé absent s'affiche « Non renseigné ».

#### Modifier une activité

**MIS-11** La fenêtre « Modification de l’activité » affiche la mention « * Informations obligatoires », puis l'avertissement « Vos modifications seront visibles par votre employeur et par les contrôleurs en cas de contrôle en bord de route ou en entreprise. » Les champs :
- « Activité », non modifiable ;
- « Début » (obligatoire) et « Fin », côte à côte. Une activité en cours n'a pas de fin. Une fin avant le début affiche « La fin doit être après le début. » ;
- « Motif de la modification » (obligatoire), suivi de l'information « Le motif « Problème de téléphone » peut être sélectionné en cas d'absence de réseau ou de batterie. »

**MIS-12** « Modifier l'activité » enregistre et ouvre la fenêtre « Saisissez vos activités en temps réel » : « Faites valoir vos droits en **saisissant vos activités en temps réel** pour pouvoir vérifier que toutes vos heures sont bien rémunérées et que vos horaires respectent les seuils réglementaires. », le lien « Mieux connaître mes droits » (nouvelle fenêtre) et le bouton « J'ai compris ».

**MIS-13** « Supprimer » retire l'activité. Si c'est la seule activité de la mission, la fenêtre « Annulation de la mission » s'ouvre à la place : « En supprimant la seule activité d'une mission, vous annulerez la mission. Vos saisies seront perdues. », avec « Supprimer et annuler la mission », qui ramène à l'accueil, et « Annuler ».

#### Abandonner la mission

**MIS-14** En bas de la page, « Abandonner la mission » ouvre la fenêtre « Abandon de la mission » : « Vos saisies de temps seront perdues. », avec « Quitter sans enregistrer », qui ramène à l'accueil sans rien garder, et « Revenir à la mission ».

### 6. Fin de la mission

Le salarié indique où il termine son service et ce que la mission lui a coûté.

**FIN-01** L'écran « Terminer la mission » commence par le lien « Fermer », qui ramène à la mission en cours, et la mention « * Informations obligatoires ».

**FIN-02** Les champs sont, dans l'ordre :
- « Lieu de fin de service » (obligatoire, aide « Exemple : 8 avenue Victor Hugo, 69003 Lyon »), avec la même liste d'adresses qu'à la prise de service (DEB-04) ;
- « Relevé kilométrique (en km) » ;
- « Frais de mission », en cases à cocher : « Repas Midi », « Repas Soir », « Découché », « Casse-Croûte » ;
- « Observation », un texte libre.

**FIN-03** « Suivant » est actif quand le lieu de fin de service est rempli. Il termine l'activité en cours et ouvre le récapitulatif (7). L'observation saisie y apparaît, au nom du salarié et à l'heure de la fin de mission.

### 7. Récapitulatif

Le salarié relit sa mission avant de la valider.

**REC-01** Sous l'en-tête, un bandeau bleu « Récapitulatif de la mission » et le nom de la mission, puis deux encadrés : « Amplitude » (du début de la première activité à la fin de la dernière, avec « De [heure] à [heure] ») et « Temps de travail » (toutes les activités sauf les pauses).

**REC-02** Les sections reprennent celles de la mission en cours (MIS-05), sans le bandeau d'information des coéquipiers, avec en plus :
- « Frais », après « Coéquipiers » : les frais cochés, en étiquettes ; « Modifier » ramène à la fin de la mission (6) ;
- « Fin de service », après « Prise de service » : l'adresse et le relevé kilométrique, modifiable dans la fenêtre « Relevé kilométrique de fin de service » (champ « Kilométrage de fin ») ;
- « Observations », avant « Entreprise » : chaque observation avec son auteur, son heure et un bouton de suppression ; « Ajouter » ouvre la fenêtre « Nouvelle observation » (champ « Votre observation », boutons « Ajouter » et « Annuler »).

**REC-03** Supprimer une observation demande confirmation dans la fenêtre « Suppression de l’observation » : « L'observation sera définitivement supprimée. », avec « Supprimer » et « Annuler ».

**REC-04** Le bouton « Valider la mission » reste en bas de l'écran. Il ouvre la fenêtre « Validation de la mission » : « Vous ne pourrez plus modifier la mission après validation. », la case « Ne plus afficher ce message », puis « Valider la mission » et « Annuler ». La validation ramène à l'accueil. Si la case est cochée, les validations suivantes se font sans la fenêtre.

**REC-05** « Abandonner la mission » reste proposé au-dessus (MIS-14).

**REC-06** Pour une mission en délégation SAMU, la section « Type de mission » permet encore d'annuler la délégation au moment de la validation, si le salarié s'est trompé au début (MIS-15).

### Navigation

**NAV-01** Le bouton Retour (Android ou Échap) ferme d'abord la liste d'adresses ou la fenêtre ouverte. Sinon :

| Écran | Retour |
|---|---|
| Accueil, mission en cours | Sans effet |
| 2. Informations de la mission | Accueil |
| 3. Équipe | 2. Informations de la mission |
| Choix des coéquipiers | 3. Équipe |
| 4. Première activité | Choix des coéquipiers, ou 3. Équipe |
| Modifier l'équipe | Écran d'où elle a été ouverte |
| 6. Fin de la mission | 5. Mission en cours |
| 7. Récapitulatif | 6. Fin de la mission ; la mission reprend, l'activité terminée par « Suivant » redevient en cours |

</details>

<details>
<summary><h2 id="éléments-communs">Éléments communs</h2></summary>

### En-tête

**ENT-01** Tous les écrans de l'interface, sauf les formulaires plein écran (2, 3, Modifier l'équipe, 6), ont l'en-tête Mobilic : bloc marque, logo Mobilic et bouton « Menu ». Le menu ne fait pas partie de ce parcours.

</details>

<details>
<summary><h2 id="composants-utilisés">Composants utilisés</h2></summary>

- DSFR : en-tête, bouton, lien, champ de saisie, zone de texte, liste déroulante, case à cocher, bouton radio riche, contrôle segmenté, bandeau d'information importante, tag, modale.
- Mobilic : [Sélecteur d'activité](../../composants/selecteur-activite.md), [Carte d'activité](../../composants/carte-activite.md), [Liste d'adresses](../../composants/liste-adresses.md).

</details>
