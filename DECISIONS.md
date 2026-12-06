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
- **Identité Git** : aucune n'était configurée. J'ai mis, pour ce dépôt seulement, le nom « Eliott » et une adresse e-mail neutre `eliott@users.noreply.github.com` (pour ne pas publier ta vraie adresse sur GitHub). Tu peux la changer : `git config user.email "…"`.

## Mise en ligne
- **`gh` n'est pas installé** sur cet ordinateur et je ne crée pas de compte ni de dépôt à ta place : la mise en ligne se fait en 4 étapes décrites dans `README.md` (créer le dépôt sur github.com, `git push`, activer Pages).
- **`.nojekyll`** : fichier vide qui dit à GitHub Pages de servir les fichiers tels quels (sans traitement Jekyll).
- Toutes les adresses de l'app sont **relatives** (`./`, `sw.js`, `js/app.js`) : elle marche aussi bien à la racine d'un site que dans le sous-dossier `/pilotprep/` de GitHub Pages.
- **Branche `master`** : c'est le nom par défaut de Git sur cet ordinateur ; il faut choisir `master` dans les réglages Pages.
