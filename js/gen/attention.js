// Attention : une grille de caractères qui se ressemblent (b, d, p, q…) ;
// il faut compter combien de fois la cible apparaît.
import { pick, random } from '../core/random.js';

// Familles de caractères faciles à confondre (symétries / rotations les uns des autres).
export const SETS = [['b', 'd', 'p', 'q'], ['O', 'Q', 'C', 'G'], ['E', 'F', 'L', 'T'], ['6', '9', '8', '0'], ['M', 'N', 'W', 'V']];

export function genGrid(rows = 6, cols = 8) {
  const set = pick(SETS), target = pick(set);
  const others = set.filter(c => c !== target);
  const p = 0.12 + random() * 0.16; // proportion de cibles : entre 12 % et 28 %
  let cells;
  do { cells = Array.from({ length: rows * cols }, () => random() < p ? target : pick(others)); }
  while (!cells.includes(target)); // au moins une cible
  return { rows, cols, target, cells, answer: cells.filter(c => c === target).length };
}

/** Niveau : taille de la grille. */
export const SIZES = { '1': [5, 6], '2': [6, 8], '3': [8, 9] };
export const pickSize = lvl => SIZES[lvl] || SIZES['2'];
