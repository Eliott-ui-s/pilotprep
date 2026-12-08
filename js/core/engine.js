// Moteur commun à tous les exercices.
// - Les modules « à questions » fournissent seulement next(niveau) → une question ;
//   le moteur gère le chrono, le compteur juste/faux, la saisie et la correction.
//   Optionnel : start(niveau, cfg) prépare une partie ; prepare(el, prêt) affiche
//   une phase avant les questions (ex. : formes à mémoriser).
// - Les modules « en continu » (coordination, réaction) fournissent run(...) et
//   rendent eux-mêmes leur résultat.
// Dans les deux cas, finalize() enregistre la séance dans l'historique.

import { addEntry, best } from './store.js';
import { Countdown } from './timer.js';
import { freshQuestion, questionSig } from './order.js';

// Questions déjà posées, par module, pendant la visite : une partie évite d'abord celles
// des parties récentes, et ne repose jamais la même question tant que la banque le permet.
const MEM = new Map();
const memOf = id => { if (!MEM.has(id)) MEM.set(id, { run: new Set(), recent: new Set(), last: undefined }); return MEM.get(id); };

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt1 = x => (Math.round(x * 10) / 10).toString().replace('.', ',');

/**
 * Lance un module dans l'élément el.
 * opts : { level, short } (short = version courte pour la séance du jour).
 * done(entry, res) est appelé à la fin ; entry vaut null si la séance a été abandonnée.
 * Renvoie une fonction stop() qui interrompt tout (minuteries, animations).
 */
export function runModule(el, mod, opts, done) {
  const cfg = { ...mod.cfg, ...(opts.short ? mod.short : {}) };
  const level = opts.level ?? null;
  const finish = res => done(res ? finalize(mod, level, res) : null, res);
  if (mod.run) return mod.run(el, { level, cfg }, finish);
  return runQuiz(el, mod, level, cfg, finish);
}

function finalize(mod, level, res) {
  const n = (res.ok || 0) + (res.ko || 0);
  const e = {
    m: mod.id, d: new Date().toISOString(), lvl: level,
    score: res.score ?? res.ok, ok: res.ok || 0, ko: res.ko || 0, n,
    rate: res.rate ?? (n ? res.ok / n : 0),
    avg: res.avg ?? null, dur: res.dur ?? null,
  };
  const prev = best(mod.id, mod.better, level);
  res.record = prev != null && (mod.better === 'low' ? e.score < prev : e.score > prev);
  addEntry(e);
  return e;
}

/** Bloc HTML de résultats commun. */
export function resultsHTML(mod, e, res) {
  const rows = [
    ['Score', mod.fmt ? mod.fmt(e.score) : e.score],
    ...(e.n && !res.extra ? [['Justes', e.ok], ['Erreurs', e.ko]] : []),
    ['Réussite', Math.round(e.rate * 100) + ' %'],
    ...(e.avg != null ? [['Temps moyen', fmt1(e.avg / 1000) + ' s / question']] : []),
    ...(res.extra || []),
  ];
  const b = best(mod.id, mod.better, e.lvl);
  const tip = mod.tips?.length ? mod.tips[Math.floor(Math.random() * mod.tips.length)] : '';
  return `<h2 class="resh">${res.record ? 'Nouveau record !' : 'Résultats'}</h2>
  <div class="res">${rows.map(r => `<div><small>${r[0]}</small><strong>${r[1]}</strong></div>`).join('')}</div>
  <p class="sub" style="margin:12px 0 0">Record${e.lvl ? ' à ce niveau' : ''} : ${mod.fmt ? mod.fmt(b) : b}</p>
  ${tip ? `<p class="tipline"><b>Conseil</b> ${tip}</p>` : ''}`;
}

/* ---------- Moteur des modules à questions ---------- */

/** Lit une réponse tapée : espaces ignorés, virgule acceptée comme séparateur décimal. */
export function parseAnswer(v) {
  const s = String(v).replace(/\s/g, '').replace(',', '.');
  if (s === '' || isNaN(Number(s))) return null;
  return Number(s);
}

/**
 * Vérifie une réponse.
 * tol = tolérance relative (0,1 = « à 10 % près ») ; tolAbs = écart accepté (ex. 1 pour un arrondi).
 */
export function isRight(q, v) {
  if (q.kind === 'text') return String(v).replace(/\s/g, '').toLowerCase() === String(q.answer).toLowerCase();
  const x = parseAnswer(v);
  if (x === null) return null;
  if (q.tol) return Math.abs(x - q.answer) <= q.tol * Math.abs(q.answer);
  if (q.tolAbs) return Math.abs(x - q.answer) <= q.tolAbs + 1e-9;
  return Math.abs(x - q.answer) < 1e-9;
}

