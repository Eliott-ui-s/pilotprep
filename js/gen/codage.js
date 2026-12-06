// Codage : un tableau associe 9 symboles aux chiffres 1 à 9 (tiré au hasard à
// chaque partie) ; il faut traduire une suite de symboles en chiffres.
import { R, shuffle } from '../core/random.js';
import { SYMBOLS } from '../core/symbols.js';

/** Nouveau tableau : 9 symboles distincts, chacun associé à un chiffre distinct (une bijection). */
export function genTable() {
  const syms = shuffle(SYMBOLS.map(s => s.id)).slice(0, 9);
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  return syms.map((s, i) => ({ s, d: digits[i] }));
}

/** Une suite de `len` symboles du tableau ; answer = les chiffres correspondants. */
export function genCode(table, len = 5) {
  const seq = Array.from({ length: len }, () => table[R(0, table.length - 1)]);
  return { seq: seq.map(x => x.s), answer: seq.map(x => x.d).join('') };
}
