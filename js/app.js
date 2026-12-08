// Point d'entrée : un petit « routeur » qui affiche un écran selon l'adresse après le #.
//   #/              aujourd'hui : la check-list du jour
//   #/apprendre     cours et cartes à mémoriser (js/pages/apprendre.js)
//   #/entrainement  les épreuves, la séance du jour, les simulations, le sport
//   #/m/<id>        une épreuve
//   #/jour          séance du jour (3 épreuves)
//   #/sim/<id>      simulation complète (cso ou secma)
//   #/sport         Luc Léger, maintien, tractions
//   #/parcours      la sélection OSC pilote : étapes, conditions, entretien
//   #/progres       graphiques, badges
//   #/donnees       export / import des données
//   #/compte        connexion et synchronisation des stats
// Changer de # ne recharge pas la page : on redessine juste le contenu de <main>.

import MODS, { PHASES, SIMS } from './modules/index.js';
import { runModule, resultsHTML } from './core/engine.js';
import * as store from './core/store.js';
import { chooseDaily } from './core/plan.js';
import { lineChart } from './core/chart.js';
import { streak, bestStreak, lastDays, totalXP, xpOf, grade, badges, readiness, dayKey } from './core/motivation.js';
import { todayPlan } from './core/today.js';
import { showParcours } from './pages/parcours.js';
import { showSport } from './pages/sport.js';
import { showCompte, syncLine } from './pages/compte.js';
import { showApprendre } from './pages/apprendre.js';
import { learnSummary, stackBar } from './learn/progress.js';
import { GROUPS } from './learn/index.js';
import * as sync from './core/sync.js';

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
const crumbTo = (href, label) => `<p class="crumb"><a href="${href}">← ${label}</a></p>`;
const badgeCtx = () => ({ ids: MODS.map(m => m.id), better: Object.fromEntries(MODS.map(m => [m.id, m.better])), sims: store.pref('sims') || [] });
const pct = x => Math.round(x * 100) + ' %';
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simMinutes = id => Math.round(SIMS[id].ids.reduce((s, x) => s + (byId[x].cfg.sec || 120), 0) / 60);

/**
 * Mode « concentration » pendant un exercice : en-tête, barre d'onglets et pied de page masqués,
 * l'exercice a tout l'écran. On en sort par le bouton ✕ de l'exercice.
 */
function setRunning(on) { app.classList.toggle('running', on); document.body.classList.toggle('running', on); if (on) window.scrollTo(0, 0); }

/** Barre du haut d'un exercice : ✕ pour quitter, et le nom de l'exercice. */
const focusBar = (title, label = 'Quitter sans enregistrer') =>
  `<div class="fbar"><button type="button" class="fx" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><span>${esc(title)}</span></div>`;

let current = '', pendingAuth = null;

// Onglet allumé selon la page.
const TAB = { '': '', apprendre: 'apprendre', entrainement: 'entrainement', m: 'entrainement', jour: 'entrainement', sim: 'entrainement', sport: 'entrainement', parcours: 'parcours', progres: 'progres', donnees: 'progres', compte: 'progres' };

function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  setRunning(false);
  window.scrollTo(0, 0);
  // Un second # désigne une partie de la page : #/parcours#entretien.
  const [path, anchor] = (location.hash.slice(1) || '/').split('#');
  const [, a, b] = path.split('/');
  current = a || '';
  const tab = TAB[current] ?? '';
  document.querySelectorAll('.tabbar a').forEach(l => l.dataset.r === tab ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  render(a, b);
  if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
}

function render(a, b) {
  if (a === 'm' && byId[b]) return showModule(byId[b]);
  if (a === 'jour') return showSeries('jour');
  if (a === 'sim' && SIMS[b]) return showSeries(b);
  if (a === 'entrainement') return showTraining();
  if (a === 'apprendre') { cleanup = showApprendre(app, b, { before: () => badges(store.entries(), badgeCtx()), reward: rewardHTML, focus: setRunning, modName: id => byId[id]?.name }); return; }
  if (a === 'parcours') { cleanup = showParcours(app, MODS); return; }
  if (a === 'sport') { cleanup = showSport(app); return; }
  if (a === 'progres') return showProgress();
  if (a === 'donnees') return showData();
  if (a === 'compte') { cleanup = showCompte(app, pendingAuth || {}); pendingAuth = null; return; }
  showHome();
}

