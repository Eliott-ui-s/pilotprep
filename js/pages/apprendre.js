// Page « Apprendre » : les cours (bases et notions à connaître) et les cartes de mémorisation.
//   #/apprendre            liste des chapitres + révisions du jour
//   #/apprendre/<id>       un chapitre : cours, cartes, test
//   #/apprendre/revision   toutes les cartes à revoir aujourd'hui, tous chapitres mélangés
// La progression de chaque carte est gardée dans les préférences (clé « L.<chapitre> »),
// donc sauvegardée et synchronisée avec le compte comme le reste. Voir js/core/srs.js.
// Chaque séance terminée est aussi ajoutée à l'historique (m = « learn.… ») : elle compte
// pour la série de jours et les points.
import * as store from '../core/store.js';
import { CHAPTERS, GROUPS, cardsOf } from '../learn/index.js';
import { answer, dayNum, mastery, pickSession, boxOf, KNOWN } from '../core/srs.js';
import { shuffle } from '../core/random.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const FAST = new Set(['tables', 'carres']); // réponse attendue « par cœur » : plus de 5 s = pas encore su
const SLOW_MS = 5000;
const stateOf = ch => store.pref('L.' + ch.id) || {};
const pct = x => Math.round(x * 100) + ' %';

function counts(ch, today = dayNum()) {
  const st = stateOf(ch), cs = cardsOf(ch), ids = cs.map(c => c.id);
  const due = ids.filter(id => st[id] && st[id][1] <= today).length;
  return { ...mastery(st, ids), due, fresh: ids.filter(id => !st[id]).length };
}
const bar = frac => `<span class="lbar" role="img" aria-label="${pct(frac)} su"><i style="width:${Math.round(frac * 100)}%"></i></span>`;

/** Point d'entrée appelé par le routeur. ctx = { before(), reward(entry, before) }. Renvoie une fonction de nettoyage. */
export function showApprendre(app, sub, ctx) {
  if (sub === 'revision') return showMix(app, ctx);
  if (byId[sub]) return showChapter(app, byId[sub], ctx);
  showIndex(app);
  return null;
}

/* ---------- Liste des chapitres ---------- */
function showIndex(app) {
  const today = dayNum(), all = CHAPTERS.map(ch => [ch, counts(ch, today)]);
  const due = all.reduce((s, [, c]) => s + c.due, 0);
  const known = all.reduce((s, [, c]) => s + c.known, 0), total = all.reduce((s, [, c]) => s + c.total, 0);
  app.innerHTML = `
  <h1>Apprendre</h1>
  <p class="sub">Les bases et les notions à connaître pour toutes les épreuves : un cours court par chapitre, puis des cartes qui reviennent au bon moment jusqu'à ce que tu les saches par cœur. Ta progression est sauvegardée avec tes stats.</p>
  <a class="daily${due ? '' : ' done'}" href="#/apprendre/revision"><small>${due ? 'Révisions du jour' : 'Rien à revoir aujourd\'hui ✓'}</small>
    <strong>${due ? `${due} carte${due > 1 ? 's' : ''} à revoir` : 'Apprends de nouvelles cartes'}</strong>
    <span>${due ? 'Tous chapitres mélangés · quelques minutes' : 'Choisis un chapitre ci-dessous'}</span></a>
  <p class="callg">${known} / ${total} cartes sues au total</p>
  ${GROUPS.map(g => `<section class="phase"><div class="phead"><div><h2>${g.name}</h2><p class="sub">${g.desc}</p></div></div>
    <ul class="mods">${all.filter(([ch]) => ch.group === g.id).map(([ch, c]) => `<li><a class="mod" href="#/apprendre/${ch.id}">
      <strong>${ch.name}</strong><span>${ch.desc}</span>${bar(c.frac)}
      <small>${c.seen ? `${c.known} / ${c.total} sues${c.due ? ` · <b class="due">${c.due} à revoir</b>` : ''}` : `${c.total} cartes · pas encore commencé`}</small></a></li>`).join('')}</ul></section>`).join('')}`;
}

