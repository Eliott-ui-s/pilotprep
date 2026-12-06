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