function runQuiz(el, mod, level, cfg, finish) {
  mod.start?.(level, cfg); // préparation propre à une partie (ex. : nouveau tableau de codage)
  let stopped = false, stopQuiz = () => {};
  if (mod.prepare) {
    // Phase d'avant-questions (mémorisation) : le chrono des questions ne tourne pas encore.
    const stopPrep = mod.prepare(el, () => { if (!stopped) stopQuiz = quiz(); }) || (() => {});
    return () => { stopped = true; stopPrep(); stopQuiz(); };
  }
  stopQuiz = quiz();
  return () => { stopped = true; stopQuiz(); };

  function quiz() {
    el.innerHTML = `
    <div class="meta qmeta">
      <span>Question <b class="qi">1</b>${cfg.n ? ' / ' + cfg.n : ''}</span>
      <span>Justes <b class="qok">0</b></span><span>Erreurs <b class="qko">0</b></span>
      ${cfg.sec ? `<span>Temps <b class="qt">${cfg.sec}</b> s</span>` : ''}
      <button type="button" class="link qstop">Terminer</button>
    </div>
    <div class="stem"></div>
    <form class="row ans"><input type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Ta réponse"><button class="btn alt">Valider</button></form>
    <div class="choices hide"></div>
    <div class="fb" aria-live="polite"></div>
    <div class="after"></div>
    <div class="row nextrow hide"><button class="btn nextb" type="button">Suivant</button></div>`;
    const $ = s => el.querySelector(s);
    const form = $('.ans'), inp = form.querySelector('input'), ch = $('.choices'), fb = $('.fb'), after = $('.after'), nextRow = $('.nextrow'), nextb = $('.nextb');
    let cur = null, ok = 0, ko = 0, i = 0, tq = 0, waiting = false, over = false, autoT = 0;
    const times = [], t0 = performance.now();
    const timer = cfg.sec ? new Countdown(cfg.sec, l => { $('.qt').textContent = l; }, () => end()) : null;
    const mem = memOf(mod.id); mem.run = new Set(); mem.last = undefined;

    function show() {
      cur = freshQuestion(() => mod.next(level, i), questionSig, mem); i++;
      $('.qi').textContent = i;
      $('.stem').innerHTML = cur.html;
      fb.textContent = ''; fb.className = 'fb'; after.innerHTML = '';
      nextRow.classList.add('hide'); waiting = false;
      if (cur.kind === 'choice') {
        form.classList.add('hide'); ch.classList.remove('hide');
        ch.className = 'choices' + (cur.cols ? ' c' + cur.cols : '') + (cur.textChoices ? ' txt' : '');
        ch.innerHTML = cur.choices.map((c, k) =>
          `<button type="button" class="choice" data-k="${k}" aria-label="Proposition ${k + 1}"><span class="num">${k + 1}</span>${c}</button>`).join('');
      } else {
        ch.classList.add('hide'); ch.innerHTML = '';
        form.classList.remove('hide');
        inp.value = ''; inp.inputMode = cur.inputmode || 'decimal';
        inp.placeholder = cur.placeholder || '';
        // On réutilise toujours le même champ : sur iPhone, le clavier reste ouvert.
        inp.focus({ preventScroll: true });
      }
      tq = performance.now();
    }

    function answer(v) {
      if (waiting || over) return;
      const good = cur.kind === 'choice' ? v === cur.answer : isRight(cur, v);
      if (good === null) { fb.className = 'fb ko'; fb.textContent = 'Entre un nombre d\'abord.'; return; }
      times.push(performance.now() - tq);
      good ? ok++ : ko++;
      $('.qok').textContent = ok; $('.qko').textContent = ko;
      fb.className = 'fb ' + (good ? 'ok' : 'ko');
      fb.innerHTML = (good ? 'Juste.' : `Faux — réponse : <b>${esc(cur.reveal ?? cur.answer)}</b>.`) + (cur.explain ? ' ' + cur.explain : '');
      if (cur.kind === 'choice') {
        ch.querySelectorAll('.choice').forEach(b => {
          const k = +b.dataset.k;
          if (k === cur.answer) b.classList.add('ok'); else if (k === v) b.classList.add('ko');
        });
      }
      if (cur.after && (!good || cur.afterAlways)) after.innerHTML = cur.after;
      waiting = true;
      const last = cfg.n && i >= cfg.n;
      // Si c'est juste et qu'il n'y a rien à lire, on enchaîne tout seul.
      if (good && !(cur.explain && mod.explainAlways) && !(cur.after && cur.afterAlways)) {
        autoT = setTimeout(() => last ? end() : show(), 650);
      } else {
        nextb.textContent = last ? 'Voir les résultats' : 'Suivant';
        nextRow.classList.remove('hide');
        nextb.focus({ preventScroll: true });
      }
    }

    function end() {
      if (over) return;
      stop();
      const n = ok + ko;
      if (!n) return finish(null);
      finish({ ok, ko, avg: times.reduce((a, b) => a + b, 0) / times.length, dur: Math.round((performance.now() - t0) / 1000) });
    }
    function stop() { over = true; timer?.stop(); clearTimeout(autoT); document.removeEventListener('keydown', onKey); }

    // Clavier : touches 1 à 9 pour les propositions.
    function onKey(e) {
      if (over || waiting || cur?.kind !== 'choice') return;
      const k = +e.key - 1;
      if (k >= 0 && k < cur.choices.length) { e.preventDefault(); answer(k); }
    }
    document.addEventListener('keydown', onKey);
    form.onsubmit = e => { e.preventDefault(); answer(inp.value); };
    ch.onclick = e => { const b = e.target.closest('.choice'); if (b) answer(+b.dataset.k); };
    nextb.onclick = () => (cfg.n && i >= cfg.n) ? end() : show();
    $('.qstop').onclick = end;
    show();
    return stop;
  }
}
