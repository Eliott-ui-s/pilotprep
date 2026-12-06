// Tests des générateurs de la phase 2 : calcul par niveaux, codage, attention.
import { test, assert, times } from './t.js';
import { genCalc, LEVELS } from '../js/gen/calc.js';
import { genTable, genCode } from '../js/gen/codage.js';
import { genGrid, SETS } from '../js/gen/attention.js';

console.log('Calcul mental par niveaux');
for (const { id } of LEVELS) {
  test(`niveau ${id} : la réponse est le résultat exact de l'opération`, () => times(1000, () => {
    const q = genCalc(id);
    const exact = Function('return ' + q.expr)();
    if (id === 'est') {
      assert.equal(q.tol, 0.1);
      assert.ok(Math.abs(exact - q.answer) <= 0.05 + 1e-9, q.text); // arrondi au dixième au plus
    } else {
      assert.equal(q.answer, exact, q.text);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0, 'réponse entière positive : ' + q.text);
    }
  }));
}

console.log('Codage');
test('le tableau est une bijection 9 symboles ↔ chiffres 1..9', () => times(300, () => {
  const t = genTable();
  assert.equal(new Set(t.map(x => x.s)).size, 9);
  assert.deepEqual(t.map(x => x.d).sort(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
}));
test('la réponse traduit bien chaque symbole', () => times(300, () => {
  const t = genTable(), q = genCode(t), map = Object.fromEntries(t.map(x => [x.s, x.d]));
  assert.equal(q.answer, q.seq.map(s => map[s]).join(''));
  assert.equal(q.answer.length, 5);
}));

console.log('Attention');
test('le nombre de cibles est exact, au moins 1, caractères de la même famille', () => times(500, () => {
  const g = genGrid(6, 8);
  assert.equal(g.cells.length, 48);
  assert.equal(g.answer, g.cells.reduce((n, c) => n + (c === g.target), 0));
  assert.ok(g.answer >= 1);
  const set = SETS.find(s => s.includes(g.target));
  assert.ok(g.cells.every(c => set.includes(c)));
}));
