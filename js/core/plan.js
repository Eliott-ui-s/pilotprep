// Choix des modules de la « séance du jour » : on prend ceux où le taux de
// réussite récent est le plus bas. Fonctions pures (sans DOM) → testables avec Node.

/** Taux de réussite moyen des `last` dernières séances d'un module, ou null si jamais fait. */
export function moduleRate(hist, id, last = 5) {
  const es = hist.filter(e => e.m === id).slice(-last);
  if (!es.length) return null;
  return es.reduce((s, e) => s + (e.rate || 0), 0) / es.length;
}

/**
 * Renvoie k modules triés du plus faible au plus fort.
 * Un module jamais essayé passe en premier (taux considéré comme -1).
 * À égalité, l'ordre est tiré au hasard (rnd) pour varier les séances.
 */
export function chooseDaily(mods, hist, k = 3, rnd = Math.random) {
  return mods
    .map(m => ({ m, r: moduleRate(hist, m.id), t: rnd() }))
    .sort((a, b) => ((a.r ?? -1) - (b.r ?? -1)) || (a.t - b.t))
    .slice(0, k);
}
