# Specs : interface gestionnaire

Ce document décrit le comportement attendu de l'interface gestionnaire. Il fait foi pour l'implémentation.

Le gestionnaire d'une entreprise de transport routier léger ou de déménagement gère dans Mobilic le temps de travail des salariés de son entreprise. Il utilise l'interface sur ordinateur, au bureau, le plus souvent, mais elle reste utilisable sur mobile.

<details>
<summary><h2 id="parcours--inscription">Parcours : inscription</h2></summary>

Le gestionnaire crée son compte et inscrit son entreprise sur Mobilic.

### 1. Choix du métier

Le gestionnaire arrive sur Mobilic et indique pourquoi il crée un compte.

**MET-01** L'écran s'intitule « Créer un compte en tant que » et propose deux choix :
- « Travailleur mobile » : « Je suis travailleur mobile et je renseigne mon temps de travail » ;
- « Gestionnaire » : « Je gère le temps de travail des salariés de mon entreprise ».

**MET-02** « Gestionnaire » mène à la création de compte (1b).

**MET-03** « Travailleur mobile » mène au parcours d'inscription du salarié, qui ne fait pas partie de ce parcours.

**MET-04** Pour ceux qui ont déjà un compte, le texte « Déjà un compte ? » et le lien « Se connecter » figurent sous les tuiles. Le lien ouvre « Se connecter en tant que » (CNX-06).

### 1b. Création de compte

Avant de l'envoyer sur Cerbère, Mobilic explique au gestionnaire ce qui va se passer.

**CPT-01** La page s'appelle « S'inscrire comme gestionnaire ». L'encadré gris indique qu'on est à l'étape 1 sur 3, « Création de compte », et que la suivante est « Inscription de l'entreprise ».

**CPT-02** Le texte prévient le gestionnaire qu'il va changer de site, puis revenir : « Pour créer votre compte, vous allez être redirigé(e) vers Cerbère, le service de connexion sécurisée du ministère de la Transition écologique. Vous reviendrez ensuite sur Mobilic pour inscrire votre entreprise. »

**CPT-03** Le bouton « Continuer » l'envoie créer son compte professionnel sur Cerbère (CER-11).

