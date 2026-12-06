// Aléatoire : petites fonctions utilisées par tous les générateurs.
// Math.random() renvoie un nombre « au hasard » dans [0 ; 1[. On le transforme
// en entier, en élément de liste, etc. Voir APPRENDRE.md, section « Aléatoire ».

let rand = Math.random;

/** Remplace la source d'aléatoire (utile dans les tests pour rejouer les mêmes tirages). */
export function setRandom(f) { rand = f; }
export function random() { return rand(); }

/** Entier au hasard entre a et b inclus (chaque valeur a la même probabilité). */
export const R = (a, b) => a + Math.floor(rand() * (b - a + 1));

/** Un élément au hasard d'un tableau. */
export const pick = arr => arr[Math.floor(rand() * arr.length)];

/** Mélange de Fisher-Yates : chaque ordre possible a la même probabilité. */
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Générateur pseudo-aléatoire « à graine » (mulberry32) : même graine → mêmes nombres. */
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
