// Tests de la check-list du jour (js/core/today.js) et du compte des cartes (js/learn/progress.js).
import { test, assert } from './t.js';
import { todayPlan } from '../js/core/today.js';
import { tally, nextChapter, stackBar } from '../js/learn/progress.js';
import { dayNum, KNOWN } from '../js/core/srs.js';

console.log('Aujourd\'hui et compte des cartes');
const NOW = new Date(2026, 11, 8, 18), TODAY = dayNum(NOW.getTime());
const at = (days, h = 12) => new Date(2026, 11, 8 + days, h).toISOString();
const cards = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));

test('compte : nouvelle = jamais vue, en cours = boîtes 0 à 2, sue = boîte 3 et plus', () => {
  const st = { a: [0, TODAY, 5], b: [2, TODAY + 2, 9], c: [KNOWN, TODAY + 4, 7], d: [5, TODAY - 1, 3] };
  const t = tally(st, cards, TODAY);
  assert.deepEqual({ fresh: t.fresh, learning: t.learning, known: t.known, seen: t.seen, total: t.total }, { fresh: 1, learning: 2, known: 2, seen: 4, total: 5 });
  assert.equal(t.due, 2, 'a (aujourd\'hui) et d (en retard) sont à revoir');
  assert.equal(t.last, 9, 'date de la dernière réponse');
  assert.equal(t.fresh + t.learning + t.known, t.total);
});

test('compte : une carte réussie le premier jour est « en cours », pas encore « sue »', () => {
  const t = tally({ a: [1, TODAY + 1, 1] }, cards, TODAY);
  assert.equal(t.known, 0); assert.equal(t.learning, 1); assert.equal(t.due, 0);
});

test('chapitre conseillé : le plus récemment travaillé qui a encore des nouvelles cartes, sinon le premier non fini', () => {
  const row = (id, fresh, seen, last) => ({ ch: { id }, t: { fresh, seen, last } });
  assert.equal(nextChapter([row('x', 3, 0, 0), row('y', 2, 4, 100), row('z', 5, 2, 50)]).id, 'y');
  assert.equal(nextChapter([row('x', 0, 9, 100), row('y', 4, 0, 0), row('z', 4, 0, 0)]).id, 'y');
  assert.equal(nextChapter([row('x', 0, 3, 1)]), null);
});

test('barre empilée : largeurs proportionnelles et texte lisible', () => {
  const html = stackBar({ known: 1, learning: 2, fresh: 1, total: 4 });
  assert.match(html, /width:25%/); assert.match(html, /width:50%/);
  assert.match(html, /1 sues?, 2 en cours, 1 nouvelles? sur 4/);
  assert.doesNotMatch(stackBar({ known: 0, learning: 0, fresh: 0, total: 0 }), /NaN/);
});

const learn = (o = {}) => ({ seen: 0, due: 0, next: { id: 'tables' }, ...o });

test('check-list : pas d\'étape « revoir » tant qu\'aucune carte n\'a été vue', () => {
  const steps = todayPlan({ hist: [], learn: learn(), dailyDone: false, now: NOW });
  assert.deepEqual(steps.map(s => s.id), ['new', 'daily', 'sport']);
  assert.ok(steps[0].next, 'la première étape non faite est la prochaine');
  assert.equal(steps.filter(s => s.next).length, 1);
});

test('check-list : « revoir » est faite quand il ne reste rien à revoir', () => {
  assert.equal(todayPlan({ hist: [], learn: learn({ seen: 10, due: 4 }), now: NOW })[0].done, false);
  assert.equal(todayPlan({ hist: [], learn: learn({ seen: 10, due: 0 }), now: NOW })[0].done, true);
});

test('check-list : « nouvelles cartes » compte une séance de chapitre aujourd\'hui, pas les révisions mélangées', () => {
  const plan = hist => todayPlan({ hist, learn: learn({ seen: 3 }), now: NOW }).find(s => s.id === 'new').done;
  assert.equal(plan([{ m: 'learn.mix', d: at(0) }]), false);
  assert.equal(plan([{ m: 'learn.tables', d: at(-1) }]), false, 'hier ne compte pas');
  assert.equal(plan([{ m: 'learn.tables', d: at(0) }]), true);
  assert.equal(todayPlan({ hist: [], learn: learn({ next: null }), now: NOW }).find(s => s.id === 'new').done, true, 'tout est commencé');
});

test('check-list : sport fait aujourd\'hui, ou 3 séances sur les 7 derniers jours', () => {
  const sport = hist => todayPlan({ hist, learn: learn(), now: NOW }).find(s => s.id === 'sport');
  assert.equal(sport([]).done, false);
  assert.equal(sport([{ m: 'sport-luc', d: at(0) }]).done, true);
  const three = [-1, -3, -6].map(k => ({ m: 'sport-chaise', d: at(k) }));
  assert.equal(sport(three).done, true); assert.equal(sport(three).week, 3);
  assert.equal(sport([-1, -3, -8].map(k => ({ m: 'sport-luc', d: at(k) }))).done, false, 'il y a 8 jours : hors de la semaine');
});

test('check-list : tout fait = aucune étape « prochaine »', () => {
  const hist = [{ m: 'learn.tables', d: at(0) }, { m: 'sport-luc', d: at(0) }];
  const steps = todayPlan({ hist, learn: learn({ seen: 5, due: 0 }), dailyDone: true, now: NOW });
  assert.ok(steps.every(s => s.done)); assert.ok(!steps.some(s => s.next));
});
