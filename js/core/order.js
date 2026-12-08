// Ordre des questions : éviter qu'une même question (ou deux questions qui ont la même
// réponse) reviennent l'une juste après l'autre. Fonctions pures → testées avec Node.

import { random } from './random.js';

/**
 * Réordonne une liste pour que deux éléments voisins n'aient pas la même clé
 * (ex. deux photos du même appareil). On garde l'ordre d'origine autant que possible :
 * à chaque place, on prend le premier élément restant dont la clé diffère de la précédente.
 * Si ce n'est pas possible (il ne reste que des éléments de la même clé), on les met quand même.
 */
export function spread(list, key = x => x) {
  const rest = list.slice(), out = [];
  while (rest.length) {
    const prev = out.length ? key(out[out.length - 1]) : undefined;
    let k = rest.findIndex(x => key(x) !== prev);
    if (k < 0) k = 0;
    out.push(rest.splice(k, 1)[0]);
  }
  return out;
}

/**
 * Choisit n éléments en prenant d'abord des clés différentes (ex. un test de 10 photos
 * montre 10 appareils différents), puis complète si besoin. Garde l'ordre de la liste.
 */
export function pickDistinct(list, n, key = x => x) {
  const seen = new Set(), first = [], later = [];
  for (const x of list) {
    if (seen.has(key(x))) later.push(x);
    else { first.push(x); seen.add(key(x)); }
  }
  return [...first, ...later].slice(0, n);
}

/**
 * Place où remettre une carte ratée (en position `from`) dans la file : environ `gap` cartes
 * plus loin, sans la coller à une carte qui a la même clé. Renvoie l'indice d'insertion,
 * ou -1 s'il n'y a plus assez de cartes après elle (elle reviendrait juste après : inutile).
 */
export function requeueAt(queue, from, item, gap = 3, key = x => x) {
  const k = key(item);
  for (let p = Math.min(from + 1 + gap, queue.length); p <= queue.length; p++) {
    if (p - from - 1 < 1) return -1;
    const before = queue[p - 1], after = queue[p];
    if (key(before) !== k && (!after || key(after) !== k)) return p;
  }
  return -1;
}

/**
 * Pioche sans remise : chaque élément sort une fois avant qu'on remélange,
 * et le premier du nouveau paquet n'est jamais le dernier de l'ancien.
 */
export function deck(items, rnd = random) {
  let pile = [], last;
  const mix = () => {
    const a = items.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.length > 1 && a[a.length - 1] === last) [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]];
    return a;
  };
  return () => { if (!pile.length) pile = mix(); last = pile.pop(); return last; };
}

/**
 * Tire une question nouvelle. draw() fabrique une question, sigOf(q) donne sa « signature »
 * (deux questions identiques ont la même). mem = { run: Set, recent: Set, last } garde ce qui
 * a déjà été posé : dans cette partie (run) et lors des parties récentes (recent).
 * Préférence : jamais vue récemment > pas encore vue dans cette partie > différente de la
 * précédente. Au plus `tries` essais (une banque peut être plus petite que la partie).
 */
export function freshQuestion(draw, sigOf, mem, { tries = 40, keep = 150 } = {}) {
  let best = null, rank = 9;
  for (let t = 0; t < tries && rank > 0; t++) {
    const q = draw(), s = sigOf(q);
    const r = !mem.run.has(s) && !mem.recent.has(s) ? 0 : !mem.run.has(s) ? 1 : s !== mem.last ? 2 : 3;
    if (r < rank) { best = [q, s]; rank = r; }
  }
  const [q, s] = best;
  mem.run.add(s); mem.last = s;
  mem.recent.delete(s); mem.recent.add(s); // la plus récente à la fin
  while (mem.recent.size > keep) mem.recent.delete(mem.recent.values().next().value);
  return q;
}

/** Signature d'une question du moteur : l'énoncé et la bonne réponse (l'ordre des propositions ne compte pas). */
export function questionSig(q) {
  if (q.sig != null) return String(q.sig);
  const good = q.kind === 'choice' ? q.choices?.[q.answer] : q.answer;
  return q.html + '¦' + String(good);
}
