// Comptage de cubes. Pour que la réponse soit toujours déductible, on impose :
//  1. pas de cube en l'air : chaque colonne part du sol (les cubes se soutiennent) ;
//  2. « en escalier » : une colonne n'est jamais plus haute que celle juste derrière
//     elle (h(x+1, y) ≤ h(x, y) et h(x, y+1) ≤ h(x, y), car l'œil est du côté des x et y grands).
// Ainsi, aucune colonne ne cache entièrement une autre. Les tests vérifient, en
// essayant tous les empilements possibles, qu'un même dessin donne toujours le même nombre.
import { R } from '../core/random.js';

export const SIZES = { '1': [3, 2, 3], '2': [3, 3, 3], '3': [4, 3, 4] }; // [X, Y, hauteur max]

/** Transforme une grille de hauteurs h[x][y] en liste de cubes. */
export function cubesOf(h) {
  const cs = [];
  h.forEach((col, x) => col.forEach((n, y) => { for (let z = 0; z < n; z++) cs.push([x, y, z]); }));
  return cs;
}
export const floorOf = (X, Y) => { const f = []; for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) f.push([x, y]); return f; };

/** Vrai si la grille respecte la règle de l'escalier. */
export const isStair = h => h.every((col, x) => col.every((n, y) => (x === 0 || n <= h[x - 1][y]) && (y === 0 || n <= col[y - 1])));

export function genStack(level = '2') {
  const [X, Y, H] = SIZES[level] || SIZES['2'];
  for (;;) {
    const h = [];
    for (let x = 0; x < X; x++) {
      h.push([]);
      for (let y = 0; y < Y; y++) {
        const max = Math.min(H, x ? h[x - 1][y] : H, y ? h[x][y - 1] : H);
        h[x].push(x + y === 0 ? R(Math.max(1, H - 1), H) : R(Math.max(0, max - 2), max));
      }
    }
    const n = h.flat().reduce((a, b) => a + b, 0);
    if (n >= 4 && n < X * Y * H) return { h, X, Y, cubes: cubesOf(h), floor: floorOf(X, Y), answer: n };
  }
}
