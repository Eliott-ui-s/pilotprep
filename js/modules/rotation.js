// Module Rotation mentale 3D.
import { genRotation } from '../gen/rotation.js';
import { isoSVG } from '../gen/space.js';

const KIND = { miroir: 'le miroir de la forme (on ne peut pas l\'obtenir en la tournant)', autre: 'une forme différente' };

export default {
  id: 'rotation', name: 'Rotation mentale', phase: 'cso',
  tips: [
    "Repère une partie remarquable de la forme (un coude, une branche isolée) et cherche-la dans chaque proposition.",
    "Élimine d'abord les formes qui n'ont pas le même nombre de cubes ou pas la même « silhouette ».",
    "Pour démasquer un miroir : suis le chemin des cubes (tout droit, à gauche, en haut…). Dans le miroir, un « à gauche » devient « à droite ».",
    "Ne tourne pas la forme d'un coup dans ta tête : fais-la tourner un quart de tour à la fois.",
    "Le format décrit est 25 questions en 7 minutes : environ 17 secondes par question. Ne reste pas bloqué."
  ],
  desc: 'Retrouver la même forme 3D, tournée, parmi des miroirs.',
  intro: 'Une forme de 4 à 6 cubes, puis 4 propositions : une seule est la même forme vue sous un autre angle. Attention aux miroirs ! 25 questions en 7 minutes. Touches 1 à 4 au clavier.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 25, sec: 420 }, short: { n: 10, sec: 180 },
  next() {
    const q = genRotation();
    const wrong = q.options.map((o, i) => o.kind === 'bonne' ? '' : `n° ${i + 1} : ${KIND[o.kind]}`).filter(Boolean).join(' ; ');
    return {
      kind: 'choice', answer: q.answer, reveal: 'n° ' + (q.answer + 1),
      html: `<div class="stemfig">${isoSVG(q.shape, { width: 180, label: 'Forme de départ' })}<p class="sub">Laquelle est la même forme, tournée ?</p></div>`,
      choices: q.options.map((o, i) => isoSVG(o.cubes, { width: 140, label: 'Proposition ' + (i + 1) })),
      explain: wrong + '.',
    };
  },
};
