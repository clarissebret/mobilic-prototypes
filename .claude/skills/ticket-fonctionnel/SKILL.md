---
name: ticket-fonctionnel
description: Rédige le ticket Trello d'une fonctionnalité à partir des specs modifiées sur la branche en cours (Problème, Solution, Design, Dev). À utiliser quand on demande un ticket, un résumé pour Trello, ou de « résumer la branche pour les devs ».
---

# Ticket Trello depuis les specs

Le ticket est une introduction au prototype, pas une copie de la spec. Il dit quel problème on règle, résume le parcours, donne le lien du prototype et liste ce que les devs ne doivent pas rater. Le détail (libellés, textes exacts, identifiants de règles) reste dans `SPECS.md`, et le ticket y renvoie.

## 1. Rassembler la matière

1. Trouver ce qui a changé sur la branche par rapport à `main` :
   ```sh
   git diff main...HEAD -- 'prototypes/*/SPECS.md'
   git diff -- 'prototypes/*/SPECS.md'   # modifications pas encore commitées
   git log --oneline main..HEAD
   ```
   Si rien n'a changé dans les specs, le dire et demander quelle partie de quelle spec résumer.
2. Lire en entier les sections touchées dans le `SPECS.md` actuel, pas seulement le diff : un ticket se comprend avec le parcours complet.
3. Déterminer l'existant : ce que faisait le produit avant, d'après la version de `main` (`git show main:prototypes/<interface>/SPECS.md`). C'est ce qui permet d'écrire le problème et de décrire les changements.
4. Repérer les cas particuliers qui dépendent des données (SIREN déjà connu, établissement déjà inscrit…) et la valeur de test qui les déclenche dans le prototype : « SIREN de test » du `README.md`, `prototypes/<interface>/remplissage.json`, données de démo dans le code de l'interface. Repérer aussi les cas particuliers listés dans `cas` du `prototype.json`.
5. Si la branche couvre deux changements indépendants, proposer deux tickets.

## 2. Ce que la spec ne dit pas : demander

- **Le problème.** La spec décrit le comportement, rarement la raison. Si le pourquoi ne se déduit pas clairement de la spec ou de la conversation, poser la question avant d'écrire, sans l'inventer.
- **L'avant.** Si `main` ne décrit pas l'ancien comportement (fonctionnalité qui existait hors du prototype), demander en une phrase comment ça se passait.
- Une question à la fois.

## 3. Format

Écrire en Markdown, en français, **rendu directement dans la réponse, jamais dans un bloc de code** : copié depuis un bloc de code, le texte arrive dans Trello en code ou avec les astérisques visibles ; copié depuis le rendu, le gras et les listes suivent. Le modèle ci-dessous est en bloc de code seulement pour qu'on voie sa structure.

```markdown
**<Titre : verbe + résultat pour l'utilisateur>**

## 🤔 Problème
<1 à 3 phrases : ce qui ne va pas aujourd'hui, du point de vue de l'utilisateur.>

## 💡 Solution
<Une phrase qui résume, puis le parcours en étapes numérotées. Sous-puces pour les variantes d'une étape (« s'il a déjà un compte… », « s'il n'y a qu'un établissement… »).>

## 🎨 Design
Prototype : [<libellé du parcours>](<lien direct vers le parcours>)<, puis un lien par cas particulier utile.>
<Pour chaque cas particulier qui dépend des données, une phrase qui dit comment le tester : « Pour voir un établissement déjà inscrit, saisir le SIREN 110014016. »>
Spec détaillée : [<nom de la section>](<lien GitHub vers la section de SPECS.md>)<, un lien par section concernée.>

## 🤖 Dev
- **<Cas particulier en gras>** : <une ou deux phrases : la situation, ce qui s'affiche ou se bloque, et la valeur de test qui la déclenche.>
  - <sous-cas, un par puce, en phrase complète>

## 💬 Questions ouvertes
<Seulement s'il y en a.>
- **<Sujet en gras>** : <question à trancher avant ou pendant le développement>
```

## 4. Règles d'écriture

