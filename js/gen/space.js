// Géométrie dans l'espace : vecteurs entiers, les 24 rotations du cube,
// polycubes, et rendu isométrique en SVG. Tout est « pur » (aucun accès à la
// page) : les mêmes fonctions servent à l'app et aux tests Node.
// Voir APPRENDRE.md, sections 10 à 13.
//
// Repère : x et y horizontaux, z vers le haut. Un cube (x, y, z) occupe la
// boîte [x ; x+1] × [y ; y+1] × [z ; z+1]. On regarde depuis la direction
// (1, 1, 1) : on voit donc les faces +x (à droite), +y (à gauche) et +z (dessus).

import { pick, random } from '../core/random.js';

/* ---------- Matrices de rotation ---------- */

/** Produit de deux matrices 3×3 : (A·B)[i][j] = Σ A[i][k]·B[k][j]. */
export const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
/** Image d'un vecteur par une matrice : M·v. */
export const apply = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const det = M =>
  M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);

// Quarts de tour (+90°) autour de chaque axe. Colonne j = image du j-ième vecteur de base.
export const RX = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
export const RY = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
export const RZ = [[0, -1, 0], [1, 0, 0], [0, 0, 1]];

/**
 * Les 24 rotations qui laissent un cube en place : on part de l'identité et on
 * compose avec RX, RY, RZ jusqu'à ce qu'on ne trouve plus rien de nouveau
 * (parcours en largeur). On obtient exactement 24 matrices (vérifié par les tests).
 */
export const ROTS = (() => {
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const seen = new Map([[String(I), I]]), queue = [I];
  while (queue.length) {
    const M = queue.shift();
    for (const G of [RX, RY, RZ]) {
      const P = mul(G, M), k = String(P);
      if (!seen.has(k)) { seen.set(k, P); queue.push(P); }
    }
  }
  return [...seen.values()];
})();

/* ---------- Polycubes ---------- */

export const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Translate la forme pour que ses plus petites coordonnées valent 0, puis trie les cubes. */
export function norm(cs) {
  const m = [0, 1, 2].map(k => Math.min(...cs.map(c => c[k])));
  return cs.map(c => [c[0] - m[0], c[1] - m[1], c[2] - m[2]])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}
/** Écriture texte d'une forme (même texte ⇔ mêmes cubes, à translation près). */
export const key = cs => norm(cs).map(c => c.join(',')).join(';');
export const rotate = (M, cs) => norm(cs.map(c => apply(M, c)));
/** Forme canonique : la plus petite écriture parmi les 24 orientations. Deux formes
 *  sont superposables par rotation ⇔ elles ont la même forme canonique. */
export const canon = cs => ROTS.map(M => key(cs.map(c => apply(M, c)))).sort()[0];
/** Image dans un miroir (symétrie par rapport au plan x = 0). */
export const mirror = cs => norm(cs.map(([x, y, z]) => [-x, y, z]));

export function connected(cs) {
  const set = new Set(cs.map(String)), seen = new Set([String(cs[0])]), st = [cs[0]];
  while (st.length) {
    const c = st.pop();
    for (const d of DIRS) { const k = String(add(c, d)); if (set.has(k) && !seen.has(k)) { seen.add(k); st.push(add(c, d)); } }
  }
  return seen.size === cs.length;
}

/** Polycube aléatoire de n cubes : on colle un cube à la fois sur une face libre. */
export function grow(n) {
  const cs = [[0, 0, 0]], has = new Set(['0,0,0']);
  while (cs.length < n) {
    const p = add(pick(cs), pick(DIRS)), k = String(p);
    if (!has.has(k)) { has.add(k); cs.push(p); }
  }
  return norm(cs);
}

/** Déplace un cube ailleurs (la forme reste d'un seul tenant) → une forme voisine mais différente. */
export function mutate(cs) {
  for (let t = 0; t < 100; t++) {
    const i = Math.floor(random() * cs.length), rest = cs.filter((_, k) => k !== i);
    if (!connected(rest)) continue;
    const p = add(pick(rest), pick(DIRS));
    if (rest.some(c => String(c) === String(p)) || String(p) === String(cs[i])) continue;
    return norm([...rest, p]);
  }
  return null;
}

/* ---------- Rendu isométrique ---------- */
// On projette parallèlement à (1, 1, 1). Un point (X, Y, Z) va sur (a, b) = (X − Z, Y − Z).
// Dans ce plan, les faces des cubes sont des losanges faits de deux triangles
// d'un réseau régulier. Chaque carré [i ; i+1] × [j ; j+1] est coupé par sa
// diagonale en un triangle « bas » (k = 0) et un triangle « haut » (k = 1).
// Peindre l'image = pour chaque triangle, garder la face du cube le plus proche
// de l'œil, c'est-à-dire de profondeur x + y + z la plus grande.

