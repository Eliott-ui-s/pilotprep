// Chapitres « Calcul » de la partie Apprendre : tables, carrés, fractions, méthodes, unités.
// Format d'un chapitre : voir js/learn/index.js.

// Ordre d'apprentissage des tables : des plus faciles aux plus difficiles.
const ORDER = [2, 10, 5, 11, 3, 9, 4, 6, 12, 8, 7];
const rank = n => ORDER.indexOf(n);

/** Les 66 faits de 2 × 2 à 12 × 12 (7 × 8 et 8 × 7 sont le même fait), du plus facile au plus dur. */
function tableCards() {
  const out = [];
  for (let a = 2; a <= 12; a++) for (let b = a; b <= 12; b++) out.push({ id: `${a}x${b}`, a: String(a * b), fa: a, fb: b, num: true });
  out.sort((p, q) => Math.max(rank(p.fa), rank(p.fb)) - Math.max(rank(q.fa), rank(q.fb)) || Math.min(rank(p.fa), rank(p.fb)) - Math.min(rank(q.fa), rank(q.fb)));
  return out.map(c => ({ ...c, q: `${c.fa} × ${c.fb}`, hint: TRICKS[c.id] }));
}

// Astuces pour les faits qui résistent le plus.
const TRICKS = {
  '7x8': '5, 6, 7, 8 : 56 = 7 × 8.', '6x8': '6 × 8 = 48 : le double de 6 × 4 = 24.', '6x7': '6 × 7 = 42 : 6 × 6 = 36, plus 6.',
  '7x7': '7 × 7 = 49, juste avant 50.', '8x8': '8 × 8 = 64 : les cases d\'un échiquier.', '6x6': '6 × 6 = 36.',
  '3x7': '3 × 7 = 21 : les 21 jours de 3 semaines.', '4x7': '4 × 7 = 28 : les 28 jours de 4 semaines.', '7x9': '7 × 9 = 70 − 7 = 63.',
  '8x9': '8 × 9 = 80 − 8 = 72.', '6x9': '6 × 9 = 60 − 6 = 54.', '7x12': '7 × 12 = 70 + 14 = 84.', '8x12': '8 × 12 = 80 + 16 = 96.',
  '12x12': '12 × 12 = 144 (une « grosse »).', '4x8': '4 × 8 = 32 : double, double, double de 4.', '3x8': '3 × 8 = 24 : les heures d\'une journée.',
  '6x12': '6 × 12 = 72 : 60 + 12.', '9x12': '9 × 12 = 120 − 12 = 108.', '11x12': '11 × 12 = 120 + 12 = 132.',
};

