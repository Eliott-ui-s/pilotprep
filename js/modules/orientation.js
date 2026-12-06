// Module Orientation : lire l'horizon artificiel et le cap, retrouver l'hélicoptère.
import { genOrientation, heliSVG, horizonSVG, compassSVG, CAP_NAMES } from '../gen/orientation.js';

const describe = p => `cap ${CAP_NAMES[p.cap]}, ${p.assiette > 0 ? 'nez haut' : p.assiette < 0 ? 'nez bas' : 'assiette nulle'}, ${p.incl > 0 ? 'penché à droite' : p.incl < 0 ? 'penché à gauche' : 'ailes à plat'}`;

export default {
  id: 'orientation', name: 'Orientation (instruments)', phase: 'secma',
  desc: 'Lire un horizon artificiel et un cap, retrouver l\'appareil.',
  intro: 'À gauche, l\'horizon artificiel (assiette et inclinaison) ; à droite, le cap. Trouve l\'hélicoptère qui vole dans cette position. Tu es placé au sud et tu regardes vers le nord : un appareil au cap nord te montre sa queue, au cap est son nez part vers la droite. 15 questions en 5 minutes.',
  tips: [
    'Procède dans l\'ordre : d\'abord le cap (élimine 2 dessins sur 4), puis l\'inclinaison, puis l\'assiette.',
    'Horizon artificiel : si la ligne d\'horizon penche vers la gauche (plus basse à gauche), l\'appareil est incliné à droite.',
    'Si on voit plus de ciel (bleu) que de terre, le nez est en haut.',
    'Le conservateur de cap affiche le cap actuel en haut, sous le repère : la rose tourne, pas l\'avion.',
    'Repère le pare-brise bleu : il indique où est le nez sur les dessins.',
  ],
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 15, sec: 300 }, short: { n: 8, sec: 160 },
  next() {
    const q = genOrientation();
    return {
      kind: 'choice', answer: q.answer, reveal: 'n° ' + (q.answer + 1),
      html: `<div class="instr">${horizonSVG(q.pos)}${compassSVG(q.pos)}</div><p class="sub" style="margin:4px 0 0">Quel appareil vole dans cette position ?</p>`,
      choices: q.options.map((o, i) => heliSVG(o, 150, 'Proposition ' + (i + 1))),
      explain: 'Position : ' + describe(q.pos) + '.',
    };
  },
};
