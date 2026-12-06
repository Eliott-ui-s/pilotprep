// Générateur de suites logiques. Chaque famille renvoie :
// { fam, t: les 5 termes affichés, n: le terme suivant, x: l'explication }.
import { R, pick, random } from '../core/random.js';

export const FAMILIES = {
  // u(n) = a + n·d : suite arithmétique.
  arith() {
    const a = R(2, 30), d = R(2, 12) * (random() < .3 ? -1 : 1);
    return { t: [0, 1, 2, 3, 4].map(i => a + i * d), n: a + 5 * d, x: `On ajoute ${d} à chaque fois.` };
  },
  // u(n) = a · r^n : suite géométrique.
  geo() {
    const a = R(1, 6), r = R(2, 3);
    return { t: [0, 1, 2, 3, 4].map(i => a * r ** i), n: a * r ** 5, x: `On multiplie par ${r} à chaque fois.` };
  },
  // Les écarts forment eux-mêmes une suite arithmétique (d, 2d, 3d…).
  ecart() {
    const a = R(1, 9), d = R(1, 4), t = [a];
    for (let i = 1; i < 5; i++) t.push(t[i - 1] + d * i);
    return { t, n: t[4] + d * 5, x: `L'écart augmente de ${d} à chaque pas (${d}, ${2 * d}, ${3 * d}…).` };
  },
  // Chaque terme = somme des deux précédents (comme Fibonacci).
  fibo() {
    const t = [R(1, 5), R(1, 6)];
    for (let i = 2; i < 6; i++) t.push(t[i - 1] + t[i - 2]);
    return { t: t.slice(0, 5), n: t[5], x: 'Chaque terme est la somme des deux précédents.' };
  },
  // Carrés consécutifs, éventuellement décalés de o.
  carres() {
    const k = R(0, 5), o = R(0, 3);
    const t = [1, 2, 3, 4, 5].map(i => (i + k) ** 2 + o);
    return { t, n: (6 + k) ** 2 + o, x: `Carrés de ${1 + k} à ${5 + k}${o ? `, plus ${o}` : ''} ; le suivant est ${6 + k}²${o ? ' + ' + o : ''}.` };
  },
  // Deux suites entrelacées : rangs pairs et rangs impairs.
  mix() {
    const a = R(1, 20), d1 = R(2, 9), b = R(30, 60), d2 = R(2, 6);
    return { t: [a, b, a + d1, b - d2, a + 2 * d1], n: b - 2 * d2, x: `Deux suites mélangées : une monte de ${d1}, l'autre descend de ${d2}.` };
  },
  // u(n+1) = 2·u(n) + 1.
  double1() {
    const t = [R(2, 5)];
    for (let i = 1; i < 5; i++) t.push(t[i - 1] * 2 + 1);
    return { t, n: t[4] * 2 + 1, x: 'On double puis on ajoute 1.' };
  },
};

export function genSuite(fam = pick(Object.keys(FAMILIES))) {
  return { fam, ...FAMILIES[fam]() };
}
