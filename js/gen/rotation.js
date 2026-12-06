// Rotation mentale : une forme de 4 à 6 cubes et 4 propositions.
// Une seule est la même forme tournée ; les autres sont son miroir
// (impossible à obtenir en tournant) ou une forme différente.
import { R, pick, shuffle } from '../core/random.js';
import { ROTS, grow, mutate, mirror, canon, rotate, key, visibleCount } from './space.js';

/** Oriente la forme au hasard, en évitant les vues où un cube est complètement caché. */
export function showable(cs, avoidKey = null) {
  for (let t = 0; t < 60; t++) {
    const r = rotate(pick(ROTS), cs);
    if (visibleCount(r) === r.length && key(r) !== avoidKey) return r;
  }
  return rotate(pick(ROTS), cs);
}

const flat = cs => [0, 1, 2].some(k => new Set(cs.map(c => c[k])).size === 1);

export function genRotation(n = R(4, 6)) {
  for (;;) {
    const shape = grow(n);
    // On veut une forme en vrai 3D et « chirale » (différente de son miroir),
    // sinon le miroir serait lui aussi une bonne réponse.
    if (flat(shape)) continue;
    const cS = canon(shape), cM = canon(mirror(shape));
    if (cS === cM) continue;
    const others = [], seen = new Set([cS, cM]);
    for (let g = 0; g < 100 && others.length < 2; g++) {
      const o = mutate(shape);
      if (!o) continue; // une forme plate est acceptée comme piège (sinon impossible avec 4 cubes)
      const c = canon(o);
      if (!seen.has(c)) { seen.add(c); others.push(o); }
    }
    if (others.length < 2) continue;
    const shown = showable(shape);
    const opts = shuffle([
      { cubes: showable(shape, key(shown)), kind: 'bonne' },
      { cubes: showable(mirror(shape)), kind: 'miroir' },
      ...others.map(o => ({ cubes: showable(o), kind: 'autre' })),
    ]);
    return { shape: shown, options: opts, answer: opts.findIndex(o => o.kind === 'bonne') };
  }
}
