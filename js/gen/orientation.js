// Orientation : lire un horizon artificiel et un cap, puis retrouver l'hélicoptère
// qui vole dans cette position, vu par un observateur placé au sud et qui regarde
// vers le nord, un peu au-dessus. Rotations d'angles quelconques : voir APPRENDRE.md § 17.
import { pick, shuffle } from '../core/random.js';

const rad = d => d * Math.PI / 180;
const cos = d => Math.cos(rad(d)), sin = d => Math.sin(rad(d));
const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const apply = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

// Rotations élémentaires d'angle a (en degrés) autour des axes x, y, z.
export const Rx = a => [[1, 0, 0], [0, cos(a), -sin(a)], [0, sin(a), cos(a)]];
export const Ry = a => [[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]];
export const Rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];

/**
 * Repère de l'appareil : x vers la droite, y vers l'avant (le nez), z vers le haut.
 * Repère du monde : x vers l'est, y vers le nord, z vers le haut.
 * On applique d'abord l'inclinaison (roulis, autour de l'axe avant), puis l'assiette
 * (tangage, autour de l'axe droite), puis le cap (lacet, autour de la verticale).
 * cap en degrés (0 = nord, 90 = est), assiette > 0 = nez haut, inclinaison > 0 = penché à droite.
 */
export const attitude = ({ cap, assiette, incl }) => mul(Rz(-cap), mul(Rx(assiette), Ry(incl)));
export const toWorld = (p, pos) => apply(attitude(pos), p);

export const CAPS = [0, 45, 90, 135, 180, 225, 270, 315];
export const CAP_NAMES = { 0: 'nord', 45: 'nord-est', 90: 'est', 135: 'sud-est', 180: 'sud', 225: 'sud-ouest', 270: 'ouest', 315: 'nord-ouest' };
export const ASSIETTES = [-15, 0, 15];
export const INCLS = [-30, 0, 30];
const same = (a, b) => a.cap === b.cap && a.assiette === b.assiette && a.incl === b.incl;

/** Une question : la position lue sur les instruments et 4 dessins dont un seul correspond. */
export function genOrientation() {
  const good = { cap: pick(CAPS), assiette: pick(ASSIETTES), incl: pick(INCLS) };
  // Pièges : une seule chose change (cap opposé ou voisin, assiette ou inclinaison inversée).
  const cands = shuffle([
    { ...good, cap: (good.cap + 180) % 360 },
    { ...good, cap: (good.cap + 90) % 360 },
    { ...good, cap: (good.cap + 270) % 360 },
    { ...good, assiette: good.assiette ? -good.assiette : pick([-15, 15]) },
    { ...good, incl: good.incl ? -good.incl : pick([-30, 30]) },
  ]);
  const opts = [good];
  for (const c of cands) if (opts.length < 4 && !opts.some(o => same(o, c))) opts.push(c);
  const order = shuffle([0, 1, 2, 3]);
  return { pos: good, options: order.map(i => opts[i]), answer: order.indexOf(0) };
}

/* ---------- Modèle 3D simplifié d'hélicoptère ---------- */
// Coupes du fuselage (de l'avant vers l'arrière) : [y, demi-largeur, demi-hauteur, z du centre].
const SECTIONS = [[2.3, .25, .3, .25], [1.5, .6, .62, .45], [-.9, .62, .66, .5], [-1.7, .22, .28, .75]];
const ring = ([y, w, h, z]) => [[-w, y, z - h], [w, y, z - h], [w, y, z + h], [-w, y, z + h]];

function heliFaces() {
  const F = [], S = SECTIONS.map(ring);
  // Côtés du fuselage entre deux coupes ; la première tranche (cabine) est vitrée.
  for (let s = 0; s < S.length - 1; s++) for (let k = 0; k < 4; k++) {
    const a = S[s], b = S[s + 1], k2 = (k + 1) % 4;
    F.push({ pts: [a[k], a[k2], b[k2], b[k]], kind: s === 0 && k !== 0 ? 'vitre' : 'corps' });
  }
  F.push({ pts: S[0].slice().reverse(), kind: 'vitre' });   // pare-brise (nez)
  F.push({ pts: S[S.length - 1], kind: 'corps' });           // arrière de la cabine
  // Poutre de queue : boîte fine jusqu'à l'empennage.
  const boom = (y) => [[-.12, y, .65], [.12, y, .65], [.12, y, .88], [-.12, y, .88]];
  const b0 = boom(-1.7), b1 = boom(-5);
  for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; F.push({ pts: [b0[k], b0[k2], b1[k2], b1[k]], kind: 'corps' }); }
  // Dérive (verticale) et rotor de queue (disque côté droit).
  F.push({ pts: [[0, -4.6, .75], [0, -5.35, .75], [0, -5.55, 2.0], [0, -5.1, 2.0]], kind: 'derive' });
  const tr = []; for (let a = 0; a < 360; a += 30) tr.push([.18, -5.2 + .55 * cos(a), 1.35 + .55 * sin(a)]);
  F.push({ pts: tr, kind: 'rotorq' });
  // Patins.
  for (const x of [-.75, .75]) F.push({ pts: [[x, 1.8, -.45], [x, -1.6, -.45], [x, -1.6, -.35], [x, 1.9, -.3]], kind: 'patin' });
  // Rotor principal : disque (vu comme une ellipse quand il penche).
  const rot = []; for (let a = 0; a < 360; a += 15) rot.push([4.6 * cos(a), 4.6 * sin(a), 1.55]);
  F.push({ pts: rot, kind: 'rotor' });
  F.push({ pts: [[-.08, .1, 1.15], [.08, .1, 1.15], [.08, .1, 1.55], [-.08, .1, 1.55]], kind: 'mat' });
  return F;
}
const FACES = heliFaces();

