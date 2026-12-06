// Module Mémorisation : étudier des formes associées à des noms, puis les retrouver.
import { genPairs, genQuestion } from '../gen/memoire.js';
import { byId } from '../core/symbols.js';
import { shuffle } from '../core/random.js';
import { Countdown } from '../core/timer.js';

const LEVELS = { '1': { n: 6, sec: 40 }, '2': { n: 10, sec: 60 }, '3': { n: 15, sec: 90 } };
let pairs = [], order = [], studySec = 60;

const form = (p, size = 44) => `<svg viewBox="-10 -10 20 20" width="${size}" height="${size}" style="color:${p.color}" aria-hidden="true">${byId[p.sym].d}</svg>`;

export default {
  id: 'memoire', name: 'Mémorisation', phase: 'secma',
  desc: 'Retenir des formes associées à des noms.',
  intro: 'Tu as un temps limité pour retenir quelle forme porte quel nom. Ensuite, chaque forme réapparaît : choisis son nom. Débutant 6 formes, puis 10, puis 15 (le format décrit pour la sélection).',
  tips: [
    'Invente une image qui relie la forme et le nom : « Tango » + croix orange = un danseur qui fait une croix.',
    'Regroupe par couleur : retiens d\'abord tous les noms des formes orange, puis les bleues…',
    'Récite à voix basse les paires pendant l\'étude, deux fois de suite, plutôt que de les regarder passivement.',
    'Connaître l\'alphabet radio (Alpha, Bravo…) par cœur libère de la mémoire pour les associations.',
  ],
  levels: [{ id: '1', name: '6 formes' }, { id: '2', name: '10 formes' }, { id: '3', name: '15 formes' }], defLevel: 1,
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: {}, short: {},
  start(level, cfg) {
    const L = LEVELS[level] || LEVELS['2'];
    pairs = genPairs(L.n); order = shuffle(pairs.map((_, i) => i)); studySec = L.sec;
    cfg.n = L.n; cfg.sec = null;
  },
  prepare(el, ready) {
    el.innerHTML = `<div class="meta"><span>À retenir : <b>${pairs.length}</b> formes</span><span>Temps <b class="mt">${studySec}</b> s</span></div>
      <div class="pairs">${pairs.map(p => `<div>${form(p)}<b>${p.name}</b></div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="btn rdy" type="button">J'ai retenu, commencer</button></div>`;
    let done = false;
    const go = () => { if (done) return; done = true; cd.stop(); ready(); };
    const cd = new Countdown(studySec, l => { const t = el.querySelector('.mt'); if (t) t.textContent = l; }, go);
    el.querySelector('.rdy').onclick = go;
    return () => { done = true; cd.stop(); };
  },
  next(level, i) {
    const q = genQuestion(pairs, order[i % order.length]);
    return {
      kind: 'choice', textChoices: true, answer: q.answer, reveal: q.choices[q.answer],
      html: `<div class="stemfig">${form(q.pair, 84)}<p class="sub">Quel est le nom de cette forme ?</p></div>`,
      choices: q.choices.map(c => `<span class="ctext">${c}</span>`),
    };
  },
};
