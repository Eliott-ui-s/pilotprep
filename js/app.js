// Point d'entrée : un petit « routeur » qui affiche un écran selon l'adresse après le #.
//   #/            accueil
//   #/m/<id>      un module
//   #/jour        séance du jour
//   #/sim/<id>    simulation complète (cso ou secma)
//   #/apprendre   cours et cartes à mémoriser (js/pages/apprendre.js)
//   #/parcours    étapes de la sélection, conseils, entretien
//   #/sport       Luc Léger, maintien, tractions
//   #/progres     graphiques, badges
//   #/donnees     export / import des données
//   #/compte      connexion et synchronisation des stats
// Changer de # ne recharge pas la page : on redessine juste le contenu de <main>.

import MODS, { PHASES, SIMS } from './modules/index.js';
import { runModule, resultsHTML } from './core/engine.js';
import * as store from './core/store.js';
import { chooseDaily } from './core/plan.js';
import { lineChart } from './core/chart.js';
import { streak, bestStreak, lastDays, totalXP, xpOf, grade, badges, readiness, dayKey } from './core/motivation.js';
import { showParcours } from './pages/parcours.js';
import { showSport } from './pages/sport.js';
import { showCompte, syncLine } from './pages/compte.js';
import { showApprendre } from './pages/apprendre.js';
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
const crumb = '<p class="crumb"><a href="#/">← Accueil</a></p>';
const badgeCtx = () => ({ ids: MODS.map(m => m.id), better: Object.fromEntries(MODS.map(m => [m.id, m.better])), sims: store.pref('sims') || [] });
const pct = x => Math.round(x * 100) + ' %';
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;

/** Pendant un exercice : intro et barre de navigation masquées (l'exercice tient dans l'écran). */
function setRunning(on) { app.classList.toggle('running', on); document.body.classList.toggle('running', on); if (on) window.scrollTo(0, 0); }

