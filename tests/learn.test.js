// Tests de la partie « Apprendre » : boîtes de Leitner, fusion entre appareils, contenu des chapitres.
import { test, assert, times } from './t.js';
import { answer, dayNum, mastery, pickSession, mergeLearn, cardId, isDue, KNOWN, MAXBOX } from '../js/core/srs.js';
import { mergeData } from '../js/core/sync.js';
import { CHAPTERS, cardsOf } from '../js/learn/index.js';

console.log('Apprendre');
const T0 = new Date(2026, 11, 8, 10).getTime(), D = 864e5;

test('juste : la carte monte d\'une boîte et revient plus tard ; faux : boîte 0, à revoir aujourd\'hui', () => {
  let c = answer(undefined, true, T0);
  assert.deepEqual(c.slice(0, 2), [1, dayNum(T0) + 1]);
  c = answer(c, true, T0); assert.equal(c[0], 2); assert.equal(c[1], dayNum(T0) + 2);
  c = answer(c, true, T0); assert.equal(c[0], 3); assert.equal(c[1], dayNum(T0) + 4);
  assert.deepEqual(answer(undefined, false, T0).slice(0, 2), [0, dayNum(T0)]);
  c = answer(c, false, T0); assert.deepEqual(c.slice(0, 2), [0, dayNum(T0)]);
  for (let i = 0; i < 10; i++) c = answer(c, true, T0);
  assert.equal(c[0], MAXBOX);
});
test('juste mais lent : pas de montée, revient demain', () => {
  const c = answer([3, 0, 0], true, T0, true);
  assert.deepEqual(c.slice(0, 2), [3, dayNum(T0) + 1]);
});
test('maîtrise : une carte est sue à partir de la boîte ' + KNOWN, () => {
  const m = mastery({ a: [KNOWN, 0, 1], b: [1, 0, 1] }, ['a', 'b', 'c', 'd']);
  assert.deepEqual(m, { known: 1, seen: 2, total: 4, frac: .25 });
});
test('séance : cartes à revoir d\'abord, puis nouvelles dans l\'ordre du cours, jamais de doublon', () => {
  const ids = Array.from({ length: 30 }, (_, i) => 'c' + i), today = dayNum(T0);
  const state = { c5: [0, today, 1], c6: [2, today + 3, 1], c7: [1, today - 1, 1] };
  const s = pickSession(state, ids, { n: 10, fresh: 6, today });
  assert.ok(s.includes('c5') && s.includes('c7') && !s.includes('c6'));
  assert.equal(new Set(s).size, s.length);
  assert.ok(s.includes('c0') && s.includes('c1'));
  // Tout est su et rien n'est dû : on révise quand même.
  const all = Object.fromEntries(ids.map(id => [id, [5, today + 9, 1]]));
  assert.equal(pickSession(all, ids, { n: 10, today }).length, 10);
});
test('fusion d\'un chapitre : la réponse la plus récente gagne, carte par carte', () => {
  const a = { x: [3, 10, 500], y: [1, 10, 100] }, b = { x: [0, 9, 200], y: [4, 12, 900], z: [2, 5, 50] };
  assert.deepEqual(mergeLearn(a, b), { x: [3, 10, 500], y: [4, 12, 900], z: [2, 5, 50] });
  assert.deepEqual(mergeLearn(a, b), mergeLearn(b, a));
});
test('synchro : des cartes apprises sur deux appareils ne s\'effacent pas', () => {
  // Téléphone (modifié en dernier) : alphabet appris. Ordinateur : tables apprises, alphabet ancien.
  const phone = { hist: [], prefs: { 'L.alphabet': { a: [4, 1, 900] }, 'L.tables': { '7x8': [0, 1, 100] }, cible: '2027-04-01' }, prefsAt: 1000 };
  const pc = { hist: [], prefs: { 'L.alphabet': { a: [0, 1, 50] }, 'L.tables': { '7x8': [3, 1, 700], '6x7': [2, 1, 650] } }, prefsAt: 800 };
  const r = mergeData(phone, pc);
  assert.deepEqual(r.prefs['L.alphabet'], { a: [4, 1, 900] });
  assert.deepEqual(r.prefs['L.tables'], { '7x8': [3, 1, 700], '6x7': [2, 1, 650] });
  assert.equal(r.prefs.cible, '2027-04-01');
  assert.deepEqual(mergeData(pc, phone).prefs, r.prefs);
});
test('synchro : les anciennes données sans partie Apprendre restent identiques', () => {
  const old = { hist: [{ m: 'calc', d: '2026-12-01T10:00:00.000Z', score: 9 }], prefs: { 'lvl.calc': '2', 'check.cirfa': true }, prefsAt: 5 };
  assert.deepEqual(mergeData(old, old), old);
  assert.deepEqual(mergeData(old, null), old);
});
test('identifiants de cartes stables', () => {
  assert.equal(cardId('F'), cardId('F'));
  assert.notEqual(cardId('F'), cardId('G'));
});
test('chapitres : chaque carte a une question, une réponse et un identifiant unique', () => {
  assert.ok(CHAPTERS.length >= 12);
  const chapIds = new Set();
  for (const ch of CHAPTERS) {
    assert.ok(!chapIds.has(ch.id), 'chapitre en double ' + ch.id); chapIds.add(ch.id);
    assert.ok(ch.lesson?.length, ch.id + ' sans cours');
    const cs = cardsOf(ch), ids = new Set();
    for (const c of cs) {
      assert.ok(c.q && c.a != null && c.id, ch.id + ' : carte incomplète ' + JSON.stringify(c));
      assert.ok(!ids.has(c.id), ch.id + ' : carte en double ' + c.q); ids.add(c.id);
      if (c.num) assert.ok(Number.isFinite(Number(String(c.a).replace(',', '.'))), ch.id + ' : réponse non numérique ' + c.q);
    }
  }
});
test('tables : 66 faits de 2×2 à 12×12, résultats justes', () => {
  const cs = cardsOf(CHAPTERS.find(c => c.id === 'tables'));
  assert.equal(cs.length, 66);
  for (const c of cs) { const [a, b] = c.id.split('x').map(Number); assert.equal(Number(c.a), a * b); assert.ok(a <= b); }
});
test('carrés et puissances : résultats justes', () => {
  for (const c of cardsOf(CHAPTERS.find(c => c.id === 'carres'))) {
    const m = c.q.match(/^(\d+)(²|³)$/), p = c.q.match(/^2 puissance (\d+)$/);
    if (m) assert.equal(Number(c.a), Number(m[1]) ** (m[2] === '²' ? 2 : 3), c.q);
    else if (p) assert.equal(Number(c.a), 2 ** Number(p[1]), c.q);
  }
});
test('isDue : une carte jamais vue est à apprendre', () => {
  assert.equal(isDue({}, 'x', 10), true);
  assert.equal(isDue({ x: [2, 12, 0] }, 'x', 10), false);
  times(1, () => {});
});
