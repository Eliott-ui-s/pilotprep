// Page « Sport » : bips du Luc Léger, chrono pour l'épreuve de maintien, carnet des tractions.
// Les résultats vont dans l'historique (modules 'sport-…') : ils comptent pour la série de jours.
import * as store from '../core/store.js';
import { legerSchedule, vmaFrom } from '../core/leger.js';

const fmtS = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const today = () => new Date().toISOString();
const bestOf = (m, lowIsBetter = false) => { const b = store.best(m, lowIsBetter ? 'low' : 'high'); return b; };

function history() {
  const rows = store.entries().filter(e => String(e.m).startsWith('sport-')).slice(-8).reverse();
  if (!rows.length) return '<p class="sub">Aucun entraînement noté pour l\'instant.</p>';
  const label = e => e.m === 'sport-leger' ? `Luc Léger : palier ${e.score.toFixed(1).replace('.0', '').replace('.', ',')}` :
    e.m === 'sport-chaise' ? `Maintien : ${fmtS(e.score)}` : `Tractions : ${e.score}`;
  return `<ul class="facts">${rows.map(e => `<li>${new Date(e.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} — ${label(e)}</li>`).join('')}</ul>`;
}

export function showSport(app) {
  const bl = bestOf('sport-leger'), bc = bestOf('sport-chaise'), bt = bestOf('sport-tractions');
  app.innerHTML = `
  <p class="crumb"><a href="#/entrainement">← S'entraîner</a></p>
  <h1>Sport</h1>
  <p class="sub">Les épreuves physiques décrites pour la présélection : course navette Luc Léger, tractions et une épreuve de maintien (type « chaise »). Les barèmes officiels ne sont pas publics : demande-les au CIRFA et vise large.</p>

  <section class="card">
    <h2 style="margin-top:0">Luc Léger (navette 20 m)</h2>
    <p class="sub">Trace deux lignes à 20 m. Pars au bip, touche la ligne d'en face avant le bip suivant, et ainsi de suite. La vitesse augmente toutes les minutes environ (+0,5 km/h). Arrête-toi quand tu ne tiens plus le rythme. Sur iPhone, désactive le mode silencieux.</p>
    <div class="row"><label>Vitesse de départ <select class="v0"><option value="8">8 km/h</option><option value="8.5" selected>8,5 km/h</option></select></label>
      <button class="btn lgo" type="button">Démarrer</button><button class="btn alt lstop hide" type="button">J'arrête</button></div>
    <div class="lzone"><div><small>Palier</small><strong class="lp">—</strong></div><div><small>Navette</small><strong class="ln">—</strong></div><div><small>Vitesse</small><strong class="lv">—</strong></div><div><small>Temps</small><strong class="lt">0:00</strong></div></div>
    <p class="fb lmsg"></p>
    <p class="sub" style="margin:0">Record : ${bl == null ? '—' : 'palier ' + String(bl).replace('.', ',')}</p>
  </section>

  <section class="card">
    <h2 style="margin-top:0">Maintien (chaise contre un mur)</h2>
    <p class="sub">Dos au mur, cuisses à l'horizontale, genoux à 90°. Lance le chrono et tiens le plus longtemps possible.</p>
    <p class="big2 ct">0:00</p>
    <div class="row"><button class="btn cgo" type="button">Démarrer</button><button class="btn alt cstop hide" type="button">Stop et noter</button></div>
    <p class="sub" style="margin:8px 0 0">Record : ${bc == null ? '—' : fmtS(bc)}</p>
  </section>

  <section class="card">
    <h2 style="margin-top:0">Tractions</h2>
    <p class="sub">Bras tendus en bas, menton au-dessus de la barre en haut, sans élan. Note ton maximum.</p>
    <form class="row tform"><input type="text" inputmode="numeric" class="tn" aria-label="Nombre de tractions" placeholder="nombre"><button class="btn">Noter</button></form>
    <p class="sub" style="margin:8px 0 0">Record : ${bt == null ? '—' : bt}</p>
  </section>

  <h2>Plan simple pour une semaine</h2>
  <ul class="facts">
    <li><b>Jour 1 :</b> fractionné court — 10 × (30 s vite, 30 s lent), puis 3 séries de tractions au maximum − 1.</li>
    <li><b>Jour 3 :</b> footing de 35 à 45 min en aisance, puis gainage (planche) 4 × 45 s et chaise 3 × max.</li>
    <li><b>Jour 5 :</b> un Luc Léger complet (ici) ou des allers-retours de 20 m, puis tractions en négatif (descente lente, 3 × 5).</li>
    <li>Échauffe-toi toujours, dors suffisamment et évite les blessures avant les tests : elles peuvent retarder toute la sélection.</li>
  </ul>

  <h2>Mon carnet</h2>
  <div class="hist">${history()}</div>`;

  /* ----- Luc Léger : bips programmés avec Web Audio (précis à la milliseconde) ----- */
  let ctx = null, raf = 0, t0 = 0, sched = [], v0 = 8.5, lock = null, lastBip = null;
  const $ = s => app.querySelector(s);
  function bip(at, freq = 880, dur = .18) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.6, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.start(at); o.stop(at + dur + .02);
  }
  function tick() {
    const t = ctx.currentTime - t0;
    $('.lt').textContent = fmtS(Math.max(0, t));
    const done = sched.filter(b => b.t <= t);
    lastBip = done[done.length - 1] || null;
    const cur = sched[done.length];
    if (cur) { $('.lp').textContent = cur.palier; $('.ln').textContent = `${cur.navette}/${cur.of}`; $('.lv').textContent = String(cur.v).replace('.', ',') + ' km/h'; }
    else return stopLeger(true);
    raf = requestAnimationFrame(tick);
  }
  async function startLeger() {
    v0 = +$('.v0').value; sched = legerSchedule(v0);
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume();
    t0 = ctx.currentTime + 3.2;
    // Décompte : 3 bips graves, puis départ.
    [0, 1, 2].forEach(i => bip(ctx.currentTime + .2 + i, 520, .12));
    bip(t0, 988, .3);
    // Chaque bip de navette ; double bip aigu à chaque changement de palier.
    for (const b of sched) { bip(t0 + b.t, 880); if (b.newPalier) bip(t0 + b.t + .25, 1320, .14); }
    try { lock = await navigator.wakeLock?.request('screen'); } catch { lock = null; }
    $('.lgo').classList.add('hide'); $('.lstop').classList.remove('hide'); $('.lmsg').textContent = '';
    raf = requestAnimationFrame(tick);
  }
  function stopLeger(save = true) {
    cancelAnimationFrame(raf);
    if (ctx) { ctx.close(); ctx = null; }
    lock?.release?.(); lock = null;
    $('.lgo')?.classList.remove('hide'); $('.lstop')?.classList.add('hide');
    if (save && lastBip) {
      // Score = paliers terminés + fraction du palier en cours (ex. 7,5 = 7 paliers et la moitié du 8e).
      const score = Math.round((lastBip.palier - 1 + lastBip.navette / lastBip.of) * 10) / 10;
      store.addEntry({ m: 'sport-leger', d: today(), lvl: String(v0), score, ok: 0, ko: 0, n: 0, rate: 1, avg: null, dur: Math.round(lastBip.t) });
      $('.lmsg').className = 'fb lmsg ok';
      $('.lmsg').textContent = `Noté : palier ${String(score).replace('.', ',')} (vitesse atteinte ≈ ${String(vmaFrom(v0, lastBip.palier)).replace('.', ',')} km/h).`;
      $('.hist').innerHTML = history();
    }
  }
  $('.lgo').onclick = startLeger;
  $('.lstop').onclick = () => stopLeger(true);

  /* ----- Chrono de maintien ----- */
  let cT = 0, cStart = 0;
  $('.cgo').onclick = () => {
    cStart = performance.now(); $('.cgo').classList.add('hide'); $('.cstop').classList.remove('hide');
    cT = setInterval(() => { $('.ct').textContent = fmtS((performance.now() - cStart) / 1000); }, 200);
  };
  $('.cstop').onclick = () => {
    clearInterval(cT); const s = Math.round((performance.now() - cStart) / 1000);
    $('.cgo').classList.remove('hide'); $('.cstop').classList.add('hide');
    if (s >= 5) { store.addEntry({ m: 'sport-chaise', d: today(), lvl: null, score: s, ok: 0, ko: 0, n: 0, rate: 1, avg: null, dur: s }); $('.hist').innerHTML = history(); }
  };

  /* ----- Tractions ----- */
  $('.tform').onsubmit = e => {
    e.preventDefault(); const n = parseInt($('.tn').value, 10);
    if (!(n >= 0 && n < 200)) return;
    store.addEntry({ m: 'sport-tractions', d: today(), lvl: null, score: n, ok: 0, ko: 0, n: 0, rate: 1, avg: null, dur: null });
    $('.tn').value = ''; $('.hist').innerHTML = history();
  };

  return () => { stopLeger(false); clearInterval(cT); };
}