const tables = {
  id: 'tables', group: 'calc', name: 'Tables de multiplication',
  desc: 'De 2 × 2 à 12 × 12, par petits paquets, jusqu\'à les savoir par cœur.',
  kind: 'tables',
  cards: tableCards,
  lesson: [
    { h: 'Pourquoi les savoir par cœur', html: `<p>Au calcul mental du CSO comme aux maths de Tours, chaque seconde compte. Si tu dois <em>recalculer</em> 7 × 8, tu perds 3 à 5 secondes et tu risques une erreur. Si tu le <em>sais</em>, la réponse sort en moins d'une seconde. Objectif : répondre à chaque fait en <b>moins de 3 secondes</b>, sans compter.</p>` },
    { h: 'Bonne nouvelle : il y a beaucoup moins à apprendre qu\'on croit', html: `
      <ul><li><b>L'ordre ne compte pas</b> : 7 × 8 = 8 × 7. La grille de 2 à 12 ne contient que <b>66 faits</b>, pas 121.</li>
      <li>Les tables de <b>2, 5, 10 et 11</b> se calculent avec une règle : elles se retiennent en une séance.</li>
      <li>Avec les astuces ci-dessous, il ne reste qu'une <b>quinzaine de faits « durs »</b> à apprendre vraiment : 6 × 7, 6 × 8, 7 × 7, 7 × 8, 7 × 9, 8 × 8, 8 × 9, 6 × 12, 7 × 12, 8 × 12…</li></ul>` },
    { h: 'Les astuces table par table', html: `
      <table class="ltab"><tbody>
      <tr><th>× 2</th><td>Le double. 2 × 8 = 8 + 8 = 16.</td></tr>
      <tr><th>× 4</th><td>Le double du double. 4 × 7 : 7 → 14 → 28.</td></tr>
      <tr><th>× 8</th><td>Trois fois le double. 8 × 7 : 7 → 14 → 28 → 56.</td></tr>
      <tr><th>× 5</th><td>× 10 puis la moitié. 5 × 8 = 80 ÷ 2 = 40. Le résultat finit toujours par 0 ou 5.</td></tr>
      <tr><th>× 10</th><td>On ajoute un 0.</td></tr>
      <tr><th>× 9</th><td>× 10 moins le nombre : 9 × 7 = 70 − 7 = 63. Vérification : les chiffres du résultat font 9 (6 + 3).</td></tr>
      <tr><th>× 11</th><td>Jusqu'à 9 : on répète le chiffre (11 × 7 = 77). Puis 11 × 10 = 110, 11 × 11 = 121, 11 × 12 = 132.</td></tr>
      <tr><th>× 12</th><td>× 10 plus le double : 12 × 7 = 70 + 14 = 84.</td></tr>
      <tr><th>× 3</th><td>Le double plus une fois : 3 × 8 = 16 + 8 = 24. Vérification : la somme des chiffres est dans la table de 3.</td></tr>
      <tr><th>× 6</th><td>× 5 plus une fois : 6 × 7 = 35 + 7 = 42. Avec un nombre pair, le résultat finit par le même chiffre : 6 × 4 = 2<b>4</b>, 6 × 8 = 4<b>8</b>.</td></tr>
      <tr><th>× 7</th><td>La plus dure : apprends-la en dernier, avec les phrases à retenir (5, 6, 7, 8 : 56 = 7 × 8).</td></tr>
      </tbody></table>` },
    { h: 'La méthode pour les retenir pour de bon', html: `
      <ol><li><b>Par petits paquets</b> : l'app te donne 6 nouveaux faits à la fois, des plus faciles aux plus durs.</li>
      <li><b>Dis la réponse dans ta tête avant de la taper</b>, puis tape vite. Si tu dois calculer, c'est que tu ne la sais pas encore : pas grave, la carte reviendra.</li>
      <li><b>Répétition espacée</b> : un fait réussi revient dans 1 jour, puis 2, 4, 8, 16. Un fait raté revient tout de suite. C'est la façon la plus efficace connue pour mémoriser durablement.</li>
      <li><b>Juste mais lent</b> (plus de 5 secondes) : la carte ne monte pas, elle revient demain. Le but est l'automatisme.</li>
      <li><b>5 minutes par jour</b> valent mieux qu'une heure le dimanche. En 2 à 3 semaines, toute la grille est en vert.</li></ol>` },
  ],
};

const SQ = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25];
const carres = {
  id: 'carres', group: 'calc', name: 'Carrés, cubes et puissances de 2',
  desc: '11² à 20², 25², cubes de 2 à 5 et 10, puissances de 2 jusqu\'à 1024.',
  cards: [
    ...SQ.map(n => ({ q: `${n}²`, a: String(n * n), num: true })),
    ...[2, 3, 4, 5, 10].map(n => ({ q: `${n}³`, a: String(n ** 3), num: true })),
    ...[5, 6, 7, 8, 9, 10].map(n => ({ q: `2 puissance ${n}`, a: String(2 ** n), num: true })),
  ],
  lesson: [
    { h: 'Pourquoi', html: `<p>Les carrés reviennent sans cesse : surfaces, suites logiques (1, 4, 9, 16, 25…), racines carrées, théorème de Pythagore. Les connaître de 1 à 20 fait gagner beaucoup de temps aux suites et aux problèmes.</p>` },
    { h: 'Les carrés de 11 à 20', html: `
      <table class="ltab num"><tbody>
      <tr><th>11²</th><td>121</td><th>16²</th><td>256</td></tr>
      <tr><th>12²</th><td>144</td><th>17²</th><td>289</td></tr>
      <tr><th>13²</th><td>169</td><th>18²</th><td>324</td></tr>
      <tr><th>14²</th><td>196</td><th>19²</th><td>361</td></tr>
      <tr><th>15²</th><td>225</td><th>20²</th><td>400</td></tr></tbody></table>` },
    { h: 'Astuces', html: `
      <ul><li><b>Nombre qui finit par 5</b> : on multiplie le chiffre des dizaines par le suivant, puis on écrit 25. 35² : 3 × 4 = 12 → <b>1225</b>. 25² : 2 × 3 = 6 → <b>625</b>.</li>
      <li><b>Juste à côté d'un carré connu</b> : (n + 1)² = n² + n + (n + 1). 21² = 400 + 20 + 21 = <b>441</b>.</li>
      <li><b>Différence de deux carrés</b> : a² − b² = (a − b)(a + b). Et 19 × 21 = 20² − 1 = <b>399</b>.</li>
      <li><b>Racines</b> : si tu connais les carrés, tu connais les racines : √196 = 14, √0,25 = 0,5.</li></ul>` },
    { h: 'Cubes et puissances de 2', html: `
      <p>Cubes : 2³ = 8, 3³ = 27, 4³ = 64, 5³ = 125, 10³ = 1000.</p>
      <p>Puissances de 2 (on double à chaque fois) : 2, 4, 8, 16, 32, 64, 128, 256, 512, <b>1024</b>. Elles apparaissent souvent dans les suites logiques.</p>` },
  ],
};

