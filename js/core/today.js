// « Check-list du jour » : ce qu'il y a à faire aujourd'hui, dans l'ordre.
// 1. revoir les cartes du jour, 2. apprendre de nouvelles cartes, 3. la séance d'épreuves,
// 4. le sport (3 fois par semaine). Fonction pure (sans DOM) → testée avec Node.
import { dayKey } from './motivation.js';

/**
 * hist : historique ; learn : résumé des cartes (voir js/learn/progress.js) ;
 * dailyDone : la séance d'épreuves du jour est faite.
 * Renvoie la liste des étapes { id, done, … } ; la première non faite est « la prochaine ».
 */
export function todayPlan({ hist, learn, dailyDone, now = new Date() }) {
  const k = dayKey(now), todays = hist.filter(e => dayKey(e.d) === k);
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 6);
  const sportWeek = hist.filter(e => String(e.m).startsWith('sport-') && new Date(e.d) >= from).length;
  const steps = [];
  // Rien à revoir tant qu'aucune carte n'a été vue : l'étape n'apparaît qu'ensuite.
  if (learn.seen > 0) steps.push({ id: 'rev', done: learn.due === 0, due: learn.due });
  steps.push({ id: 'new', done: !learn.next || todays.some(e => String(e.m).startsWith('learn.') && e.m !== 'learn.mix'), chapter: learn.next });
  steps.push({ id: 'daily', done: !!dailyDone });
  steps.push({ id: 'sport', done: todays.some(e => String(e.m).startsWith('sport-')) || sportWeek >= 3, week: sportWeek });
  const next = steps.find(s => !s.done);
  if (next) next.next = true;
  return steps;
}
