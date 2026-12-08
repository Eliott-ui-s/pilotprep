// Où en sont les cartes de la partie « Apprendre » : utilisé par Aujourd'hui, Apprendre et Progrès.
// Trois états pour une carte :
//   nouvelle  = jamais vue ;
//   en cours  = vue, mais pas encore réussie 3 fois de suite à des jours différents (boîtes 0 à 2) ;
//   sue       = boîte 3 ou plus (voir js/core/srs.js).
import * as store from '../core/store.js';
import { CHAPTERS, cardsOf } from './index.js';
import { dayNum, KNOWN } from '../core/srs.js';

export const stateOf = ch => store.pref('L.' + ch.id) || {};

/** Compte des cartes : nouvelles, en cours, sues, à revoir aujourd'hui, et date de la dernière réponse. */
export function tally(state, cards, today = dayNum()) {
  let fresh = 0, learning = 0, known = 0, due = 0, last = 0;
  for (const c of cards) {
    const s = state?.[c.id];
    if (!s) { fresh++; continue; }
    if (s[0] >= KNOWN) known++; else learning++;
    if (s[1] <= today) due++;
    if ((s[2] || 0) > last) last = s[2] || 0;
  }
  return { fresh, learning, known, due, total: cards.length, seen: learning + known, last };
}

export const chapterTally = (ch, today) => tally(stateOf(ch), cardsOf(ch), today);

/**
 * Chapitre conseillé pour apprendre de nouvelles cartes : celui travaillé le plus récemment
 * s'il lui reste des cartes nouvelles, sinon le premier non terminé dans l'ordre du cours.
 */
export function nextChapter(rows) {
  const open = rows.filter(r => r.t.fresh > 0);
  const recent = open.filter(r => r.t.seen > 0).sort((a, b) => b.t.last - a.t.last)[0];
  return (recent || open[0])?.ch ?? null;
}

/** Résumé de tous les chapitres. */
export function learnSummary(today = dayNum()) {
  const rows = CHAPTERS.map(ch => ({ ch, t: chapterTally(ch, today) }));
  const sum = k => rows.reduce((s, r) => s + r.t[k], 0);
  return {
    rows, next: nextChapter(rows),
    due: sum('due'), fresh: sum('fresh'), learning: sum('learning'), known: sum('known'), seen: sum('seen'), total: sum('total'),
  };
}

/** Barre empilée : sues (vert) puis en cours (ambre) sur le total. */
export function stackBar(t, label = true) {
  const w = x => (t.total ? Math.round(x / t.total * 1000) / 10 : 0) + '%';
  return `<span class="stack" role="img" aria-label="${t.known} sues, ${t.learning} en cours, ${t.fresh} nouvelles sur ${t.total}">` +
    `<i class="k" style="width:${w(t.known)}"></i><i class="l" style="width:${w(t.learning)}"></i></span>` +
    (label ? `<span class="stackl"><b class="k">${t.known}</b> sue${t.known > 1 ? 's' : ''} · <b class="l">${t.learning}</b> en cours · ${t.fresh} nouvelle${t.fresh > 1 ? 's' : ''}</span>` : '');
}

/** Explication courte du système, reprise sur plusieurs pages. */
export const HOW = `Une carte <b>nouvelle</b> passe <b>en cours</b> dès que tu la vois. Elle devient <b>sue</b> quand tu l'as réussie 3 fois de suite, à des jours différents : le jour même, le lendemain, puis 2 jours plus tard. Ensuite, elle revient de moins en moins souvent (4, 8 puis 16 jours). Une carte ratée revient quelques cartes plus loin dans la séance, puis repart du début.`;
