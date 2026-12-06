// Module Attention : compter une cible dans une grille de caractères proches.
import { genGrid, pickSize } from '../gen/attention.js';

export default {
  id: 'attention', name: 'Attention',
  desc: 'Compter une lettre cachée parmi des lettres presque identiques.',
  intro: 'Compte combien de fois la cible apparaît dans la grille. 8 grilles en 2 min 30. Balaye ligne par ligne, sans revenir en arrière.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  levels: [{ id: '1', name: 'Petite grille' }, { id: '2', name: 'Moyenne' }, { id: '3', name: 'Grande' }], defLevel: 1,
  cfg: { n: 8, sec: 150 }, short: { n: 5, sec: 100 },
  next(level) {
    const [r, c] = pickSize(level);
    const g = genGrid(r, c);
    return {
      kind: 'num', inputmode: 'numeric', answer: g.answer,
      html: `<p class="target">Cible : <span>${g.target}</span></p>
        <div class="grid" style="grid-template-columns:repeat(${g.cols},1fr)">${g.cells.map(x => `<span>${x}</span>`).join('')}</div>`,
    };
  },
};
