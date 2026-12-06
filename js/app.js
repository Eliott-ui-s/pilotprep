// Point d'entrée : un petit « routeur » qui affiche un écran selon l'adresse après le #.
//   #/            accueil
//   #/m/<id>      un module
//   #/jour        séance du jour
// Changer de # ne recharge pas la page : on redessine juste le contenu de <main>.

import MODS from './modules/index.js';
import { runModule, resultsHTML } from './core/engine.js';
import * as store from './core/store.js';
import { chooseDaily } from './core/plan.js';

const app = document.getElementById('app');
const byId = Object.fromEntries(MODS.map(m => [m.id, m]));
let cleanup = null; // arrête l'exercice en cours quand on change d'écran

const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
function fmtDate(iso) {
  const d = new Date(iso), today = new Date();
  const days = Math.round((new Date(today.toDateString()) - new Date(d.toDateString())) / 864e5);
  return days === 0 ? 'aujourd\'hui' : days === 1 ? 'hier' : 'le ' + dateFmt.format(d);
}
// Niveau enregistré ; une option (ex. 3e tâche) ajoute sa lettre au niveau : '2' → '2c'.
const levelOf = m => {
  const l = m.levels ? (store.pref('lvl.' + m.id) ?? m.levels[m.defLevel || 0].id) : null;
  return m.toggle && store.pref('tog.' + m.id) ? (l ?? '') + m.toggle.id : l;
};
const crumb = '<p class="crumb"><a href="#/">← Accueil</a></p>';

function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  app.classList.remove('running');
  window.scrollTo(0, 0);
  const [, a, b] = (location.hash.slice(1) || '/').split('/');
  if (a === 'm' && byId[b]) return showModule(byId[b]);
  if (a === 'jour') return showDaily();
  showHome();
}

function showHome() {
  const hist = store.entries();
  app.innerHTML = `
  <h1>PilotPrep</h1>
  <p class="sub">Entraînement quotidien aux épreuves psychotechniques : calcul, logique, vision dans l'espace, attention et coordination. Une séance par jour vaut mieux que dix d'un coup.</p>
  <a class="daily" href="#/jour"><small>Séance du jour</small><strong>3 modules · environ 10 min</strong><span>Choisis là où tu es le moins à l'aise</span></a>
  <h2>Modules</h2>
  <ul class="mods">${MODS.map(m => {
    const es = hist.filter(e => e.m === m.id), last = es[es.length - 1];
    const stat = last ? `Record ${m.fmt(store.best(m.id, m.better, last.lvl))} · ${fmtDate(last.d)}` : 'Jamais fait';
    return `<li><a class="mod" href="#/m/${m.id}"><strong>${m.name}</strong><span>${m.desc}</span><small>${stat}</small></a></li>`;
  }).join('')}</ul>`;
}

function levelPicker(m, onPick) {
  if (!m.levels) return '';
  const cur = levelOf(m);
  setTimeout(() => app.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => {
    store.pref('lvl.' + m.id, b.dataset.lvl);
    app.querySelectorAll('[data-lvl]').forEach(x => x.setAttribute('aria-pressed', x === b));
    onPick?.();
  }));
  return `<div class="seg" role="group" aria-label="Niveau">${m.levels.map(l =>
    `<button type="button" data-lvl="${l.id}" aria-pressed="${l.id === cur}">${l.name}</button>`).join('')}</div>`;
}

function showModule(m) {
  const rec = () => { const b = store.best(m.id, m.better, levelOf(m)); return b == null ? '' : 'Record : ' + m.fmt(b); };
  app.innerHTML = `${crumb}<h1>${m.name}</h1><p class="sub">${m.intro || m.desc}</p>
    <div class="setup">${levelPicker(m, () => { app.querySelector('.rec').textContent = rec(); })}
    ${m.toggle ? `<label class="tog"><input type="checkbox" class="togc" ${store.pref('tog.' + m.id) ? 'checked' : ''}> ${m.toggle.label}</label>` : ''}
    <div class="row"><button class="btn go" type="button">Démarrer</button><span class="sub rec" style="margin:0">${rec()}</span></div></div>
    <section class="card run hide"></section>`;
  const run = app.querySelector('.run');
  const tg = app.querySelector('.togc');
  if (tg) tg.onchange = () => { store.pref('tog.' + m.id, tg.checked); app.querySelector('.rec').textContent = rec(); };
  app.querySelector('.go').onclick = () => {
    app.querySelector('.setup').classList.add('hide');
    run.classList.remove('hide');
    app.classList.add('running'); // masque l'introduction : l'exercice tient dans l'écran du téléphone
    window.scrollTo(0, 0);
    cleanup = runModule(run, m, { level: levelOf(m) }, (e, res) => {
      cleanup = null; app.classList.remove('running');
      if (!e) return showModule(m);
      run.innerHTML = resultsHTML(m, e, res) +
        `<div class="row" style="margin-top:16px"><button class="btn again" type="button">Recommencer</button><a class="btn alt" href="#/">Accueil</a></div>`;
      run.querySelector('.again').onclick = () => showModule(m);
      run.scrollIntoView({ block: 'start' });
    });
  };
}

function showDaily() {
  const plan = chooseDaily(MODS.filter(m => m.daily !== false), store.entries());
  app.innerHTML = `${crumb}<h1>Séance du jour</h1>
    <p class="sub">Trois modules en version courte, choisis là où ton taux de réussite récent est le plus bas.</p>
    <div class="setup"><ol class="plan">${plan.map(p => `<li><strong>${p.m.name}</strong> — ${p.r == null ? 'pas encore essayé' : 'réussite récente ' + Math.round(p.r * 100) + ' %'}</li>`).join('')}</ol>
    <button class="btn go" type="button">Commencer</button></div>
    <section class="card run hide"></section>`;
  const run = app.querySelector('.run');
  let idx = 0; const done = [];
  function step() {
    const m = plan[idx].m;
    run.innerHTML = `<p class="kicker">${idx + 1} / ${plan.length} · ${m.name}</p><p class="sub">${m.intro || m.desc}</p><div class="inner"></div>`;
    const inner = run.querySelector('.inner');
    run.scrollIntoView({ block: 'start' });
    cleanup = runModule(inner, m, { level: levelOf(m), short: true }, (e, res) => {
      cleanup = null;
      if (e) done.push([m, e]);
      idx++;
      inner.innerHTML = (e ? resultsHTML(m, e, res) : '<p>Module passé.</p>') +
        `<div class="row" style="margin-top:16px"><button class="btn nx" type="button">${idx < plan.length ? 'Module suivant' : 'Terminer'}</button></div>`;
      inner.querySelector('.nx').onclick = () => idx < plan.length ? step() : summary();
    });
    run.scrollIntoView({ block: 'start' });
  }
  function summary() {
    run.innerHTML = `<h2 class="resh">Séance terminée</h2>
      <div class="res">${done.map(([m, e]) => `<div><small>${m.name}</small><strong>${Math.round(e.rate * 100)} %</strong></div>`).join('')}</div>
      <p class="sub" style="margin-top:12px">Pourcentages = taux de réussite. Demain, la séance visera tes nouveaux points faibles.</p>
      <div class="row"><a class="btn" href="#/">Accueil</a></div>`;
  }
  app.querySelector('.go').onclick = () => { app.querySelector('.setup').classList.add('hide'); run.classList.remove('hide'); step(); };
}

window.addEventListener('hashchange', route);
route();

// Service worker : permet à l'app de fonctionner hors ligne une fois installée.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