let current = '', pendingAuth = null;
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  setRunning(false);
  window.scrollTo(0, 0);
  const [, a, b] = (location.hash.slice(1) || '/').split('/');
  current = a || '';
  const tab = ['apprendre', 'parcours', 'sport', 'progres', 'donnees', 'compte'].includes(a) ? (a === 'donnees' || a === 'compte' ? 'progres' : a) : '';
  document.querySelectorAll('.tabbar a').forEach(l => l.dataset.r === tab ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  if (a === 'm' && byId[b]) return showModule(byId[b]);
  if (a === 'jour') return showSeries('jour');
  if (a === 'sim' && SIMS[b]) return showSeries(b);
  if (a === 'apprendre') { cleanup = showApprendre(app, b, { before: () => badges(store.entries(), badgeCtx()), reward: rewardHTML }); return; }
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

/* ---------- Accueil ---------- */
function showHome() {
  const hist = store.entries(), s = streak(hist), g = grade(totalXP(hist));
  const todayDone = hist.some(e => dayKey(e.d) === dayKey(new Date()));
  const dailyDone = store.pref('dailyDone') === dayKey(new Date());
  const days = lastDays(hist, 28);
  const target = store.pref('cible'), jm = target ? Math.ceil((new Date(target + 'T08:00') - new Date()) / 864e5) : null;
  app.innerHTML = `
  <section class="hero">
    <div class="hstat"><small>Série</small><strong>${s}</strong><span>jour${s > 1 ? 's' : ''} d'affilée</span></div>
    <div class="hstat wide"><small>Grade</small><strong class="gname">${g.name}</strong>
      <span class="xpbar" role="img" aria-label="Progression vers le grade suivant"><i style="width:${Math.round(g.frac * 100)}%"></i></span>
      <span>${g.next ? `${g.toNext} pts avant « ${g.next} »` : 'Grade maximum'}</span></div>
    ${jm > 0 ? `<div class="hstat"><small>Objectif</small><strong>J − ${jm}</strong><span>avant tes tests</span></div>` : ''}
  </section>
  <p class="sub" style="margin:10px 0 16px">${!hist.length ? 'Bienvenue ! Commence par la séance du jour, ou lis le <a href="#/parcours">parcours de sélection</a>.' :
    todayDone ? (dailyDone ? 'Séance du jour faite. Bravo : la régularité fait la différence.' : 'Tu t\'es entraîné aujourd\'hui. La séance du jour cible tes points faibles.') :
    s ? `Entraîne-toi aujourd'hui pour passer à ${s + 1} jours d'affilée.` : 'Une séance aujourd\'hui pour lancer une nouvelle série.'}</p>

  <a class="daily${dailyDone ? ' done' : ''}" href="#/jour"><small>${dailyDone ? 'Faite aujourd\'hui ✓' : 'Séance du jour'}</small><strong>3 épreuves · environ 10 min</strong><span>Choisies là où tu es le moins à l'aise</span></a>

  <a class="learnlink" href="#/apprendre"><strong>Apprendre les bases</strong><span>Tables, alphabet radio, culture aéronautique, anglais, entretien : cours et cartes à mémoriser.</span></a>

  <div class="cal" role="img" aria-label="Entraînements des 4 dernières semaines">${days.map(d => `<i class="${d.n ? (d.n > 2 ? 'l3' : 'l' + d.n) : ''}${d.k === dayKey(new Date()) ? ' today' : ''}" title="${d.k} : ${d.n} séance(s)"></i>`).join('')}</div>
  <p class="callg">4 dernières semaines · record de série : ${plural(bestStreak(hist), 'jour')}</p>
  ${sync.enabled() && !sync.status().email ? '<p class="callg"><a href="#/compte">Crée un compte pour retrouver tes stats sur tous tes appareils →</a></p>' : ''}

  ${PHASES.map(ph => {
    const mods = MODS.filter(m => m.phase === ph.id), r = readiness(mods, hist);
    return `<section class="phase">
      <div class="phead"><div><h2>${ph.name}</h2><p class="sub">${ph.desc}</p></div>
        <div class="ready" title="Réussite moyenne récente sur les épreuves essayées"><strong>${r.tried ? pct(r.rate) : '—'}</strong><small>${r.tried}/${r.total} essayées</small></div></div>
      <ul class="mods">${mods.map(m => {
        const es = hist.filter(e => e.m === m.id), last = es[es.length - 1];
        const stat = last ? `Record ${m.fmt(store.best(m.id, m.better, last.lvl))} · ${fmtDate(last.d)}` : 'Jamais fait';
        return `<li><a class="mod" href="#/m/${m.id}"><strong>${m.name}</strong><span>${m.desc}</span><small>${stat}</small></a></li>`;
      }).join('')}</ul>
      ${SIMS[ph.id] ? `<a class="simlink" href="#/sim/${ph.id}">${SIMS[ph.id].name} : toutes les épreuves au format réel →</a>` : ''}
    </section>`;
  }).join('')}`;
}

/* ---------- Page d'un module ---------- */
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
  app.innerHTML = `${crumb}<h1>${m.name}</h1><p class="sub">${m.intro || m.desc}</p>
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
    setRunning(true);
    cleanup = runModule(run, m, { level: levelOf(m) }, (e, res) => {
      cleanup = null; setRunning(false);
      if (!e) return showModule(m);
      run.innerHTML = resultsHTML(m, e, res) + rewardHTML(e, before) +
        `<div class="row" style="margin-top:16px"><button class="btn again" type="button">Recommencer</button><a class="btn alt" href="#/">Accueil</a></div>`;
      run.querySelector('.again').onclick = () => showModule(m);
      run.scrollIntoView({ block: 'start' });
    });
  };
}

/* ---------- Séance du jour et simulations : plusieurs modules à la suite ---------- */
function showSeries(kind) {
  const isDaily = kind === 'jour';
  const plan = isDaily
    ? chooseDaily(MODS, store.entries())
    : SIMS[kind].ids.map(id => ({ m: byId[id], r: null }));
  const title = isDaily ? 'Séance du jour' : SIMS[kind].name;
  const total = isDaily ? '' : ` · environ ${Math.round(plan.reduce((s, p) => s + (p.m.cfg.sec || 120), 0) / 60)} min`;
  app.innerHTML = `${crumb}<h1>${title}</h1>
    <p class="sub">${isDaily ? 'Trois épreuves en version courte, choisies là où ton taux de réussite récent est le plus bas.'
      : `Toutes les épreuves à la suite, dans leur format complet${total}. Mets-toi au calme, sans téléphone qui sonne, comme le jour J.`}</p>
    <div class="setup"><ol class="plan">${plan.map(p => `<li><strong>${p.m.name}</strong>${isDaily ? ' — ' + (p.r == null ? 'pas encore essayé' : 'réussite récente ' + pct(p.r)) : ''}</li>`).join('')}</ol>
    <button class="btn go" type="button">Commencer</button></div>
    <section class="card run hide"></section>`;
  const run = app.querySelector('.run');
  let idx = 0; const done = [];
  const before = badges(store.entries(), badgeCtx());
  function step() {
    const m = plan[idx].m;
    run.innerHTML = `<p class="kicker">${idx + 1} / ${plan.length} · ${m.name}</p><p class="sub sintro">${m.intro || m.desc}</p><div class="inner"></div>`;
    const inner = run.querySelector('.inner');
    setRunning(true);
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
    if (isDaily) store.pref('dailyDone', dayKey(new Date()));
    else if (done.length === plan.length) store.pref('sims', [...new Set([...(store.pref('sims') || []), kind])]);
    const avg = done.length ? done.reduce((s, [, e]) => s + e.rate, 0) / done.length : 0;
    const weakest = done.slice().sort((a, b) => a[1].rate - b[1].rate)[0];
    run.innerHTML = `<h2 class="resh">${isDaily ? 'Séance terminée' : 'Simulation terminée'}</h2>
      <div class="res">${done.map(([m, e]) => `<div><small>${m.name}</small><strong>${pct(e.rate)}</strong></div>`).join('')}</div>
      <p class="sub" style="margin:12px 0 0">Réussite moyenne : <b>${pct(avg)}</b>.${weakest ? ` À retravailler en priorité : <a href="#/m/${weakest[0].id}">${weakest[0].name}</a>.` : ''}</p>
      ${done.length ? rewardHTML(done[done.length - 1][1], before) : ''}
      <div class="row" style="margin-top:16px"><a class="btn" href="#/">Accueil</a><a class="btn alt" href="#/progres">Mes progrès</a></div>`;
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
  const blocks = MODS.map(m => {
    const all = hist.filter(e => e.m === m.id);
    if (!all.length) return '';
    // On trace le niveau utilisé en dernier (comparer des niveaux différents n'aurait pas de sens).
    const lvl = all[all.length - 1].lvl, es = all.filter(e => e.lvl == lvl).slice(-30);
    const rate = es.reduce((s, e) => s + (e.rate || 0), 0) / es.length;
    const withAvg = es.filter(e => e.avg != null);
    const avg = withAvg.length ? withAvg.reduce((s, e) => s + e.avg, 0) / withAvg.length : null;
    const name = lvlName(m, lvl);
    return `<section class="prog"><h2>${m.name}${name ? ` <small>· ${name}</small>` : ''}</h2>
      ${lineChart(es.map(e => e.score), { label: 'Score des ' + es.length + ' dernières séances' })}
      <p class="sub">Score par séance (${es.length} dernière${es.length > 1 ? 's' : ''}${m.better === 'low' ? ', plus bas = mieux' : ''}) · dernière ${fmtDate(es[es.length - 1].d)}</p>
      <div class="res"><div><small>Taux de réussite</small><strong>${pct(rate)}</strong></div>
      <div><small>Temps moyen / question</small><strong>${avg != null ? (avg / 1000).toFixed(1).replace('.', ',') + ' s' : '—'}</strong></div>
      <div><small>Record</small><strong>${m.fmt(store.best(m.id, m.better, lvl))}</strong></div>
      <div><small>Séances (tous niveaux)</small><strong>${all.length}</strong></div></div></section>`;
  }).filter(Boolean);
  const never = MODS.filter(m => !hist.some(e => e.m === m.id));
  const st = sync.status();
  app.innerHTML = `${crumb}<h1>Progrès</h1>
    ${!st.enabled ? '' : st.email
      ? `<p class="acct"><a href="#/compte">Compte : ${esc(st.email)} · ${esc(syncLine(st))}</a></p>`
      : '<a class="acctcta" href="#/compte"><strong>Retrouve tes stats partout</strong><span>Crée un compte ou connecte-toi : tes séances seront sauvegardées en ligne.</span></a>'}
    <section class="hero"><div class="hstat wide"><small>Grade</small><strong class="gname">${g.name}</strong><span class="xpbar"><i style="width:${Math.round(g.frac * 100)}%"></i></span><span>${g.xp} pts${g.next ? ` · ${g.toNext} avant « ${g.next} »` : ''}</span></div>
      <div class="hstat"><small>Séances</small><strong>${hist.length}</strong><span>au total</span></div>
      <div class="hstat"><small>Série</small><strong>${streak(hist)}</strong><span>record : ${plural(bestStreak(hist), 'jour')}</span></div></section>
    <h2>Badges <small class="sub">${bs.filter(b => b.got).length} / ${bs.length}</small></h2>
    <ul class="badges">${bs.map(b => `<li class="${b.got ? 'got' : ''}"><span class="medal" aria-hidden="true"></span><b>${b.name}</b><small>${b.desc}</small></li>`).join('')}</ul>
    <p class="sub">Pour chaque épreuve : l'évolution du score au niveau utilisé en dernier, le taux de réussite et le temps moyen par question (30 dernières séances de ce niveau).</p>
    ${blocks.join('') || '<p>Pas encore de séance : lance la <a href="#/jour">séance du jour</a>.</p>'}
    ${never.length ? `<p class="sub">Jamais essayées : ${never.map(m => `<a href="#/m/${m.id}">${m.name}</a>`).join(', ')}.</p>` : ''}
    <p><a href="#/donnees">Sauvegarder ou transférer mes données →</a></p>`;
}

function showData() {
  app.innerHTML = `${crumb}<h1>Mes données</h1>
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
// Des séances d'un autre appareil arrivent : on redessine l'accueil ou les progrès (jamais pendant un exercice).
sync.onPulled(() => { if (!document.body.classList.contains('running') && (current === '' || current === 'progres')) route(); });

window.addEventListener('hashchange', route);
route();
sync.startAutoSync();

// Service worker : permet à l'app de fonctionner hors ligne une fois installée.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