/* ---------- Un chapitre ---------- */
function showChapter(app, ch, ctx) {
  let focus = null; // tables : une seule table à travailler (ou toutes)
  const cards = () => cardsOf(ch).filter(c => focus == null || c.fa === focus || c.fb === focus);
  function draw() {
    const c = counts(ch), st = stateOf(ch), first = !c.seen;
    const sess = pickSession(st, cards().map(x => x.id), { n: 15 }).length;
    app.innerHTML = `<p class="crumb"><a href="#/apprendre">← Apprendre</a></p>
    <h1>${ch.name}</h1><p class="sub">${ch.desc}</p>
    <div class="setup">
      <div class="lstat">${bar(c.frac)}<span><b>${c.known}</b> / ${c.total} sues · ${c.due} à revoir · ${c.fresh} nouvelles</span></div>
      ${ch.kind === 'tables' ? `<div class="seg" role="group" aria-label="Table à travailler">
        <button type="button" data-f="" aria-pressed="${focus == null}">Toutes</button>${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<button type="button" data-f="${n}" aria-pressed="${focus === n}">× ${n}</button>`).join('')}</div>` : ''}
      <div class="row"><button class="btn mem" type="button">Mémoriser · ${sess} carte${sess > 1 ? 's' : ''}</button>
      <button class="btn alt tst" type="button">Me tester</button></div>
      <p class="sub small">${first ? 'Commence par lire le cours ci-dessous, puis « Mémoriser ».' : 'Une carte réussie revient dans 1, 2, 4, 8 puis 16 jours ; une carte ratée revient tout de suite.'}</p>
      ${ch.kind === 'tables' ? tablesGrid(ch, st) : ''}
    </div>
    <section class="card run hide"></section>
    <article class="lesson">${ch.lesson.map(s => `<h2>${s.h}</h2>${s.html}`).join('')}</article>
    <details class="allcards"><summary>Toutes les cartes (${cardsOf(ch).length})</summary>
      <ul>${cardsOf(ch).map(k => `<li class="b${Math.max(-1, Math.min(boxOf(st, k.id), KNOWN))}"><span>${esc(k.q)}</span><b>${esc(k.a)}</b></li>`).join('')}</ul></details>`;
    app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { focus = b.dataset.f ? Number(b.dataset.f) : null; draw(); });
    const go = mode => {
      const ids = mode === 'mem' ? pickSession(stateOf(ch), cards().map(x => x.id), { n: 15 })
        : shuffle(cards().map(x => x.id)).slice(0, ch.kind === 'tables' ? 20 : 10);
      const list = ids.map(id => ({ ch, card: cardsOf(ch).find(k => k.id === id) }));
      app.querySelector('.setup').classList.add('hide');
      app.querySelector('.lesson').classList.add('hide');
      app.querySelector('.allcards').classList.add('hide');
      const run = app.querySelector('.run'); run.classList.remove('hide');
      stop = runSession(run, list, mode, 'learn.' + ch.id, ctx, draw);
    };
    app.querySelector('.mem').onclick = () => go('mem');
    app.querySelector('.tst').onclick = () => go('test');
  }
  let stop = null;
  draw();
  return () => stop?.();
}

function tablesGrid(ch, st) {
  const N = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const cell = (a, b) => { const id = `${Math.min(a, b)}x${Math.max(a, b)}`, bx = boxOf(st, id); return `<td class="b${Math.max(-1, Math.min(bx, KNOWN))}" title="${a} × ${b} = ${a * b}">${a * b}</td>`; };
  return `<div class="tgrid-wrap"><table class="tgrid" aria-label="Grille des tables : couleur = degré de mémorisation">
    <thead><tr><th>×</th>${N.map(n => `<th>${n}</th>`).join('')}</tr></thead>
    <tbody>${N.map(a => `<tr><th>${a}</th>${N.map(b => cell(a, b)).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="legend"><span class="b-1"></span>pas vu <span class="b0"></span>à apprendre <span class="b1"></span>en cours <span class="b3"></span>su</p>`;
}

/* ---------- Révisions du jour (tous chapitres) ---------- */
function showMix(app, ctx) {
  const today = dayNum(), list = [];
  for (const ch of CHAPTERS) {
    const st = stateOf(ch);
    for (const c of cardsOf(ch)) if (st[c.id] && st[c.id][1] <= today) list.push({ ch, card: c, b: boxOf(st, c.id) + Math.random() });
  }
  list.sort((x, y) => x.b - y.b);
  const items = shuffle(list.slice(0, 25));
  app.innerHTML = `<p class="crumb"><a href="#/apprendre">← Apprendre</a></p><h1>Révisions du jour</h1>
    <p class="sub">${items.length ? `${items.length} carte${items.length > 1 ? 's' : ''} de tous les chapitres, celles que tu sais le moins en premier.` : 'Aucune carte à revoir aujourd\'hui. Choisis un chapitre pour en apprendre de nouvelles.'}</p>
    <section class="card run${items.length ? '' : ' hide'}"></section>
    ${items.length ? '' : '<p><a class="btn" href="#/apprendre">Voir les chapitres</a></p>'}`;
  if (!items.length) return null;
  return runSession(app.querySelector('.run'), items, 'mem', 'learn.mix', ctx, () => showMix(app, ctx));
}

/* ---------- Déroulé d'une séance ---------- */
// mode 'mem' : cartes à retourner (ou à taper si la réponse est un nombre) ;
// mode 'test' : QCM (ou réponse tapée), sans voir la réponse avant.
function runSession(run, items, mode, histId, ctx, back) {
  const before = ctx.before();
  const t0 = Date.now();
  let i = 0, ok = 0, ko = 0, times = [], timer = 0, alive = true;
  const res = [];

  function save(it, good, ms) {
    const fast = FAST.has(it.ch.id) && it.card.num;
    const st = { ...stateOf(it.ch) };
    st[it.card.id] = answer(st[it.card.id], good, Date.now(), good && fast && ms > SLOW_MS);
    store.pref('L.' + it.ch.id, st);
    good ? ok++ : ko++; times.push(ms);
    res.push({ it, good, slow: good && fast && ms > SLOW_MS });
  }

  function next() {
    clearTimeout(timer);
    if (!alive) return;
    if (i >= items.length) return finish();
    const it = items[i], c = it.card, started = Date.now();
    const qText = it.ch.kind === 'tables' && Math.random() < .5 ? `${c.fb} × ${c.fa}` : c.q;
    const head = `<div class="meta qmeta"><span>${i + 1} / ${items.length}</span><span>${esc(it.ch.name)}</span><button class="link quit" type="button">Terminer</button></div>`;
    const typed = !!c.num, qcm = !typed && mode === 'test';
    const question = c.img ? `<figure class="lphoto"><img src="${c.img}" alt="Aéronef à reconnaître"></figure><p class="prob">Quel est cet appareil ?</p>`
      : `<div class="lq ${typed && FAST.has(it.ch.id) ? 'big' : 'prob'}">${esc(qText)}${typed && FAST.has(it.ch.id) ? ' = ?' : ''}</div>`;
    run.innerHTML = `${head}${question}
      <div class="lqzone"></div><p class="fb" aria-live="polite"></p><div class="after"></div>`;
    run.querySelector('.quit').onclick = finish;
    const zone = run.querySelector('.lqzone'), fb = run.querySelector('.fb'), after = run.querySelector('.after');
    const explain = () => [c.hint, c.x].filter(Boolean).map(t => `<span class="lx">${esc(t)}</span>`).join(' ');
    const nextBtn = () => { after.innerHTML = '<div class="row nextrow"><button class="btn nx" type="button">Suivant</button></div>'; const b = after.querySelector('.nx'); b.onclick = () => { i++; next(); }; b.focus(); };

    if (typed) {
      zone.innerHTML = `<div class="row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Ta réponse" class="lin"><button class="btn chk" type="button">Valider</button></div>`;
      const inp = zone.querySelector('.lin');
      const check = () => {
        if (inp.disabled) return;
        const v = inp.value.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
        if (!v) return;
        const ms = Date.now() - started, good = Math.abs(Number(v) - Number(String(c.a).replace(',', '.'))) < 1e-9;
        inp.disabled = true; zone.querySelector('.chk').disabled = true;
        save(it, good, ms);
        const slow = res[res.length - 1].slow;
        if (good && !slow) { fb.className = 'fb ok'; fb.innerHTML = 'Juste ✓ ' + (c.x ? explain() : ''); timer = setTimeout(() => { i++; next(); }, c.x ? 1600 : 500); }
        else if (good) { fb.className = 'fb ok'; fb.innerHTML = `Juste, mais en ${(ms / 1000).toFixed(1).replace('.', ',')} s : pas encore par cœur, elle reviendra demain. ${explain()}`; nextBtn(); }
        else { fb.className = 'fb ko'; fb.innerHTML = `Réponse : <b>${esc(c.a)}</b>. ${explain()}`; nextBtn(); }
      };
      zone.querySelector('.chk').onclick = check;
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      inp.focus();
    } else if (qcm) {
      const pool = cardsOf(it.ch).filter(k => k.id !== c.id && k.a !== c.a);
      const same = pool.filter(k => k.g && k.g === c.g);
      const src = [...shuffle(same), ...shuffle(pool.filter(k => !same.includes(k)))]; // pièges du même groupe d'abord
      const wrong = [...new Set(src.map(k => k.a))].slice(0, 3);
      const choices = shuffle([c.a, ...wrong]);
      zone.innerHTML = `<div class="choices txt">${choices.map((t, k) => `<button class="choice" type="button" data-k="${k}"><span class="ctext">${esc(t)}</span></button>`).join('')}</div>`;
      zone.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        const good = choices[b.dataset.k] === c.a;
        zone.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (choices[x.dataset.k] === c.a) x.classList.add('ok'); });
        if (!good) b.classList.add('ko');
        save(it, good, Date.now() - started);
        if (good) { fb.className = 'fb ok'; fb.innerHTML = 'Juste ✓ ' + explain(); timer = setTimeout(() => { i++; next(); }, c.x ? 1600 : 700); }
        else { fb.className = 'fb ko'; fb.innerHTML = `Réponse : <b>${esc(c.a)}</b>. ${explain()}`; nextBtn(); }
      });
    } else {
      zone.innerHTML = `<p class="sub small">Dis la réponse dans ta tête, puis retourne la carte.</p><div class="row"><button class="btn flip" type="button">Voir la réponse</button></div>`;
      const flip = zone.querySelector('.flip'); flip.focus();
      flip.onclick = () => {
        const ms = Date.now() - started;
        zone.innerHTML = `<div class="lans">${esc(c.a)}</div>${c.x || c.hint ? `<p class="sub">${explain()}</p>` : ''}
          <div class="row"><button class="btn alt no" type="button">À revoir</button><button class="btn yes" type="button">Je savais</button></div>`;
        zone.querySelector('.yes').onclick = () => { save(it, true, ms); i++; next(); };
        zone.querySelector('.no').onclick = () => { save(it, false, ms); i++; next(); };
        zone.querySelector('.yes').focus();
      };
    }
  }

  // Enregistre la séance dans l'historique (une seule fois), même si on quitte la page en cours de route.
  function record() {
    alive = false;
    const n = ok + ko;
    if (!n) return null;
    const e = { m: histId, d: new Date().toISOString(), lvl: mode === 'test' ? 'test' : 'cartes', score: ok, ok, ko, n,
      rate: ok / n, avg: Math.round(times.reduce((s, x) => s + x, 0) / n), dur: Math.round((Date.now() - t0) / 1000) };
    store.addEntry(e);
    return e;
  }

  function finish() {
    clearTimeout(timer);
    if (!alive) return;
    const e = record();
    if (!e) return back();
    const n = e.n;
    const missed = res.filter(r => !r.good || r.slow);
    run.innerHTML = `<h2 class="resh">${mode === 'test' ? 'Test terminé' : 'Séance terminée'}</h2>
      <div class="res"><div><small>Justes</small><strong>${ok} / ${n}</strong></div><div><small>Réussite</small><strong>${pct(e.rate)}</strong></div></div>
      ${missed.length ? `<h3>À retenir</h3><ul class="missed">${missed.map(r => `<li><span>${esc(r.it.card.q)}</span><b>${esc(r.it.card.a)}</b></li>`).join('')}</ul>` : '<p class="fb ok">Aucune erreur. Bravo !</p>'}
      ${ctx.reward(e, before)}
      <div class="row" style="margin-top:16px"><button class="btn again" type="button">Continuer</button><a class="btn alt" href="#/apprendre">Chapitres</a></div>`;
    run.querySelector('.again').onclick = back;
    run.scrollIntoView({ block: 'start' });
  }

  next();
  return () => { clearTimeout(timer); if (alive) record(); };
}
