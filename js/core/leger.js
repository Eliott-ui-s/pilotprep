// Test navette « Luc Léger » : allers-retours de 20 m, au rythme de bips.
// La vitesse commence à v0 km/h et augmente de 0,5 km/h à chaque palier (≈ 1 minute).
// Fonction pure : calcule à quelles secondes sonnent les bips. Voir APPRENDRE.md § 18.

/** Durée d'une navette de 20 m à v km/h : t = d / v = 20 / (v / 3,6) = 72 / v secondes. */
export const shuttleTime = v => 72 / v;

/**
 * Liste des bips : { t (s depuis le départ), palier, navette (dans le palier), v (km/h), newPalier }.
 * Nombre de navettes par palier = arrondi de 60 s / durée d'une navette.
 */
export function legerSchedule(v0 = 8.5, maxPalier = 21) {
  const out = []; let t = 0;
  for (let p = 1; p <= maxPalier; p++) {
    const v = v0 + 0.5 * (p - 1), dt = shuttleTime(v), n = Math.round(60 / dt);
    for (let k = 1; k <= n; k++) { t += dt; out.push({ t, palier: p, navette: k, of: n, v, newPalier: k === n }); }
  }
  return out;
}

/** Vitesse maximale aérobie estimée : vitesse du dernier palier terminé (approximation simple). */
export const vmaFrom = (v0, palier) => v0 + 0.5 * (palier - 1);
