// Générateur de calcul mental, par niveau.
// Chaque question renvoie { text, answer, expr, tol? } :
//   expr = la même opération écrite en JavaScript (sert aux tests pour recalculer) ;
//   tol  = tolérance relative pour l'estimation (0,1 = « à 10 % près »).
import { R, pick } from '../core/random.js';

export const LEVELS = [
  { id: '1', name: 'Débutant' },
  { id: '2', name: 'Moyen' },
  { id: '3', name: 'Difficile' },
  { id: 'est', name: 'Estimation' },
];

const op = (a, sym, b, answer, js = sym) => ({ text: `${a} ${sym} ${b}`, answer, expr: `${a}${js}${b}` });
const add = (a, b) => op(a, '+', b, a + b);
const sub = (a, b) => op(a, '−', b, a - b, '-');
const mul = (a, b) => op(a, '×', b, a * b, '*');
// Division qui tombe juste : on choisit d'abord le quotient q, puis le dividende = b × q.
const div = (b, q) => op(b * q, '÷', b, q, '/');
const nb = n => n.toLocaleString('fr-FR');

// « p % de N » : N multiple de 20 pour que le résultat soit entier quel que soit p.
function pct(ps) {
  const p = pick(ps), N = 20 * R(1, 30);
  return { text: `${p} % de ${N}`, answer: p * N / 100, expr: `${p}*${N}/100` };
}
// « a/b de N » : N multiple de b, donc résultat entier.
function frac(bs) {
  const b = pick(bs), a = R(1, b - 1), N = b * R(2, 15);
  return { text: `${a}/${b} de ${N}`, answer: a * N / b, expr: `${a}*${N}/${b}` };
}

const GEN = {
  '1': () => pick([
    () => add(R(5, 50), R(5, 49)),
    () => { const a = R(10, 60); return sub(a, R(2, a - 1)); },
    () => mul(R(2, 10), R(2, 10)),
    () => div(R(2, 9), R(2, 10)),
  ])(),
  '2': () => pick([
    () => add(R(12, 99), R(12, 99)),
    () => { const a = R(30, 150); return sub(a, R(11, a - 1)); },
    () => mul(R(3, 19), R(3, 12)),
    () => div(R(3, 12), R(3, 15)),
    () => pct([10, 20, 25, 50, 75]),
    () => frac([2, 3, 4]),
  ])(),
  '3': () => pick([
    () => add(R(120, 899), R(120, 899)),
    () => { const a = R(300, 999); return sub(a, R(101, a - 11)); },
    () => mul(R(13, 49), R(3, 9)),
    () => div(R(6, 19), R(6, 25)),
    () => pct([5, 15, 30, 35, 40, 60, 65, 80, 90]),
    () => frac([5, 6, 8, 10, 12]),
  ])(),
  // Estimation : on accepte toute réponse à 10 % près du résultat exact.
  est: () => pick([
    () => { const a = R(110, 990), b = R(11, 99); return { text: `${a} × ${b}`, answer: a * b, expr: `${a}*${b}` }; },
    () => { const b = R(12, 89), a = R(1000, 9999); return { text: `${nb(a)} ÷ ${b}`, answer: Math.round(a / b * 10) / 10, expr: `${a}/${b}` }; },
    () => { const p = R(11, 89), N = R(120, 4800); return { text: `${p} % de ${nb(N)}`, answer: Math.round(p * N) / 100, expr: `${p}*${N}/100` }; },
    () => { const t = [R(150, 999), R(150, 999), R(150, 999), R(150, 999)]; return { text: t.join(' + '), answer: t.reduce((s, x) => s + x), expr: t.join('+') }; },
  ])(),
};

export function genCalc(level = '2') {
  const q = GEN[level]();
  if (level === 'est') q.tol = 0.1;
  return q;
}