/* ---------- Ce qui s'affiche après chaque séance : points, série, badges gagnés ---------- */
function rewardHTML(e, before) {
  const hist = store.entries(), after = badges(hist, badgeCtx());
  const fresh = after.filter(b => b.got && !before.find(x => x.id === b.id)?.got);
  const g = grade(totalXP(hist)), s = streak(hist);
  return `<div class="reward">
    <span class="xp">+${xpOf(e)} pts</span>
    <span>Série : <b>${s} jour${s > 1 ? 's' : ''}</b></span>
    <span>${g.name}${g.next ? ` · encore ${g.toNext} pts pour « ${g.next} »` : ''}</span>
  </div>
  ${fresh.map(b => `<div class="newbadge"><span class="medal" aria-hidden="true"></span><div><b>Nouveau badge : ${b.name}</b><br><small>${b.desc}</small></div></div>`).join('')}`;
}

/* ---------- Aujourd'hui : la check-list du jour ---------- */
function stepView(st, learn) {
  const ch = st.chapter, fresh = ch ? learn.rows.find(r => r.ch === ch)?.t.fresh || 0 : 0;
  switch (st.id) {
    case 'rev': return {
      href: '#/apprendre/revision', title: 'Revoir les cartes du jour',
      status: st.done ? 'à jour' : plural(st.due, 'carte'),
      detail: st.done ? 'Rien à revoir pour l\'instant.' : `Tous chapitres mélangés, environ ${Math.max(1, Math.round(Math.min(st.due, 20) * 9 / 60))} min.`,
    };
    case 'new': return {
      href: ch ? '#/apprendre/' + ch.id : '#/apprendre', title: 'Apprendre de nouvelles cartes',
      status: st.done ? 'fait' : `${Math.min(6, fresh)} nouvelle${Math.min(6, fresh) > 1 ? 's' : ''}`,
      detail: !ch ? 'Toutes les cartes sont commencées.' : st.done ? `Fait pour aujourd'hui. Tu peux continuer : ${ch.name}.` : `${ch.name}, environ 3 min.`,
    };
    case 'daily': return {
      href: '#/jour', title: 'Séance d\'épreuves',
      status: st.done ? 'faite' : '3 épreuves',
      detail: 'Celles où tu es le moins à l\'aise, environ 10 min.',
    };
    default: return {
      href: '#/sport', title: 'Sport',
      status: `${Math.min(st.week, 3)} / 3`,
      detail: st.done && st.week >= 3 ? 'Objectif de la semaine atteint.' : 'Luc Léger, chaise ou tractions : 3 séances par semaine.',
    };
  }
}

