// Page « Apprendre » : les cours (bases et notions à connaître) et les cartes de mémorisation.
//   #/apprendre            les chapitres, les révisions du jour, le chapitre conseillé
//   #/apprendre/<id>       un chapitre : 1. lire le cours, 2. mémoriser les cartes, 3. se tester
//   #/apprendre/revision   les cartes à revoir aujourd'hui, tous chapitres mélangés
// La progression de chaque carte est gardée dans les préférences (clé « L.<chapitre> »),
// donc sauvegardée et synchronisée avec le compte comme le reste. Voir js/core/srs.js.
// Chaque séance terminée est aussi ajoutée à l'historique (m = « learn.… ») : elle compte
// pour la série de jours et les points.
import * as store from '../core/store.js';
import { CHAPTERS, GROUPS, cardsOf } from '../learn/index.js';
import { answer, dayNum, pickSession, boxOf, KNOWN, WAIT, MAXBOX } from '../core/srs.js';
import { shuffle } from '../core/random.js';
import { spread, pickDistinct, requeueAt } from '../core/order.js';
import { stateOf, tally, learnSummary, stackBar, HOW } from '../learn/progress.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const FAST = new Set(['tables', 'carres']); // réponse attendue « par cœur » : plus de 5 s = pas encore su
const SLOW_MS = 5000;
const MIX_SIZE = 20;                         // cartes par séance de révisions mélangées
const pct = x => Math.round(x * 100) + ' %';
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const newCards = n => `${n} nouvelle${n > 1 ? 's' : ''} carte${n > 1 ? 's' : ''}`;
const minutes = n => Math.max(1, Math.round(n * 9 / 60)); // environ 9 s par carte
const readTime = ch => Math.max(1, Math.round(ch.lesson.map(s => s.html.replace(/<[^>]+>/g, ' ')).join(' ').split(/\s+/).length / 200));
const keyOf = it => it.card.a; // deux cartes qui ont la même réponse ne se suivent pas
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

// Épreuves qui travaillent la même chose que le chapitre.
const RELATED = {
  tables: ['calc', 'maths'], carres: ['calc', 'maths'], fractions: ['calc', 'maths'], methodes: ['calc', 'maths'], unites: ['maths'],
  alphabet: ['memoire', 'culture'], radio: ['culture'], helico: ['culture', 'coord'], instruments: ['orientation', 'culture'],
  meteo: ['culture'], alat: ['culture'], histoire: ['culture'], anglais: ['anglais'], francais: ['vocabulaire'],
  psycho: ['suites', 'codage', 'attention', 'rotation', 'cubeseq', 'comptage'],
};

/**
 * Point d'entrée appelé par le routeur.
 * ctx = { before(), reward(entry, before), focus(on), modName(id) }. Renvoie la fonction de nettoyage.
 */
export function showApprendre(app, sub, ctx) {
  const holder = { stop: null };
  const c = { ...ctx, hold: f => { holder.stop = f; } };
  if (sub === 'revision') showMix(app, c);
  else if (byId[sub]) showChapter(app, byId[sub], c);
  else showIndex(app);
  return () => holder.stop?.();
}

