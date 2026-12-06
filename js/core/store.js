// Sauvegarde locale (localStorage) : historique des séances et préférences.
// Tout est dans une seule clé. Chaque accès est protégé par try/catch, car
// localStorage peut être bloqué (navigation privée) ou absent (Node, tests).
// Avec un compte, js/core/sync.js recopie ces données en ligne : il est prévenu
// de chaque changement par onChange().

const KEY = 'pilotprep.v1';

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.hist)) return { hist: d.hist, prefs: d.prefs || {}, prefsAt: d.prefsAt || 0 };
  } catch (e) { /* rien de sauvegardé ou stockage indisponible */ }
  return { hist: [], prefs: {}, prefsAt: 0 };
}

let data = load();

const listeners = [];
/** Appelle fn(sorte) après chaque changement : 'add' (séance), 'pref' ou 'import'. */
export function onChange(fn) { listeners.push(fn); }

function save(kind) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* stockage plein ou bloqué */ }
  if (kind) for (const fn of listeners) fn(kind);
}

/** Copie de toutes les données (pour la synchronisation). */
export function snapshot() { return { hist: data.hist.slice(), prefs: { ...data.prefs }, prefsAt: data.prefsAt }; }

/** Remplace tout par des données déjà fusionnées (sans prévenir la synchronisation). */
export function replaceAll(d) {
  data = { hist: d.hist.slice(-3000), prefs: { ...d.prefs }, prefsAt: d.prefsAt || 0 };
  save();
}

/**
 * Une entrée d'historique :
 * { m: id du module, d: date ISO, lvl: niveau, score, ok, ko, n, rate (0..1), avg (ms/question), dur (s) }
 */
export function addEntry(e) {
  data.hist.push(e);
  if (data.hist.length > 3000) data.hist = data.hist.slice(-3000);
  save('add');
}

export function entries(m) { return m ? data.hist.filter(e => e.m === m) : data.hist.slice(); }

/** Lit (1 argument) ou écrit (2 arguments) une préférence. */
export function pref(k, v) {
  if (v === undefined) return data.prefs[k];
  data.prefs[k] = v; data.prefsAt = Date.now(); save('pref');
}

/** Meilleur score d'un module (éventuellement pour un niveau). better = 'high' ou 'low'. */
export function best(m, better = 'high', lvl) {
  const es = data.hist.filter(e => e.m === m && (lvl == null || e.lvl == lvl));
  if (!es.length) return null;
  const s = es.map(e => e.score);
  return better === 'low' ? Math.min(...s) : Math.max(...s);
}

export function exportJSON() { return JSON.stringify({ app: 'pilotprep', v: 1, ...data }); }

/** Remplace les données par celles d'un texte JSON. Renvoie le nombre de séances importées. */
export function importJSON(text) {
  const d = JSON.parse(text);
  if (!d || !Array.isArray(d.hist)) throw new Error('Ce texte ne ressemble pas à un export PilotPrep.');
  const hist = d.hist.filter(e => e && typeof e.m === 'string' && typeof e.score === 'number' && typeof e.d === 'string');
  data = { hist, prefs: (d.prefs && typeof d.prefs === 'object') ? d.prefs : {}, prefsAt: Date.now() };
  save('import');
  return hist.length;
}
