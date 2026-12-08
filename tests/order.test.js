// Tests de l'ordre des questions : pas deux fois la même question de suite, pas deux photos du même appareil côte à côte.
import { test, assert, times } from './t.js';
import { spread, pickDistinct, requeueAt, deck, freshQuestion, questionSig } from '../js/core/order.js';
import { seeded } from '../js/core/random.js';
import { CHAPTERS, cardsOf } from '../js/learn/index.js';
import MODS from '../js/modules/index.js';

console.log('Ordre des questions');
const noTwins = (list, key) => list.every((x, i) => i === 0 || key(list[i - 1]) !== key(x));

test('spread : jamais deux clés identiques côte à côte quand c\'est possible, rien de perdu', () => {
  const l = ['a', 'a', 'a', 'b', 'b', 'c', 'c', 'd'];
  const s = spread(l);
  assert.ok(noTwins(s, x => x));
  assert.deepEqual(s.slice().sort(), l.slice().sort());
  // Impossible (que des « a ») : on garde tout quand même.
  assert.deepEqual(spread(['a', 'a']), ['a', 'a']);
});
test('photos : les nouvelles cartes du chapitre montrent des appareils différents', () => {
  const ch = CHAPTERS.find(c => c.id === 'reconnaissance'), cs = cardsOf(ch);
  assert.equal(cs.length, 42);
  assert.equal(new Set(cs.slice(0, 14).map(c => c.a)).size, 14);
  assert.ok(noTwins(cs, c => c.a));
  assert.equal(new Set(cs.map(c => c.id)).size, 42);
});
test('pickDistinct : un test de 10 photos = 10 appareils différents', () => {
  const ch = CHAPTERS.find(c => c.id === 'reconnaissance');
  times(20, i => {
    const r = seeded(i + 1), cs = cardsOf(ch).slice().sort(() => r() - .5);
    const t = pickDistinct(cs, 10, c => c.a);
    assert.equal(t.length, 10);
    assert.equal(new Set(t.map(c => c.a)).size, 10);
  });
});
test('requeueAt : une carte ratée revient environ 3 cartes plus loin, jamais juste après ni collée à la même', () => {
  const q = ['a', 'b', 'c', 'd', 'e', 'f'];
  assert.equal(requeueAt(q, 1, 'b'), 5);            // 3 cartes entre les deux
  assert.equal(requeueAt(['a', 'b', 'c'], 0, 'a'), 3); // en fin de file, 2 cartes entre
  assert.equal(requeueAt(['a', 'b'], 1, 'b'), -1);   // dernière carte : elle reviendrait tout de suite
  const q2 = ['x', 'b', 'c', 'd', 'x', 'f', 'g'], p = requeueAt(q2, 0, 'x');
  assert.ok(p > 1);
  q2.splice(p, 0, 'x');
  assert.ok(noTwins(q2, x => x));
});
test('deck : chaque élément une fois par tour, jamais deux fois de suite', () => {
  const d = deck(['q1', 'q2', 'q3', 'q4'], seeded(3)), out = [];
  for (let i = 0; i < 40; i++) out.push(d());
  for (let i = 0; i < 40; i += 4) assert.equal(new Set(out.slice(i, i + 4)).size, 4);
  assert.ok(noTwins(out, x => x));
});
test('freshQuestion : pas de répétition dans une partie tant que la banque le permet', () => {
  const r = seeded(9), bank = Array.from({ length: 12 }, (_, i) => 'q' + i);
  const mem = { run: new Set(), recent: new Set(), last: undefined };
  const got = [];
  for (let i = 0; i < 12; i++) got.push(freshQuestion(() => bank[Math.floor(r() * bank.length)], q => q, mem));
  assert.equal(new Set(got).size, 12);
  // Partie suivante : on évite d'abord ce qui vient d'être vu, puis jamais deux fois de suite.
  mem.run = new Set();
  const next = [];
  for (let i = 0; i < 30; i++) next.push(freshQuestion(() => bank[Math.floor(r() * bank.length)], q => q, mem));
  assert.ok(noTwins(next, x => x));
});
test('modules : les 15 premières questions d\'une partie sont toutes différentes', () => {
  for (const m of MODS.filter(m => m.next)) {
    times(3, k => {
      const cfg = { ...m.cfg }, level = m.levels ? m.levels[m.defLevel || 0].id : null;
      m.start?.(level, cfg);
      const mem = { run: new Set(), recent: new Set(), last: undefined }, sigs = [];
      const n = Math.min(15, cfg.n || 15);
      for (let i = 0; i < n; i++) sigs.push(questionSig(freshQuestion(() => m.next(level, i), questionSig, mem)));
      assert.equal(new Set(sigs).size, sigs.length, m.id + ' : question répétée');
    });
  }
});
