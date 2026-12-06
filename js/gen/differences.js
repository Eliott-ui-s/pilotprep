// Différences : deux schémas d'hélicoptère vus de profil. Combien de différences ?
// Chaque schéma est décrit par une liste de « caractéristiques » ; le second
// schéma est une copie du premier où l'on change de 0 à 3 caractéristiques.
import { R, pick, shuffle } from '../core/random.js';

export const FEATURES = {
  fenetres: { name: 'nombre de hublots', values: [1, 2, 3] },
  porte: { name: 'porte', values: [true, false] },
  train: { name: 'train (patins ou roues)', values: ['patins', 'roues'] },
  anticouple: { name: 'rotor de queue (classique ou caréné)', values: ['classique', 'carene'] },
  antenne: { name: 'antenne sur le toit', values: [true, false] },
  bande: { name: 'bande sur le fuselage', values: [true, false] },
  phare: { name: 'phare sous le nez', values: [true, false] },
  echappement: { name: 'pot d\'échappement', values: [true, false] },
  pales: { name: 'nombre de pales visibles', values: [2, 3] },
  derive: { name: 'taille de la dérive', values: ['petite', 'grande'] },
  code: { name: 'immatriculation', values: ['FA', 'FR', 'FX', 'AF', 'RF'] },
};
const KEYS = Object.keys(FEATURES);

export function genDiff(maxDiff = 3) {
  const a = Object.fromEntries(KEYS.map(k => [k, pick(FEATURES[k].values)]));
  const k = R(0, maxDiff), changed = shuffle(KEYS).slice(0, k);
  const b = { ...a };
  for (const key of changed) b[key] = pick(FEATURES[key].values.filter(v => v !== a[key]));
  return { a, b, answer: k, changed };
}
export const countDiff = (a, b) => KEYS.filter(k => a[k] !== b[k]).length;

/** Schéma SVG de profil (nez à droite). */
export function diffSVG(p, width = 300) {
  const ink = 'var(--f-edge)', body = 'var(--f-top)', glass = 'var(--sky)';
  const s = [];
  // Rotor principal : un trait, et des « pales » marquées par des pointes.
  s.push(`<line x1="20" y1="22" x2="230" y2="22" stroke="${ink}" stroke-width="3"/>`);
  const tips = p.pales === 2 ? [20, 230] : [20, 125, 230];
  tips.forEach(x => s.push(`<circle cx="${x}" cy="22" r="3.5" fill="${ink}"/>`));
  s.push(`<rect x="120" y="22" width="10" height="16" fill="${ink}"/>`);
  if (p.antenne) s.push(`<line x1="95" y1="44" x2="88" y2="28" stroke="${ink}" stroke-width="2.5"/>`);
  // Poutre de queue et dérive.
  s.push(`<path d="M70 52 L18 58 L18 66 L70 70Z" fill="${body}" stroke="${ink}" stroke-width="2"/>`);
  s.push(p.derive === 'grande' ? `<path d="M30 60 L10 26 L22 26 L38 58Z" fill="${body}" stroke="${ink}" stroke-width="2"/>`
    : `<path d="M28 60 L16 40 L26 40 L36 59Z" fill="${body}" stroke="${ink}" stroke-width="2"/>`);
  s.push(p.anticouple === 'classique' ? `<circle cx="14" cy="56" r="11" fill="none" stroke="${ink}" stroke-width="2"/><line x1="3" y1="56" x2="25" y2="56" stroke="${ink}" stroke-width="2"/>`
    : `<circle cx="22" cy="62" r="6" fill="${ink}"/>`);
  s.push(`<text x="40" y="66" font-size="9" font-weight="700" fill="${ink}" font-family="Barlow, sans-serif">${p.code}</text>`);
  // Cabine.
  s.push(`<path d="M66 44 Q70 38 90 38 L190 38 Q232 42 236 70 Q234 88 205 90 L80 90 Q64 88 64 70Z" fill="${body}" stroke="${ink}" stroke-width="2.4"/>`);
  s.push(`<path d="M196 42 Q226 46 230 68 L198 68Z" fill="${glass}" stroke="${ink}" stroke-width="1.5"/>`);
  for (let i = 0; i < p.fenetres; i++) s.push(`<rect x="${168 - i * 26}" y="48" width="18" height="14" rx="3" fill="${glass}" stroke="${ink}" stroke-width="1.5"/>`);
  if (p.porte) s.push(`<rect x="100" y="46" width="30" height="40" rx="2" fill="none" stroke="${ink}" stroke-width="1.6"/>`);
  if (p.bande) s.push(`<rect x="66" y="72" width="168" height="5" fill="var(--acc)"/>`);
  if (p.echappement) s.push(`<rect x="78" y="32" width="14" height="7" rx="2" fill="${ink}"/>`);
  if (p.phare) s.push(`<circle cx="214" cy="92" r="4" fill="#ffb000" stroke="${ink}" stroke-width="1.2"/>`);
  // Train.
  if (p.train === 'patins') s.push(`<path d="M90 90 L86 104 M180 90 L184 104 M70 104 L206 104 Q214 104 216 98" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`);
  else s.push(`<line x1="100" y1="90" x2="100" y2="100" stroke="${ink}" stroke-width="3"/><line x1="195" y1="90" x2="195" y2="100" stroke="${ink}" stroke-width="3"/><circle cx="100" cy="104" r="6" fill="${ink}"/><circle cx="195" cy="104" r="6" fill="${ink}"/>`);
  return `<svg viewBox="0 10 245 104" width="${width}" role="img" aria-label="Schéma d'hélicoptère">${s.join('')}</svg>`;
}