const C30 = Math.cos(Math.PI / 6);
/** Coordonnées écran d'un point du réseau (a, b). L'axe z monte, x part en bas à droite, y en bas à gauche. */
export const scr = (a, b) => [(a - b) * C30, (a + b) / 2];
/** Projection d'un point de l'espace. */
export const project = (X, Y, Z) => scr(X - Z, Y - Z);

/**
 * Renvoie la liste des triangles visibles : { i, j, k, o, f }
 *   o = numéro du cube (ou -1 - n° de case pour le sol), f = 'z' (dessus), 'x', 'y' ou 'sol'.
 */
export function raster(cubes, floor = []) {
  const tri = new Map();
  const put = (i, j, k, d, o, f) => {
    const id = i + ',' + j + ',' + k, t = tri.get(id);
    if (!t || d > t.d) tri.set(id, { i, j, k, d, o, f });
  };
  // Sol : dessus d'un cube imaginaire (x, y, -1), toujours derrière tout le reste.
  floor.forEach(([x, y], n) => { put(x, y, 0, -1e9, -1 - n, 'sol'); put(x, y, 1, -1e9, -1 - n, 'sol'); });
  cubes.forEach(([x, y, z], o) => {
    const i = x - z, j = y - z, d = x + y + z;
    put(i - 1, j - 1, 0, d, o, 'z'); put(i - 1, j - 1, 1, d, o, 'z'); // dessus
    put(i, j, 0, d, o, 'x'); put(i, j - 1, 1, d, o, 'x');             // face +x
    put(i, j, 1, d, o, 'y'); put(i - 1, j, 0, d, o, 'y');             // face +y
  });
  return [...tri.values()];
}
/** Sommets (dans le plan a, b) d'un triangle du réseau. */
export const triPts = ({ i, j, k }) => k === 0 ? [[i, j], [i + 1, j], [i + 1, j + 1]] : [[i, j], [i + 1, j + 1], [i, j + 1]];

/** Combien de cubes ont au moins un triangle visible. */
export const visibleCount = (cubes, floor) => new Set(raster(cubes, floor).filter(t => t.o >= 0).map(t => t.o)).size;

const FILL = { z: 'var(--f-top)', x: 'var(--f-right)', y: 'var(--f-left)', sol: 'var(--line)' };
const r2 = x => Math.round(x * 1000) / 1000;

/**
 * Dessin SVG (texte) d'un ensemble de cubes.
 * opts : floor (cases du sol), width (px), label (texte pour lecteurs d'écran), overlay(project) → SVG en plus.
 */
export function isoSVG(cubes, { floor = [], width = 160, label = '', overlay = null } = {}) {
  const tris = raster(cubes, floor);
  const paths = { sol: '', y: '', x: '', z: '' }, edges = new Map();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const t of tris) {
    const P = triPts(t).map(([a, b]) => scr(a, b));
    paths[t.f] += 'M' + P.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z';
    for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    // Arêtes : on note qui est de chaque côté de chaque segment.
    const V = triPts(t);
    for (let e = 0; e < 3; e++) {
      const A = V[e], B = V[(e + 1) % 3], id = [A, B].map(String).sort().join('|');
      const l = edges.get(id) || { A, B, own: [] };
      l.own.push(t.o + t.f); edges.set(id, l);
    }
  }
  let strong = '', thin = '';
  for (const { A, B, own } of edges.values()) {
    if (own.length === 2 && own[0] === own[1]) continue; // à l'intérieur d'une même face
    const seg = 'M' + scr(...A).map(r2).join(' ') + 'L' + scr(...B).map(r2).join(' ');
    if (own.every(o => o.endsWith('sol'))) thin += seg; else strong += seg;
  }
  const pad = 0.15, w = x1 - x0 + 2 * pad, h = y1 - y0 + 2 * pad;
  return `<svg viewBox="${r2(x0 - pad)} ${r2(y0 - pad)} ${r2(w)} ${r2(h)}" width="${width}" height="${Math.round(width * h / w)}" role="img" aria-label="${label}">` +
    Object.entries(paths).map(([f, d]) => d && `<path d="${d}" fill="${FILL[f]}" stroke="${FILL[f]}" stroke-width=".02"/>`).join('') +
    (thin && `<path d="${thin}" fill="none" stroke="var(--mute)" stroke-width=".02"/>`) +
    `<path d="${strong}" fill="none" stroke="var(--f-edge)" stroke-width=".045" stroke-linejoin="round" stroke-linecap="round"/>` +
    (overlay ? overlay(project) : '') + '</svg>';
}