/* ---------- Liste des chapitres ---------- */
function showIndex(app) {
  const S = learnSummary(), next = S.next, nt = next && S.rows.find(r => r.ch === next).t;
  app.innerHTML = `
  <h1>Apprendre</h1>
  <p class="sub">Les bases à savoir par cœur pour toutes les épreuves. Pour chaque chapitre : un cours court, puis des cartes qui reviennent juste avant que tu les oublies.</p>
  <div class="lnext">
    ${S.due ? `<a class="daily" href="#/apprendre/revision"><small>Révisions du jour</small><strong>${plural(S.due, 'carte')} à revoir</strong><span>Tous chapitres mélangés, environ ${minutes(Math.min(S.due, MIX_SIZE))} min</span></a>` : ''}
    ${next ? `<a class="${S.due ? 'learnlink' : 'daily'}" href="#/apprendre/${next.id}"><small>${nt.seen ? 'Continuer' : 'Commencer par'}</small><strong>${next.name}</strong><span>${newCards(Math.min(6, nt.fresh))}, puis la suite au prochain passage</span></a>` : ''}
  </div>
  ${S.due ? '' : `<p class="callg">Révisions du jour : rien à revoir. ${S.seen ? 'Les cartes déjà vues reviendront ici au bon moment.' : 'Les cartes que tu vas voir reviendront ici au bon moment.'}</p>`}
  <div class="lsum">${stackBar(S)}</div>
  <details class="how"><summary>Nouvelle, en cours, sue : comment ça marche ?</summary><p>${HOW}</p></details>
  ${GROUPS.map(g => `<section class="phase"><h2>${g.name}</h2><p class="sub">${g.desc}</p>
    <ul class="rows">${S.rows.filter(r => r.ch.group === g.id).map(({ ch, t }) => `<li><a class="rowl" href="#/apprendre/${ch.id}">
      <span class="rt"><strong>${ch.name}</strong>${t.seen ? stackBar(t, false) : ''}</span>
      <span class="rm">${t.seen ? `${t.known} / ${t.total} sues${t.due ? `<br><b class="due">${t.due} à revoir</b>` : ''}` : `<small>${t.total} cartes<br>pas commencé</small>`}</span></a></li>`).join('')}</ul></section>`).join('')}`;
}

