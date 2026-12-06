// Module Coordination en double tâche :
// tâche 1 : garder le doigt (ou la souris) dans un cercle qui se déplace ;
// tâche 2 : appuyer sur « Voyant » (ou Espace) dès que le voyant s'allume.
import { R } from '../core/random.js';

export default {
  id: 'coord', name: 'Coordination',
  desc: 'Suivre une cible tout en surveillant un voyant.',
  intro: 'Garde ton doigt ou ta souris dans le cercle bleu. En même temps, dès que le voyant devient orange, appuie sur Espace ou sur le bouton Voyant.',
  better: 'high', fmt: s => s == null ? '—' : s + ' %',
  cfg: { sec: 45 }, short: { sec: 60 },

  run(el, { cfg }, finish) {
    const DUR = cfg.sec;
    el.innerHTML = `
      <div class="fig" id="fig"><canvas></canvas></div>
      <div class="row" style="margin-top:12px">
        <div class="lamp" aria-label="Voyant"></div>
        <button class="btn hitb" type="button">Voyant</button>
        <span class="meta" style="margin:0">Temps <b class="kt">${DUR}</b> s</span>
      </div>`;
    const fig = el.querySelector('.fig'), cv = fig.querySelector('canvas'), ctx = cv.getContext('2d');
    const lamp = el.querySelector('.lamp');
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

    // Position du doigt (−1 = pas de doigt sur la zone).
    let px = -1, py = -1;
    const setP = e => { const r = fig.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; };
    const offP = () => { px = py = -1; };
    fig.addEventListener('pointerdown', setP); fig.addEventListener('pointermove', setP);
    fig.addEventListener('pointerup', offP); fig.addEventListener('pointerleave', offP); fig.addEventListener('pointercancel', offP);

    // Pendant l'exercice, la page ne doit pas défiler sous le doigt.
    const noScroll = e => e.preventDefault();
    document.body.classList.add('lock');
    fig.addEventListener('touchmove', noScroll, { passive: false });

    let raf = 0, t0 = 0, inside = 0, frames = 0, lampOn = false, lampAt = 0, nextLamp = 0, miss = 0, fa = 0, over = false;
    const rts = [];
    // La trajectoire est une somme de deux sinusoïdes par axe, de fréquences et
    // phases tirées au hasard : le mouvement est fluide mais imprévisible.
    const ph = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i % 2 ? Math.random() * 6 : 0.6 + Math.random() * 1.2);
    const sched = t => { nextLamp = t + R(2500, 6000); };

    function hit() {
      if (over || !t0) return;
      const t = performance.now();
      if (lampOn) { rts.push(t - lampAt); lampOn = false; lamp.classList.remove('on'); sched(t); } else fa++;
    }
    const hitb = el.querySelector('.hitb');
    hitb.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
    hitb.addEventListener('click', e => { if (e.detail === 0) hit(); }); // clavier (Entrée)
    const onKey = e => { if (e.code === 'Space') { e.preventDefault(); hit(); } };
    document.addEventListener('keydown', onKey);

    function frame(t) {
      const el2 = (t - t0) / 1000, left = Math.max(0, DUR - el2);
      el.querySelector('.kt').textContent = Math.ceil(left);
      const s = el2 * 0.55;
      const tx = W / 2 + W * 0.36 * (Math.sin(s * ph[0] + ph[1]) * .6 + Math.sin(s * ph[2] + ph[3]) * .4);
      const ty = H / 2 + H * 0.34 * (Math.sin(s * ph[4] + ph[5]) * .6 + Math.sin(s * ph[6] + ph[7]) * .4);
      const r = Math.max(22, Math.min(W, H) * 0.09);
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
      if (lampOn && t - lampAt > 1500) { lampOn = false; miss++; lamp.classList.remove('on'); sched(t); }
      if (left <= 0) return end();
      raf = requestAnimationFrame(frame);
    }

    // Petit décompte 3-2-1 pour avoir le temps de poser le doigt.
    let cd = 3;
    function countdown() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col.mute; ctx.font = '600 56px "Barlow Condensed",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(cd, W / 2, H / 2);
      if (cd-- > 0) cdT = setTimeout(countdown, 800);
      else { t0 = performance.now(); sched(t0); raf = requestAnimationFrame(frame); }
    }
    let cdT = setTimeout(countdown, 50);

    function stop() {
      over = true; cancelAnimationFrame(raf); clearTimeout(cdT); ro.disconnect();
      document.removeEventListener('keydown', onKey);
      fig.removeEventListener('touchmove', noScroll);
      document.body.classList.remove('lock');
    }
    function end() {
      stop();
      const pct = frames ? Math.round(100 * inside / frames) : 0;
      const rt = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
      const hits = rts.length, lampRate = hits / Math.max(1, hits + miss + fa);
      finish({
        score: pct, ok: hits, ko: miss + fa,
        rate: (pct / 100 + lampRate) / 2, // moyenne des deux tâches
        dur: DUR,
        extra: [['Suivi dans le cercle', pct + ' %'], ['Réaction moyenne', rt ? rt + ' ms' : '—'], ['Voyants ratés', miss], ['Fausses alertes', fa]],
      });
    }
    return stop;
  },
};