- **Sections** : titres de niveau 2 (`##`), sans gras, chacun précédé de son emoji : 🤔 Problème, 💡 Solution, 🎨 Design, 🤖 Dev, 💬 Questions ouvertes. Dans Trello, ils restent des titres de niveau 2.
- **Titre** : le résultat pour l'utilisateur (« Faire passer l'inscription des gestionnaires par Cerbère »), jamais un identifiant ou un nom de fichier.
- **Langage de l'utilisateur**, pas celui de la spec : « il coche les établissements qu'il inscrit », pas « case à cocher ETA-04 ».
- **Pas d'identifiants de règles** (`ETA-11`…) et **pas de textes exacts** de l'interface, sauf un libellé indispensable pour se repérer (« Terminer »). Le ticket peut dire « un message confirme la création du compte » ; la spec donne le texte.
- **Solution** : le parcours résumé, une étape par grande étape de la spec. Pas de liste de champs, seulement ce que l'utilisateur fait et décide.
- **Dev** : ce qui piège l'implémentation, sans redire le parcours :
  - les branchements (où l'utilisateur arrive selon son cas) ;
  - les reprises, retours bloqués, abandons ;
  - les cas « déjà existant » (compte, entreprise, établissement…) ;
  - ce qui varie selon l'activité ou le type de contrôle ;
  - les données échangées avec un service tiers, et ce qui ne doit pas être développé (pages d'un tiers simulées dans le prototype) ;
  - les champs conditionnels, préremplis ou vidés.
  Chaque puce commence par le sujet en gras. Un sous-cas par sous-puce.
- **Des phrases, pas du télégraphique** : chaque puce est une phrase complète, avec sujet et verbe, qui se lit d'une traite. Pas de flèches (`→`), pas d'enchaînements de mots-clés, pas de phrases coupées. Écrire « Si le SIRET est déjà connu, l'établissement affiche un bandeau d'information et le bouton Continuer est bloqué », pas « SIRET connu → bandeau + Continuer bloqué ».
- **Cas particuliers : dire ce qui change à l'écran.** Pour chaque cas particulier, dire ce qui s'affiche alors et ne s'affiche pas d'habitude (un bandeau, un message, un tag), et ce qui est bloqué, masqué ou prérempli. Sans aller plus loin : pas les textes exacts, pas les couleurs, pas le détail des composants, que la spec donne.
- **Données de test** : quand un cas particulier dépend des données (SIREN ou SIRET déjà connu en base, entreprise déjà inscrite…), donner la valeur de test qui le reproduit dans le prototype, dans 🎨 Design et dans la puce 🤖 Dev du cas. Ne jamais inventer une valeur : prendre celle du dépôt, sinon le signaler sous le ticket.
- **Pas d'évidence** : n'écrire que les vraies règles et exceptions.
  - Pas de négation redondante : quand le périmètre est donné (« dans les tableaux des salariés temporaires et longue durée »), ne pas ajouter ce qui n'est pas concerné (« pas dans le tableau des invitations »).
  - Pas d'absence de règle : ne pas écrire qu'un élément est « toujours disponible », « quel que soit… », ou qu'il n'y a pas de condition. Sans règle écrite, le comportement par défaut va de soi.
  - Ne pas non plus garder la trace d'une règle abandonnée en cours de conception : le ticket décrit ce qu'on construit, pas l'historique des décisions.
- **Longueur** : Problème et Solution lisibles en une minute. La section Dev peut être plus longue : c'est une liste de vérification.
- Ponctuation française : espace insécable avant `:`, `;`, `?`, `!` et à l'intérieur des guillemets, comme dans le reste du dépôt.

## 5. Liens

Toujours de vrais liens cliquables, jamais un chemin de fichier seul.

- **Prototype** : un lien direct vers chaque parcours concerné. Adresse GitHub Pages (`gh api repos/{owner}/{repo}/pages -q .html_url`), puis `<interface>/#parcours=<commande>`, la commande étant celle du parcours, ou de son cas particulier (`cas`), dans `prototypes/<interface>/prototype.json`. Le texte du lien est le libellé du parcours dans ce même fichier, suivi de celui du cas s'il y en a un (« Inscription › Reprise à l'étape 2 (entreprise) »). Exemple : `https://<compte>.github.io/mobilic-prototypes/gestionnaire/#parcours=flow-salaries`.
- **Spec** : un lien vers chaque section concernée de `SPECS.md` sur GitHub : `<adresse du dépôt>/blob/main/prototypes/<interface>/SPECS.md#<ancre>` (adresse du dépôt : `gh repo view --json url -q .url`). Ancre GitHub d'un titre : en minuscules, espaces remplacées par des tirets, ponctuation retirée sauf `-` et `_`, accents gardés (« 6. Onglet Salariés » → `#6-onglet-salariés`).
- Les deux liens pointent vers `main`. Si la branche n'est pas encore fusionnée, le dire sous le ticket : les liens fonctionneront après la fusion.

## 6. Rendu

- Afficher le ticket dans la réponse en Markdown rendu, sans bloc de code, entre deux traits horizontaux (`---`) pour qu'on voie où commencer et finir la sélection.
- En dessous, hors du ticket : ce qui reste à vérifier (problème formulé sans confirmation, lien pas encore en ligne, avant supposé).
- Ne rien créer dans Trello et ne rien écrire dans le dépôt, sauf si on le demande.