const fractions = {
  id: 'fractions', group: 'calc', name: 'Fractions, pourcentages, décimaux',
  desc: 'Passer de 3/8 à 37,5 % sans calculer.',
  cards: [
    ['1/2', '50 % = 0,5'], ['1/3', '≈ 33,3 % ≈ 0,333'], ['2/3', '≈ 66,7 % ≈ 0,667'], ['1/4', '25 % = 0,25'], ['3/4', '75 % = 0,75'],
    ['1/5', '20 % = 0,2'], ['2/5', '40 % = 0,4'], ['1/6', '≈ 16,7 % ≈ 0,167'], ['1/8', '12,5 % = 0,125'], ['3/8', '37,5 % = 0,375'],
    ['5/8', '62,5 % = 0,625'], ['7/8', '87,5 % = 0,875'], ['1/10', '10 % = 0,1'], ['1/20', '5 % = 0,05'], ['1/25', '4 % = 0,04'],
    ['1/50', '2 % = 0,02'], ['1/12', '≈ 8,3 % ≈ 0,083'], ['3/5', '60 % = 0,6'],
  ].map(([q, a]) => ({ q: `${q} = ?`, a })).concat([
    { q: '15 % de 80', a: '12', num: true, x: '10 % = 8, 5 % = 4 → 12.' },
    { q: '25 % de 64', a: '16', num: true, x: 'Un quart de 64.' },
    { q: '8 % de 25', a: '2', num: true, x: 'Astuce : 8 % de 25 = 25 % de 8 = 2.' },
    { q: '12,5 % de 72', a: '9', num: true, x: '12,5 % = 1/8 → 72 ÷ 8.' },
    { q: 'Prix 80 €, remise de 20 % : prix final ?', a: '64', num: true, x: '80 × 0,8.' },
    { q: 'Hausse de 10 % puis baisse de 10 % : variation totale en % ?', a: '-1', num: true, x: '× 1,1 × 0,9 = × 0,99 → −1 %.' },
  ]),
  lesson: [
    { h: 'Le tableau à connaître', html: `
      <table class="ltab"><thead><tr><th>Fraction</th><th>%</th><th>Décimal</th></tr></thead><tbody>
      <tr><td>1/2</td><td>50 %</td><td>0,5</td></tr><tr><td>1/3</td><td>33,3 %</td><td>0,333…</td></tr>
      <tr><td>1/4</td><td>25 %</td><td>0,25</td></tr><tr><td>1/5</td><td>20 %</td><td>0,2</td></tr>
      <tr><td>1/6</td><td>16,7 %</td><td>0,1666…</td></tr><tr><td>1/8</td><td>12,5 %</td><td>0,125</td></tr>
      <tr><td>1/10</td><td>10 %</td><td>0,1</td></tr><tr><td>1/20</td><td>5 %</td><td>0,05</td></tr>
      <tr><td>1/25</td><td>4 %</td><td>0,04</td></tr></tbody></table>
      <p>Les huitièmes avancent de 12,5 % : 1/8 = 12,5 %, 3/8 = 37,5 %, 5/8 = 62,5 %, 7/8 = 87,5 %.</p>` },
    { h: 'Calculer un pourcentage de tête', html: `
      <ul><li><b>10 %</b> : diviser par 10. <b>5 %</b> : la moitié de 10 %. <b>1 %</b> : diviser par 100.</li>
      <li>On assemble : 15 % = 10 % + 5 % ; 35 % = 3 × 10 % + 5 %.</li>
      <li><b>On peut inverser</b> : x % de y = y % de x. 8 % de 25 = 25 % de 8 = 2.</li>
      <li><b>Hausse de t %</b> : multiplier par (1 + t/100). <b>Baisse</b> : par (1 − t/100). Deux évolutions se <em>multiplient</em>, elles ne s'additionnent pas : +10 % puis −10 % = × 0,99, soit −1 %.</li></ul>` },
    { h: 'Fractions : les règles', html: `
      <ul><li>Simplifier : diviser en haut et en bas par le même nombre (18/24 = 3/4).</li>
      <li>Additionner : même dénominateur d'abord (1/4 + 1/6 = 3/12 + 2/12 = 5/12).</li>
      <li>Multiplier : haut × haut, bas × bas. Diviser : multiplier par l'inverse (a/b ÷ c/d = a/b × d/c).</li>
      <li>« Les 3/4 de 60 » = 60 ÷ 4 × 3 = 45 (diviser d'abord, c'est plus simple).</li></ul>` },
  ],
};

