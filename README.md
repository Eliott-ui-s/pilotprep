# PilotPrep

Web app d'entraînement quotidien à la sélection **OSC pilote d'hélicoptère de l'ALAT** (non officielle). Installable sur iPhone, fonctionne hors ligne, sans compte ni serveur.

- **16 épreuves**, rangées par étape de la sélection :
  - présélection (CSO) : rotation mentale 3D, suite de cubes, comptage de cubes, calcul mental, suites logiques, codage, attention, vocabulaire, anglais ;
  - SECMA, la sélection ALAT à Tours : maths (calculs et problèmes), orientation (horizon artificiel et compas), mémorisation, différences, culture aéronautique ;
  - simulateur : coordination double ou triple tâche, temps de réaction.
- **Apprendre** : 16 chapitres (tables, carrés, pourcentages, alphabet radio, radio, hélicoptère, instruments, météo, ALAT, histoire, anglais, français, méthodes des tests, entretiens), chacun avec un cours et des cartes à mémoriser par répétition espacée.
- **Aujourd'hui** : la check-list du jour (cartes à revoir, nouvelles cartes, séance d'épreuves, sport).
- **Séance du jour** (tes points faibles) et **simulations complètes** du CSO et de la SECMA.
- **Sélection** : conditions, étapes, détail de chaque épreuve (et où s'y entraîner dans l'app), formation, liste à cocher, compte à rebours et entraînement à l'entretien. Chaque information indique si elle est officielle ou vient d'un site de préparation.
- **Sport** : bips du Luc Léger, chrono de maintien, carnet de tractions.
- **Motivation** : série de jours, points et grades, badges, calendrier, progrès par épreuve.

## Lancer en local

```
node tools/serve.js
```
puis ouvrir http://localhost:8080.

## Tests

```
node tests/run.js
```

## Mettre en ligne (GitHub Pages)

1. Sur https://github.com/new : nom `pilotprep`, **Public**, ne rien cocher d'autre → *Create repository*.
2. Dans ce dossier :
   ```
   git remote add origin https://github.com/TON-PSEUDO/pilotprep.git
   git push -u origin master
   ```
   (une fenêtre de connexion GitHub s'ouvre la première fois)
3. Sur GitHub : *Settings* → *Pages* → *Source : Deploy from a branch* → branche `master`, dossier `/ (root)` → *Save*.
4. Après 1 à 2 minutes, l'app est en ligne sur `https://TON-PSEUDO.github.io/pilotprep/`.

## Comptes : retrouver ses stats sur tous ses appareils

L'app marche sans compte (tout reste sur l'appareil). Pour synchroniser les stats, elle utilise un projet [Supabase](https://supabase.com) gratuit :

1. Sur supabase.com : *New project* (région Paris), mot de passe de la base généré par Supabase.
2. *SQL Editor* : coller le contenu de `supabase.sql` → *Run*.
3. *Authentication* → *URL Configuration* → *Site URL* = l'adresse du site (`https://TON-PSEUDO.github.io/pilotprep/`).
4. *Project Settings* → *API Keys* : copier l'URL du projet et la clé « publishable » dans `js/config.js`, puis envoyer sur GitHub.
5. Créer son compte dans l'app (Progrès → « Retrouve tes stats partout »), puis dans Supabase désactiver les nouvelles inscriptions (*Authentication* → *Sign In / Providers* → *Allow new users to sign up*).

Un projet gratuit se met en pause après 7 jours sans activité : l'app continue de marcher sur l'appareil, et on le relance d'un clic dans Supabase.

## Installer sur iPhone

Ouvrir le lien dans **Safari** → bouton Partager → **Sur l'écran d'accueil** → Ajouter. L'app s'ouvre alors en plein écran et marche sans réseau après la première ouverture.

## Ajouter ou modifier un exercice

- Nouveau module : copier `js/modules/suites.js` (le plus simple), changer `id`, `name` et `next()`, puis l'ajouter dans `js/modules/index.js`.
- Voir `APPRENDRE.md` pour les explications et `DECISIONS.md` pour les choix faits.
