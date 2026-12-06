// Vérifie que la bonne réponse de chaque famille de suites est bien calculée,
// en la recalculant d'une autre façon à partir des termes affichés.
import { test, assert, times } from './t.js';
import { FAMILIES, genSuite } from '../js/gen/suites.js';

const diffs = t => t.slice(1).map((x, i) => x - t[i]);
const CHECK = {
  arith: ({ t, n }) => { const d = diffs(t); assert.ok(d.every(x => x === d[0])); assert.equal(n, t[4] + d[0]); },
  geo: ({ t, n }) => { const r = t[1] / t[0]; assert.ok(t.every((x, i) => i === 0 || x === t[i - 1] * r)); assert.equal(n, t[4] * r); },
  // Écarts en suite arithmétique → différences secondes constantes.
  ecart: ({ t, n }) => { const d2 = diffs(diffs(t)); assert.ok(d2.every(x => x === d2[0])); assert.equal(n, t[4] + (t[4] - t[3]) + d2[0]); },
  fibo: ({ t, n }) => { for (let i = 2; i < 5; i++) assert.equal(t[i], t[i - 1] + t[i - 2]); assert.equal(n, t[4] + t[3]); },
  // Carrés consécutifs : différences secondes toutes égales à 2.
  carres: ({ t, n }) => { assert.deepEqual(diffs(diffs(t)), [2, 2, 2]); assert.equal(n, t[4] + (t[4] - t[3]) + 2); },
  mix: ({ t, n }) => { assert.equal(t[4] - t[2], t[2] - t[0]); assert.equal(n, t[3] + (t[3] - t[1])); },
  double1: ({ t, n }) => { for (let i = 1; i < 5; i++) assert.equal(t[i], 2 * t[i - 1] + 1); assert.equal(n, 2 * t[4] + 1); },
};

console.log('Suites logiques');
test('chaque famille a une vérification', () => assert.deepEqual(Object.keys(FAMILIES).sort(), Object.keys(CHECK).sort()));
for (const fam of Object.keys(FAMILIES)) {
  test(`famille ${fam} : réponse correcte (500 tirages)`, () => times(500, () => {
    const s = genSuite(fam);
    assert.equal(s.t.length, 5); assert.ok(Number.isInteger(s.n)); assert.ok(s.x.length > 5);
    CHECK[fam](s);
  }));
}
