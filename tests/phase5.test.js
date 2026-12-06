// Tests de la phase 5 : graphique et export/import.
import { test, assert } from './t.js';
import { scale, ticks, lineChart } from '../js/core/chart.js';
import * as store from '../js/core/store.js';

console.log('Progrès et données');
test('scale : fonction affine qui envoie [a ; b] sur [c ; d]', () => {
  const f = scale(0, 10, 100, 0);
  assert.equal(f(0), 100); assert.equal(f(10), 0); assert.equal(f(5), 50);
});
test('ticks : graduations rondes qui couvrent l\'intervalle', () => {
  for (const [a, b] of [[3, 47], [180, 420], [0.2, 0.9], [12, 13]]) {
    const t = ticks(a, b);
    assert.ok(t.length >= 2, `${a}-${b}`);
    const step = t[1] - t[0];
    assert.ok([1, 2, 5].some(k => Math.abs(step / 10 ** Math.floor(Math.log10(step)) - k) < 1e-9), 'pas rond : ' + step);
  }
});
test('lineChart : un point par séance', () => {
  const svg = lineChart([3, 5, 4, 8]);
  assert.equal((svg.match(/<circle/g) || []).length, 4);
  assert.ok(lineChart([7]).includes('<circle'));
});
test('export puis import redonne les mêmes séances', () => {
  store.addEntry({ m: 'calc', d: '2026-12-01T10:00:00Z', score: 12, ok: 12, ko: 1, n: 13, rate: 12 / 13, lvl: '2' });
  store.addEntry({ m: 'coord', d: '2026-12-02T10:00:00Z', score: 71, ok: 5, ko: 2, n: 7, rate: .7, lvl: '2c' });
  const txt = store.exportJSON();
  store.importJSON(JSON.stringify({ hist: [] }));
  assert.equal(store.entries().length, 0);
  assert.equal(store.importJSON(txt), 2);
  assert.equal(store.best('calc'), 12);
});
test('import refuse un texte qui n\'est pas un export, et ignore les lignes invalides', () => {
  assert.throws(() => store.importJSON('{"a":1}'));
  assert.throws(() => store.importJSON('pas du json'), SyntaxError);
  assert.equal(store.importJSON(JSON.stringify({ hist: [{ m: 'x', d: '2026', score: 1 }, { foo: 1 }, null] })), 1);
});
