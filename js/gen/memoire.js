// Mémorisation : des formes (symbole + couleur) associées chacune à un nom.
// On les étudie un temps limité, puis on doit retrouver le nom de chaque forme.
import { shuffle } from '../core/random.js';
import { SYMBOLS } from '../core/symbols.js';

export const COLORS = [['orange', '#ff4f1f'], ['bleu', '#1f63d1'], ['vert', '#0b8f4d'], ['violet', '#7a3fc4']];
// Noms de l'alphabet radio international (OTAN).
export const NAMES = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliett', 'Kilo', 'Lima', 'Mike',
  'November', 'Oscar', 'Papa', 'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whiskey', 'X-ray', 'Yankee', 'Zulu'];

/**
 * n paires distinctes { sym, color, name }. Deux formes ne partagent jamais le même
 * symbole quand n ≤ 14 (sinon la couleur seule les distingue), et tous les noms diffèrent.
 */
export function genPairs(n) {
  const syms = shuffle(SYMBOLS.map(s => s.id)), names = shuffle(NAMES), cols = shuffle(COLORS);
  return Array.from({ length: n }, (_, i) => ({ sym: syms[i % syms.length], color: cols[(i + Math.floor(i / syms.length)) % cols.length][1], name: names[i] }));
}

/** Question pour la paire k : 4 noms proposés, tous pris dans la liste étudiée. */
export function genQuestion(pairs, k) {
  const others = shuffle(pairs.filter((_, i) => i !== k)).slice(0, 3).map(p => p.name);
  const choices = shuffle([pairs[k].name, ...others]);
  return { pair: pairs[k], choices, answer: choices.indexOf(pairs[k].name) };
}