/* ---------- Un chapitre ---------- */
function showChapter(app, ch, ctx) {
  let focus = null; // tables : une seule table à travailler (ou toutes)
  const all = cardsOf(ch), readKey = 'read.' + ch.id;
  const cards = () => all.filter(c => focus == null || c.fa === focus || c.fb === focus);

  function draw() {
    ctx.hold(null);
    const st = stateOf(ch), today = dayNum();
    const t = tally(st, cards(), today), tAll = tally(st, all, today);
    const sess = pickSession(st, cards().map(c => c.id), { n: 15 });
    const nNew = sess.filter(id => !st[id]).length, nRev = sess.length - nNew;
    const read = !!store.pref(readKey), primary = read || tAll.seen ? 'mem' : 'read';
    const testN = Math.min(cards().length, ch.kind === 'tables' ? 20 : 10);
    const sessTxt = nNew && nRev ? `${plural(nNew, 'nouvelle')} et ${nRev} à revoir`
      : nNew ? newCards(nNew) : nRev ? `${plural(nRev, 'carte')} à revoir` : '';
    const related = RELATED[ch.id] || [];
    app.innerHTML = `<p class="crumb"><a href="#/apprendre">← Apprendre</a></p>
    <h1>${ch.name}</h1><p class="sub">${ch.desc}</p>
    <div class="lsum">${stackBar(t)}${t.due ? `<span class="stackl"><b class="due">${t.due} à revoir aujourd'hui</b></span>` : ''}</div>
    ${ch.kind === 'tables' ? `<p class="segl" id="segl">Tables à travailler${focus == null ? ' : toutes, des plus faciles aux plus dures' : ` : celle de ${focus}`}</p>
      <div class="seg strip" role="group" aria-labelledby="segl">
      <button type="button" data-f="" aria-pressed="${focus == null}">Toutes</button>${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<button type="button" data-f="${n}" aria-pressed="${focus === n}">× ${n}</button>`).join('')}</div>` : ''}
    <ol class="chsteps">
      <li class="${read ? 'done' : ''}"><span class="cn" aria-hidden="true">${read ? CHECK : 1}</span>
        <span class="ct"><strong>Lire le cours</strong><small>${read ? 'Lu. À relire si un point bloque.' : `${readTime(ch)} min de lecture`}</small></span>
        <button class="btn${primary === 'read' ? '' : ' alt'} bread" type="button">Lire</button></li>
      <li><span class="cn" aria-hidden="true">2</span>
        <span class="ct"><strong>Mémoriser les cartes</strong><small>${sessTxt ? `${sessTxt}, environ ${minutes(sess.length)} min` : 'Tout est su : révision libre'}</small></span>
        <button class="btn${primary === 'mem' ? '' : ' alt'} bmem" type="button">Mémoriser</button></li>
      <li><span class="cn" aria-hidden="true">3</span>
        <span class="ct"><strong>Me tester</strong><small>${testN} questions au hasard, sans voir la réponse avant</small></span>
        <button class="btn alt btest" type="button">Me tester</button></li>
    </ol>
    ${ch.kind === 'tables' ? tablesGrid(st) : ''}
    ${ch.lesson.length > 2 ? `<nav class="toc" aria-label="Sommaire du cours"><p>Dans ce cours</p><ol>${ch.lesson.map((s, i) => `<li><button type="button" class="link" data-toc="${i}">${s.h}</button></li>`).join('')}</ol></nav>` : ''}
    <article class="lesson">${ch.lesson.map((s, i) => `<h2 id="l${i}">${s.h}</h2>${s.html}`).join('')}
      <div class="lend"><button class="btn bdone" type="button">${read ? 'Mémoriser les cartes' : 'J\'ai lu le cours : mémoriser les cartes'}</button></div></article>
    ${related.length || ch.id === 'entretien' ? `<h2>Pour t'entraîner</h2><p class="trainl">${related.map(id => `<a class="chip" href="#/m/${id}">${esc(ctx.modName(id) || id)}</a>`).join(' ')}${ch.id === 'entretien' ? '<a class="chip" href="#/parcours#entretien">Questions d\'entretien à voix haute</a>' : ''}</p>` : ''}
    <details class="allcards"><summary>Toutes les cartes (${all.length})</summary>
      <p class="legend"><span class="b-1"></span>nouvelle <span class="b0"></span>ratée récemment <span class="b1"></span>en cours <span class="b3"></span>sue</p>
      <ul>${all.map(k => `<li class="b${Math.max(-1, Math.min(boxOf(st, k.id), KNOWN))}"><span>${esc(k.q)}</span><b>${esc(k.a)}</b></li>`).join('')}</ul></details>`;

    app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { focus = b.dataset.f ? Number(b.dataset.f) : null; draw(); });
    app.querySelectorAll('[data-toc]').forEach(b => b.onclick = () => app.querySelector('#l' + b.dataset.toc).scrollIntoView({ behavior: smooth(), block: 'start' }));
    app.querySelector('.bread').onclick = () => (app.querySelector('.toc') || app.querySelector('.lesson')).scrollIntoView({ behavior: smooth(), block: 'start' });
    app.querySelector('.bdone').onclick = () => { if (!read) store.pref(readKey, Date.now()); go('mem'); };
    app.querySelector('.bmem').onclick = () => go('mem');
    app.querySelector('.btest').onclick = () => go('test');
  }

  function go(mode) {
    const pool = cards();
    const items = mode === 'mem'
      ? pickSession(stateOf(ch), pool.map(c => c.id), { n: 15 }).map(id => pool.find(c => c.id === id))
      : pickDistinct(shuffle(pool), ch.kind === 'tables' ? 20 : 10, c => c.a);
    runSession(app, items.map(card => ({ ch, card })), mode, 'learn.' + ch.id, ctx, () => { draw(); window.scrollTo(0, 0); }, () => {
      if (mode === 'test') return { label: 'Refaire un test', run: () => go('test') };
      const st = stateOf(ch), ids = pickSession(st, cards().map(c => c.id), { n: 15 }).filter(id => !st[id] || st[id][1] <= dayNum());
      const nNew = ids.filter(id => !st[id]).length, nDue = ids.length - nNew;
      const what = !nDue ? newCards(nNew) : !nNew ? `${nDue} à revoir` : plural(ids.length, 'carte');
      return ids.length ? { label: `Continuer : ${what}`, run: () => go('mem') } : null;
    });
  }
  draw();
}

