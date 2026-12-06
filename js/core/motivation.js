// Motivation : série de jours, calendrier, points d'expérience, grades et badges.
// Fonctions pures (aucun accès à la page) → testées avec Node.

/** Clé « AAAA-MM-JJ » du jour, en heure locale (minuit chez toi, pas à Greenwich). */
export function dayKey(d) {
  d = new Date(d);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export const activeDays = hist => new Set(hist.map(e => dayKey(e.d)));

/**
 * Série en cours : nombre de jours d'affilée avec au moins une séance, en finissant
 * aujourd'hui — ou hier, pour ne pas « casser » la série le matin avant l'entraînement.
 */
export function streak(hist, now = new Date()) {
  const days = activeDays(hist);
  let d = new Date(now);
  if (!days.has(dayKey(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}

/** Plus longue série de tous les temps. */
export function bestStreak(hist) {
  const keys = [...activeDays(hist)].sort();
  let best = 0, cur = 0, prev = null;
  for (const k of keys) {
    cur = prev && dayKey(addDays(new Date(prev + 'T12:00'), 1)) === k ? cur + 1 : 1;
    best = Math.max(best, cur); prev = k;
  }
  return best;
}

/** Les n derniers jours (du plus ancien à aujourd'hui) avec le nombre de séances. */
export function lastDays(hist, n = 28, now = new Date()) {
  const count = {};
  for (const e of hist) { const k = dayKey(e.d); count[k] = (count[k] || 0) + 1; }
  return Array.from({ length: n }, (_, i) => { const k = dayKey(addDays(now, i - n + 1)); return { k, n: count[k] || 0 }; });
}

/** Points : 10 par séance + jusqu'à 10 selon la réussite. */
export const xpOf = e => 10 + Math.round((e.rate || 0) * 10);
export const totalXP = hist => hist.reduce((s, e) => s + xpOf(e), 0);

export const GRADES = [
  [0, 'Candidat'], [100, 'Présélectionné'], [300, 'Élève pilote'], [600, 'Pilote'],
  [1000, 'Chef de bord'], [1600, 'Commandant de bord'], [2500, 'Instructeur'],
];
/** Grade atteint, et progression vers le suivant (0..1). */
export function grade(xp) {
  let i = 0;
  while (i + 1 < GRADES.length && xp >= GRADES[i + 1][0]) i++;
  const [lo, name] = GRADES[i], next = GRADES[i + 1];
  return { name, xp, next: next?.[1] ?? null, toNext: next ? next[0] - xp : 0, frac: next ? (xp - lo) / (next[0] - lo) : 1 };
}

/** Nombre de fois où un record a été battu (on rejoue l'historique dans l'ordre). */
export function recordsBroken(hist, better = {}) {
  const best = {}; let n = 0;
  for (const e of hist) {
    const key = e.m + '|' + e.lvl, low = better[e.m] === 'low';
    if (key in best && (low ? e.score < best[key] : e.score > best[key])) n++;
    if (!(key in best) || (low ? e.score < best[key] : e.score > best[key])) best[key] = e.score;
  }
  return n;
}

/**
 * Badges. ctx = { ids: ids des modules d'entraînement, better: { id: 'low'|'high' }, sims: [] }.
 * Chaque badge : { id, name, desc, got }.
 */
export function badges(hist, ctx = {}) {
  const train = hist.filter(e => !String(e.m).startsWith('sport'));
  const tried = new Set(train.map(e => e.m)), bs = bestStreak(hist);
  const list = [
    ['decollage', 'Décollage', 'Faire une première séance', train.length >= 1],
    ['serie3', 'Régulier', '3 jours d\'affilée', bs >= 3],
    ['serie7', 'Une semaine', '7 jours d\'affilée', bs >= 7],
    ['serie30', 'Discipline', '30 jours d\'affilée', bs >= 30],
    ['tour', 'Tour complet', 'Essayer tous les modules', (ctx.ids || []).length > 0 && ctx.ids.every(id => tried.has(id))],
    ['sansfaute', 'Sans faute', 'Une série d\'au moins 10 questions sans erreur', train.some(e => e.n >= 10 && e.ko === 0)],
    ['record5', 'Chasseur de records', 'Battre 5 fois un record', recordsBroken(train, ctx.better) >= 5],
    ['cent', 'Centurion', '100 séances', train.length >= 100],
    ['espace', 'Œil de pilote', 'Rotation mentale : au moins 20 questions et 90 % de réussite', train.some(e => e.m === 'rotation' && e.n >= 20 && e.rate >= .9)],
    ['simcso', 'Prêt pour le CSO', 'Terminer une simulation CSO', (ctx.sims || []).includes('cso')],
    ['simsecma', 'Prêt pour Tours', 'Terminer une simulation SECMA', (ctx.sims || []).includes('secma')],
    ['sport', 'Condition physique', 'Noter 5 entraînements sportifs', hist.filter(e => String(e.m).startsWith('sport')).length >= 5],
  ];
  return list.map(([id, name, desc, got]) => ({ id, name, desc, got: !!got }));
}

/** Préparation d'une phase : taux moyen récent des modules essayés, et part des modules essayés. */
export function readiness(mods, hist, last = 5) {
  const rates = mods.map(m => {
    const es = hist.filter(e => e.m === m.id).slice(-last);
    return es.length ? es.reduce((s, e) => s + (e.rate || 0), 0) / es.length : null;
  });
  const tried = rates.filter(r => r != null);
  return { rate: tried.length ? tried.reduce((a, b) => a + b, 0) / tried.length : 0, tried: tried.length, total: mods.length };
}
