// Suite de cubes : un cube porte un symbole sur chaque face et fait le même
// quart de tour à chaque étape. On montre 3 étapes ; il faut trouver la 4e.
import { R, shuffle } from '../core/random.js';
import { SYMBOLS } from '../core/symbols.js';
import { RX, RY, RZ, mul, apply, ROTS } from './space.js';

// Les 6 faces, repérées par leur vecteur normal (perpendiculaire, vers l'extérieur).
export const FACES = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] };
const nameOf = v => Object.keys(FACES).find(k => String(FACES[k]) === String(v));

// Les 6 quarts de tour possibles : +90° et −90° (= 3 fois +90°) autour de x, y, z.
const cube3 = M => mul(M, mul(M, M));
export const QUARTERS = [RX, cube3(RX), RY, cube3(RY), RZ, cube3(RZ)];

/** Tourne le cube : le symbole de la face de normale n passe sur la face de normale M·n. */
export function turn(M, s) {
  const r = {};
  for (const [f, sym] of Object.entries(s)) r[nameOf(apply(M, FACES[f]))] = sym;
  return r;
}
/** Ce qu'on voit d'un cube en vue isométrique : les faces +x, +y, +z. */
export const vis = s => [s['+x'], s['+y'], s['+z']].join('|');
/** Le « miroir » de ce qu'on voit : faces gauche et droite échangées (impossible par rotation). */
export const swapLR = s => ({ ...s, '+x': s['+y'], '+y': s['+x'] });

const T = M => [0, 1, 2].map(i => [0, 1, 2].map(j => M[j][i])); // transposée = rotation inverse
const VIS = ['+x', '+y', '+z'];

/**
 * Ce que peut déduire le joueur, qui ne voit que 3 faces à chaque étape.
 * Pour chaque quart de tour Q, on reconstitue les faces du cube de départ
 * (étape k : la face g montre le symbole de la face Q^-k·g du départ).
 * Si c'est contradictoire, Q est éliminé. Sinon, on prédit les faces visibles
 * de l'étape 4 (ou null si une face n'a jamais été vue).
 * Renvoie la liste des prédictions des Q compatibles.
 */
export function predictions(steps) {
  const out = [];
  for (const Q of QUARTERS) {
    const s0 = {}; let bad = false, Qk = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    steps.forEach(st => {
      for (const g of VIS) {
        const f = nameOf(apply(T(Qk), FACES[g]));
        if (s0[f] && s0[f] !== st[g]) bad = true;
        s0[f] = st[g];
      }
      Qk = mul(Q, Qk);
    });
    if (bad) continue;
    // Qk vaut maintenant Q³.
    out.push(VIS.map(g => s0[nameOf(apply(T(Qk), FACES[g]))] ?? null).join('|'));
  }
  return out;
}

export function genCubeSeq() {
  const syms = SYMBOLS.filter(s => s.sym4).map(s => s.id);
  for (;;) {
    const names = Object.keys(FACES), sh = shuffle(syms);
    const s0 = Object.fromEntries(names.map((f, i) => [f, sh[i]]));
    const M = QUARTERS[R(0, 5)];
    const st = [s0]; for (let i = 1; i <= 3; i++) st.push(turn(M, st[i - 1]));
    // Unicité : avec seulement ce qui est visible, une seule 4e étape doit être possible.
    const pr = predictions(st.slice(0, 3));
    if (new Set(pr).size !== 1 || pr[0] !== vis(st[3])) continue;
    // Pièges : le miroir de la bonne réponse, et d'autres orientations du même cube.
    const good = vis(st[3]), cands = [swapLR(st[3]), ...shuffle(ROTS).map(G => turn(G, st[2]))];
    const opts = [st[3]], seen = new Set([good]);
    for (const c of cands) { if (opts.length === 4) break; const v = vis(c); if (!seen.has(v)) { seen.add(v); opts.push(c); } }
    const order = shuffle([0, 1, 2, 3]);
    return { steps: st.slice(0, 3), options: order.map(i => opts[i]), answer: order.indexOf(0) };
  }
}