const methodes = {
  id: 'methodes', group: 'calc', name: 'Calcul mental : les méthodes',
  desc: 'Multiplier par 5, 25, 11, 9, priorités, règle de trois.',
  cards: [
    { q: 'Multiplier par 5', a: '× 10 puis ÷ 2', x: '46 × 5 = 460 ÷ 2 = 230.' },
    { q: 'Multiplier par 25', a: '× 100 puis ÷ 4', x: '36 × 25 = 3600 ÷ 4 = 900.' },
    { q: 'Multiplier par 50', a: '× 100 puis ÷ 2', x: '18 × 50 = 1800 ÷ 2 = 900.' },
    { q: 'Multiplier par 9', a: '× 10 puis − le nombre', x: '23 × 9 = 230 − 23 = 207.' },
    { q: 'Multiplier par 11 (nombre à 2 chiffres)', a: 'Écarter les chiffres et mettre leur somme au milieu', x: '43 × 11 : 4 (4+3) 3 = 473. Si la somme dépasse 9, on retient : 68 × 11 = 748.' },
    { q: 'Diviser par 5', a: '× 2 puis ÷ 10', x: '135 ÷ 5 = 270 ÷ 10 = 27.' },
    { q: 'Diviser par 25', a: '× 4 puis ÷ 100', x: '650 ÷ 25 = 2600 ÷ 100 = 26.' },
    { q: 'Priorité des opérations', a: 'Parenthèses, puissances, × et ÷, puis + et −', x: '2 + 3 × 4 = 14, pas 20.' },
    { q: 'Règle de trois', a: 'Passer par l\'unité', x: '3 kg coûtent 12 € → 1 kg = 4 € → 7 kg = 28 €.' },
    { q: 'Vérifier une multiplication', a: 'Le dernier chiffre et l\'ordre de grandeur', x: '47 × 23 finit par 1 (7 × 3 = 21) et vaut environ 50 × 20 = 1000.' },
    { q: 'Additionner 47 + 38', a: 'Dizaines puis unités : 77 + 8 = 85', x: 'Ou arrondir : 47 + 40 − 2 = 85.' },
    { q: 'Soustraire 83 − 27', a: 'Arrondir : 83 − 30 + 3 = 56', x: 'Retirer trop puis rendre la différence.' },
    { q: 'Moyenne de 12, 15 et 18', a: '15', x: 'Somme ÷ nombre de valeurs : 45 ÷ 3.' },
  ],
  lesson: [
    { h: 'Principe', html: `<p>Le calcul mental rapide, c'est transformer un calcul difficile en calculs faciles : arrondir, couper en morceaux, utiliser ×10 et ÷2. Apprends ces réflexes, puis entraîne-les dans l'épreuve <a href="#/m/calc">Calcul mental</a>.</p>` },
    { h: 'Multiplications', html: `
      <ul><li><b>× 5</b> = × 10 ÷ 2 ; <b>× 25</b> = × 100 ÷ 4 ; <b>× 50</b> = × 100 ÷ 2.</li>
      <li><b>× 9</b> = × 10 − 1 fois ; <b>× 99</b> = × 100 − 1 fois.</li>
      <li><b>× 11</b> : 43 × 11 = 4 | 4+3 | 3 = 473.</li>
      <li><b>Couper en morceaux</b> : 14 × 13 = 14 × 10 + 14 × 3 = 140 + 42 = 182.</li>
      <li><b>Doubler / diviser par 2</b> : 16 × 35 = 8 × 70 = 560.</li></ul>` },
    { h: 'Additions et soustractions', html: `
      <ul><li>De gauche à droite : dizaines puis unités (47 + 38 = 77 + 8).</li>
      <li>Arrondir puis corriger : 83 − 27 = 83 − 30 + 3.</li>
      <li>Regrouper ce qui fait 10 ou 100 : 25 + 37 + 75 = (25 + 75) + 37 = 137.</li></ul>` },
    { h: 'Priorités, problèmes, vérification', html: `
      <ul><li>Ordre : parenthèses, puissances, × et ÷ (de gauche à droite), puis + et −.</li>
      <li>Problème : lire la question <em>en premier</em>, noter les données utiles, écrire l'opération avant de calculer.</li>
      <li>Toujours vérifier l'<b>ordre de grandeur</b> : souvent, une seule proposition du QCM est plausible.</li></ul>` },
  ],
};

