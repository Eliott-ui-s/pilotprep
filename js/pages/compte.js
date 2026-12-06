// Page « Mon compte » : connexion, création de compte, mot de passe oublié, synchronisation.
// Le mot de passe est tapé par l'utilisateur et envoyé directement à Supabase (jamais enregistré ici).
import * as sync from '../core/sync.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function ago(t, now = Date.now()) {
  const s = Math.round((now - t) / 1000);
  if (s < 60) return 'à l\'instant';
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return 'le ' + new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
export const syncLine = st => st.busy ? 'Synchronisation…' : st.error ? st.error : st.last ? 'Synchronisé ' + ago(st.last) + '.' : 'Pas encore synchronisé.';

/** opts : { message, ko } (message à afficher) et { recovery } (choisir un nouveau mot de passe). */
export function showCompte(app, opts = {}) {
  let mode = 'login', shownEmail;
  const crumb = '<p class="crumb"><a href="#/progres">← Progrès</a></p><h1>Mon compte</h1>';

  function render() {
    const st = sync.status();
    shownEmail = st.email;
    if (!st.enabled) {
      app.innerHTML = `${crumb}<p class="sub">Les comptes ne sont pas encore activés sur cette version de l'app. Tes séances sont enregistrées sur cet appareil.</p>`;
      return;
    }
    if (st.email) {
      app.innerHTML = `${crumb}
      <section class="card">
        <p class="kicker">Connecté</p>
        <p class="big2 mail">${esc(st.email)}</p>
        <p class="fb syncline${st.error ? ' ko' : ''}">${esc(syncLine(st))}</p>
        <div class="row"><button class="btn sy" type="button">Synchroniser maintenant</button><button class="btn alt so" type="button">Se déconnecter</button></div>
      </section>
      ${opts.recovery ? `<section class="card"><h2 style="margin-top:0">Nouveau mot de passe</h2>
        <form class="np"><label class="fld">Mot de passe<input type="password" name="pw" autocomplete="new-password" minlength="8" required></label>
        <div class="row"><button class="btn">Enregistrer</button></div></form><p class="fb npmsg" aria-live="polite"></p></section>` : ''}
      ${opts.message ? `<p class="fb ${opts.ko ? 'ko' : 'ok'}">${esc(opts.message)}</p>` : ''}
      <p class="sub" style="margin-top:16px">Tes séances, records, badges, réglages et ta liste du parcours sont sauvegardés dans ton compte, après chaque séance. Sur un autre appareil (téléphone, ordinateur), ouvre l'app et connecte-toi avec le même e-mail : tout revient.</p>
      <p class="note">Se déconnecter n'efface rien sur cet appareil.</p>`;
      app.querySelector('.sy').onclick = () => sync.syncNow();
      app.querySelector('.so').onclick = () => { opts = {}; sync.signOut(); };
      const np = app.querySelector('.np');
      if (np) np.onsubmit = async e => {
        e.preventDefault();
        const msg = app.querySelector('.npmsg'), b = np.querySelector('button');
        b.disabled = true;
        try { await sync.updatePassword(np.pw.value); opts.recovery = false; opts.message = 'Mot de passe changé.'; opts.ko = false; render(); }
        catch (err) { msg.className = 'fb npmsg ko'; msg.textContent = err.message; b.disabled = false; }
      };
      return;
    }
    const signup = mode === 'signup';
    app.innerHTML = `${crumb}
    <p class="sub">Avec un compte, tes stats te suivent sur tous tes appareils : iPhone, ordinateur, tablette. Sans compte, tout reste sur cet appareil.</p>
    <section class="card">
      <form class="auth">
        <label class="fld">E-mail<input type="email" name="email" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" required></label>
        <label class="fld">Mot de passe${signup ? ' <small>(8 caractères ou plus)</small>' : ''}<input type="password" name="pw" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="${signup ? 8 : 6}" required></label>
        <div class="row"><button class="btn go">${signup ? 'Créer mon compte' : 'Se connecter'}</button>
          <button type="button" class="link sw">${signup ? 'J\'ai déjà un compte' : 'Pas de compte ? En créer un'}</button></div>
        ${signup ? '' : '<button type="button" class="link fg">Mot de passe oublié ?</button>'}
      </form>
      <p class="fb amsg ${opts.ko ? 'ko' : 'ok'}" aria-live="polite">${esc(opts.message || '')}</p>
    </section>
    <p class="note" style="margin-top:12px">Ton e-mail sert seulement à te connecter. Tes stats sont rangées dans une base de données où seul ton compte peut lire et écrire ta ligne.</p>`;
    const f = app.querySelector('.auth'), msg = app.querySelector('.amsg'), go = f.querySelector('.go');
    const say = (t, ok) => { msg.className = 'fb amsg ' + (ok ? 'ok' : 'ko'); msg.textContent = t; };
    f.querySelector('.sw').onclick = () => { mode = signup ? 'login' : 'signup'; opts = {}; render(); };
    f.onsubmit = async e => {
      e.preventDefault();
      const email = f.email.value.trim(), pw = f.pw.value;
      go.disabled = true; say(signup ? 'Création du compte…' : 'Connexion…', true);
      try {
        if (!signup) { await sync.signIn(email, pw); opts = {}; return render(); }
        const r = await sync.signUp(email, pw);
        if (r === 'connecté') { opts = { message: 'Compte créé : tes séances sont sauvegardées.' }; return render(); }
        mode = 'login'; opts = { message: 'Compte créé. Clique sur le lien reçu par e-mail pour confirmer ton adresse, puis connecte-toi ici.' }; render();
      } catch (err) { say(err.message, false); go.disabled = false; }
    };
    const fg = f.querySelector('.fg');
    if (fg) fg.onclick = async () => {
      const email = f.email.value.trim();
      if (!email) { say('Écris d\'abord ton e-mail, puis appuie sur « Mot de passe oublié ? ».', false); f.email.focus(); return; }
      try { await sync.recover(email); say('Si un compte existe avec cet e-mail, un lien pour choisir un nouveau mot de passe vient d\'être envoyé.', true); }
      catch (err) { say(err.message, false); }
    };
  }

  render();
  // Mise à jour en direct : ligne de synchro, ou page entière si on vient de se connecter / déconnecter.
  const off = sync.onStatus(st => {
    if (st.email !== shownEmail) return render();
    const l = app.querySelector('.syncline');
    if (l) { l.className = 'fb syncline' + (st.error ? ' ko' : ''); l.textContent = syncLine(st); }
  });
  return off;
}
