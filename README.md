# PilotPrep

Web app d'entraînement quotidien à la sélection **OSC pilote d'hélicoptère de l'ALAT** (non officielle). Installable sur iPhone, fonctionne hors ligne, sans compte ni serveur.

- **16 épreuves**, rangées par étape de la sélection :
  - présélection (CSO) : rotation mentale 3D, suite de cubes, comptage de cubes, calcul mental, suites logiques, codage, attention, vocabulaire, anglais ;
  - sélection à Tours : maths (calculs et problèmes), orientation (horizon artificiel et compas), mémorisation, différences, culture aéronautique ;
  - simulateur : coordination double ou triple tâche, temps de réaction.
- **Séance du jour** (tes points faibles) et **simulations complètes** CSO et Tours.
- **Parcours** : les étapes de la sélection, des conseils, une liste à cocher, un compte à rebours et un entraînement à l'entretien.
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

## Installer sur iPhone

Ouvrir le lien dans **Safari** → bouton Partager → **Sur l'écran d'accueil** → Ajouter. L'app s'ouvre alors en plein écran et marche sans réseau après la première ouverture.

## Ajouter ou modifier un exercice

- Nouveau module : copier `js/modules/suites.js` (le plus simple), changer `id`, `name` et `next()`, puis l'ajouter dans `js/modules/index.js`.
- Voir `APPRENDRE.md` pour les explications et `DECISIONS.md` pour les choix faits.
