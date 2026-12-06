// Vérifie la liste des modules : champs obligatoires, étapes, simulations,
// et qu'une question de chaque module à questions se génère sans erreur.
import { test, assert, times } from './t.js';
import MODS, { PHASES, SIMS } from '../js/modules/index.js';

console.log('Liste des modules');
const ids = MODS.map(m => m.id);
test('identifiants uniques', () => assert.equal(new Set(ids).size, ids.length));
test('chaque module a un nom, une description, une étape connue et des conseils', () => {
  for (const m of MODS) {
    assert.ok(m.name && m.desc, m.id);
    assert.ok(PHASES.some(p => p.id === m.phase), m.id + ' : étape ' + m.phase);
    assert.ok(Array.isArray(m.tips) && m.tips.length >= 2, m.id + ' : conseils');
    assert.ok(typeof m.fmt === 'function' && (m.better === 'high' || m.better === 'low'), m.id + ' : score');
    assert.ok(m.cfg && (m.next || m.run), m.id + ' : cfg et next/run');
  }
});
test('les simulations n\'utilisent que des modules existants', () => {
  for (const s of Object.values(SIMS)) for (const id of s.ids) assert.ok(ids.includes(id), id);
});
test('chaque module à questions produit des questions valides à chaque niveau (50 tirages)', () => {
  for (const m of MODS.filter(m => m.next)) {
    for (const l of m.levels || [{ id: null }]) {
      const cfg = { ...m.cfg };
      m.start?.(l.id, cfg);
      times(50, i => {
        const q = m.next(l.id, i);
        assert.ok(typeof q.html === 'string' && q.html.length, `${m.id}/${l.id} : énoncé`);
        if (q.kind === 'choice') {
          assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, `${m.id}/${l.id} : réponse dans les choix`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${m.id}/${l.id} : propositions distinctes`);
        } else assert.ok(q.answer !== undefined && q.answer !== null, `${m.id}/${l.id} : réponse`);
      });
    }
  }
});
