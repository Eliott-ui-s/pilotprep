// Petit graphique en courbe (SVG), sans bibliothèque.
// Chaque séance est un point : abscisse = numéro de la séance, ordonnée = score.
// Fonction pure (renvoie du texte) → testable avec Node.

/**
 * Change d'échelle : envoie l'intervalle [a ; b] sur [c ; d] (fonction affine).
 * Si a = b (une seule valeur), on place tout au milieu.
 */
export const scale = (a, b, c, d) => x => a === b ? (c + d) / 2 : c + (x - a) * (d - c) / (b - a);

/** Graduations « rondes » entre min et max (1, 2 ou 5 × 10ⁿ). */
export function ticks(min, max, n = 4) {
  if (min === max) return [min];
  const raw = (max - min) / n, p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(k => k * p).find(s => s >= raw);
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

export function lineChart(values, { w = 320, h = 150, label = '', fmt = String } = {}) {
  const L = 36, Rr = 10, T = 10, B = 22;
  let lo = Math.min(...values), hi = Math.max(...values);
  if (hi - lo < 4) { const m = (lo + hi) / 2; lo = Math.floor(m - 2); hi = Math.ceil(m + 2); } // évite un zoom excessif
  const tk = ticks(lo, hi);
  lo = Math.min(lo, tk[0]); hi = Math.max(hi, tk[tk.length - 1]);
  const X = scale(0, values.length - 1, L, w - Rr), Y = scale(lo, hi, h - B, T);
  const pts = values.map((v, i) => [X(i), Y(v)].map(n => n.toFixed(1)));
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}">
  ${tk.map(t => `<line x1="${L}" x2="${w - Rr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="var(--line)"/>
  <text x="${L - 6}" y="${Y(t).toFixed(1)}" text-anchor="end" dominant-baseline="central" font-size="11" fill="var(--mute)">${fmt(t)}</text>`).join('')}
  <text x="${L}" y="${h - 4}" font-size="11" fill="var(--mute)">1</text>
  <text x="${w - Rr}" y="${h - 4}" font-size="11" fill="var(--mute)" text-anchor="end">${values.length}</text>
  ${values.length > 1 ? `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--sky)" stroke-width="2" stroke-linejoin="round"/>` : ''}
  ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === pts.length - 1 ? 4 : 2.5}" fill="${i === pts.length - 1 ? 'var(--acc)' : 'var(--sky)'}"/>`).join('')}
</svg>`;
}