const unites = {
  id: 'unites', group: 'calc', name: 'Unités, vitesses et durées',
  desc: 'Nœuds, pieds, milles nautiques, vitesse = distance ÷ temps.',
  cards: [
    { q: '1 nœud = ? km/h', a: '1,852', num: true, x: '1 nœud = 1 mille nautique par heure.' },
    { q: '1 mille nautique (NM) = ? m', a: '1852', num: true },
    { q: '1 pied (ft) = ? m', a: '0,3048', num: true, x: 'Environ 30 cm. 1000 ft ≈ 300 m.' },
    { q: '1 m/s = ? km/h', a: '3,6', num: true, x: 'km/h → m/s : diviser par 3,6.' },
    { q: '90 km/h = ? m/s', a: '25', num: true, x: '90 ÷ 3,6.' },
    { q: '0,25 h = ? minutes', a: '15', num: true },
    { q: '1,2 h = ? minutes', a: '72', num: true, x: '0,2 h = 12 min.' },
    { q: '45 min = ? h (décimal)', a: '0,75', num: true },
    { q: 'À 120 kt, combien de NM en 1 minute ?', a: '2', num: true, x: '60 kt = 1 NM par minute.' },
    { q: '150 km à 100 km/h : durée en minutes ?', a: '90', num: true, x: 't = d ÷ v = 1,5 h.' },
    { q: 'Vitesse en km/h si 30 km en 20 min ?', a: '90', num: true, x: '20 min = 1/3 h → 30 × 3.' },
    { q: 'Vitesse, distance, temps', a: 'v = d ÷ t, d = v × t, t = d ÷ v' },
    { q: 'Convertir des nœuds en km/h de tête', a: '× 2 puis − 10 %', x: '100 kt ≈ 200 − 20 = 180 km/h (exact : 185).' },
    { q: '1 h = ? s', a: '3600', num: true },
    { q: '1 km² = ? m²', a: '1000000', num: true, x: '1000 × 1000.' },
    { q: '1 L = ? dm³', a: '1', num: true, x: '1 m³ = 1000 L.' },
  ],
  lesson: [
    { h: 'Les unités de l\'aéronautique', html: `
      <table class="ltab"><tbody>
      <tr><th>Distance</th><td>mille nautique (NM) = 1852 m</td></tr>
      <tr><th>Vitesse</th><td>nœud (kt) = 1 NM/h = 1,852 km/h</td></tr>
      <tr><th>Altitude</th><td>pied (ft) = 0,3048 m ; 1000 ft ≈ 300 m</td></tr>
      <tr><th>Vitesse verticale</th><td>pieds par minute (ft/min) ; 500 ft/min ≈ 2,5 m/s</td></tr>
      <tr><th>Pression</th><td>hectopascal (hPa) ; 1013,25 hPa au niveau de la mer en atmosphère standard</td></tr>
      </tbody></table>
      <p>Repère utile : <b>60 kt = 1 NM par minute</b>. À 120 kt, on parcourt 2 NM par minute.</p>` },
    { h: 'Vitesse, distance, temps', html: `
      <p><b>v = d ÷ t</b>, <b>d = v × t</b>, <b>t = d ÷ v</b>. Le plus sûr : convertir le temps en heures (ou la vitesse en km/min) <em>avant</em> de calculer.</p>
      <ul><li>Minutes → heures : 15 min = 0,25 h, 20 min = 1/3 h, 45 min = 0,75 h, 6 min = 0,1 h.</li>
      <li>Heures décimales → minutes : × 60. 1,3 h = 1 h 18 min (pas 1 h 30 !).</li>
      <li>km/h ↔ m/s : ÷ 3,6 ou × 3,6. 36 km/h = 10 m/s.</li></ul>` },
    { h: 'Conversions de surface et de volume', html: `<p>Pour les surfaces on multiplie par 100 à chaque unité (1 m² = 100 dm²), pour les volumes par 1000 (1 m³ = 1000 dm³ = 1000 L).</p>` },
  ],
};

export default [tables, carres, fractions, methodes, unites];
