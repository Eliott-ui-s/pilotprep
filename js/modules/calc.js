// Module Calcul mental : affiche une opération, on tape le résultat.
import { genCalc, LEVELS } from '../gen/calc.js';

const fmtNum = x => x.toLocaleString('fr-FR');

export default {
  id: 'calc', name: 'Calcul mental', phase: 'cso',
  tips: [
    "Apprends par cœur les tables jusqu'à 12 × 12 et les carrés jusqu'à 20² : c'est du temps gagné à chaque question.",
    "Pour additionner, fais les dizaines puis les unités : 47 + 38 = 77 + 8 = 85.",
    "Pour multiplier par 5, multiplie par 10 puis divise par 2 : 46 × 5 = 460 ÷ 2 = 230.",
    "10 % = diviser par 10 ; 5 % = la moitié de 10 % ; 25 % = un quart.",
    "Précision d'abord : une erreur coûte plus cher qu'une seconde de réflexion."
  ],
  desc: 'Opérations, pourcentages, fractions et estimation.',
  intro: 'Réponds au plus grand nombre de calculs en 60 secondes (Entrée pour valider). Débutant : tables et petits nombres. Moyen : ajoute % et fractions simples. Difficile : plus grands nombres. Estimation : réponse acceptée à 10 % près. Vise la précision d\'abord, la vitesse ensuite.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  levels: LEVELS, defLevel: 1,
  cfg: { sec: 60 }, short: { sec: 120 },
  next(level) {
    const q = genCalc(level);
    return {
      kind: 'num', html: `<div class="big">${q.text}${q.tol ? ' ≈ ?' : ''}</div>${q.tol ? '<p class="sub" style="margin-top:-10px">Ordre de grandeur, à 10 % près</p>' : ''}`,
      answer: q.answer, tol: q.tol, reveal: q.tol ? '≈ ' + fmtNum(q.answer) : fmtNum(q.answer),
    };
  },
};
