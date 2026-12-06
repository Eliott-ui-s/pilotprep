// Tests de la phase 4 : cohérence des niveaux de coordination et du seuil d'anticipation.
// (Le reste de ces modules dépend de l'écran et du temps réel : vérifié dans le navigateur.)
import { test, assert } from './t.js';

// coord.js et reaction.js n'utilisent la page qu'à l'intérieur de run() : on peut les importer.
const { LEVELS } = await import('../js/modules/coord.js');
const { MIN_RT } = await import('../js/modules/reaction.js');

console.log('Coordination et réflexes');
test('niveaux : plus difficile = cible plus rapide et plus petite, voyants plus fréquents et plus brefs', () => {
  const L = ['1', '2', '3'].map(k => LEVELS[k]);
  for (let i = 1; i < 3; i++) {
    assert.ok(L[i].speed > L[i - 1].speed);
    assert.ok(L[i].size < L[i - 1].size);
    assert.ok(L[i].gap[1] < L[i - 1].gap[1]);
    assert.ok(L[i].lampMax < L[i - 1].lampMax);
  }
});
test('seuil d\'anticipation : 100 ms (plus rapide que tout réflexe humain visuel)', () => assert.equal(MIN_RT, 100));
