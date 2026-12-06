// Module Coordination en double (ou triple) tâche :
// tâche 1 : garder le doigt (ou la souris) dans un cercle qui se déplace ;
// tâche 2 : appuyer sur « Voyant » (ou Espace) dès que le voyant s'allume ;
// tâche 3 (option) : dire si un calcul affiché est vrai ou faux (touches V et F).
import { R } from '../core/random.js';

// Réglages par niveau : vitesse de la cible, rayon (fraction du cadre),
// intervalle entre deux voyants (ms), délai pour réagir au voyant (ms).
export const LEVELS = {
  '1': { name: 'Facile', speed: 0.4, size: 0.11, gap: [3500, 7000], lampMax: 1800 },
  '2': { name: 'Moyen', speed: 0.55, size: 0.09, gap: [2500, 6000], lampMax: 1500 },
  '3': { name: 'Difficile', speed: 0.8, size: 0.065, gap: [1500, 4000], lampMax: 1200 },
};

export default {
  id: 'coord', name: 'Coordination', phase: 'simu',
  tips: [
    "Pose le pouce sur la cible avant le « Go » et garde le poignet souple : les gestes brusques font sortir du cercle.",
    "Regarde la cible, et surveille le voyant « du coin de l'œil » : ne détourne pas le regard.",
    "Le simulateur de sélection est décrit comme le pilotage d'une machine fictive en même temps que d'autres tâches : cet exercice travaille la même capacité, la dissociation de l'attention.",
    "Une fausse alerte coûte des points : n'appuie que si tu as vraiment vu le voyant."
  ],
  desc: 'Suivre une cible tout en surveillant un voyant (et des calculs).',
  intro: 'Garde ton doigt ou ta souris dans le cercle bleu. En même temps, dès que le voyant devient orange, appuie sur Espace ou sur le bouton Voyant. Option « 3e tâche » : un calcul s\'affiche de temps en temps, réponds Vrai ou Faux (touches V et F). Sur iPhone : un pouce sur la cible, l\'autre sur les boutons.',
  better: 'high', fmt: s => s == null ? '—' : s + ' %',
  levels: Object.entries(LEVELS).map(([id, l]) => ({ id, name: l.name })), defLevel: 1,
  toggle: { id: 'c', label: 'Ajouter la 3e tâche (calculs)' },
  cfg: { sec: 45 }, short: { sec: 60 },

  run(el, { cfg, level }, finish) {
    const DUR = cfg.sec, L = LEVELS[String(level || '2')[0]] || LEVELS['2'];
    const triple = String(level || '').includes('c');
    el.innerHTML = `
      <div class="meta" style="margin-bottom:8px"><span>Temps <b class="kt">${DUR}</b> s</span></div>
      <div class="fig"><canvas></canvas>${triple ? '<div class="eq hide" aria-live="polite"></div>' : ''}</div>
      <div class="row ctrl">
        <div class="lamp" aria-label="Voyant"></div>
        <button class="btn hitb" type="button">Voyant</button>
        ${triple ? '<span class="eqbs"><button class="btn alt eqb" data-v="1" type="button">Vrai</button><button class="btn alt eqb" data-v="0" type="button">Faux</button></span>' : ''}
      </div>`;
    const fig = el.querySelector('.fig'), cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
    const lamp = el.querySelector('.lamp'), eqEl = el.querySelector('.eq'), ktEl = el.querySelector('.kt');
    let W = 0, H = 0;
    function size() {
      const dpr = window.devicePixelRatio || 1;
      W = fig.clientWidth; H = fig.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const ro = new ResizeObserver(size); ro.observe(fig); size();

    // Couleurs lues une seule fois (getComputedStyle à chaque image coûte cher).
    const st = getComputedStyle(document.documentElement);
    const C = n => st.getPropertyValue(n).trim();
    const col = { line: C('--line'), ok: C('--ok'), sky: C('--sky'), ink: C('--ink'), mute: C('--mute') };

    // Position du doigt (−1 = aucun doigt sur la zone). On suit un seul pointeur :
    // le premier posé sur la zone, pour que l'autre pouce puisse appuyer sur les boutons.
    let px = -1, py = -1, pid = null;
    const setP = e => { const r = fig.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; };
    const onDown = e => { if (pid === null) { pid = e.pointerId; fig.setPointerCapture?.(e.pointerId); setP(e); } };
    const onMove = e => { if (e.pointerType === 'mouse' || e.pointerId === pid) setP(e); };
    const onUp = e => { if (e.pointerId === pid || e.pointerType === 'mouse') { pid = null; px = py = -1; } };
    fig.addEventListener('pointerdown', onDown); fig.addEventListener('pointermove', onMove);
    fig.addEventListener('pointerup', onUp); fig.addEventListener('pointercancel', onUp);
    fig.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') px = py = -1; });

    // iPhone : pendant l'exercice, ni défilement, ni zoom, ni menu « loupe ».
    const noScroll = e => e.preventDefault();
    document.body.classList.add('lock');
    document.addEventListener('touchmove', noScroll, { passive: false });
    fig.addEventListener('touchstart', noScroll, { passive: false });

    let raf = 0, t0 = 0, inside = 0, frames = 0, lampOn = false, lampAt = 0, nextLamp = 0, miss = 0, fa = 0, over = false;
    const rts = [];
    // Tâche 3 : un calcul « a + b = c » vrai une fois sur deux.
    let eq = null, nextEq = 0, eqOk = 0, eqKo = 0;
    // La trajectoire est une somme de deux sinusoïdes par axe, de fréquences et
    // phases tirées au hasard : le mouvement est fluide mais imprévisible.
    const ph = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i % 2 ? Math.random() * 6 : 0.6 + Math.random() * 1.2);
    const sched = t => { nextLamp = t + R(...L.gap); };

    function hit() {
      if (over || !t0) return;
      const t = performance.now();
      if (lampOn) { rts.push(t - lampAt); lampOn = false; lamp.classList.remove('on'); sched(t); } else fa++;
    }
    function answerEq(v) {
      if (over || !eq) return;
      (v === eq.truth) ? eqOk++ : eqKo++;
      eq = null; eqEl.classList.add('hide'); nextEq = performance.now() + R(4000, 8000);
    }
    const press = (b, fn) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); });
      b.addEventListener('click', e => { if (e.detail === 0) fn(); }); // clavier (Entrée)
    };
    press(el.querySelector('.hitb'), hit);
    el.querySelectorAll('.eqb').forEach(b => press(b, () => answerEq(b.dataset.v === '1')));
    const onKey = e => {
      if (e.code === 'Space') { e.preventDefault(); hit(); }
      else if (triple && (e.key === 'v' || e.key === 'V')) answerEq(true);
      else if (triple && (e.key === 'f' || e.key === 'F')) answerEq(false);
    };
    document.addEventListener('keydown', onKey);

    function frame(t) {
      const el2 = (t - t0) / 1000, left = Math.max(0, DUR - el2);
      ktEl.textContent = Math.ceil(left);
      const s = el2 * L.speed;
      const tx = W / 2 + W * 0.36 * (Math.sin(s * ph[0] + ph[1]) * .6 + Math.sin(s * ph[2] + ph[3]) * .4);
      const ty = H / 2 + H * 0.34 * (Math.sin(s * ph[4] + ph[5]) * .6 + Math.sin(s * ph[6] + ph[7]) * .4);
      const r = Math.max(18, Math.min(W, H) * L.size);
      const isIn = px >= 0 && Math.hypot(px - tx, py - ty) <= r; // distance euclidienne au centre
      frames++; if (isIn) inside++;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = col.line; ctx.lineWidth = 1;
      for (let x = W / 8; x < W; x += W / 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      const c = isIn ? col.ok : col.sky;
      ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.fillStyle = c; ctx.globalAlpha = .25; ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.stroke();
      if (px >= 0) { ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fillStyle = col.ink; ctx.fill(); }
      if (!lampOn && t >= nextLamp) { lampOn = true; lampAt = t; lamp.classList.add('on'); }
      if (lampOn && t - lampAt > L.lampMax) { lampOn = false; miss++; lamp.classList.remove('on'); sched(t); }
      if (triple) {
        if (!eq && t >= nextEq) {
          const a = R(2, 19), b = R(2, 19), truth = Math.random() < .5;
          const shown = truth ? a + b : a + b + (Math.random() < .5 ? -1 : 1) * R(1, 3);
          eq = { truth, at: t }; eqEl.textContent = `${a} + ${b} = ${shown}`; eqEl.classList.remove('hide');
        }
        if (eq && t - eq.at > 4000) { eqKo++; eq = null; eqEl.classList.add('hide'); nextEq = t + R(4000, 8000); }
      }
      if (left <= 0) return end();
      raf = requestAnimationFrame(frame);
    }

    // Petit décompte 3-2-1 pour avoir le temps de poser le doigt.
    let cd = 3, cdT = 0;
    function countdown() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col.mute; ctx.font = '600 56px "Barlow Condensed",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(cd || 'Go', W / 2, H / 2);
      if (cd-- > 0) cdT = setTimeout(countdown, 800);
      else { t0 = performance.now(); sched(t0); nextEq = t0 + R(3000, 6000); raf = requestAnimationFrame(frame); }
    }
    cdT = setTimeout(countdown, 50);

    function stop() {
      over = true; cancelAnimationFrame(raf); clearTimeout(cdT); ro.disconnect();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('touchmove', noScroll);
      document.body.classList.remove('lock');
    }
    function end() {
      stop();
      const pct = frames ? Math.round(100 * inside / frames) : 0;
      const rt = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
      const hits = rts.length, lampRate = hits / Math.max(1, hits + miss + fa);
      const parts = [pct / 100, lampRate];
      const extra = [['Suivi dans le cercle', pct + ' %'], ['Réaction moyenne', rt ? rt + ' ms' : '—'], ['Voyants ratés', miss], ['Fausses alertes', fa]];
      if (triple) { parts.push(eqOk / Math.max(1, eqOk + eqKo)); extra.push(['Calculs justes', `${eqOk} / ${eqOk + eqKo}`]); }
      finish({
        score: pct, ok: hits + eqOk, ko: miss + fa + eqKo,
        rate: parts.reduce((a, b) => a + b) / parts.length, // moyenne des tâches
        dur: DUR, extra,
      });
    }
    return stop;
  },
};
