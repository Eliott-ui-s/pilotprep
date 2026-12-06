// Module Calcul mental : affiche une opération, on tape le résultat.
import { genCalc } from '../gen/calc.js';

export default {
  id: 'calc', name: 'Calcul mental',
  desc: 'Les quatre opérations, le plus vite possible.',
  intro: 'Réponds au plus grand nombre de calculs en 60 secondes. Entrée pour valider. Vise la précision d\'abord, la vitesse ensuite.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { sec: 60 }, short: { sec: 120 },
  next() {
    const q = genCalc();
    return { kind: 'num', html: `<div class="big">${q.text}</div>`, answer: q.answer };
  },
};
