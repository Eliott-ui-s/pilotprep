// Répétition espacée (méthode des boîtes de Leitner) pour la partie « Apprendre ».
// Fonctions pures (aucun accès à la page) → testées avec Node.
//
// Chaque carte (ex. « 7 × 8 », « F → Foxtrot ») est dans une boîte de 0 à 5.
// Juste → elle monte d'une boîte et revient plus tard ; faux → retour en boîte 0 (revoir aujourd'hui).
// Plus une carte est sue, moins on la revoit : on passe son temps sur ce qu'on ne sait pas encore.
//
// État d'un chapitre, gardé dans les préférences sous la clé « L.<chapitre> » :
//   { <id de carte>: [boîte, jour de la prochaine révision, date de la réponse en ms] }
// La date de réponse sert à fusionner deux appareils carte par carte (voir mergeLearn).

/** Jours d'attente avant de revoir une carte, selon sa boîte. */
export const WAIT = [0, 1, 2, 4, 8, 16];
export const MAXBOX = WAIT.length - 1;
/** Une carte est « sue » à partir de cette boîte (réussie 3 fois de suite, sur plusieurs jours). */
export const KNOWN = 3;

/** Numéro du jour (heure locale) : sert à comparer des dates sans les heures. */
export function dayNum(t = Date.now()) {
  const d = new Date(t);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}

/**
 * Nouvel état d'une carte après une réponse.
 * slow = juste mais trop lent (calcul refait au lieu d'être su par cœur) : la carte
 * ne monte pas de boîte et revient demain.
 */
export function answer(card, ok, now = Date.now(), slow = false) {
  if (ok && slow) return [Math.max(0, card?.[0] ?? 0), dayNum(now) + 1, now];
  const box = ok ? Math.min(MAXBOX, (card?.[0] ?? 0) + 1) : 0;
  return [box, dayNum(now) + (ok ? WAIT[box] : 0), now];
}

export const boxOf = (state, id) => state?.[id]?.[0] ?? -1; // -1 = jamais vue
export const isDue = (state, id, today = dayNum()) => !state?.[id] || state[id][1] <= today;

/** Part des cartes sues (0..1) et compte par catégorie. */
export function mastery(state, ids) {
  let known = 0, seen = 0;
  for (const id of ids) { const b = boxOf(state, id); if (b >= 0) seen++; if (b >= KNOWN) known++; }
  return { known, seen, total: ids.length, frac: ids.length ? known / ids.length : 0 };
}

/**
 * Choisit les cartes d'une séance : d'abord celles à revoir (les moins sues en premier),
 * puis des nouvelles cartes dans l'ordre du cours (au plus `fresh`), pour apprendre par petits paquets.
 */
export function pickSession(state, ids, { n = 15, fresh = 6, today = dayNum(), rnd = Math.random } = {}) {
  const due = ids.filter(id => state?.[id] && state[id][1] <= today)
    .map(id => [id, boxOf(state, id) + rnd()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const news = ids.filter(id => !state?.[id]).slice(0, fresh);
  let out = [...due, ...news].slice(0, n);
  if (out.length < Math.min(n, 4)) {
    // Tout est su et rien n'est à revoir : on révise quand même les cartes les plus anciennes.
    const rest = ids.filter(id => !out.includes(id)).sort((a, b) => (state?.[a]?.[2] ?? 0) - (state?.[b]?.[2] ?? 0));
    out = [...out, ...rest].slice(0, n);
  }
  // Mélange léger pour ne pas toujours voir les cartes dans le même ordre.
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/**
 * Fusion de deux états d'un même chapitre (deux appareils) : pour chaque carte,
 * la réponse la plus récente gagne. Aucune carte apprise sur un appareil n'est perdue.
 */
export function mergeLearn(a, b) {
  const out = {};
  for (const s of [a, b]) {
    if (!s || typeof s !== 'object') continue;
    for (const [id, v] of Object.entries(s)) {
      if (!Array.isArray(v)) continue;
      if (!out[id] || (v[2] || 0) > (out[id][2] || 0)) out[id] = v;
    }
  }
  return out;
}

/** Identifiant court et stable d'une carte, calculé à partir de son texte. */
export function cardId(text) {
  let h = 2166136261;
  for (const c of String(text)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
