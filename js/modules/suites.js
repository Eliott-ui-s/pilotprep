// Module Suites logiques : trouver le terme suivant, puis lire la règle.
import { genSuite } from '../gen/suites.js';

export default {
  id: 'suites', name: 'Suites logiques', phase: 'cso',
  tips: [
    "Calcule d'abord les écarts entre termes. S'ils sont égaux : suite arithmétique. Sinon, regarde les écarts des écarts.",
    "Si les nombres grandissent très vite, cherche une multiplication (×2, ×3) plutôt qu'une addition.",
    "Si la suite monte puis descend, c'est souvent deux suites mélangées : regarde un terme sur deux.",
    "Pense aux carrés (1, 4, 9, 16, 25…) et à Fibonacci (chaque terme = somme des deux précédents)."
  ],
  desc: 'Trouver le nombre suivant d\'une suite.',
  intro: 'Série de 10 suites. Après chaque réponse, la règle est expliquée.',
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  explainAlways: true,
  cfg: { n: 10 }, short: { n: 8 },
  next() {
    const s = genSuite();
    return { kind: 'num', inputmode: 'numeric', html: `<div class="big">${s.t.join(' · ')} · ?</div>`, answer: s.n, explain: s.x };
  },
};
