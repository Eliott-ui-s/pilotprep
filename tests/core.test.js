// Tests du noyau : lecture des réponses, choix de la séance du jour, aléatoire.
import { test, assert, times } from './t.js';
import { parseAnswer, isRight } from '../js/core/engine.js';
import { chooseDaily, moduleRate } from '../js/core/plan.js';
import { R, shuffle, seeded, setRandom } from '../js/core/random.js';
import { genCalc } from '../js/gen/calc.js';

console.log('Noyau');
test('parseAnswer accepte virgule et espaces', () => {
  assert.equal(parseAnswer(' 1 250,5 '), 1250.5);
  assert.equal(parseAnswer(''), null);
  assert.equal(parseAnswer('abc'), null);
});
test('isRight : exact, tolérance 10 %, texte', () => {
  assert.equal(isRight({ answer: 42 }, '42'), true);
  assert.equal(isRight({ answer: 42 }, '41'), false);
  assert.equal(isRight({ answer: 1000, tol: .1 }, '1090'), true);
  assert.equal(isRight({ answer: 1000, tol: .1 }, '1120'), false);
  assert.equal(isRight({ kind: 'text', answer: '0472' }, '04 72'), true);
});
test('R(a,b) reste dans [a ; b] et atteint les bornes', () => {
  const seen = new Set(); times(2000, () => { const x = R(3, 7); assert.ok(x >= 3 && x <= 7); seen.add(x); });
  assert.equal(seen.size, 5);
});
test('shuffle garde les mêmes éléments ; seeded est reproductible', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
  const a = seeded(7), b = seeded(7);
  assert.equal(a(), b());
  setRandom(Math.random);
});
test('calcul : réponses entières justes', () => times(1000, () => {
  const q = genCalc();
  const expr = q.text.replace('×', '*').replace('÷', '/').replace('−', '-');
  assert.equal(Function('return ' + expr)(), q.answer);
}));

const mods = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));
const H = (m, rate) => ({ m, rate, d: '2026-01-01', score: 0 });
test('séance du jour : modules jamais faits en premier', () => {
  const hist = [H('a', .9), H('b', .2), H('c', .5)];
  const pickIds = chooseDaily(mods, hist).map(p => p.m.id);
  assert.deepEqual(pickIds.slice(0, 2).sort(), ['d', 'e']);
  assert.equal(pickIds[2], 'b');
});
test('séance du jour : taux le plus bas sur les 5 dernières séances', () => {
  const hist = [H('a', 0), H('a', 1), H('a', 1), H('a', 1), H('a', 1), H('a', 1), H('b', .7), H('c', .6), H('d', .95), H('e', .99)];
  assert.equal(moduleRate(hist, 'a'), 1); // la vieille séance à 0 est oubliée
  assert.deepEqual(chooseDaily(mods, hist).map(p => p.m.id), ['c', 'b', 'd']);
});