**CPT-04** Sous le bouton, le lien « Qu'est-ce que Cerbère ? » ouvre l'aide de Cerbère (https://identite.din.developpement-durable.gouv.fr/aide/) dans une nouvelle fenêtre.

**CPT-05** En bas de l'encadré, sous un trait de séparation et centré, le lien « J'ai déjà un compte Cerbère » est pour le gestionnaire qui a déjà un compte Cerbère (pour un autre service du ministère) mais pas encore de compte Mobilic. Il l'envoie se connecter sur Cerbère (CER-11), puis il revient sur l'inscription de l'entreprise, sans alerte de création de compte (CER-12). Le lien nomme Cerbère pour qu'on ne le prenne pas pour un compte Mobilic : le gestionnaire qui a encore un compte Mobilic passe par « Se connecter » dans l'en-tête.

### 2. Passage par Cerbère

Cerbère est le service de connexion sécurisée du ministère de la Transition écologique. C'est un service tiers : Mobilic ne maîtrise ni ses pages, ni ses champs, ni ses messages, qui ne sont donc pas décrits ici. Cette section décrit seulement la jonction entre les deux : quand Mobilic envoie le gestionnaire sur Cerbère, ce que Cerbère transmet à Mobilic, et où le gestionnaire arrive à son retour.

#### Aller sur Cerbère

**CER-11** Mobilic envoie le gestionnaire sur Cerbère à deux endroits :

| Depuis | Action | Sur Cerbère |
|---|---|---|
| Création de compte (1b) | « Continuer » (CPT-03) | Création d'un compte professionnel |
| Création de compte (1b) | « J'ai déjà un compte Cerbère » (CPT-05) | Connexion à un compte professionnel existant |
| Page « Se connecter » | « Continuer avec Cerbère » (CNX-02) | Connexion à un compte professionnel existant |

#### Revenir de Cerbère

**CER-12** Le gestionnaire revient sur Mobilic à un endroit qui dépend de ce qu'il a fait sur Cerbère :

| Sur Cerbère, il a… | Il arrive sur |
|---|---|
| créé son compte | L'inscription de l'entreprise, avec l'alerte « Votre compte Mobilic a bien été créé » (ETA-11) |
| connecté un compte existant, sans avoir inscrit son entreprise | L'inscription de l'entreprise, sans alerte (ETA-16) |
| connecté un compte existant, entreprise inscrite mais sans avoir cliqué sur « Terminer » | La finalisation (SRC-07) |
| connecté un compte existant, inscription terminée | Son espace gestionnaire |
| connecté un compte dont l'adresse est celle d'un compte salarié Mobilic | La page « Se connecter », avec le message pour les salariés (CNX-08) |
| annulé la création du compte | La création de compte (1b) |
| annulé la connexion | La page d'où il est parti : « Se connecter », ou la création de compte (1b) |

#### Ce que Cerbère transmet à Mobilic

**CER-13** Mobilic reprend du compte Cerbère :

| Donnée | Utilisée pour |
|---|---|
| SIREN | Lister les établissements de l'entreprise (ETA-03) |
| E-mail | Envoyer l'e-mail de vérification (FIN-01) |
| Téléphone portable, téléphone et codePays | Préremplir le numéro de téléphone (SRC-06) |

Le téléphone est facultatif sur Cerbère : Mobilic peut ne recevoir aucun numéro. C'est pourquoi il le demande à la finalisation (SRC-06).

### 3. Inscription de l'entreprise

À cette étape, le gestionnaire a son compte. Il indique maintenant quels établissements de son entreprise il inscrit sur Mobilic, et décrit leur activité.

**ETA-10** La page s'appelle « S'inscrire comme gestionnaire ». L'encadré gris indique qu'on est à l'étape 2 sur 3, « Inscription de l'entreprise », et que la suivante est « Finaliser votre inscription ».

**ETA-11** Quand le gestionnaire arrive tout juste de la création de son compte sur Cerbère (CER-12), une alerte de succès le lui confirme sous le titre : « Votre compte Mobilic a bien été créé ». Elle n'a pas de texte complémentaire. Elle ne s'affiche pas s'il s'est connecté avec un compte qu'il avait déjà, ni s'il revient plus tard finir son inscription (ETA-16) : dans ces deux cas, son compte n'a pas été créé à l'instant.

#### Les établissements

**ETA-03** Mobilic affiche les établissements (SIRET) rattachés au SIREN saisi. Chacun présente son adresse, son nom (« Nom : »), son SIRET (« SIRET : ») et son code NAF (« CODE NAF : »).

**ETA-04** Si l'entreprise a plusieurs établissements, le texte « Veuillez sélectionner un ou plusieurs établissements : » invite à choisir. Le gestionnaire coche ceux qu'il inscrit ; les champs d'un établissement apparaissent sous lui dès qu'il est coché.

**ETA-05** S'il n'y en a qu'un, le texte devient « Votre établissement : ». Il n'y a rien à choisir : l'établissement est déjà sélectionné, sans case à cocher, et ses champs sont affichés.

#### Les informations à remplir

**ETA-06** Pour chaque établissement sélectionné, le gestionnaire remplit :

| Champ | Obligatoire | Précisions |
|---|---|---|
| Nom usuel | Oui | Déjà rempli avec le nom de l'établissement quand Mobilic le connaît |
| Numéro de téléphone de l'entreprise | Non | Indicatif pays, puis numéro. Aide : « Format attendu : 01 99 00 12 34 » |
| Nombre de salariés concernés par Mobilic | Oui | Aide : « Exemple : chauffeurs, accompagnateurs, agents… » |
| Type de transport routier | Oui | Marchandises (TRM), Voyageurs (TRV), Sanitaire (TRS), Déménagement |
| Activité principale | Seulement pour Marchandises (TRM) | Courte distance, Longue distance, Messagerie, Fonds et valeurs |

L'activité principale ne concerne que le transport de marchandises : elle reste grisée tant que le type n'est pas Marchandises (TRM), et elle se vide si le gestionnaire change de type ensuite.

**ETA-14** Le nombre de salariés doit être d'au moins 1, sans maximum. En dessous, le message « Indiquez au moins 1 salarié. » s'affiche sous le champ.

**ETA-07** Sous le type de transport et l'activité, un texte précise la portée de ce choix : « Ce type d'activité sera appliqué par défaut à tous les salariés de l'établissement. Vous pourrez le modifier ensuite pour chaque salarié. »

#### Continuer

**ETA-08** Le bouton « Continuer » devient actif dès qu'au moins un établissement pas encore inscrit est sélectionné et que les champs obligatoires de chaque établissement sélectionné sont remplis. Les établissements déjà inscrits ne comptent pas (voir ETA-13).

#### Cas particuliers

**ETA-12** Si l'entreprise entière (SIREN) a déjà été inscrite par un autre gestionnaire, il n'y a rien à faire ici. L'étape affiche seulement une alerte d'information : « Votre entreprise est déjà inscrite sur Mobilic », « Rapprochez-vous d'un gestionnaire de votre entreprise pour qu'il vous donne accès à son espace. » Il n'y a ni liste d'établissements, ni bouton « Continuer ».

**ETA-13** Si seul un établissement (SIRET) est déjà inscrit, il reste listé et le gestionnaire peut le cocher comme les autres. Mais une fois coché, sa carte affiche une alerte d'information à la place des champs : « Cet établissement est déjà inscrit sur Mobilic », « Rapprochez-vous d'un gestionnaire de votre entreprise pour qu'il vous donne accès à son espace. » Il ne suffit pas à activer « Continuer ».

**ETA-15** Le bouton Retour (Android ou Échap) ne fait rien sur cette étape : le compte Cerbère existe déjà, revenir en arrière n'aurait pas de sens.

**ETA-16** Si le gestionnaire a créé son compte sans aller au bout de l'inscription de son entreprise, il arrive directement sur cette étape à sa prochaine connexion à Mobilic.

### 4. Finalisation de l'inscription

Il reste au gestionnaire à donner un numéro de téléphone et, s'il le souhaite, quelques informations sur lui.

**SRC-05** La page s'appelle « S'inscrire comme gestionnaire ». L'encadré gris indique qu'on est à l'étape 3 sur 3, « Finaliser votre inscription ».

**SRC-06** Le premier champ est « Votre numéro de téléphone » (indicatif pays, puis numéro). Il est obligatoire et s'affiche sans titre ni texte d'introduction. Mobilic le remplit avec le numéro donné sur Cerbère : le téléphone portable s'il a été renseigné, sinon le téléphone. L'indicatif est repris de codePays quand il correspond à un pays de la liste. Si le gestionnaire n'a donné aucun numéro sur Cerbère, le champ est vide. Tant qu'il est vide, « Terminer » reste inactif.

**SRC-01** La question « Comment avez-vous connu Mobilic ? » est facultative. Le gestionnaire choisit une seule réponse (boutons radio), présentées sur deux colonnes sur grand écran : Courriel de l'équipe Mobilic ; Appel de l'équipe Mobilic ; Sur les réseaux sociaux ; Lors d'un webinaire organisé par l'équipe Mobilic ; Une plateforme de mise en relation entre entreprises et particuliers ; Lors d'un contrôle ; Un courriel/courrier de la DREAL ; Recherche internet ; Bouche à oreille ; Autre.

**SRC-02** Une case facultative lui propose : « Je souhaite m'abonner à la lettre d'information de Mobilic pour rester informé par mail des nouveautés du produit ».

**SRC-03** « Terminer » mène à la confirmation, qu'il ait répondu ou non à la question et à la lettre d'information.

**SRC-07** Si l'entreprise est inscrite mais que le gestionnaire n'a pas cliqué sur « Terminer », il revient sur cette étape à sa prochaine connexion à Mobilic. Dans ce cas, le bouton Retour ne fait rien.

### 5. Confirmation et webinaire

L'inscription est terminée. Mobilic dit au gestionnaire ce qui lui reste à faire et lui propose une formation.

**FIN-01** Le titre annonce « Votre inscription est terminée ». Le texte lui demande d'activer son compte : « Un e-mail de vérification de votre compte vous a été envoyé à l'adresse [e-mail]. Cliquez sur le lien qu'il contient pour activer votre compte. »

**FIN-02** Le bouton « Aller dans mon espace » ouvre l'espace gestionnaire.

**FIN-03** Un encart propose la prochaine formation : « Offrez-vous une formation gratuite de 45 minutes ! », « Apprenez à maîtriser Mobilic grâce à un accompagnement personnalisé et gagnez du temps : formation à la mise en place, démonstration et réponse à toutes vos questions ! ». Suivent la date, l'heure, « Mobilic - Formation gestionnaires » et le bouton « S'inscrire ». Une fois le gestionnaire inscrit, le bouton devient « Inscription confirmée » et n'est plus cliquable.

**FIN-04** S'il n'y a aucun webinaire programmé, l'encart n'apparaît pas.

### Navigation

**NAV-01** Le bouton Retour (Android ou Échap) ramène à l'écran précédent :

| Depuis | Retour mène à |
|---|---|
| 1. Choix du métier | Sans effet |
| 1b. Création de compte | 1. Choix du métier |
| 3. Inscription de l'entreprise | Sans effet (ETA-15) |
| 4. Finalisation de l'inscription | 3. Inscription de l'entreprise, sauf en reprise où il est sans effet (SRC-07) |
| 5. Confirmation et webinaire | 4. Finalisation de l'inscription |

</details>

<details>
<summary><h2 id="parcours--connexion">Parcours : connexion</h2></summary>

Le gestionnaire qui a déjà un compte se connecte à Mobilic.

### 1. Se connecter en tant que

**CNX-06** « Se connecter » dans l'en-tête ouvre d'abord la page « Se connecter en tant que ». Elle propose deux tuiles :
- « Entreprise ou salarié » : « Je suis travailleur mobile ou gestionnaire d'une entreprise de transport » ;
- « Contrôleur » : « Je suis agent public de l'État et je me connecte à mon espace dédié ».

Dessous, le texte « Pas encore de compte ? » et le lien « Je m'inscris » mènent au choix du métier.

**CNX-07** « Entreprise ou salarié » ouvre la page « Se connecter » (CNX-01). « Contrôleur » ouvre la connexion contrôleur, qui ne fait pas partie de ce parcours. Le bouton Retour ramène à l'écran d'où la page a été ouverte.

### 2. Se connecter

**CNX-01** La page « Se connecter » de Mobilic s'ouvre depuis la tuile « Entreprise ou salarié » (CNX-07). Gestionnaires et salariés y arrivent ensemble : elle offre deux façons de se connecter, une par profil, dans un encadré gris, séparées par « ou ». Chaque bloc porte le titre de son profil, pour que chacun cherche son profil plutôt que le premier bouton.

**CNX-02** Le premier bloc, « Vous êtes gestionnaire », passe par Cerbère : le texte « Cerbère est le service de connexion sécurisée du ministère de la Transition écologique. », le bouton « Continuer avec Cerbère » qui mène à la connexion sur Cerbère (CER-11), puis le lien « Qu'est-ce que Cerbère ? » qui ouvre l'aide de Cerbère dans une nouvelle fenêtre. Dessous, en petit, le texte « Vous n'avez pas encore de mot de passe Cerbère ? Connectez-vous avec votre adresse e-mail et votre mot de passe Mobilic, dans le formulaire ci-dessous. » oriente le gestionnaire pas encore migré vers le formulaire, qui le mène à la migration (MIG-01).

**CNX-03** Le second bloc, « Vous êtes salarié », se fait avec un e-mail et un mot de passe : le texte « Connectez-vous avec votre adresse e-mail et votre mot de passe Mobilic. », puis les champs obligatoires « Adresse e-mail » (aide « Format attendu : nom@domaine.fr ») et « Mot de passe », le lien « Mot de passe oublié ? », et le bouton « Se connecter », actif quand les deux champs sont remplis.

**CNX-10** Une connexion réussie à un compte salarié ouvre l'accueil de l'espace salarié, décrit dans les specs de l'interface salarié (ACC-01).

**CNX-09** L'ordre des blocs dépend de la largeur d'écran, parce que les salariés se connectent sur mobile et les gestionnaires plutôt sur ordinateur. Sur ordinateur, le bloc « Vous êtes gestionnaire » vient en premier, avec « Continuer avec Cerbère » en bouton principal. Sur mobile (moins de 48em, point de rupture md du DSFR), le bloc « Vous êtes salarié » passe en premier et « Continuer avec Cerbère » devient un bouton secondaire ; le texte pour les gestionnaires pas encore migrés dit alors « dans le formulaire ci-dessus ». Aucun bloc n'est masqué : un gestionnaire sur mobile trouve toujours Cerbère, plus bas. Les blocs changent de place dans la page, pas seulement à l'affichage, pour que les lecteurs d'écran et la tabulation suivent l'ordre affiché.

**CNX-08** Filet de sécurité : un salarié qui passe quand même par « Continuer avec Cerbère » n'est pas connecté. Si l'adresse e-mail du compte Cerbère est celle d'un compte salarié Mobilic, Mobilic le ramène sur « Se connecter », son adresse préremplie dans le formulaire des salariés, avec l'alerte d'information « Les salariés ne peuvent pas se connecter avec Cerbère. Utilisez le formulaire ci-dessous. » au-dessus du formulaire.

**CNX-04** Sous un trait de séparation, le lien « Je n'ai pas de compte » mène à l'inscription (choix du métier).

**CNX-05** Le bouton Retour (Android ou Échap) ramène à « Se connecter en tant que ».

</details>

<details>
<summary><h2 id="parcours--migration">Parcours : migration des comptes existants</h2></summary>

Le gestionnaire a déjà un compte Mobilic avec une adresse e-mail et un mot de passe Mobilic (CNX-03). Il doit désormais se connecter par Cerbère : il crée son mot de passe Cerbère, et son compte Mobilic existant est relié à Cerbère. Il garde ainsi ses données, son espace et ses établissements.

### 1. Proposition de migration

**MIG-01** Après une connexion réussie avec e-mail et mot de passe Mobilic (CNX-03) à un compte pas encore migré, Mobilic n'ouvre pas l'espace gestionnaire tout de suite. Il affiche l'écran « Passez à Cerbère ».

**MIG-02** L'écran explique le changement : « La connexion à Mobilic s’effectue désormais via Cerbère, le service de connexion sécurisée du ministère de la Transition écologique. Pour accéder à votre compte, créez votre mot de passe Cerbère. Vos données et vos établissements sont conservés. »

**MIG-03** Le bouton « Créer mon mot de passe Cerbère » envoie le gestionnaire sur Cerbère (CER-14). Le lien « Qu'est-ce que Cerbère ? » ouvre l'aide de Cerbère dans une nouvelle fenêtre, comme CNX-02.

**MIG-04** Le gestionnaire ne peut pas passer cette étape en ignorant la migration : Mobilic ne lui donne accès à son espace qu'une fois la migration faite. Le bouton Retour (Android ou Échap) ne fait rien sur cet écran.

**MIG-05** Le gestionnaire peut se déconnecter depuis cet écran, ce qui ramène à « Se connecter en tant que » (CNX-06).

### 2. Passage par Cerbère

**CER-14** Mobilic envoie le gestionnaire sur Cerbère pour créer son mot de passe depuis la proposition de migration (MIG-03). Cerbère reconnaît le compte grâce à l'adresse e-mail du compte Mobilic.

**CER-15** Quand le gestionnaire revient sur Mobilic après avoir créé son mot de passe Cerbère, Mobilic relie le compte Cerbère au compte Mobilic existant, puis :

| Sur Cerbère, il a… | Il arrive sur |
|---|---|
| créé son mot de passe Cerbère | Un écran de confirmation avec l'alerte de succès « Votre compte Mobilic est migré vers Cerbère », le texte « Vous êtes connecté. Pour vous reconnecter plus tard, utilisez le bouton « Continuer avec Cerbère » avec l'adresse e-mail [adresse]. » et le bouton « Aller dans mon espace ». L'écran affiche l'en-tête connecté (espace gestionnaire), et le bouton ouvre la page Entreprise, onglet « Salariés » |
| annulé la création du mot de passe | L'écran « Passez à Cerbère » (MIG-01) |

**CER-16** Si l'adresse e-mail renvoyée par Cerbère (CER-13) ne correspond pas à celle du compte Mobilic, la migration n'a pas lieu. Mobilic affiche « Cette adresse ne correspond pas à votre compte Mobilic. » et reste sur l'écran « Passez à Cerbère ». Le gestionnaire ne peut pas relier un compte Cerbère qui ne correspond pas.

### 3. Connexion après migration

**MIG-06** Une fois le compte migré, la connexion se fait uniquement par Cerbère (CNX-02). L'option e-mail et mot de passe Mobilic (CNX-03) reste sur la page « Se connecter » (CNX-01), mais elle ne connecte plus le compte. Mobilic ne sait qu'un compte est migré qu'à la tentative : l'alerte d'erreur « Votre compte a été migré vers Cerbère. Connectez-vous avec le bouton « Continuer avec Cerbère ». » n'apparaît donc qu'après un clic sur « Se connecter », et seulement si l'adresse saisie correspond à un compte migré. Elle s'affiche au-dessus du formulaire.

**MIG-07** Un compte pas encore migré et qui se reconnecte garde l'écran « Passez à Cerbère » (MIG-01) à chaque connexion, tant qu'il n'a pas créé son mot de passe Cerbère.

### Cas particuliers

**MIG-08** Le gestionnaire qui a créé son mot de passe Cerbère mais n'a pas fini son inscription (ETA-16, SRC-07) reprend à l'étape où il s'était arrêté, comme dans l'inscription.
</details>

<details>
<summary><h2 id="parcours--salariés-de-lentreprise">Parcours : salariés de l'entreprise</h2></summary>

Le gestionnaire suit les salariés rattachés à son entreprise et les invitations qu'il a envoyées, depuis l'onglet « Salariés » de la page « Entreprise » de son espace (connecté). Les autres onglets et les fenêtres ouvertes depuis cet onglet (inviter, modifier ou prolonger un rattachement, détacher, rattacher) ne font pas partie de ce parcours.

### 1. Onglet Salariés

L'onglet présente les salariés en trois sections repliables, sous un en-tête qui donne leur nombre et la progression des inscriptions.

#### En-tête de l'onglet

**SAL-01** En haut de l'onglet, le titre « Salariés » porte le nombre de salariés, à côté des boutons « Inviter une liste de salariés » et « Inviter un nouveau salarié ». Dessous, le filtre « Tous les groupes » et l'indicateur « Inscrits sur Mobilic : [x] sur [y] », avec une barre de progression. [x] est le nombre de salariés réellement inscrits, sans compter les invitations en attente ; [y] est le nombre de salariés concernés par Mobilic renseigné dans les paramètres de l'entreprise.

**SAL-16** Quand moins de 50 % des salariés renseignés sont inscrits, la barre de progression passe en couleur d'avertissement.

**SAL-02** Le filtre par groupe d'affectation restreint les tableaux « Salariés temporaires » et « Salariés longue durée » au groupe choisi.

#### Les sections

**SAL-03** Trois sections repliables se suivent : « Invitations en attente », « Salariés temporaires », « Salariés longue durée ».

**SAL-04** « Salariés longue durée » est toujours affichée, et ouverte quand le gestionnaire arrive sur l'onglet.

**SAL-05** « Invitations en attente » n'est affichée que s'il reste au moins une invitation en attente. Son titre porte le nombre d'invitations ; elle est repliée quand le gestionnaire arrive sur l'onglet.

**SAL-06** « Salariés temporaires » n'est affichée que si l'entreprise a au moins un salarié temporaire. Il y en a généralement peu.

#### Invitations en attente

**SAL-07** Le tableau a les colonnes « Identifiant ou email », « Accès gestionnaire », « Fin rattachement », « Invité le » et « Relancé le », puis les actions « Relancer » et « Annuler » de chaque invitation.

**SAL-08** À droite du titre de la section, le bouton « Relancer les invitations ».

**SAL-09** « Annuler » retire l'invitation de la liste. Quand la dernière est annulée, la section disparaît (SAL-05).

#### Salariés temporaires

**SAL-10** Un salarié temporaire a une date de fin de rattachement dès son ajout. Le tableau a les colonnes « Salarié » (triable), « Email », « Début rattachement », « Fin rattachement » avec le lien « Modifier », « Groupe d'affectation » et « Type d'activité » (modifiables par liste déroulante), « Activité mixte VL/PL » (SAL-18), « Identifiant », puis l'action de la ligne (SAL-17).

**SAL-11** À l'approche de la fin de rattachement, un bandeau d'avertissement s'affiche en tête de la section, un par salarié concerné : « [Prénom Nom] sera détaché dans [n] jours, le [date]. » et le lien « Prolonger le rattachement ». Le gestionnaire peut le fermer.

#### Salariés longue durée

**SAL-12** Le tableau a les colonnes « Salarié » (triable), « Email », « Début rattachement », « Accès gestionnaire », « Groupe d'affectation » et « Type d'activité » (modifiables par liste déroulante), « Activité mixte VL/PL » (SAL-18), « Identifiant », puis l'action de la ligne (SAL-17).

#### Salariés détachés

Ces règles valent pour les deux tableaux de salariés.

**SAL-13** Un salarié détaché reste dans son tableau : son nom est grisé, avec le badge « Détaché », et ses listes déroulantes et sa case « Activité mixte VL/PL » sont désactivées.

**SAL-17** La dernière colonne propose « Détacher » pour un salarié rattaché, « Rattacher » pour un salarié détaché.

#### Activité mixte VL/PL

Ces règles valent pour les deux tableaux de salariés. Elles servent au calcul d'obtention du certificat, qui doit tenir compte des salariés qui conduisent surtout des poids lourds.

**SAL-18** La colonne « Activité mixte VL/PL », après « Type d'activité », a une case à cocher par salarié. Le gestionnaire coche les salariés qui effectuent plus de la moitié de leur temps de travail en poids lourd (PL) ; l'information est prise en compte dans le calcul d'obtention du certificat.

**SAL-19** L'en-tête de la colonne porte une infobulle : « Cochez si votre salarié effectue plus de la moitié de son temps de travail en poids lourd (PL). Cette information permettra d’adapter le calcul d’obtention du certificat. »

**SAL-22** Un salarié détaché puis rattaché à nouveau repart avec la case décochée : la valeur d'avant le détachement n'est pas conservée.

**SAL-23** Quand le rattachement d'un salarié temporaire est prolongé, la case garde sa valeur.

**SAL-24** L'activité mixte est propre à chaque rattachement : un salarié rattaché à plusieurs entreprises peut être en activité mixte dans l'une et pas dans l'autre.

### Navigation

**NAV-02** Le bouton Retour (Android ou Échap) est sans effet sur l'onglet Salariés, sauf pour refermer le menu de l'en-tête ou une infobulle ouverte.

</details>

<details>
<summary><h2 id="éléments-communs">Éléments communs</h2></summary>

Ce qui apparaît dans plusieurs parcours. Les parcours y renvoient.

### En-tête (non connecté)

**ENT-01** Tous les écrans Mobilic de l'inscription (pas les pages Cerbère) ont l'en-tête Mobilic non connecté : les liens « Nous contacter », « Créer un compte » et « Se connecter », puis la navigation principale « Accueil », « Documentation », « Partenaires et logiciels », « Certificat » et « Centre d'aide ».

**ENT-02** « Centre d'aide » s'ouvre dans une nouvelle fenêtre. « Se connecter » ouvre « Se connecter en tant que » (CNX-06). « Créer un compte » ramène au choix du métier et efface tout ce qui a été saisi.

**ENT-03** Sous 992 px, les liens et la navigation sont regroupés dans un menu (bouton « Menu ») ; « Fermer », Échap ou Retour le referment.

### Espace gestionnaire (connecté)

**ESP-01** L'en-tête et le menu latéral (« Accueil », « Entreprise », « Activités », « Respect des seuils », « Certificat ») restent fixes : seul le contenu de la page défile.

**ESP-04** À droite de l'en-tête connecté : le nom du gestionnaire, le sélecteur de l'entreprise en cours (composant « Sélecteur de langue » du DSFR, avec le nom de l'entreprise ; le choix d'une autre entreprise sera décrit plus tard) et le bouton « Menu ». Le bouton « Menu » ouvre la barre latérale (ESP-05). Sur petit écran, le nom et l'entreprise passent dans cette barre.

**ESP-02** Un lien du menu latéral peut porter une pastille de notification avec un nombre (ex. les activités).

**ESP-03** En bas du menu latéral, la carte « S'inscrire à un webinaire » ouvre l'inscription aux webinaires, qui ne fait pas partie de ce parcours.

**ESP-05** Le bouton « Menu » de l'en-tête connecté ouvre une barre latérale qui glisse depuis la droite (250 ms, sans animation si le système demande de réduire les mouvements). C'est le composant de menu mobile du DSFR, présenté en panneau latéral sur desktop. Elle contient le compte, l'entreprise en cours, les actions (« Nouvelle mission », « Historique », « Accès contrôleur »), les rubriques « Gestion entreprise », « Ressources » et « Mon compte ». « Déconnexion », sous « Mon compte », ramène à la page « Se connecter » (CNX-01). Le compte reste connu de Mobilic : une tentative avec l'adresse d'un compte migré affiche alors l'alerte de migration (MIG-06).

</details>

<details>
<summary><h2 id="composants-utilisés">Composants utilisés</h2></summary>

- DSFR : en-tête (liens et navigation principale), navigation principale (rubriques de l'entreprise), menu latéral, bandeau d'information importante, badge, tableau, infobulle, tuile, champ de saisie, liste déroulante, bouton radio, case à cocher, alerte, lien, indicateur d'étapes, groupe de boutons.
- Mobilic : [Carte d'établissement](../../composants/carte-etablissement.md), [Champ téléphone](../../composants/champ-telephone.md), [Encadré d'étape](../../composants/encadre-etape.md), [Encart webinaire](../../composants/encart-webinaire.md), [Tableau Mobilic](../../composants/tableau.md), [Section repliable](../../composants/section-repliable.md), [Barre de progression](../../composants/barre-progression.md), [Carte webinaire](../../composants/carte-webinaire.md).

</details>
