// Symboles dessinés en SVG (et non en caractères Unicode, que l'iPhone
// remplace parfois par des émojis colorés). Repère : carré de -10 à 10.
// sym4 = le dessin est identique après un quart de tour : utile pour les faces
// de cube, où l'orientation du symbole n'est pas suivie.

export const SYMBOLS = [
  { id: 'disque', sym4: true, d: '<circle r="7" fill="currentColor"/>' },
  { id: 'anneau', sym4: true, d: '<circle r="6" fill="none" stroke="currentColor" stroke-width="3"/>' },
  { id: 'carre', sym4: true, d: '<rect x="-6.5" y="-6.5" width="13" height="13" fill="currentColor"/>' },
  { id: 'croix', sym4: true, d: '<path d="M-2.2-8h4.4v5.8H8v4.4H2.2V8h-4.4V2.2H-8v-4.4h5.8z" fill="currentColor"/>' },
  { id: 'x', sym4: true, d: '<path d="M-6-6L6 6M6-6L-6 6" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>' },
  { id: 'losange', sym4: true, d: '<path d="M0-8L8 0 0 8-8 0z" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>' },
  { id: 'triangle', d: '<path d="M0-8L8 6H-8z" fill="currentColor"/>' },
  { id: 'etoile', d: '<path d="M0-8.5l2.5 5.3 5.6.6-4.2 3.9 1.2 5.6L0 4.1l-5.1 2.8 1.2-5.6-4.2-3.9 5.6-.6z" fill="currentColor"/>' },
  { id: 'lune', d: '<path d="M3-7.5A8 8 0 1 0 3 7.5 6 6 0 1 1 3-7.5z" fill="currentColor"/>' },
  { id: 'fleche', d: '<path d="M-7 0h11M0-5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
  { id: 'demi', d: '<path d="M-7 1a7 7 0 0 0 14 0z" fill="currentColor"/><path d="M-7-1a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="2"/>' },
  { id: 'eclair', d: '<path d="M2-8.5L-5 1h4.5L-2 8.5 5-1H.5z" fill="currentColor"/>' },
  { id: 'coeur', d: '<path d="M0 7.5S-8 2.5-8-2.5A4 4 0 0 1 0-4a4 4 0 0 1 8 1.5C8 2.5 0 7.5 0 7.5z" fill="currentColor"/>' },
  { id: 'hexa', d: '<path d="M0-8l7 4v8l-7 4-7-4v-8z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>' },
];
export const byId = Object.fromEntries(SYMBOLS.map(s => [s.id, s]));

/** Un symbole en SVG autonome, de taille `size` pixels. */
export const symSVG = (id, size = 32) =>
  `<svg viewBox="-10 -10 20 20" width="${size}" height="${size}" aria-hidden="true">${byId[id].d}</svg>`;
