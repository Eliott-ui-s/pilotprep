// Module Codage : traduire des symboles en chiffres grâce au tableau.
import { genTable, genCode } from '../gen/codage.js';
import { symSVG } from '../core/symbols.js';

let table = genTable();

export default {
  id: 'codage', name: 'Codage', phase: 'cso',
  tips: [
    "Ne relis pas tout le tableau à chaque symbole : au bout de quelques questions, tu en connais déjà la moitié par cœur.",
    "Tape les chiffres au fur et à mesure, sans attendre d'avoir tout décodé dans ta tête.",
    "Garde le même rythme du début à la fin : la régularité rapporte plus que des pointes de vitesse."
  ],
  desc: 'Traduire des symboles en chiffres avec un tableau.',
  intro: 'Un nouveau tableau symboles → chiffres est tiré à chaque partie. Tape les chiffres de la suite affichée (par exemple 47129), le plus vite possible pendant 90 secondes.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { sec: 90 }, short: { sec: 90 },
  start() { table = genTable(); },
  next() {
    const q = genCode(table);
    return {
      kind: 'text', inputmode: 'numeric', answer: q.answer,
      html: `<div class="codetab">${table.map(x => `<div>${symSVG(x.s, 26)}<b>${x.d}</b></div>`).join('')}</div>
             <div class="codeseq">${q.seq.map(s => symSVG(s, 44)).join('')}</div>`,
    };
  },
};