// Caméra : au sud, regarde vers le nord, surélevée de 22°.
const EL = 22;
export const camera = ([x, y, z]) => ({ sx: x, sy: -(y * sin(EL) + z * cos(EL)), depth: y * cos(EL) - z * sin(EL) });

const FILL = { corps: 'var(--f-right)', vitre: 'var(--sky)', derive: 'var(--f-left)', rotorq: 'var(--f-top)', patin: 'var(--f-edge)', rotor: 'var(--mute)', mat: 'var(--f-edge)' };

/** Dessin SVG de l'hélicoptère dans une position donnée (algorithme du peintre). */
export function heliSVG(pos, width = 150, label = '') {
  const M = attitude(pos);
  const polys = FACES.map(f => {
    const P = f.pts.map(p => camera(apply(M, p)));
    return { kind: f.kind, P, d: P.reduce((s, p) => s + p.depth, 0) / P.length };
  }).sort((a, b) => b.d - a.d); // du plus loin au plus proche
  const S = 6.2; // demi-taille du cadre
  return `<svg viewBox="${-S} ${-S} ${2 * S} ${2 * S}" width="${width}" height="${width}" role="img" aria-label="${label}">
    <line x1="${-S}" y1="${S - .4}" x2="${S}" y2="${S - .4}" stroke="var(--line)" stroke-width=".06"/>
    ${polys.map(p => `<polygon points="${p.P.map(q => q.sx.toFixed(2) + ',' + q.sy.toFixed(2)).join(' ')}" fill="${FILL[p.kind]}" ${p.kind === 'rotor' ? 'fill-opacity=".28"' : ''} stroke="var(--f-edge)" stroke-width=".05" stroke-linejoin="round"/>`).join('')}
  </svg>`;
}

/** Horizon artificiel : la ligne d'horizon tourne en sens inverse de l'inclinaison et descend quand le nez monte. */
export function horizonSVG({ assiette, incl }, size = 140) {
  const dy = assiette * 1.6; // 1,6 unité par degré d'assiette
  return `<svg viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="Horizon artificiel">
    <defs><clipPath id="hz"><circle r="44"/></clipPath></defs>
    <g clip-path="url(#hz)"><g transform="rotate(${-incl}) translate(0 ${dy})">
      <rect x="-120" y="-120" width="240" height="120" fill="#4a8fd8"/><rect x="-120" y="0" width="240" height="120" fill="#8a5a33"/>
      <line x1="-120" x2="120" y1="0" y2="0" stroke="#fff" stroke-width="1.6"/>
      ${[-20, -10, 10, 20].map(p => `<line x1="-${p % 20 ? 7 : 12}" x2="${p % 20 ? 7 : 12}" y1="${-p * 1.6}" y2="${-p * 1.6}" stroke="#fff" stroke-width="1"/>`).join('')}
    </g></g>
    <circle r="44" fill="none" stroke="var(--ink)" stroke-width="3"/>
    <path d="M-26 0h14l4 5 4-5h14" fill="none" stroke="#ffb000" stroke-width="3.2" stroke-linejoin="round"/><circle r="2" fill="#ffb000"/>
  </svg>`;
}

/** Conservateur de cap : la rose tourne, le cap actuel est en haut sous l'index. */
export function compassSVG({ cap }, size = 140) {
  const L = [['N', 0], ['E', 90], ['S', 180], ['O', 270]];
  const ticks = []; for (let a = 0; a < 360; a += 15) ticks.push(a);
  return `<svg viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="Cap">
    <circle r="46" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
    <g transform="rotate(${-cap})">
      ${ticks.map(a => `<line x1="0" y1="-42" x2="0" y2="${a % 45 ? -38 : -35}" stroke="var(--ink)" stroke-width="${a % 45 ? 1 : 2}" transform="rotate(${a})"/>`).join('')}
      ${L.map(([t, a]) => `<text x="${(29 * sin(a)).toFixed(1)}" y="${(-29 * cos(a)).toFixed(1)}" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${t === 'N' ? 'var(--acc)' : 'var(--ink)'}" transform="rotate(${a} ${(29 * sin(a)).toFixed(1)} ${(-29 * cos(a)).toFixed(1)})">${t}</text>`).join('')}
    </g>
    <path d="M0-49v12" stroke="#ffb000" stroke-width="3.5"/>
    <path d="M0-12v24M-12 2h24M-5 12h10" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}
