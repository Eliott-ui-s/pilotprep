// Module Suite de cubes : trouver la 4e position d'un cube qui tourne.
import { genCubeSeq } from '../gen/cubeseq.js';
import { isoSVG } from '../gen/space.js';
import { byId } from '../core/symbols.js';

// Pour chaque face visible : son centre et deux vecteurs dans son plan.
// Le symbole (dessiné dans un carré de -10 à 10) est posé sur la face grâce à
// une transformation affine : point (u, v) → centre + k·u·e1 + k·v·e2, puis projeté.
const FACE_GEO = {
  '+z': { c: [.5, .5, 1], e1: [1, 0, 0], e2: [0, 1, 0] },
  '+x': { c: [1, .5, .5], e1: [0, 1, 0], e2: [0, 0, -1] },
  '+y': { c: [.5, 1, .5], e1: [1, 0, 0], e2: [0, 0, -1] },
};
const K = 0.03; // 20 unités du symbole → 0,6 côté de cube

function cubeSVG(state, width, label) {
  return isoSVG([[0, 0, 0]], {
    width, label,
    overlay: P => Object.entries(FACE_GEO).map(([f, g]) => {
      const [e, fy] = P(...g.c), [a, b] = P(...g.e1), [c, d] = P(...g.e2);
      const m = [a * K, b * K, c * K, d * K, e, fy].map(x => x.toFixed(4)).join(' ');
      return `<g transform="matrix(${m})" style="color:#12161b">${byId[state[f]].d}</g>`;
    }).join(''),
  });
}

export default {
  id: 'cubeseq', name: 'Suite de cubes', phase: 'cso',
  tips: [
    "Compare les étapes 1 et 2 : quelle face est passée où ? Tu connais alors le quart de tour.",
    "Une face qui reste en place (en haut, par exemple) indique l'axe de rotation.",
    "Méfie-toi des dessins où la gauche et la droite sont échangées : c'est un miroir, impossible en tournant."
  ],
  desc: 'Un cube tourne pas à pas : trouver la position suivante.',
  intro: 'À chaque étape, le cube fait le même quart de tour. Trouve la 4e position parmi les propositions. Méfie-toi des images en miroir. 12 questions en 5 minutes.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 12, sec: 300 }, short: { n: 6, sec: 150 },
  next() {
    const q = genCubeSeq();
    return {
      kind: 'choice', answer: q.answer, reveal: 'n° ' + (q.answer + 1),
      html: `<div class="seq">${q.steps.map((s, i) => `<figure>${cubeSVG(s, 92, 'Étape ' + (i + 1))}<figcaption>${i + 1}</figcaption></figure>`).join('<span class="arr">→</span>')}<span class="arr">→</span><figure class="qm">?</figure></div>`,
      choices: q.options.map((s, i) => cubeSVG(s, 92, 'Proposition ' + (i + 1))),
      explain: 'Repère d\'abord quel quart de tour fait passer de l\'étape 1 à l\'étape 2, puis applique-le à l\'étape 3.',
    };
  },
};