function tablesGrid(st) {
  const N = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const cell = (a, b) => { const id = `${Math.min(a, b)}x${Math.max(a, b)}`, bx = boxOf(st, id); return `<td class="b${Math.max(-1, Math.min(bx, KNOWN))}" title="${a} × ${b} = ${a * b}">${a * b}</td>`; };
  return `<div class="tgrid-wrap"><table class="tgrid" aria-label="Grille des tables : la couleur montre ce que tu sais">
    <thead><tr><th>×</th>${N.map(n => `<th>${n}</th>`).join('')}</tr></thead>
    <tbody>${N.map(a => `<tr><th>${a}</th>${N.map(b => cell(a, b)).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="legend"><span class="b-1"></span>nouvelle <span class="b0"></span>ratée <span class="b1"></span>en cours <span class="b3"></span>sue</p>`;
}

/* ---------- Révisions du jour (tous chapitres) ---------- */
function showMix(app, ctx) {
  const today = dayNum(), list = [];
  for (const ch of CHAPTERS) {
    const st = stateOf(ch);
    for (const c of cardsOf(ch)) if (st[c.id] && st[c.id][1] <= today) list.push({ ch, card: c, b: st[c.id][0] + Math.random() });
  }
  if (!list.length) {
    const S = learnSummary();
    app.innerHTML = `<p class="crumb"><a href="#/apprendre">← Apprendre</a></p><h1>Révisions du jour</h1>
      <p class="sub">Rien à revoir aujourd'hui : les cartes déjà vues reviendront ici au bon moment.</p>
      ${S.next ? `<p><a class="btn" href="#/apprendre/${S.next.id}">Apprendre : ${S.next.name}</a></p>` : '<p><a class="btn" href="#/apprendre">Voir les chapitres</a></p>'}`;
    return;
  }
  list.sort((x, y) => x.b - y.b); // les cartes les moins sues d'abord
  runSession(app, shuffle(list.slice(0, MIX_SIZE)), 'mem', 'learn.mix', ctx, () => { location.hash = '#/apprendre'; }, () => {
    const left = learnSummary().due;
    return left ? { label: `Continuer : ${plural(left, 'carte')} à revoir`, run: () => showMix(app, ctx) } : null;
  });
}

/* ---------- Déroulé d'une séance (mode concentration) ---------- */
// mode 'mem' : cartes à retourner (ou à taper si la réponse est un nombre) ;
// mode 'test' : QCM (ou réponse tapée), sans voir la réponse avant.
// Une carte ratée revient quelques cartes plus loin (2 fois au plus). Le score de la séance
// ne compte que la première réponse à chaque carte.
function runSession(root, items, mode, histId, ctx, back, againOf) {
  const before = ctx.before(), t0 = Date.now();
  const mixed = new Set(items.map(it => it.ch.id)).size > 1;
  const queue = spread(items.map(it => ({ ...it })), keyOf);
  const first = new Map(), boxBefore = new Map(), requeued = new Map(), ms = [];
  for (const it of queue) boxBefore.set(it.card.id, boxOf(stateOf(it.ch), it.card.id));
  let pos = 0, alive = true, timer = 0, onDigit = null;
  ctx.focus(true);

  root.innerHTML = `<section class="sess" aria-label="Séance de cartes">
    <div class="sbar"><button type="button" class="fx" aria-label="Terminer la séance" title="Terminer la séance">${CROSS}</button>
      <span class="sprog" aria-hidden="true"><i></i></span><span class="scount"></span></div>
    <p class="sch"></p>
    <div class="sq"></div>
    <form class="styped hide"><input type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Ta réponse" class="lin"><button class="btn">Valider</button></form>
    <div class="szone"></div>
    <div class="sfb" aria-live="polite"></div>
    <div class="snext"></div></section>`;
  const $ = s => root.querySelector(s);
  const sq = $('.sq'), form = $('.styped'), inp = form.querySelector('input'), zone = $('.szone'), fb = $('.sfb'), nextEl = $('.snext');
  $('.fx').onclick = finish;
  const onKey = e => {
    if (!onDigit || e.target === inp || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = Number(e.key);
    if (k >= 1 && k <= 9 && onDigit(k)) e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
  ctx.hold(() => { clearTimeout(timer); if (alive) record(); });

  // grade : 'ko' (raté), 'slow' (juste mais hésité ou trop lent), 'ok' (su).
  function save(it, grade, took) {
    const st = { ...stateOf(it.ch) };
    st[it.card.id] = answer(st[it.card.id], grade !== 'ko', Date.now(), grade === 'slow');
    store.pref('L.' + it.ch.id, st);
    if (!first.has(it.card.id)) { first.set(it.card.id, { it, grade }); ms.push(took); }
    if (grade !== 'ko') return false;
    const n = requeued.get(it.card.id) || 0;
    if (n >= 2) return false;
    const p = requeueAt(queue, pos, it, 3, keyOf);
    if (p < 0) return false;
    requeued.set(it.card.id, n + 1);
    queue.splice(p, 0, { ...it, again: true });
    return true;
  }
  const nextIn = it => { const b = boxOf(stateOf(it.ch), it.card.id); return WAIT[Math.min(MAXBOX, Math.max(0, b) + 1)]; };
  const when = d => d === 1 ? 'demain' : `dans ${d} jours`;
  const explain = c => [c.hint, c.x].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join(' ');
  const later = back => back ? ' Elle revient dans quelques cartes.' : '';

  // Réponse tapée : le bouton « Valider » devient « Continuer » et le champ garde le focus
  // (le clavier du téléphone reste ouvert, Entrée passe à la suite). Sinon, bouton sous la réponse.
  function feedback(kind, html, autoMs, typed = false) {
    fb.className = 'sfb ' + kind; fb.innerHTML = html;
    const label = pos + 1 >= queue.length ? 'Voir le bilan' : 'Continuer';
    if (typed) form.querySelector('.btn').textContent = label;
    else {
      nextEl.innerHTML = `<button class="btn nx" type="button">${label}</button>`;
      const b = nextEl.querySelector('.nx'); b.onclick = advance; b.focus({ preventScroll: true });
    }
    if (autoMs) timer = setTimeout(advance, autoMs);
  }
  function advance() { clearTimeout(timer); pos++; show(); }

  function show() {
    clearTimeout(timer); onDigit = null;
    if (!alive) return;
    if (pos >= queue.length) return finish();
    const it = queue[pos], c = it.card, started = Date.now();
    $('.scount').textContent = `${pos + 1} / ${queue.length}`;
    $('.sprog i').style.width = (pos / queue.length * 100) + '%';
    $('.sch').textContent = it.again ? 'Ratée tout à l\'heure : retente-la' : mixed ? it.ch.name : boxBefore.get(c.id) < 0 ? 'Nouvelle carte' : '';
    const fast = FAST.has(it.ch.id) && !!c.num, typed = !!c.num, qcm = !typed && mode === 'test';
    const qText = it.ch.kind === 'tables' && Math.random() < .5 ? `${c.fb} × ${c.fa}` : c.q;
    sq.innerHTML = c.img
      ? `<figure class="lphoto"><img src="${c.img}" alt="Aéronef à reconnaître"></figure><p class="sqt">Quel est cet appareil ?</p>`
      : `<p class="sqt${fast ? ' huge' : ''}">${esc(qText)}${fast ? ' = ?' : ''}</p>`;
    fb.className = 'sfb'; fb.innerHTML = ''; nextEl.innerHTML = ''; zone.innerHTML = '';
    form.classList.toggle('hide', !typed);

    if (typed) {
      let done = false;
      inp.value = ''; inp.readOnly = false; form.querySelector('.btn').textContent = 'Valider';
      inp.focus({ preventScroll: true });
      form.onsubmit = e => {
        e.preventDefault();
        if (done) return advance();
        const v = inp.value.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
        if (!v) return inp.focus();
        const took = Date.now() - started, good = Math.abs(Number(v) - Number(String(c.a).replace(',', '.'))) < 1e-9;
        const grade = !good ? 'ko' : fast && took > SLOW_MS ? 'slow' : 'ok';
        done = true; inp.readOnly = true;
        const back = save(it, grade, took);
        if (grade === 'ok') feedback('ok', `<p class="sv">${CHECK} Juste</p>${c.x ? `<p class="sx">${explain(c)}</p>` : ''}`, c.x ? 1600 : 450, true);
        else if (grade === 'slow') feedback('slow', `<p class="sv">Juste, mais en ${(took / 1000).toFixed(1).replace('.', ',')} s</p><p class="sx">Pas encore par cœur : elle revient demain. ${explain(c)}</p>`, 0, true);
        else feedback('ko', `<p class="sv">${CROSS} Raté</p><p class="sa">Réponse : <b>${esc(c.a)}</b></p><p class="sx">${explain(c)}${later(back)}</p>`, 0, true);
      };
    } else if (qcm) {
      const pool = cardsOf(it.ch).filter(k => k.id !== c.id && k.a !== c.a);
      const same = pool.filter(k => k.g && k.g === c.g);
      const src = [...shuffle(same), ...shuffle(pool.filter(k => !same.includes(k)))]; // pièges du même groupe d'abord
      const choices = shuffle([c.a, ...[...new Set(src.map(k => k.a))].slice(0, 3)]);
      // Réponses courtes (noms d'appareils, mots) : 2 colonnes, pour que la photo et les 4 choix tiennent à l'écran.
      const two = c.img || choices.every(t => String(t).length <= 16);
      zone.innerHTML = `<div class="choices txt${two ? ' two' : ''}">${choices.map((t, k) => `<button class="choice" type="button" data-k="${k}"><span class="num">${k + 1}</span><span class="ctext">${esc(t)}</span></button>`).join('')}</div>`;
      const pickChoice = k => {
        const btns = zone.querySelectorAll('.choice'), good = choices[k] === c.a;
        btns.forEach(x => { x.disabled = true; if (choices[x.dataset.k] === c.a) x.classList.add('ok'); });
        if (!good) btns[k].classList.add('ko');
        onDigit = null;
        const back = save(it, good ? 'ok' : 'ko', Date.now() - started);
        if (good) feedback('ok', `<p class="sv">${CHECK} Juste</p>${c.x || c.hint ? `<p class="sx">${explain(c)}</p>` : ''}`, c.x ? 1800 : 800);
        else feedback('ko', `<p class="sv">${CROSS} Raté</p><p class="sa">Réponse : <b>${esc(c.a)}</b></p><p class="sx">${explain(c)}${later(back)}</p>`);
      };
      zone.querySelectorAll('.choice').forEach(b => b.onclick = () => pickChoice(Number(b.dataset.k)));
      onDigit = k => { if (k > choices.length) return false; pickChoice(k - 1); return true; };
    } else {
      zone.innerHTML = `<p class="shint">Dis la réponse dans ta tête, puis retourne la carte.</p><div class="row"><button class="btn flip" type="button">Voir la réponse</button></div>`;
      const flip = zone.querySelector('.flip'); flip.focus({ preventScroll: true });
      flip.onclick = () => {
        const took = Date.now() - started, d = nextIn(it);
        zone.innerHTML = `<p class="sans" tabindex="-1">${esc(c.a)}</p>${c.x || c.hint ? `<p class="sx">${explain(c)}</p>` : ''}
          <p class="shint">Sois honnête : « Su » fait avancer la carte, « Hésité » la laisse où elle en est, « Raté » la fait recommencer.</p>
          <div class="grades">
            <button class="btn g-ko" type="button" data-g="ko"><b>Raté</b><small>revient vite</small></button>
            <button class="btn g-slow" type="button" data-g="slow"><b>Hésité</b><small>revient demain</small></button>
            <button class="btn g-ok" type="button" data-g="ok"><b>Su</b><small>revient ${when(d)}</small></button></div>`;
        const grade = g => { onDigit = null; save(it, g, took); advance(); };
        zone.querySelectorAll('[data-g]').forEach(b => b.onclick = () => grade(b.dataset.g));
        zone.querySelector('.sans').focus({ preventScroll: true }); // lue par les lecteurs d'écran ; touches 1, 2, 3 pour noter
        onDigit = k => { const g = ['ko', 'slow', 'ok'][k - 1]; if (!g) return false; grade(g); return true; };
      };
    }
  }

  // Enregistre la séance dans l'historique (une seule fois), même si on quitte la page en cours de route.
  function record() {
    alive = false;
    document.removeEventListener('keydown', onKey);
    const n = first.size;
    if (!n) return null;
    const ok = [...first.values()].filter(r => r.grade !== 'ko').length;
    const e = { m: histId, d: new Date().toISOString(), lvl: mode === 'test' ? 'test' : 'cartes', score: ok, ok, ko: n - ok, n,
      rate: ok / n, avg: Math.round(ms.reduce((s, x) => s + x, 0) / ms.length), dur: Math.round((Date.now() - t0) / 1000) };
    store.addEntry(e);
    return e;
  }

  function finish() {
    clearTimeout(timer);
    if (!alive) return;
    const e = record();
    ctx.focus(false);
    ctx.hold(null);
    if (!e) return back();
    const today = dayNum(), res = [...first.values()];
    const boxNow = r => boxOf(stateOf(r.it.ch), r.it.card.id);
    const started = res.filter(r => boxBefore.get(r.it.card.id) < 0).length;
    const learned = res.filter(r => boxBefore.get(r.it.card.id) < KNOWN && boxNow(r) >= KNOWN).length;
    const still = res.filter(r => { const s = stateOf(r.it.ch)[r.it.card.id]; return s && s[1] <= today; }).length;
    const missed = res.filter(r => r.grade !== 'ok');
    const again = againOf();
    root.innerHTML = `<section class="sres">
      <h2 class="resh">${mode === 'test' ? 'Test terminé' : 'Séance terminée'}</h2>
      <div class="res"><div><small>Justes du premier coup</small><strong>${e.ok} / ${e.n}</strong></div><div><small>Réussite</small><strong>${pct(e.rate)}</strong></div></div>
      <ul class="changes">
        ${started ? `<li><b>+${started}</b> nouvelle${started > 1 ? 's' : ''} carte${started > 1 ? 's' : ''} en cours</li>` : ''}
        ${learned ? `<li><b>+${learned}</b> carte${learned > 1 ? 's' : ''} sue${learned > 1 ? 's' : ''}</li>` : ''}
        ${still ? `<li><b>${still}</b> à revoir encore aujourd'hui, dans les révisions du jour</li>` : ''}
        <li>Les cartes réussies reviendront dans 1 à 16 jours, selon ce que tu sais déjà.</li>
      </ul>
      ${missed.length ? `<h3>À retenir</h3><ul class="missed">${missed.map(r => `<li>${r.it.card.img ? `<img src="${r.it.card.img}" alt="" loading="lazy">` : `<span>${esc(r.it.card.q)}</span>`}<b>${esc(r.it.card.a)}</b></li>`).join('')}</ul>` : '<p class="fb ok">Aucune erreur. Bravo !</p>'}
      ${ctx.reward(e, before)}
      <div class="row" style="margin-top:16px">${again ? `<button class="btn again" type="button">${again.label}</button>` : ''}<button class="btn${again ? ' alt' : ''} back" type="button">${histId === 'learn.mix' ? 'Retour à Apprendre' : 'Retour au chapitre'}</button></div></section>`;
    if (again) root.querySelector('.again').onclick = again.run;
    root.querySelector('.back').onclick = back;
    window.scrollTo(0, 0);
  }

  show();
}
