// Module Différences : comparer deux schémas d'hélicoptère.
import { genDiff, diffSVG, FEATURES } from '../gen/differences.js';

export default {
  id: 'differences', name: 'Différences', phase: 'secma',
  desc: 'Comparer deux schémas d\'hélicoptère et compter les différences.',
  intro: 'Compte les différences entre les deux schémas (de 0 à 3). Format décrit pour la sélection : 13 questions en 10 minutes.',
  tips: [
    'Balaye toujours dans le même ordre : rotor, toit, cabine, hublots, train, poutre, queue, inscription.',
    'Compare zone par zone en faisant des allers-retours rapides entre les deux dessins, pas le dessin entier d\'un coup.',
    'Les petits détails (une inscription, un phare) comptent autant que les gros.',
    '« 0 différence » est une réponse possible : ne l\'exclus pas par réflexe.',
  ],
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 13, sec: 600 }, short: { n: 7, sec: 320 },
  next() {
    const d = genDiff();
    return {
      kind: 'choice', cols: 4, textChoices: true, answer: d.answer, reveal: String(d.answer),
      html: `<div class="diffs">${diffSVG(d.a)}${diffSVG(d.b)}</div><p class="sub" style="margin:4px 0 0">Combien de différences ?</p>`,
      choices: [0, 1, 2, 3].map(n => `<span class="ctext">${n}</span>`),
      explain: d.answer ? 'Différences : ' + d.changed.map(k => FEATURES[k].name).join(', ') + '.' : 'Les deux schémas étaient identiques.',
    };
  },
};
