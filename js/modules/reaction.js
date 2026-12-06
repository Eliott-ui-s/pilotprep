// Module Temps de réaction : toucher la zone dès qu'elle devient verte.
// Un appui avant le changement (ou moins de 100 ms après, ce qui est trop
// rapide pour être une vraie réaction) compte comme « anticipé » et l'essai recommence.
import { R } from '../core/random.js';

export const MIN_RT = 100; // ms : en dessous, on considère que la personne a deviné

export default {
  id: 'reaction', name: 'Temps de réaction', phase: 'simu',
  tips: [
    "Reste détendu, le doigt juste au-dessus de l'écran : un muscle crispé réagit plus lentement.",
    "N'essaie pas de deviner le moment : le délai est tiré au hasard, l'anticipation est sanctionnée.",
    "Le sommeil et la caféine changent beaucoup les temps de réaction : compare tes scores à la même heure."
  ],
  desc: 'Appuyer dès que l\'écran change de couleur.',
  intro: 'Touche la zone (ou appuie sur Espace) dès qu\'elle devient verte. N\'anticipe pas : un appui trop tôt est compté et l\'essai recommence. 8 essais.',
  better: 'low', fmt: s => s == null ? '—' : s + ' ms',
  cfg: { n: 8 }, short: { n: 8 },

  run(el, { cfg }, finish) {
    el.innerHTML = `<button type="button" class="rz wait" aria-live="assertive"><span>Touche pour commencer</span></button>
      <div class="meta" style="margin-top:10px"><span>Essai <b class="ri">0</b> / ${cfg.n}</span><span>Anticipations <b class="ra">0</b></span><span>Dernier <b class="rl">—</b></span></div>`;
    const z = el.querySelector('.rz'), txt = z.querySelector('span');
    let state = 'idle', goAt = 0, timer = 0, early = 0, over = false;
    const rts = [];
    const set = (s, label) => { state = s; z.className = 'rz ' + s; txt.textContent = label; };

    function arm() {
      set('wait', 'Attends le vert…');
      timer = setTimeout(() => { set('go', 'Maintenant !'); goAt = performance.now(); }, R(1500, 4000));
    }
    function press() {
      if (over) return;
      const t = performance.now();
      if (state === 'idle' || state === 'pause') return arm();
      if (state === 'wait' || (state === 'go' && t - goAt < MIN_RT)) {
        clearTimeout(timer); early++;
        el.querySelector('.ra').textContent = early;
        set('pause', 'Trop tôt ! Touche pour recommencer');
        return;
      }
      if (state === 'go') {
        const rt = Math.round(t - goAt); rts.push(rt);
        el.querySelector('.ri').textContent = rts.length;
        el.querySelector('.rl').textContent = rt + ' ms';
        if (rts.length >= cfg.n) return end();
        set('pause', rt + ' ms — touche pour l\'essai suivant');
      }
    }
    z.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    const onKey = e => { if (e.code === 'Space') { e.preventDefault(); press(); } };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('lock');

    function stop() { over = true; clearTimeout(timer); document.removeEventListener('keydown', onKey); document.body.classList.remove('lock'); }
    function end() {
      stop();
      const avg = Math.round(rts.reduce((a, b) => a + b, 0) / rts.length);
      const sorted = rts.slice().sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
      finish({
        score: avg, ok: rts.length, ko: early,
        // Réussite : essais sans anticipation, pondérés par la rapidité (1 à 250 ms, 0 à 600 ms).
        rate: (rts.length / (rts.length + early)) * Math.min(1, Math.max(0, (600 - avg) / 350)),
        extra: [['Temps moyen', avg + ' ms'], ['Médiane', med + ' ms'], ['Meilleur', sorted[0] + ' ms'], ['Anticipations', early]],
      });
    }
    return stop;
  },
};
