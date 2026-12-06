// Module Comptage de cubes.
import { genStack, SIZES } from '../gen/comptage.js';
import { isoSVG } from '../gen/space.js';

/** Vue de dessus : chaque case du sol porte la hauteur de sa colonne. */
function topView(s) {
  return isoSVG([], {
    floor: s.floor, width: 260, label: 'Vue de dessus avec la hauteur de chaque colonne',
    overlay: P => s.floor.map(([x, y]) => {
      const n = s.h[x][y]; if (!n) return '';
      const [cx, cy] = P(x + .5, y + .5, 0);
      return `<text x="${cx.toFixed(3)}" y="${cy.toFixed(3)}" font-size=".42" font-weight="600" text-anchor="middle" dominant-baseline="central" fill="var(--ink)">${n}</text>`;
    }).join(''),
  });
}

export default {
  id: 'comptage', name: 'Comptage de cubes', phase: 'cso',
  tips: [
    "Compte colonne par colonne, de l'arrière vers l'avant, en partant du sol.",
    "Un cube visible en hauteur repose forcément sur d'autres cubes : ajoute ceux du dessous.",
    "Écris (dans ta tête) la hauteur de chaque colonne, puis additionne : c'est exactement la vue de dessus."
  ],
  desc: 'Compter les cubes d\'un empilement, y compris ceux qu\'on ne voit pas.',
  intro: 'Combien de cubes ? Règles : les cubes reposent sur le sol ou sur d\'autres cubes, et une colonne n\'est jamais plus haute que celle placée juste derrière elle. Les cubes cachés se déduisent donc toujours. 10 empilements en 4 minutes.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  levels: Object.keys(SIZES).map(id => ({ id, name: ['Facile', 'Moyen', 'Difficile'][id - 1] })), defLevel: 1,
  cfg: { n: 10, sec: 240 }, short: { n: 6, sec: 150 },
  next(level) {
    const s = genStack(level);
    return {
      kind: 'num', inputmode: 'numeric', answer: s.answer,
      html: `<div class="stemfig">${isoSVG(s.cubes, { floor: s.floor, width: 240, label: 'Empilement de cubes' })}</div>`,
      after: `<div class="topv"><p class="sub" style="margin:0">Vue de dessus (hauteur de chaque colonne) — total ${s.h.flat().filter(Boolean).join(' + ')} = ${s.answer}</p>${topView(s)}</div>`,
    };
  },
};
