// Module Suites logiques : trouver le terme suivant, puis lire la règle.
import { genSuite } from '../gen/suites.js';

export default {
  id: 'suites', name: 'Suites logiques',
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
