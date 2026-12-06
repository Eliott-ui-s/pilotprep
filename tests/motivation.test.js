// Tests de la motivation : série de jours, grades, badges, préparation par phase.
import { test, assert } from './t.js';
import { streak, bestStreak, lastDays, grade, totalXP, badges, recordsBroken, readiness, dayKey } from '../js/core/motivation.js';

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).toISOString();
const E = (d, extra = {}) => ({ m: 'calc', d, score: 10, ok: 10, ko: 0, n: 10, rate: 1, lvl: '2', ...extra });

console.log('Motivation');
test('série : jours d\'affilée jusqu\'à aujourd\'hui (ou hier)', () => {
  const hist = [E(at(2026, 12, 1)), E(at(2026, 12, 3)), E(at(2026, 12, 4)), E(at(2026, 12, 5)), E(at(2026, 12, 5, 20))];
  assert.equal(streak(hist, new Date(2026, 11, 5, 22)), 3);
  assert.equal(streak(hist, new Date(2026, 11, 6, 8)), 3); // pas encore entraîné aujourd'hui : la série tient
  assert.equal(streak(hist, new Date(2026, 11, 7, 8)), 0);
  assert.equal(bestStreak(hist), 3);
});
test('série : passage de mois', () => {
  const hist = [E(at(2026, 11, 29)), E(at(2026, 11, 30)), E(at(2026, 12, 1))];
  assert.equal(streak(hist, new Date(2026, 11, 1, 18)), 3);
  assert.equal(bestStreak(hist), 3);
});
test('calendrier : n jours, le dernier = aujourd\'hui', () => {
  const now = new Date(2026, 11, 6, 10), days = lastDays([E(at(2026, 12, 6)), E(at(2026, 12, 6)), E(at(2026, 12, 2))], 7, now);
  assert.equal(days.length, 7);
  assert.equal(days[6].k, dayKey(now)); assert.equal(days[6].n, 2);
  assert.equal(days[2].n, 1);
});
test('grades : seuils et progression', () => {
  assert.equal(grade(0).name, 'Candidat');
  assert.equal(grade(150).name, 'Présélectionné');
  assert.ok(Math.abs(grade(200).frac - .5) < 1e-9);
  assert.equal(grade(99999).next, null);
  assert.equal(totalXP([E(at(2026, 1, 1)), E(at(2026, 1, 2), { rate: 0 })]), 20 + 10);
});
test('records battus : rejoue l\'historique, sens « plus bas = mieux » respecté', () => {
  const h = [E(at(2026, 1, 1), { score: 5 }), E(at(2026, 1, 2), { score: 7 }), E(at(2026, 1, 3), { score: 6 }),
    { m: 'reaction', d: at(2026, 1, 1), score: 300, lvl: null }, { m: 'reaction', d: at(2026, 1, 2), score: 280, lvl: null }];
  assert.equal(recordsBroken(h, { reaction: 'low' }), 2);
});
test('badges : décollage, tour complet, simulation', () => {
  const h = [E(at(2026, 1, 1)), E(at(2026, 1, 2), { m: 'suites' })];
  const b = Object.fromEntries(badges(h, { ids: ['calc', 'suites'], sims: ['cso'] }).map(x => [x.id, x.got]));
  assert.ok(b.decollage && b.tour && b.simcso && b.sansfaute);
  assert.ok(!b.serie3 && !b.simsecma);
});
test('préparation : moyenne des modules essayés', () => {
  const r = readiness([{ id: 'calc' }, { id: 'suites' }, { id: 'codage' }], [E(at(2026, 1, 1), { rate: .8 }), E(at(2026, 1, 1), { m: 'suites', rate: .4 })]);
  assert.ok(Math.abs(r.rate - .6) < 1e-9); assert.equal(r.tried, 2); assert.equal(r.total, 3);
});

import { legerSchedule, shuttleTime } from '../js/core/leger.js';
console.log('Luc Léger');
test('navette de 20 m : 72 / v secondes ; paliers d\'environ 1 minute', () => {
  assert.ok(Math.abs(shuttleTime(9) - 8) < 1e-9);
  const s = legerSchedule(8.5, 10);
  const per = p => s.filter(b => b.palier === p);
  assert.equal(per(1).length, 7); // 7 navettes à 8,5 km/h
  for (let p = 1; p <= 10; p++) {
    const b = per(p), dur = b.length * shuttleTime(b[0].v);
    assert.ok(dur > 54 && dur < 66, `palier ${p} : ${dur.toFixed(1)} s`);
    assert.equal(b[b.length - 1].newPalier, true);
  }
  assert.ok(s.every((b, i) => i === 0 || b.t > s[i - 1].t));
});
