// Générateur de calcul mental (version de base : les 4 opérations).
import { R } from '../core/random.js';

export function genCalc() {
  const t = R(0, 3);
  let a, b;
  if (t === 0) { a = R(12, 99); b = R(12, 99); return { text: `${a} + ${b}`, answer: a + b }; }
  if (t === 1) { a = R(30, 150); b = R(11, a - 1); return { text: `${a} − ${b}`, answer: a - b }; }
  if (t === 2) { a = R(3, 19); b = R(3, 12); return { text: `${a} × ${b}`, answer: a * b }; }
  // Division tombant juste : on choisit d'abord le résultat, puis a = b × résultat.
  b = R(3, 12); const q = R(3, 15);
  return { text: `${b * q} ÷ ${b}`, answer: q };
}
