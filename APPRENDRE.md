# Apprendre avec le code de PilotPrep

Ce fichier explique simplement les idées utilisées dans l'app. Chaque section indique où regarder dans le code.

---

## 1. Organisation du code

- `index.html` : la page unique. Elle ne contient presque rien : un en-tête, une zone `<main id="app">` et le script.
- `js/app.js` : le « routeur ». Il lit ce qu'il y a après le `#` dans l'adresse (`#/m/calc`) et dessine l'écran correspondant.
- `js/core/` : les outils communs (aléatoire, chrono, sauvegarde, moteur de questions).
- `js/gen/` : les **générateurs** de questions. Ce sont des fonctions *pures* : elles ne touchent pas à la page, elles renvoient juste des données. C'est pour ça qu'on peut les tester avec Node.
- `js/modules/` : un fichier par exercice, qui utilise un générateur et l'affiche.

**Modules JavaScript.** `export` rend une fonction disponible ; `import` la récupère dans un autre fichier. Le navigateur (`<script type="module">`) et Node comprennent la même syntaxe, donc les tests utilisent exactement le code de l'app.

---

## 2. L'aléatoire (`js/core/random.js`)

`Math.random()` donne un nombre réel *x* dans [0 ; 1[, tous les nombres étant « également probables » (loi uniforme).

**Entier entre a et b inclus.** Il y a `b − a + 1` valeurs possibles. On calcule
`a + ⌊x · (b − a + 1)⌋` (⌊ ⌋ = partie entière, `Math.floor`).
Comme *x·(b−a+1)* est uniforme sur [0 ; b−a+1[, sa partie entière prend chaque valeur 0, 1, …, b−a avec probabilité 1/(b−a+1). Exemple : un dé = `R(1, 6)`.

**Mélanger une liste (Fisher-Yates).** On parcourt la liste depuis la fin ; à la position *i*, on échange avec une position *j* tirée au hasard entre 0 et *i*. Il y a *n* choix pour la dernière case, *n−1* pour l'avant-dernière… soit *n!* résultats équiprobables : chaque ordre a la probabilité 1/*n!*.

**Pseudo-aléatoire.** Un ordinateur ne tire pas vraiment au hasard : il calcule une suite de nombres qui *semble* aléatoire. Avec une « graine » fixée (`seeded(7)`), on obtient toujours la même suite : pratique pour rejouer un test.

**Tester de l'aléatoire.** On ne peut pas vérifier un seul tirage, alors les tests en font des centaines (`times(500, …)`) et vérifient une propriété qui doit *toujours* être vraie (ex. : « la réponse calculée est juste »).

---

## 3. Suites logiques (`js/gen/suites.js`)

| Famille | Formule | Comment la reconnaître |
|---|---|---|
| Arithmétique | u(n) = a + n·d | écarts tous égaux à d |
| Géométrique | u(n) = a·rⁿ | quotients tous égaux à r |
| Écart croissant | u(n+1) = u(n) + d·(n+1) | les écarts forment une suite arithmétique ⇒ **différences secondes** constantes |
| Fibonacci | u(n+2) = u(n+1) + u(n) | chaque terme = somme des deux précédents |
| Carrés | u(n) = (n+k)² + o | différences : 2n+1+2k ⇒ différences secondes toujours égales à 2 |
| Entrelacées | deux suites arithmétiques alternées | regarder un terme sur deux |
| ×2 puis +1 | u(n+1) = 2u(n) + 1 | — |

**Différences secondes** : on calcule les écarts entre termes, puis les écarts entre ces écarts. Exemple 1, 4, 9, 16, 25 → écarts 3, 5, 7, 9 → écarts des écarts 2, 2, 2. C'est l'équivalent discret de la dérivée seconde : constante pour un polynôme de degré 2. Les tests (`tests/suites.test.js`) utilisent ces propriétés pour revérifier chaque réponse *d'une autre façon* que le générateur.

---

## 4. Coordination (`js/modules/coord.js`)

**Être dans le cercle.** Le doigt est en (pₓ, p_y), le centre du cercle en (tₓ, t_y). La distance euclidienne vaut √((pₓ−tₓ)² + (p_y−t_y)²) (Pythagore). Le doigt est dans le cercle si cette distance ≤ r. En code : `Math.hypot(px - tx, py - ty) <= r`.

**Un mouvement imprévisible mais fluide.** La position du cercle est une somme de deux sinusoïdes par axe :
x(t) = cx + A·(0,6·sin(ω₁t + φ₁) + 0,4·sin(ω₂t + φ₂)).
Les pulsations ω et les phases φ sont tirées au hasard. Chaque sinus est lisse, donc la somme aussi ; mais comme ω₁/ω₂ n'est (presque jamais) une fraction simple, la trajectoire ne se répète pas avant longtemps. Comme |sin| ≤ 1, on a |x − cx| ≤ A : le cercle ne sort jamais du cadre.

**Animation.** `requestAnimationFrame` appelle la fonction de dessin à chaque image de l'écran (≈ 60 fois par seconde). On calcule la position à partir du *temps écoulé*, pas du nombre d'images : la vitesse est la même sur un téléphone lent ou rapide.

**Pourcentage de suivi** = (nombre d'images où le doigt était dans le cercle) / (nombre total d'images) × 100.

---

## 5. Sauvegarde et hors ligne

- **localStorage** : un petit espace de stockage du navigateur, propre à chaque site, qui garde du texte même après fermeture. On y range l'historique en **JSON** (`JSON.stringify` transforme un objet en texte, `JSON.parse` fait l'inverse). Tout est dans un `try { … } catch` car le stockage peut être interdit (navigation privée).
- **Service worker** (`sw.js`) : un script que le navigateur garde à part et qui intercepte les requêtes. Il essaie d'abord le réseau et range une copie de chaque fichier reçu ; sans réseau, il répond avec cette copie. Résultat : une fois l'app ouverte une fois, elle marche sans réseau.
- **Manifeste** (`manifest.webmanifest`) : nom, icônes et couleurs utilisés quand on « ajoute l'app à l'écran d'accueil ».

---

## 6. Les icônes : un PNG fabriqué à la main (`tools/make-icons.js`)

Une image est un tableau de pixels, chacun ayant trois nombres (rouge, vert, bleu) entre 0 et 255. Pour chaque pixel, on teste s'il est dans l'un des trois losanges du cube avec l'algorithme du **nombre de croisements** : on trace une demi-droite horizontale depuis le point ; si elle coupe le bord du polygone un nombre *impair* de fois, le point est dedans. Le fichier PNG est ensuite écrit octet par octet (en-tête, données compressées, somme de contrôle CRC).

---

## 7. Calcul mental : fabriquer des calculs « qui tombent juste » (`js/gen/calc.js`)

L'astuce : **on choisit d'abord le résultat**, puis on construit la question.
- Division : on tire le diviseur *b* et le quotient *q*, et on affiche *(b × q) ÷ b*. Le résultat est forcément *q*, un entier.
- Pourcentage : *p % de N* = *p × N / 100*. Si *N* est un multiple de 20, alors *p × N / 100 = p × (N/20) / 5*… pour que ce soit entier quel que soit *p* multiple de 5, il suffit que *N* soit multiple de 20 (car *5 × 20 = 100*).
- Fraction : *a/b de N* = *a × N / b*, entier si *N* est un multiple de *b*.
- Estimation (« à 10 % près ») : une réponse *x* est acceptée si |*x* − valeur exacte| ≤ 0,1 × |valeur exacte|. C'est une **erreur relative** d'au plus 10 %. Méthode : arrondir chaque nombre à un ou deux chiffres significatifs (487 × 21 ≈ 500 × 20 = 10 000 ; valeur exacte 10 227 : écart 2 %).

Les tests recalculent chaque question à partir de son écriture (`expr`) pour vérifier la réponse.

## 8. Codage : une bijection (`js/gen/codage.js`)

Le tableau associe 9 symboles à 9 chiffres : chaque symbole a un chiffre, et chaque chiffre un seul symbole. En maths, c'est une **bijection** entre deux ensembles de même taille. Pour la tirer au hasard : on mélange la liste des symboles, on mélange la liste 1…9, et on les associe case par case. Il y a 9! = 362 880 tableaux possibles pour un même choix de symboles.

## 9. Attention : une probabilité par case (`js/gen/attention.js`)

Chaque case contient la cible avec une probabilité *p* (entre 12 % et 28 %), sinon un caractère voisin. Le nombre de cibles suit alors une **loi binomiale** B(*n*, *p*) : pour une grille de 48 cases et *p* = 0,2, on en attend en moyenne *n·p* ≈ 9,6. Les caractères choisis sont des images les uns des autres par **symétrie** : b ↔ d (miroir gauche-droite), b ↔ p (miroir haut-bas), b ↔ q (demi-tour). C'est ce qui rend l'exercice difficile.

---

## 10. Coordonnées dans l'espace et vecteurs (`js/gen/space.js`)

Un point de l'espace a trois coordonnées (x, y, z) dans un repère orthonormé : x et y à plat, z vers le haut. Un cube de côté 1 est repéré par son coin (x, y, z) entier ; il occupe tous les points de [x ; x+1] × [y ; y+1] × [z ; z+1].

Une forme faite de cubes collés (un **polycube**) est simplement une liste de triplets. Deux cubes sont collés s'ils diffèrent de 1 sur une seule coordonnée : ce sont les 6 vecteurs (±1, 0, 0), (0, ±1, 0), (0, 0, ±1) de `DIRS`.

**Normaliser** une forme = la translater (ajouter le même vecteur à tous les cubes) pour que les plus petites coordonnées valent 0, puis trier la liste. Deux formes qui ne diffèrent que par une translation ont alors exactement la même écriture.

## 11. Matrices de rotation

Une rotation de l'espace qui fixe l'origine est une application linéaire : elle est entièrement décrite par une **matrice 3×3** M, et l'image du vecteur v est le produit M·v :

```
| a b c |   | x |   | a·x + b·y + c·z |
| d e f | · | y | = | d·x + e·y + f·z |
| g h i |   | z |   | g·x + h·y + i·z |
```

Les colonnes de M sont les images des vecteurs de base. Par exemple, le quart de tour autour de l'axe z envoie x sur y et y sur −x :

```
RZ = | 0 -1 0 |      RZ·(1,0,0) = (0,1,0)
     | 1  0 0 |      RZ·(0,1,0) = (-1,0,0)
     | 0  0 1 |      RZ·(0,0,1) = (0,0,1)
```

C'est la matrice de rotation d'angle θ du plan, `[[cos θ, −sin θ], [sin θ, cos θ]]`, avec θ = 90° (cos = 0, sin = 1), complétée par z inchangé.

**Composer** deux rotations (faire A puis B) correspond au produit de matrices B·A. **Pourquoi 24 rotations ?** Une rotation qui laisse le cube en place envoie la face du dessus sur l'une des 6 faces, puis on peut encore tourner d'un quart de tour autour de cet axe (4 choix) : 6 × 4 = 24. Le code les trouve en composant RX, RY, RZ jusqu'à ne plus rien trouver de neuf, et les tests vérifient qu'il y en a bien 24, toutes de **déterminant 1** et **orthogonales** (M·ᵗM = I : elles conservent les longueurs).

**Rotation ou miroir ?** Un miroir (x, y, z) → (−x, y, z) a pour matrice diag(−1, 1, 1), de déterminant **−1**. Or le déterminant d'un produit est le produit des déterminants : en enchaînant des rotations (déterminant 1), on n'obtient jamais un déterminant −1. Une forme « chirale » (comme ta main gauche et ta main droite) ne peut donc pas être tournée en son miroir. C'est tout le piège de l'exercice de rotation mentale.

**Même forme ?** On calcule la *forme canonique* : on applique les 24 rotations, on normalise chaque résultat, et on garde la plus petite écriture (ordre alphabétique). Deux formes sont superposables par rotation ⇔ même forme canonique. Les tests revérifient chaque question en essayant explicitement les 24 rotations.

## 12. Projection isométrique

Dessiner en 2D, c'est **projeter**. En vue isométrique, on projette parallèlement à la direction (1, 1, 1) : les trois axes apparaissent à 120° les uns des autres, avec la même longueur. Le point (X, Y, Z) va sur

  a = X − Z, b = Y − Z, puis à l'écran : x_écran = (a − b)·cos 30°, y_écran = (a + b)/2.

Vérification : (0, 0, 1) donne a = b = −1, donc x_écran = 0 et y_écran = −1 : z monte bien (l'axe y de l'écran est vers le bas).

Dans le plan (a, b), toutes les faces de cubes sont des losanges formés de **deux triangles** d'un même réseau. Pour savoir ce qu'on voit, on « peint » triangle par triangle, en gardant pour chaque triangle la face du cube le plus proche de l'œil, c'est-à-dire de profondeur x + y + z la plus grande (c'est la coordonnée le long de (1, 1, 1)). Les tests contrôlent ce rendu par un **lancer de rayon** : depuis l'œil vers le centre de chaque triangle, on avance par petits pas jusqu'au premier cube touché, et on vérifie que c'est bien celui dessiné.

## 13. Comptage sans ambiguïté et suite de cubes

**Comptage.** Un dessin en perspective peut cacher des cubes. On impose donc : pas de cube en l'air, et une colonne n'est jamais plus haute que celle juste derrière. Le nombre de cubes est la somme des hauteurs des colonnes (la vue de dessus montrée après la réponse). Pour *prouver* que la réponse est unique, les tests énumèrent **tous** les empilements possibles d'une taille donnée (plusieurs milliers), dessinent chacun, et vérifient que deux empilements qui donnent exactement le même dessin ont toujours le même nombre de cubes.

**Suite de cubes.** Chaque face est repérée par son **vecteur normal** (perpendiculaire à la face, vers l'extérieur) : +x, −x, +y, −y, +z, −z. Tourner le cube avec la matrice M envoie le symbole de la face de normale n sur la face de normale M·n. On ne voit que les faces +x, +y, +z. Le générateur se met à la place du joueur : pour chacun des 6 quarts de tour possibles, il reconstitue ce qu'on peut savoir du cube à partir des seules faces vues, élimine les quarts de tour contradictoires, et garde la question seulement si une seule 4e image est possible. Les symboles choisis sont identiques après un quart de tour (disque, carré, croix…), pour que l'orientation du dessin sur la face ne compte pas.

---

## 14. Coordination et réflexes (`js/modules/coord.js`, `js/modules/reaction.js`)

**Plusieurs doigts.** Sur écran tactile, chaque doigt est un « pointeur » avec un numéro (`pointerId`). La coordination suit seulement le premier doigt posé sur la zone : l'autre pouce peut appuyer sur les boutons sans perturber le suivi. Pour que la page ne défile pas sous le doigt, on annule l'événement `touchmove` (`preventDefault`) pendant l'exercice, et la zone a `touch-action: none`.

**Temps de réaction.** On mesure l'écart entre l'instant où la zone devient verte et l'appui, avec `performance.now()` (précis à la fraction de milliseconde). Le délai avant le vert est tiré au hasard entre 1,5 et 4 s : impossible de le prévoir en comptant. Un appui avant le vert, ou moins de 100 ms après, est une **anticipation** : la lumière met déjà environ 100 ms à être perçue et transformée en mouvement, donc un appui plus rapide est forcément une devinette.

**Moyenne ou médiane ?** La moyenne est sensible aux valeurs extrêmes : un seul essai distrait à 900 ms fait monter la moyenne de 8 essais de presque 90 ms. La **médiane** (la valeur du milieu une fois les essais triés) ne bouge presque pas. C'est pour ça que l'écran de résultats affiche les deux.

---

## 15. Le graphique de progrès (`js/core/chart.js`)

Pour dessiner, il faut passer des **valeurs** (un score entre 3 et 47) aux **pixels** (une hauteur entre 10 et 128). On utilise une **fonction affine** f(x) = c + (x − a)·(d − c)/(b − a), qui envoie a sur c et b sur d (c'est l'équation de la droite qui passe par (a, c) et (b, d)). En SVG, l'axe vertical est orienté vers le bas : on envoie donc le score minimum sur le pixel du *bas* et le maximum sur celui du *haut*.

Les **graduations** sont « rondes » : on divise l'intervalle en 4 environ, puis on arrondit ce pas à 1, 2 ou 5 fois une puissance de 10 (comme sur une règle). Exemple : de 180 à 420, (420 − 180)/4 = 60 → pas de 100 → graduations 200, 300, 400.

## 16. Export / import en JSON

**JSON** (JavaScript Object Notation) est une façon d'écrire des données sous forme de texte : `{"m":"calc","score":12}`. L'export copie tout l'historique sous cette forme ; l'import vérifie que le texte est bien un export (il contient une liste `hist`) et ignore les lignes abîmées, avant de remplacer les données. On passe par un copier-coller plutôt qu'un téléchargement de fichier, parce que Safari sur iPhone bloque souvent les téléchargements depuis une app installée sur l'écran d'accueil.
