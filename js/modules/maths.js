// Module Maths « format SECMA » : 20 questions en 15 minutes, 16 calculs puis 4 problèmes.
import { genCalc } from '../gen/calc.js';
import { genProbleme } from '../gen/problemes.js';
import { pick } from '../core/random.js';

let nCalc = 16;

export default {
  id: 'maths', name: 'Maths : calculs et problèmes', phase: 'secma',
  desc: 'Format 20 questions en 15 min : 16 calculs, puis 4 problèmes.',
  intro: 'Format décrit pour la sélection à Tours : 16 calculs puis 4 problèmes (vitesse, carburant, horaires, conversions). Papier et crayon autorisés ici pour t\'aider sur les problèmes.',
  tips: [
    'Gère ton temps : 15 min pour 20 questions = 45 s par question. Si tu bloques plus d\'une minute, passe à la suivante.',
    'Pour une vitesse en km/h, pense « par minute » : 180 km/h = 3 km/min.',
    'Vérifie l\'ordre de grandeur de ta réponse avant de valider : un vol de 30 km ne dure pas 3 heures.',
    'Heures : convertis tout en minutes, additionne, puis reconvertis (95 min = 1 h 35).',
    'Milles nautiques → km : × 2 puis enlève environ 7 % (100 NM ≈ 185 km).',
  ],
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 20, sec: 900 }, short: { n: 10, sec: 450 },
  start(level, cfg) { nCalc = Math.round((cfg.n || 20) * 0.8); },
  next(level, i) {
    if (i < nCalc) {
      const q = genCalc(pick(['2', '3', '3']));
      return { kind: 'num', html: `<p class="kicker">Calcul</p><div class="big">${q.text}</div>`, answer: q.answer };
    }
    const p = genProbleme();
    return {
      kind: p.kind || 'num', inputmode: p.inputmode, placeholder: p.placeholder, answer: p.answer, tol: p.tol, tolAbs: p.tolAbs,
      reveal: p.reveal, explain: p.explain, html: `<p class="kicker">Problème</p><p class="prob">${p.text}</p>`,
    };
  },
};
