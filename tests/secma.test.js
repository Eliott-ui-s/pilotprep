// Tests des nouvelles épreuves : problèmes, orientation, mémoire, différences, langues, culture.
import { test, assert, times } from './t.js';
import { PROBLEMS, genProbleme } from '../js/gen/problemes.js';
import { genOrientation, attitude, toWorld, CAPS } from '../js/gen/orientation.js';
import { genPairs, genQuestion } from '../js/gen/memoire.js';
import { genDiff, countDiff, FEATURES } from '../js/gen/differences.js';
import { genEnglish, genVocab, ENGLISH, SYN, ANT } from '../js/gen/langues.js';
import { genCulture, FACTS } from '../js/gen/culture.js';
import { isRight } from '../js/core/engine.js';

console.log('Problèmes');
for (const fam of Object.keys(PROBLEMS)) {
  test(`${fam} : la réponse est juste et acceptée (300 tirages)`, () => times(300, () => {
    const p = genProbleme(fam), q = { kind: p.kind, answer: p.answer, tol: p.tol, tolAbs: p.tolAbs };
    if (p.kind === 'text') assert.equal(p.answer, p.check());
    else {
      assert.ok(Number.isInteger(p.answer) && p.answer > 0, p.text);
      assert.ok(Math.abs(p.check() - p.answer) <= (p.tol ? p.tol * p.answer : p.tolAbs ?? 1e-9) + 1e-9, p.text);
    }
    assert.equal(isRight(q, String(p.answer)), true);
  }));
}

console.log('Orientation');
const close = (a, b) => Math.abs(a - b) < 1e-9;
test('les matrices d\'attitude sont des rotations (orthogonales, déterminant 1)', () => times(50, () => {
  const M = attitude({ cap: Math.random() * 360, assiette: Math.random() * 60 - 30, incl: Math.random() * 90 - 45 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const dot = M[0][i] * M[0][j] + M[1][i] * M[1][j] + M[2][i] * M[2][j];
    assert.ok(close(dot, i === j ? 1 : 0));
  }
}));
test('le nez pointe vers le cap ; assiette > 0 → nez en haut ; inclinaison > 0 → côté droit en bas', () => {
  for (const cap of CAPS) {
    const n = toWorld([0, 1, 0], { cap, assiette: 0, incl: 0 });
    assert.ok(close(n[0], Math.sin(cap * Math.PI / 180)) && close(n[1], Math.cos(cap * Math.PI / 180)), 'cap ' + cap);
    assert.ok(toWorld([0, 1, 0], { cap, assiette: 15, incl: 0 })[2] > 0);
    assert.ok(toWorld([1, 0, 0], { cap, assiette: 0, incl: 30 })[2] < 0);
  }
  assert.ok(close(toWorld([0, 1, 0], { cap: 90, assiette: 0, incl: 0 })[0], 1)); // cap 90 = est
});
test('une seule proposition a la position des instruments, les 4 sont différentes', () => times(500, () => {
  const q = genOrientation();
  const key = p => `${p.cap}/${p.assiette}/${p.incl}`;
  assert.equal(new Set(q.options.map(key)).size, 4);
  assert.equal(q.options.filter(o => key(o) === key(q.pos)).length, 1);
  assert.equal(key(q.options[q.answer]), key(q.pos));
}));

console.log('Mémoire');
test('formes toutes différentes, noms tous différents, la bonne réponse est proposée', () => {
  for (const n of [6, 10, 15]) times(100, () => {
    const pairs = genPairs(n);
    assert.equal(new Set(pairs.map(p => p.sym + p.color)).size, n);
    assert.equal(new Set(pairs.map(p => p.name)).size, n);
    const k = Math.floor(Math.random() * n), q = genQuestion(pairs, k);
    assert.equal(new Set(q.choices).size, 4);
    assert.equal(q.choices[q.answer], pairs[k].name);
  });
});

console.log('Différences');
test('le nombre de différences annoncé est exact', () => times(1000, () => {
  const d = genDiff();
  assert.equal(countDiff(d.a, d.b), d.answer);
  assert.equal(d.changed.length, d.answer);
  for (const k of Object.keys(FEATURES)) assert.ok(FEATURES[k].values.includes(d.b[k]));
}));

console.log('Langues et culture');
test('anglais : 4 propositions distinctes dont la bonne', () => {
  for (const [s, a, d] of ENGLISH) { assert.ok(s.includes('___'), s); assert.equal(new Set([a, ...d]).size, 4, s); }
  times(200, () => { const q = genEnglish(); assert.equal(q.choices[q.answer], q.reveal); });
});
test('vocabulaire : la bonne réponse est la paire du mot, pas de piège de la même paire', () => {
  assert.equal(new Set(SYN.map(p => p[0])).size, SYN.length);
  times(500, () => {
    const q = genVocab(), list = q.type === 'synonyme' ? SYN : ANT;
    assert.ok(list.some(([w, g]) => w === q.word && g === q.reveal));
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(!q.choices.includes(q.word));
  });
});
test('culture : 4 propositions distinctes, la bonne est indiquée', () => {
  for (const [, a, d] of FACTS) assert.equal(new Set([a, ...d]).size, 4, a);
  times(500, () => { const q = genCulture(); assert.equal(new Set(q.choices).size, 4); assert.equal(q.choices[q.answer], q.reveal); });
});