function showHome() {
  const hist = store.entries(), s = streak(hist), g = grade(totalXP(hist));
  const learn = learnSummary();
  const dailyDone = store.pref('dailyDone') === dayKey(new Date());
  const steps = todayPlan({ hist, learn, dailyDone });
  const done = steps.filter(x => x.done).length;
  const target = store.pref('cible'), jm = target ? Math.ceil((new Date(target + 'T08:00') - new Date()) / 864e5) : null;
  const date = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const days = lastDays(hist, 28);
  app.innerHTML = `
  <p class="dateline">${date.charAt(0).toUpperCase() + date.slice(1)}</p>
  <h1>Aujourd'hui</h1>
  <div class="statusl">
    <span><b>${s}</b> jour${s > 1 ? 's' : ''} d'affilée</span>
    <span class="gstat"><b>${g.name}</b><span class="xpbar" aria-hidden="true"><i style="width:${Math.round(g.frac * 100)}%"></i></span>${g.next ? `<small>${g.toNext} pts avant « ${g.next} »</small>` : ''}</span>
    ${jm > 0 ? `<span><b>J − ${jm}</b> avant tes tests</span>` : '<a href="#/parcours">Fixer la date de tes tests</a>'}
  </div>

  <section class="chk" aria-labelledby="chkt">
    <div class="chkhead"><h2 id="chkt">Check-list du jour</h2><span class="chkn">${done} / ${steps.length}</span></div>
    <span class="chkbar" aria-hidden="true"><i style="width:${Math.round(done / steps.length * 100)}%"></i></span>
    <ol class="chkl">${steps.map((st, i) => {
      const v = stepView(st, learn);
      return `<li class="ci${st.done ? ' done' : ''}${st.next ? ' next' : ''}"><a href="${v.href}">
        <span class="cn" aria-hidden="true">${st.done ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' : i + 1}</span>
        <span class="ct"><span class="cl"><strong>${v.title}</strong><i class="lead" aria-hidden="true"></i><em>${v.status}</em></span><small>${esc(v.detail)}</small></span>
        <span class="sr">${st.done ? 'fait' : 'à faire'}</span></a></li>`;
    }).join('')}</ol>
    ${done === steps.length ? '<p class="chkdone">Tout est fait pour aujourd\'hui. Repos, ou un chapitre de plus si tu en as envie.</p>' : ''}
  </section>

  ${!hist.length ? '<p class="sub" style="margin-top:16px">Nouveau ici ? Commence par la check-list dans l\'ordre, et lis la page <a href="#/parcours">Sélection</a> pour savoir ce qui t\'attend.</p>' : ''}

  <h2>Ces 4 semaines</h2>
  <div class="cal" role="img" aria-label="Entraînements des 4 dernières semaines">${days.map(d => `<i class="${d.n ? (d.n > 2 ? 'l3' : 'l' + d.n) : ''}${d.k === dayKey(new Date()) ? ' today' : ''}" title="${d.k} : ${d.n} séance(s)"></i>`).join('')}</div>
  <p class="callg">Une case par jour, plus foncée quand tu as fait plus de séances. Record de série : ${plural(bestStreak(hist), 'jour')}.</p>

  <h2>Ta préparation</h2>
  <ul class="rows">
    <li><a class="rowl" href="#/apprendre"><span class="rt"><strong>Les bases (Apprendre)</strong>${stackBar(learn, false)}</span><span class="rm">${learn.known} / ${learn.total} sues</span></a></li>
    ${PHASES.map(ph => {
      const mods = MODS.filter(m => m.phase === ph.id), r = readiness(mods, hist);
      return `<li><a class="rowl" href="#/entrainement"><span class="rt"><strong>${ph.name}</strong><small>${r.tried}/${r.total} épreuves essayées</small></span><span class="rm big">${r.tried ? pct(r.rate) : '—'}</span></a></li>`;
    }).join('')}
  </ul>
  <p class="callg">Pourcentage : réussite moyenne de tes dernières séances, sur les épreuves essayées.</p>
  ${sync.enabled() && !sync.status().email ? '<p class="callg" style="margin-top:14px"><a href="#/compte">Crée un compte pour retrouver tes stats sur tous tes appareils</a></p>' : ''}`;
}

/* ---------- S'entraîner : toutes les épreuves ---------- */
function showTraining() {
  const hist = store.entries();
  const dailyDone = store.pref('dailyDone') === dayKey(new Date());
  app.innerHTML = `<h1>S'entraîner</h1>
  <p class="sub">Les épreuves de la sélection en version d'entraînement. Si tu ne sais pas laquelle choisir, prends la séance du jour : elle choisit pour toi.</p>
  <a class="daily${dailyDone ? ' done' : ''}" href="#/jour"><small>${dailyDone ? 'Séance du jour faite ✓' : 'Séance du jour'}</small><strong>3 épreuves, environ 10 min</strong><span>Celles où ton taux de réussite récent est le plus bas</span></a>
  ${PHASES.map(ph => {
    const mods = MODS.filter(m => m.phase === ph.id), r = readiness(mods, hist);
    return `<section class="phase">
      <div class="phead"><div><h2>${ph.name}</h2><p class="sub">${ph.desc}</p></div>
        <div class="ready" title="Réussite moyenne récente sur les épreuves essayées"><strong>${r.tried ? pct(r.rate) : '—'}</strong><small>${r.tried}/${r.total} essayées</small></div></div>
      <ul class="rows">${mods.map(m => {
        const es = hist.filter(e => e.m === m.id), last = es[es.length - 1];
        const stat = last ? `Record ${m.fmt(store.best(m.id, m.better, last.lvl))}<br><small>${fmtDate(last.d)}</small>` : '<small>Jamais fait</small>';
        return `<li><a class="rowl" href="#/m/${m.id}"><span class="rt"><strong>${m.name}</strong><small>${m.desc}</small></span><span class="rm">${stat}</span></a></li>`;
      }).join('')}
      ${SIMS[ph.id] ? `<li><a class="rowl sim" href="#/sim/${ph.id}"><span class="rt"><strong>${SIMS[ph.id].name}</strong><small>Toutes les épreuves à la suite, au format réel, environ ${simMinutes(ph.id)} min.</small></span><span class="rm"><small>${(store.pref('sims') || []).includes(ph.id) ? 'Déjà réussie' : 'Jour J'}</small></span></a></li>` : ''}</ul>
    </section>`;
  }).join('')}
  <section class="phase"><h2>Sport</h2>
    <ul class="rows"><li><a class="rowl" href="#/sport"><span class="rt"><strong>Luc Léger, chaise, tractions</strong><small>Bips du Luc Léger, chrono et carnet de tes records.</small></span><span class="rm"><small>${hist.filter(e => String(e.m).startsWith('sport-')).length} séance(s)</small></span></a></li></ul>
  </section>`;
}

/* ---------- Page d'une épreuve ---------- */
function levelPicker(m, onPick) {
  if (!m.levels) return '';
  const cur = store.pref('lvl.' + m.id) ?? m.levels[m.defLevel || 0].id;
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
  app.innerHTML = `${crumbTo('#/entrainement', 'S\'entraîner')}<h1>${m.name}</h1><p class="sub">${m.intro || m.desc}</p>
    <div class="setup">${levelPicker(m, () => { app.querySelector('.rec').textContent = rec(); })}
    ${m.toggle ? `<label class="tog"><input type="checkbox" class="togc" ${store.pref('tog.' + m.id) ? 'checked' : ''}> ${m.toggle.label}</label>` : ''}
    <div class="row"><button class="btn go" type="button">Démarrer</button><span class="sub rec" style="margin:0">${rec()}</span></div>
    ${m.tips?.length ? `<details class="tipsbox" ${store.entries(m.id).length < 3 ? 'open' : ''}><summary>Conseils et méthode</summary><ul>${m.tips.map(t => `<li>${t}</li>`).join('')}</ul></details>` : ''}</div>
    <section class="card run hide"></section>`;
  const run = app.querySelector('.run');
  const tg = app.querySelector('.togc');
  if (tg) tg.onchange = () => { store.pref('tog.' + m.id, tg.checked); app.querySelector('.rec').textContent = rec(); };
  app.querySelector('.go').onclick = () => {
    const before = badges(store.entries(), badgeCtx());
    app.querySelector('.setup').classList.add('hide');
    run.classList.remove('hide');
    run.innerHTML = focusBar(m.name) + '<div class="inner"></div>';
    const inner = run.querySelector('.inner');
    setRunning(true);
    run.querySelector('.fx').onclick = () => { cleanup?.(); cleanup = null; setRunning(false); showModule(m); };
    cleanup = runModule(inner, m, { level: levelOf(m) }, (e, res) => {
      cleanup = null; setRunning(false);
      if (!e) return showModule(m);
      run.innerHTML = resultsHTML(m, e, res) + rewardHTML(e, before) +
        `<div class="row" style="margin-top:16px"><button class="btn again" type="button">Recommencer</button><a class="btn alt" href="#/">Check-list du jour</a></div>`;
      run.querySelector('.again').onclick = () => showModule(m);
      run.scrollIntoView({ block: 'start' });
    });
  };
}

/* ---------- Séance du jour et simulations : plusieurs épreuves à la suite ---------- */
function showSeries(kind) {
  const isDaily = kind === 'jour';
  const plan = isDaily
    ? chooseDaily(MODS, store.entries())
    : SIMS[kind].ids.map(id => ({ m: byId[id], r: null }));
  const title = isDaily ? 'Séance du jour' : SIMS[kind].name;
  app.innerHTML = `${crumbTo('#/entrainement', 'S\'entraîner')}<h1>${title}</h1>
    <p class="sub">${isDaily ? 'Trois épreuves en version courte, choisies là où ton taux de réussite récent est le plus bas.'
      : `Toutes les épreuves à la suite, dans leur format complet, environ ${simMinutes(kind)} min. Mets-toi au calme, sans téléphone qui sonne, comme le jour J.`}</p>
    <div class="setup"><ol class="plan">${plan.map(p => `<li><strong>${p.m.name}</strong>${isDaily ? ' : ' + (p.r == null ? 'pas encore essayée' : 'réussite récente ' + pct(p.r)) : ''}</li>`).join('')}</ol>
    <button class="btn go" type="button">Commencer</button></div>
    <section class="card run hide"></section>`;
  const run = app.querySelector('.run');
  let idx = 0; const done = [];
  const before = badges(store.entries(), badgeCtx());
  const quit = () => { cleanup?.(); cleanup = null; setRunning(false); if (done.length) summary(); else showSeries(kind); };
  function step() {
    const m = plan[idx].m;
    run.innerHTML = `${focusBar(`${title} · ${idx + 1} / ${plan.length}`, 'Arrêter la série')}<p class="kicker">${m.name}</p><p class="sub sintro">${m.intro || m.desc}</p><div class="inner"></div>`;
    const inner = run.querySelector('.inner');
    setRunning(true);
    run.querySelector('.fx').onclick = quit;
    cleanup = runModule(inner, m, { level: levelOf(m), short: isDaily }, (e, res) => {
      cleanup = null; setRunning(false);
      if (e) done.push([m, e]);
      idx++;
      inner.innerHTML = (e ? resultsHTML(m, e, res) : '<p>Épreuve passée.</p>') +
        `<div class="row" style="margin-top:16px"><button class="btn nx" type="button">${idx < plan.length ? 'Épreuve suivante' : 'Terminer'}</button></div>`;
      inner.querySelector('.nx').onclick = () => idx < plan.length ? step() : summary();
    });
  }
  function summary() {
    if (isDaily && done.length === plan.length) store.pref('dailyDone', dayKey(new Date()));
    else if (!isDaily && done.length === plan.length) store.pref('sims', [...new Set([...(store.pref('sims') || []), kind])]);
    const avg = done.length ? done.reduce((s, [, e]) => s + e.rate, 0) / done.length : 0;
    const weakest = done.slice().sort((a, b) => a[1].rate - b[1].rate)[0];
    run.innerHTML = `<h2 class="resh">${isDaily ? 'Séance terminée' : 'Simulation terminée'}</h2>
      <div class="res">${done.map(([m, e]) => `<div><small>${m.name}</small><strong>${pct(e.rate)}</strong></div>`).join('')}</div>
      <p class="sub" style="margin:12px 0 0">Réussite moyenne : <b>${pct(avg)}</b>.${weakest ? ` À retravailler en priorité : <a href="#/m/${weakest[0].id}">${weakest[0].name}</a>.` : ''}</p>
      ${done.length ? rewardHTML(done[done.length - 1][1], before) : ''}
      <div class="row" style="margin-top:16px"><a class="btn" href="#/">Check-list du jour</a><a class="btn alt" href="#/progres">Mes progrès</a></div>`;
  }
  app.querySelector('.go').onclick = () => { app.querySelector('.setup').classList.add('hide'); run.classList.remove('hide'); step(); };
}

/* ---------- Progrès et badges ---------- */
function lvlName(m, lvl) {
  if (lvl == null || lvl === '') return '';
  const base = m.levels?.find(l => l.id === String(lvl).replace(m.toggle?.id ?? '§', ''))?.name ?? '';
  const tog = m.toggle && String(lvl).endsWith(m.toggle.id) ? ' + 3e tâche' : '';
  return (base + tog).trim();
}

function showProgress() {
  const hist = store.entries(), g = grade(totalXP(hist)), bs = badges(hist, badgeCtx());
  const learn = learnSummary();
  const groupT = gid => learn.rows.filter(r => r.ch.group === gid).reduce((a, { t }) => {
    for (const k of ['fresh', 'learning', 'known', 'total']) a[k] += t[k];
    return a;
  }, { fresh: 0, learning: 0, known: 0, total: 0 });
  const week = hist.filter(e => String(e.m).startsWith('learn.') && Date.now() - new Date(e.d) < 7 * 864e5).reduce((s, e) => s + (e.n || 0), 0);
  const blocks = MODS.map(m => {
    const all = hist.filter(e => e.m === m.id);
    if (!all.length) return '';
    // On trace le niveau utilisé en dernier (comparer des niveaux différents n'aurait pas de sens).
    const lvl = all[all.length - 1].lvl, es = all.filter(e => e.lvl == lvl).slice(-30);
    const rate = es.reduce((s, e) => s + (e.rate || 0), 0) / es.length;
    const withAvg = es.filter(e => e.avg != null);
    const avg = withAvg.length ? withAvg.reduce((s, e) => s + e.avg, 0) / withAvg.length : null;
    const name = lvlName(m, lvl);
    return `<section class="prog"><h3>${m.name}${name ? ` <small>· ${name}</small>` : ''}</h3>
      ${lineChart(es.map(e => e.score), { label: 'Score des ' + es.length + ' dernières séances' })}
      <p class="sub">Score par séance (${es.length} dernière${es.length > 1 ? 's' : ''}${m.better === 'low' ? ', plus bas = mieux' : ''}) · dernière ${fmtDate(es[es.length - 1].d)}</p>
      <div class="res"><div><small>Taux de réussite</small><strong>${pct(rate)}</strong></div>
      <div><small>Temps moyen / question</small><strong>${avg != null ? (avg / 1000).toFixed(1).replace('.', ',') + ' s' : '—'}</strong></div>
      <div><small>Record</small><strong>${m.fmt(store.best(m.id, m.better, lvl))}</strong></div>
      <div><small>Séances (tous niveaux)</small><strong>${all.length}</strong></div></div></section>`;
  }).filter(Boolean);
  const never = MODS.filter(m => !hist.some(e => e.m === m.id));
  const st = sync.status();
  app.innerHTML = `<h1>Progrès</h1>
    ${!st.enabled ? '' : st.email
      ? `<p class="acct"><a href="#/compte">Compte : ${esc(st.email)} · ${esc(syncLine(st))}</a></p>`
      : '<a class="acctcta" href="#/compte"><strong>Retrouve tes stats partout</strong><span>Crée un compte ou connecte-toi : tes séances seront sauvegardées en ligne.</span></a>'}
    <section class="hero"><div class="hstat wide"><small>Grade</small><strong class="gname">${g.name}</strong><span class="xpbar"><i style="width:${Math.round(g.frac * 100)}%"></i></span><span>${g.xp} pts${g.next ? ` · ${g.toNext} avant « ${g.next} »` : ''}</span></div>
      <div class="hstat"><small>Séances</small><strong>${hist.length}</strong><span>au total</span></div>
      <div class="hstat"><small>Série</small><strong>${streak(hist)}</strong><span>record : ${plural(bestStreak(hist), 'jour')}</span></div></section>

    <h2>Apprendre</h2>
    <div class="lsum">${stackBar(learn)}</div>
    <ul class="rows">${GROUPS.map(gr => { const t = groupT(gr.id); return `<li><a class="rowl" href="#/apprendre"><span class="rt"><strong>${gr.name}</strong>${stackBar(t, false)}</span><span class="rm">${t.known} / ${t.total} sues</span></a></li>`; }).join('')}</ul>
    <p class="callg">${week ? `${plural(week, 'carte')} revue${week > 1 ? 's' : ''} ces 7 derniers jours.` : 'Aucune carte revue ces 7 derniers jours.'} ${learn.due ? `<a href="#/apprendre/revision">${plural(learn.due, 'carte')} à revoir aujourd'hui</a>.` : ''}</p>

    <h2>Badges <small class="sub">${bs.filter(b => b.got).length} / ${bs.length}</small></h2>
    <ul class="badges">${bs.map(b => `<li class="${b.got ? 'got' : ''}"><span class="medal" aria-hidden="true"></span><b>${b.name}</b><small>${b.desc}</small></li>`).join('')}</ul>

    <h2>Épreuves</h2>
    <p class="sub">Pour chaque épreuve : l'évolution du score au niveau utilisé en dernier, le taux de réussite et le temps moyen par question (30 dernières séances de ce niveau).</p>
    ${blocks.join('') || '<p>Pas encore de séance : lance la <a href="#/jour">séance du jour</a>.</p>'}
    ${never.length ? `<p class="sub">Jamais essayées : ${never.map(m => `<a href="#/m/${m.id}">${m.name}</a>`).join(', ')}.</p>` : ''}
    <p><a href="#/donnees">Sauvegarder ou transférer mes données</a></p>`;
}

function showData() {
  app.innerHTML = `${crumbTo('#/progres', 'Progrès')}<h1>Mes données</h1>
    <p class="sub">${sync.status().email ? 'Tes données sont sauvegardées dans ton <a href="#/compte">compte</a>. Tu peux aussi en garder une copie en texte' : 'Tout est enregistré sur cet appareil uniquement (ou dans ton <a href="#/compte">compte</a> si tu te connectes). Pour sauvegarder ou changer d\'appareil sans compte'} : copie le texte ci-dessous et garde-le (notes, e-mail à toi-même). Pour restaurer : colle un texte exporté puis « Importer ».</p>
    <h2>Exporter</h2>
    <textarea class="data" readonly rows="6" aria-label="Données exportées">${store.exportJSON().replace(/</g, '&lt;')}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn copy" type="button">Copier</button><span class="sub cmsg" style="margin:0"></span></div>
    <h2>Importer</h2>
    <textarea class="data imp" rows="6" placeholder="Colle ici un export PilotPrep" aria-label="Données à importer"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn alt doimp" type="button">Importer (remplace les données actuelles)</button></div>
    <p class="fb imsg"></p>`;
  const out = app.querySelector('.data');
  app.querySelector('.copy').onclick = async () => {
    const msg = app.querySelector('.cmsg');
    try { await navigator.clipboard.writeText(out.value); msg.textContent = 'Copié.'; }
    catch { out.select(); out.setSelectionRange(0, out.value.length); msg.textContent = 'Texte sélectionné : utilise « Copier » du téléphone.'; }
  };
  app.querySelector('.doimp').onclick = () => {
    const msg = app.querySelector('.imsg'), txt = app.querySelector('.imp').value.trim();
    if (!txt) { msg.className = 'fb imsg ko'; msg.textContent = 'Colle d\'abord un texte exporté.'; return; }
    if (store.entries().length && !confirm('Remplacer tes données actuelles par celles collées ?')) return;
    try { const n = store.importJSON(txt); msg.className = 'fb imsg ok'; msg.textContent = n + ' séance(s) importée(s).'; out.value = store.exportJSON(); }
    catch (e) { msg.className = 'fb imsg ko'; msg.textContent = 'Import impossible : ' + (e instanceof SyntaxError ? 'ce n\'est pas du JSON valide.' : e.message); }
  };
}

// Retour depuis un lien reçu par e-mail (confirmation du compte, mot de passe oublié).
const auth = sync.parseAuthHash(location.hash);
if (auth) {
  if (auth.session) sync.adoptSession(auth.session);
  pendingAuth = auth.error ? { message: 'Lien invalide ou expiré : ' + auth.error, ko: true }
    : { recovery: auth.type === 'recovery', message: auth.type === 'recovery' ? 'Choisis ton nouveau mot de passe ci-dessous.' : 'Adresse confirmée : tu es connecté.' };
  history.replaceState(null, '', location.pathname + '#/compte'); // retire les jetons de l'adresse
}
// Des séances d'un autre appareil arrivent : on redessine la page si c'est un tableau de bord (jamais pendant un exercice).
sync.onPulled(() => { if (!document.body.classList.contains('running') && ['', 'progres', 'entrainement'].includes(current)) route(); });

window.addEventListener('hashchange', route);
route();
sync.startAutoSync();

// Service worker : permet à l'app de fonctionner hors ligne une fois installée.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
