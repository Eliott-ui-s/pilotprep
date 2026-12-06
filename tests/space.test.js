// Tests de la vision dans l'espace : rotations, rotation mentale, rendu, comptage, suite de cubes.
import { test, assert, times } from './t.js';
import { ROTS, det, mul, apply, key, rotate, mirror, canon, raster, triPts, grow, connected } from '../js/gen/space.js';
import { genRotation } from '../js/gen/rotation.js';
import { genStack, cubesOf, floorOf, isStair, SIZES } from '../js/gen/comptage.js';
import { genCubeSeq, vis, predictions, QUARTERS, turn } from '../js/gen/cubeseq.js';

const T = M => [0, 1, 2].map(i => [0, 1, 2].map(j => M[j][i]));
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

console.log('Rotations du cube');
test('24 rotations distinctes, de déterminant 1, orthogonales (M·ᵗM = I)', () => {
  assert.equal(ROTS.length, 24);
  assert.equal(new Set(ROTS.map(String)).size, 24);
  for (const M of ROTS) { assert.equal(det(M), 1); assert.deepEqual(mul(M, T(M)), I); }
});
test('le produit de deux rotations est encore l\'une des 24 (groupe)', () => {
  const S = new Set(ROTS.map(String));
  for (const A of ROTS) for (const B of ROTS) assert.ok(S.has(String(mul(A, B))));
});

// « Est-ce une rotation de la forme ? » vérifié directement, en essayant les 24 rotations.
const isRotationOf = (a, b) => ROTS.some(M => key(rotate(M, b)) === key(a));

console.log('Rotation mentale');
test('la bonne proposition est une rotation de la forme, aucune autre ne l\'est (400 questions)', () => times(400, () => {
  const q = genRotation();
  assert.ok(q.shape.length >= 4 && q.shape.length <= 6);
  assert.equal(q.options.length, 4);
  q.options.forEach((o, i) => {
    assert.equal(o.cubes.length, q.shape.length, 'même nombre de cubes');
    assert.ok(connected(o.cubes), 'forme d\'un seul tenant');
    assert.equal(isRotationOf(o.cubes, q.shape), i === q.answer, `proposition ${i} (${o.kind})`);
  });
  const m = q.options.find(o => o.kind === 'miroir');
  assert.ok(isRotationOf(m.cubes, mirror(q.shape)), 'le piège « miroir » est bien le miroir');
  assert.notEqual(key(q.options[q.answer].cubes), key(q.shape), 'la bonne réponse est vraiment tournée');
}));
test('canon : invariant par rotation', () => times(200, () => {
  const s = grow(5); assert.equal(canon(s), canon(rotate(ROTS[Math.floor(Math.random() * 24)], s)));
}));

console.log('Rendu isométrique');
// Lancer de rayon : depuis l'œil (loin dans la direction (1,1,1)) vers le centre de chaque triangle,
// le premier cube touché doit être celui que le rendu a choisi, avec la bonne face.
function rayCast(cubes, a, b) {
  const set = new Map(cubes.map((c, i) => [String(c), i]));
  for (let t = 12; t > -12; t -= 0.002) {
    const X = a + t, Y = b + t, Z = t, c = [Math.floor(X), Math.floor(Y), Math.floor(Z)], o = set.get(String(c));
    if (o !== undefined) {
      const gaps = { x: c[0] + 1 - X, y: c[1] + 1 - Y, z: c[2] + 1 - Z };
      return { o, f: Object.keys(gaps).sort((p, q) => gaps[p] - gaps[q])[0] };
    }
  }
  return null;
}
test('chaque triangle dessiné = premier cube touché par le rayon de vue (30 formes)', () => times(30, () => {
  const cs = grow(6);
  for (const t of raster(cs)) {
    const P = triPts(t), a = (P[0][0] + P[1][0] + P[2][0]) / 3, b = (P[0][1] + P[1][1] + P[2][1]) / 3;
    const hit = rayCast(cs, a, b);
    assert.deepEqual(hit, { o: t.o, f: t.f });
  }
}));

console.log('Comptage de cubes');
test('réponse = nombre de cubes, empilement en escalier, rien en l\'air', () => times(300, () => {
  for (const lvl of Object.keys(SIZES)) {
    const s = genStack(lvl);
    assert.equal(s.answer, s.cubes.length);
    assert.ok(isStair(s.h));
  }
}));
// Toutes les grilles de hauteurs possibles d'une taille donnée, en escalier.
function allStairs(X, Y, H) {
  const out = [], h = Array.from({ length: X }, () => Array(Y).fill(0));
  (function fill(n) {
    if (n === X * Y) { out.push(h.map(c => c.slice())); return; }
    const x = Math.floor(n / Y), y = n % Y, max = Math.min(H, x ? h[x - 1][y] : H, y ? h[x][y - 1] : H);
    for (let v = 0; v <= max; v++) { h[x][y] = v; fill(n + 1); }
  })(0);
  return out;
}
for (const lvl of Object.keys(SIZES)) {
  const [X, Y, H] = SIZES[lvl];
  test(`niveau ${lvl} (${X}×${Y}, h ≤ ${H}) : un même dessin ⇒ un seul nombre possible`, () => {
    const seen = new Map(), floor = floorOf(X, Y);
    const all = allStairs(X, Y, H);
    for (const h of all) {
      const img = raster(cubesOf(h), floor).map(t => `${t.i},${t.j},${t.k}:${t.f}`).sort().join(' ');
      const n = cubesOf(h).length;
      if (seen.has(img)) assert.equal(seen.get(img), n, 'deux empilements de tailles différentes donnent le même dessin');
      seen.set(img, n);
    }
    assert.ok(all.length > 50);
  });
}

console.log('Suite de cubes');
test('la bonne proposition suit la règle, les 3 pièges sont différents (500 questions)', () => times(500, () => {
  const q = genCubeSeq();
  const vs = q.options.map(vis);
  assert.equal(new Set(vs).size, 4);
  // Il existe un quart de tour Q tel que étape k+1 = Q(étape k) et réponse = Q(étape 3).
  const Qs = QUARTERS.filter(Q => vis(turn(Q, q.steps[0])) === vis(q.steps[1]) && vis(turn(Q, q.steps[1])) === vis(q.steps[2]));
  assert.ok(Qs.some(Q => vis(turn(Q, q.steps[2])) === vs[q.answer]));
  // Le joueur, qui ne voit que 3 faces, ne peut déduire qu'une seule réponse : la bonne.
  const pr = new Set(predictions(q.steps));
  assert.deepEqual([...pr], [vs[q.answer]]);
}));
