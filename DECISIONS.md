# Décisions prises en autonomie

Chaque fois qu'un choix n'était pas évident, j'ai pris le plus simple et je le note ici.

## Mise en place
- **Dossier** : le projet est dans `E:\home\Claude code\pilotprep` (et non dans Téléchargements, d'où venaient `index.html` et le prompt). La première version `index.html` a servi de base (code et style) ; elle n'est pas recopiée telle quelle.
- **Git** : le disque `E:` ne note pas le propriétaire des fichiers, Git refusait donc de travailler. J'ai ajouté **une seule exception globale** : `git config --global --add safe.directory "E:/home/Claude code/pilotprep"`. Pour l'annuler : `git config --global --unset safe.directory "E:/home/Claude code/pilotprep"`.
- **Rien d'installé** : ni `npm install`, ni Python (absent). Le serveur local est un petit script Node maison (`tools/serve.js`), les icônes PNG sont dessinées par un script Node sans bibliothèque (`tools/make-icons.js`).
- **Aperçu** : une entrée « pilotprep » a été ajoutée au `.claude/launch.json` du dossier parent pour lancer le serveur depuis l'app Claude.
- **`package.json`** ne contient aucune dépendance : il sert seulement à dire à Node que les fichiers utilisent `import`/`export` (`"type": "module"`), pour que les tests puissent importer les mêmes fichiers que le navigateur.

## Architecture
- **Générateurs séparés de l'affichage** : `js/gen/` contient les fonctions pures (aucun accès à la page), testées par Node ; `js/modules/` contient l'affichage de chaque exercice. C'est un dossier de plus que la structure suggérée, mais c'est ce qui rend les tests possibles sans navigateur.
- **Deux sortes de modules** : « à questions » (le module fournit `next()`, le moteur `js/core/engine.js` gère chrono, saisie, correction) et « en continu » (coordination, réaction : le module fournit `run()`).
- **Navigation** par l'adresse après `#` (`#/m/calc`, `#/jour`…) : pas de serveur nécessaire, le bouton « retour » marche.
- **Historique** : une seule clé `pilotprep.v1` dans localStorage, limitée aux 3000 dernières séances. Une séance abandonnée sans aucune réponse n'est pas enregistrée.
- **Taux de réussite** (sert à la séance du jour) : justes / (justes + erreurs) pour les modules à questions ; pour la coordination, moyenne entre le % de suivi et le taux de voyants bien vus.
- **Séance du jour** : moyenne du taux sur les 5 dernières séances de chaque module ; un module jamais essayé passe en priorité ; à égalité, tirage au hasard.
- **Records par niveau** quand un module a des niveaux (sinon un record « débutant » écraserait tout).
- **Après une réponse** : si c'est juste, on enchaîne tout seul ; si c'est faux (ou s'il y a une explication à lire, comme pour les suites), il faut appuyer sur « Suivant ». Le chrono continue de tourner.
- **Hors ligne** : le service worker va d'abord chercher la version à jour sur le réseau (pour que les mises à jour arrivent tout de suite) et garde une copie de chaque fichier pour le mode hors ligne ; les polices Google sont servies depuis le cache. Pas de liste de fichiers à tenir à jour : tous les modules sont importés au premier lancement, donc mis en cache.
- **Thème** : suit le réglage du téléphone via `prefers-color-scheme` (plutôt que `light-dark()`, pour marcher sur des iPhone moins récents).
- **Identité Git** : aucune n'était configurée. J'ai mis, pour ce dépôt seulement, le nom « Eliott » et l'adresse anonyme de ton compte GitHub `Eliott-ui-s@users.noreply.github.com` (pour ne pas publier ta vraie adresse). Tu peux la changer : `git config user.email "…"`.

## Mise en ligne
- **`gh` n'est pas installé** sur cet ordinateur et je ne crée pas de compte ni de dépôt à ta place : la mise en ligne se fait en 4 étapes décrites dans `README.md` (créer le dépôt sur github.com, `git push`, activer Pages).
- **`.nojekyll`** : fichier vide qui dit à GitHub Pages de servir les fichiers tels quels (sans traitement Jekyll).
- Toutes les adresses de l'app sont **relatives** (`./`, `sw.js`, `js/app.js`) : elle marche aussi bien à la racine d'un site que dans le sous-dossier `/pilotprep/` de GitHub Pages.
- **Branche `master`** : c'est le nom par défaut de Git sur cet ordinateur ; il faut choisir `master` dans les réglages Pages.

## Version 2 : parcours OSC pilote ALAT (décembre 2026)
- **Sources** : recherche web faite le 6 décembre 2026. Le format des épreuves (nombre de questions, durées) vient surtout de **sites de préparation privés** (devenez-pilote.fr, pilotemilitaire.fr, piloteready.fr), car l'armée publie peu de détails. Seules les grandes étapes (CIRFA → CSO → sélection à Tours → CEMPN → commission) et l'âge (moins de 32 ans, brochure sengager.fr) viennent de sources officielles. La page « Parcours » le dit et renvoie vers le CIRFA. Les durées du contrat et de la formation varient d'une source à l'autre : elles ne sont pas indiquées.
- **Banques de questions écrites pour l'app** : anglais (phrases à trous), vocabulaire (synonymes, contraires), culture aéronautique et questions d'entretien. Je les ai écrites moi-même : aucune n'est recopiée d'un site ou d'un livre. Les questions de culture se limitent à des faits stables et publics (hélicoptères, écoles, alphabet radio, caps).
- **Épreuves ajoutées** : maths au format décrit pour Tours (16 calculs puis 4 problèmes), orientation (horizon artificiel + compas → choisir l'hélicoptère), mémorisation de formes (nom de l'alphabet radio), différences entre deux schémas d'hélicoptère, culture aéronautique, anglais et vocabulaire.
- **Identification d'aéronefs sur photos** : d'abord pas ajoutée (photos des sites officiels protégées par le droit d'auteur), puis ajoutée le 8 décembre 2026 avec des photos sous licence libre (voir « Reconnaissance d'aéronefs » plus bas).
- **Questionnaire de personnalité et lettre manuscrite** : pas d'exercice (il n'y a rien à « réussir »). Ce sont des conseils dans la page Parcours, et la lettre fait partie de la liste à cocher.
- **Simulateur de Tours** : impossible à reproduire. La coordination double ou triple tâche travaille la même capacité (partager son attention) et fait partie de la simulation « Tours ».
- **Simulations complètes** : enchaînement des épreuves au format réel. Une simulation compte pour le badge seulement si toutes les épreuves ont été faites (même terminées en avance).
- **Sport** : les barèmes officiels ne sont pas publics, donc l'app n'affiche pas de note, seulement tes records. La vitesse de départ du Luc Léger peut être réglée (8 ou 8,5 km/h), parce que les deux versions existent. Les bips utilisent Web Audio : sur iPhone, il faut désactiver le mode silencieux. L'écran reste allumé pendant le test (Wake Lock) quand le téléphone le permet.
- **Motivation** : une série de jours, des points et des grades, des badges et un calendrier de 4 semaines (voir APPRENDRE § 19). Les noms de grades sont des paliers de l'app, pas des grades militaires. Les entraînements sportifs comptent pour la série, mais pas pour les badges d'épreuves.
- **Navigation** : barre d'onglets en bas de l'écran sur téléphone (Accueil, Parcours, Sport, Progrès), cachée pendant un exercice pour garder toute la place. « Mes données » est accessible depuis la page Progrès.

## Mise en ligne et comptes (décembre 2026)
- **Hébergement : GitHub Pages**, gratuit et sans limite de mises à jour (Netlify consomme des crédits, gardés pour un autre site). GitHub Pages ne peut pas être privé en gratuit : le code est public, mais le site porte la balise `noindex` (les moteurs de recherche ne l'affichent pas). Il n'y a ni mot de passe ni donnée personnelle dans le code.
- **Comptes : Supabase** (gratuit), appelé avec `fetch`, sans bibliothèque ni étape de construction. Choisi plutôt que Firebase pour sa configuration courte (une table, une règle SQL dans `supabase.sql`) et plutôt que Netlify (crédits). Limite connue : un projet gratuit se met en pause après 7 jours sans activité ; l'app continue alors de marcher sur l'appareil, et il suffit de relancer le projet dans Supabase.
- **L'app reste d'abord locale** : sans compte, rien ne change. Avec un compte, chaque synchro lit la copie en ligne, la fusionne avec l'appareil (réunion des séances, réglages les plus récents) et renvoie le résultat. Elle a lieu au démarrage, 2,5 s après chaque séance ou réglage, et quand on revient dans l'app (au plus une fois par minute).
- **Import** : quand on est connecté, un import remplace aussi la copie en ligne (sinon la fusion ferait revenir les anciennes séances).
- **Connexion par e-mail et mot de passe** (le trousseau de l'iPhone peut le retenir). Pas de « lien magique » : sur iPhone, un lien reçu par e-mail s'ouvre dans Safari et non dans l'app installée, qui a son propre stockage. Les liens de confirmation et de mot de passe oublié sont quand même gérés (les jetons sont retirés de l'adresse aussitôt).
- **Inscriptions fermées** le 06/12/2026, après la création de ton compte : personne d'autre ne peut en créer. Pour en ouvrir un autre (ex. un ami), réactive « Allow new users to sign up » dans Supabase le temps de l'inscription.
- **Identité Git** : l'adresse de commit `eliott@users.noreply.github.com` aurait attribué les commits à un autre compte GitHub (« eliott »). Avant le premier envoi, les commits ont été réattribués à l'adresse anonyme de ton compte : `Eliott-ui-s@users.noreply.github.com`.
- **Projet Supabase créé** (région Europe, Irlande) : table `progress` et règles de `supabase.sql`, adresse du site et adresse de retour réglées. Vérifié : sans compte, la table refuse toute lecture et toute écriture.
- **Confirmation par e-mail laissée active.** Le service d'e-mail gratuit de Supabase n'écrit qu'aux membres du projet : il faut donc créer son compte dans l'app avec l'adresse e-mail du compte GitHub. Pour utiliser une autre adresse, il faut désactiver « Confirm email » dans Supabase (Authentication → Sign In / Providers). Je ne l'ai pas fait moi-même, car c'est un réglage de sécurité.
- **Mises à jour sur GitHub Pages** : les fichiers y sont servis avec 10 minutes de cache navigateur. Le service worker redemande donc chaque fichier avec `cache: 'no-cache'` (le serveur répond « inchangé » en quelques octets) : après une mise à jour, l'app ne mélange jamais anciens et nouveaux fichiers.

## Partie « Apprendre » (8 décembre 2026)
- **But** : apprendre les bases avant de s'entraîner aux épreuves. 16 chapitres en 4 groupes (calcul, aéronautique et ALAT, anglais et français, tests et entretiens). Chaque chapitre = un cours court + des cartes à mémoriser + un test. Nouvel onglet « Apprendre » dans la barre du bas.
- **Mémorisation** : répétition espacée en boîtes de Leitner (`js/core/srs.js`). Juste → la carte revient dans 1, 2, 4, 8 puis 16 jours ; faux → elle revient tout de suite. Une carte est « sue » à partir de la boîte 3. Tables et carrés : une réponse juste mais en plus de 5 s ne fait pas monter la carte (le but est de savoir par cœur, pas de recalculer).
- **Tables** : 66 faits (7 × 8 = 8 × 7), appris des plus faciles (× 2, × 10, × 5) aux plus durs (× 7), 6 nouveaux à la fois, avec une astuce pour les faits difficiles et une grille colorée de la progression.
- **Sauvegarde, sans rien perdre** : la progression des cartes est dans les préférences, sous les clés `L.<chapitre>`, donc dans la même clé `pilotprep.v1` et la même ligne Supabase qu'avant : rien ne change pour les données existantes. Chaque carte garde la date de sa dernière réponse, et la synchronisation fusionne ces clés **carte par carte** (la réponse la plus récente gagne), au lieu de « le dernier appareil modifié gagne » : des révisions faites sur deux appareils hors ligne ne s'effacent pas. Testé dans `tests/learn.test.js`.
- **Séances dans l'historique** : chaque séance de cartes ou test est ajoutée à l'historique (`m = learn.<chapitre>` ou `learn.mix`) : elle compte pour la série de jours et les points, mais pas pour la séance du jour ni la préparation des phases.
- **Contenus** : écrits pour l'app, faits stables et publics. Ce qui change (appareils en service, noms du ministre et du CEMAT) est signalé « à vérifier ». Changer le texte d'une question fait repartir cette carte de zéro (son identifiant est calculé à partir du texte) : pour corriger une carte sans perdre sa progression, lui donner un `id` fixe.

## Reconnaissance d'aéronefs (8 décembre 2026)
- **Photos** : 42 photos (3 par appareil, sous différents angles) de 14 aéronefs : Tigre, Caïman, Gazelle, Cougar, Puma, Caracal, Guépard, Colibri, Fennec, Panther/Dauphin, Rafale, Mirage 2000, Alpha Jet, A400M. Elles viennent de **Wikimedia Commons**, choisies une par une, sous licence libre (CC BY, CC BY-SA, CC0) ou dans le domaine public (photos de l'armée américaine). Aucune photo des sites officiels français ni des constructeurs (droits réservés).
- **Crédits** : chaque photo est citée dans la section « Crédits photos » du chapitre (auteur, licence, lien vers la page Commons), comme les licences l'exigent. Photos réduites à 800 px de large avec FFmpeg : environ 1,8 Mo en tout, dans `img/aero/`.
- **Hors ligne** : le service worker met les 42 photos en cache dès l'installation (cache `pilotprep-v3`).
- Quelques photos montrent un appareil étranger ou civil du même modèle (Caracal néerlandais, A400M allemand, Colibri civils) : la forme est la même, et c'est signalé dans les signes distinctifs.
- Téléchargement fait depuis le navigateur intégré : Wikimedia limite fortement les téléchargements en ligne de commande.

## Refonte pour l'apprentissage (8 décembre 2026)
- **Compte des cartes** : avant, l'app ne comptait que les cartes « sues » (boîte 3, soit 3 réussites à des jours différents). Après une première séance, le compteur restait donc à 0, et le compte semblait faux. Maintenant, trois états partout : nouvelle, en cours, sue, avec une barre verte et ambre et une explication « comment ça marche ». Les données ne changent pas (clés `L.<chapitre>`).
- **Pas deux fois la même question de suite** (`js/core/order.js`, testé dans `tests/order.test.js`) :
  - épreuves : le moteur retient les questions déjà posées dans la partie et les 150 dernières, et en tire une autre ;
  - cartes : deux cartes qui ont la même réponse ne se suivent pas, et une carte ratée revient environ 3 cartes plus loin, jamais juste après ;
  - un test de photos montre des appareils tous différents, et les 3 photos d'un même appareil sont réparties dans le chapitre ;
  - entretien : une question ne revient pas avant que toutes les autres soient sorties.
- **Photos remplacées** : Puma 1 et 3, Guépard 1, Colibri 2, Alpha Jet 3 et Mirage 1, dont l'angle ou le cadrage montrait mal la forme. Les noms de fichiers et les identifiants de cartes restent les mêmes, donc la progression est gardée.
- **Navigation en 5 onglets** : Aujourd'hui, Apprendre, S'entraîner (épreuves, séance du jour, simulations, sport), Sélection (l'ancien « Parcours ») et Progrès.
- **Aujourd'hui** : une check-list dans l'ordre, présentée comme une check-list de vol, avec des pointillés entre l'action et son état. Les 4 étapes sont : revoir les cartes, apprendre de nouvelles cartes, séance d'épreuves, sport 3 fois par semaine. La prochaine étape est en orange.
- **Mode concentration** : pendant une séance ou une épreuve, l'en-tête et les onglets disparaissent, et un ✕ en haut permet de sortir. Quitter une épreuve n'enregistre rien ; une séance de cartes arrêtée garde les réponses déjà données.
- **Un chapitre = 3 étapes** :
  1. lire le cours, avec un sommaire ; la case « lu » est gardée dans `read.<chapitre>` ;
  2. mémoriser les cartes ;
  3. se tester.
- **Séance de cartes** :
  - les nombres se tapent, et le clavier du téléphone reste ouvert d'une carte à l'autre ;
  - en test, c'est un QCM sur deux colonnes, dont les pièges viennent du même groupe ;
  - sinon, une carte à retourner, notée Raté, Hésité ou Su.
  - Le bilan donne les justes du premier coup, ce qui a changé (cartes passées « en cours » ou « sues ») et les erreurs à retenir, avec la photo pour les aéronefs.
- **Sélection** : page réécrite après des recherches du 8 décembre 2026 sur sengager.fr, terre.defense.gouv.fr (dont la fiche « Pilotes d'hélicoptère » de l'EALAT) et devenez-pilote.fr. Chaque information porte son origine : « officiel » ou « site de préparation ». Elle contient :
  - les conditions officielles : 18 à 32 ans, JDC, bac, anglais ;
  - les qualités recherchées ;
  - la SECMA à la base aérienne 705 de Tours ;
  - chaque épreuve du CSO et de la SECMA, avec les épreuves et chapitres de l'app qui la préparent ;
  - la formation à Coëtquidan, Dax et Le Cannet-des-Maures (les durées diffèrent selon les documents officiels, et la page le dit) ;
  - les licences CPL(H) et IR(H) ;
  - la rémunération, citée avec sa date.
  - La liste à cocher gagne la JDC et le BIA (le BIA est présenté comme un conseil, pas une condition). Ces infos remplacent celles de la version 2 sur les durées et la navigation.
- **Lien vers une partie de page** : un second `#`, par exemple `#/parcours#entretien`.
- **Données** : aucune clé n'est renommée. Nouvelles préférences : `read.<chapitre>`, `check.jdc` et `check.bia`. Le cache hors ligne passe à `pilotprep-v4`.
