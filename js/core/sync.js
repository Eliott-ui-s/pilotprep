// Comptes et synchronisation des stats avec Supabase, sans bibliothèque :
// de simples requêtes fetch vers son API web. Voir APPRENDRE.md § 21.
//
// Principe : les données restent d'abord sur l'appareil (l'app marche hors ligne).
// Quand on est connecté, chaque synchronisation lit la copie en ligne, la FUSIONNE
// avec celle de l'appareil, puis renvoie le résultat. Deux appareils finissent
// donc par avoir les mêmes séances, quel que soit l'ordre des synchronisations.
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';
import * as store from './store.js';
import { mergeLearn } from './srs.js';

export const enabled = () => !!(SUPABASE_URL && SUPABASE_KEY);
const SKEY = 'pilotprep.session', LKEY = 'pilotprep.lastsync';

/* ---------- Fonctions pures (testées avec Node) ---------- */

/**
 * Fusionne deux copies des données.
 * Séances : réunion des deux listes (une séance = un module + une date à la milliseconde,
 * donc les doublons se reconnaissent), triée par date.
 * Préférences : celles modifiées le plus récemment gagnent ; une clé présente d'un seul côté est gardée.
 */
export function mergeData(local, remote) {
  const key = e => e.m + '|' + e.d, map = new Map();
  for (const e of [...(remote?.hist || []), ...(local?.hist || [])]) if (e && e.m && e.d) map.set(key(e), e);
  // Tri par date puis par module : même résultat quel que soit l'appareil qui synchronise en premier.
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  const hist = [...map.values()].sort((a, b) => cmp(a.d, b.d) || cmp(a.m, b.m)).slice(-3000);
  const lt = local?.prefsAt || 0, rt = remote?.prefsAt || 0;
  const [older, newer] = lt >= rt ? [remote?.prefs, local?.prefs] : [local?.prefs, remote?.prefs];
  const prefs = { ...(older || {}), ...(newer || {}) };
  // Partie « Apprendre » (clés « L.… ») : fusion carte par carte, la réponse la plus récente gagne.
  // Ainsi, des cartes révisées sur deux appareils hors ligne ne s'effacent jamais l'une l'autre.
  for (const k of Object.keys(prefs)) if (k.startsWith('L.')) prefs[k] = mergeLearn(older?.[k], newer?.[k]);
  return { hist, prefs, prefsAt: Math.max(lt, rt) };
}

/** Lit la partie centrale d'un jeton JWT (« en-tête.contenu.signature », en base64url). */
export function decodeJwt(token) {
  const part = String(token).split('.')[1];
  if (!part) return null;
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  try {
    const bin = atob(b64), bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}

/**
 * Retour depuis un lien reçu par e-mail (confirmation, mot de passe oublié) :
 * Supabase ajoute à l'adresse « #access_token=…&refresh_token=…&expires_in=3600&type=signup ».
 * Renvoie { session, type } ou { error } ou null si l'adresse n'en contient pas.
 */
export function parseAuthHash(hash, now = Date.now()) {
  const h = String(hash).replace(/^#\/?/, '');
  if (!/(^|&)(access_token|error)=/.test(h)) return null;
  const p = new URLSearchParams(h);
  if (p.get('error')) return { error: p.get('error_description') || p.get('error') };
  const access_token = p.get('access_token'), refresh_token = p.get('refresh_token');
  const jwt = decodeJwt(access_token);
  if (!jwt?.sub || !refresh_token) return { error: 'Lien incomplet.' };
  const expires_at = Number(p.get('expires_at')) || Math.floor(now / 1000) + (Number(p.get('expires_in')) || 3600);
  return { type: p.get('type'), session: { access_token, refresh_token, expires_at, user: { id: jwt.sub, email: jwt.email } } };
}

/** Message d'erreur en français à partir de la réponse de Supabase. */
export function frError(status, body) {
  const code = body?.error_code || body?.code || body?.error;
  const MSG = {
    invalid_credentials: 'E-mail ou mot de passe incorrect.',
    invalid_grant: 'E-mail ou mot de passe incorrect.',
    email_not_confirmed: 'Confirme d\'abord ton adresse : clique sur le lien reçu par e-mail.',
    user_already_exists: 'Un compte existe déjà avec cet e-mail : connecte-toi.',
    email_exists: 'Un compte existe déjà avec cet e-mail : connecte-toi.',
    weak_password: 'Mot de passe trop faible : au moins 8 caractères.',
    signup_disabled: 'Les inscriptions sont fermées sur cette app.',
    over_email_send_rate_limit: 'Trop d\'e-mails envoyés : réessaie dans une heure.',
    over_request_rate_limit: 'Trop d\'essais : attends quelques minutes.',
    email_address_invalid: 'Cette adresse e-mail n\'est pas acceptée.',
    email_address_not_authorized: 'Impossible d\'envoyer l\'e-mail de confirmation à cette adresse : utilise l\'adresse de ton compte GitHub (celle du projet Supabase).',
    validation_failed: 'Vérifie l\'adresse e-mail et le mot de passe.',
    same_password: 'Choisis un mot de passe différent de l\'ancien.',
  };
  if (MSG[code]) return MSG[code];
  if (status === 401 || status === 403) return 'Session expirée : reconnecte-toi.';
  if (status >= 500) return 'Le serveur ne répond pas (projet en pause ?). Tes séances restent sur l\'appareil.';
  return body?.msg || body?.error_description || body?.message || 'Erreur ' + status + '.';
}

/* ---------- Session (gardée sur l'appareil) ---------- */

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage bloqué */ } };

let session = typeof localStorage === 'undefined' ? null : read(SKEY);
let state = { busy: false, error: null, last: typeof localStorage === 'undefined' ? null : read(LKEY) };
const watchers = [];
/** fn() est appelée quand l'état du compte change (connexion, synchro, erreur). */
export function onStatus(fn) { watchers.push(fn); return () => watchers.splice(watchers.indexOf(fn) >>> 0, 1); }
function emit(patch) { Object.assign(state, patch); for (const fn of watchers.slice()) fn(status()); }
export const status = () => ({ enabled: enabled(), email: session?.user?.email || null, ...state });

function setSession(s) {
  session = s && s.access_token ? { access_token: s.access_token, refresh_token: s.refresh_token,
    expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
    user: { id: s.user?.id || decodeJwt(s.access_token)?.sub, email: s.user?.email || decodeJwt(s.access_token)?.email } } : null;
  write(SKEY, session);
}

/* ---------- Appels à l'API de Supabase ---------- */

class ApiError extends Error { constructor(status, body) { super(frError(status, body)); this.status = status; } }

async function api(path, { method = 'GET', body, token, prefer } = {}) {
  let res;
  try {
    res = await fetch(SUPABASE_URL.replace(/\/$/, '') + path, {
      method,
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(prefer ? { Prefer: prefer } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new ApiError(0, { msg: 'Pas de connexion internet : tes séances sont gardées sur l\'appareil.' }); }
  const txt = await res.text();
  let json = null; try { json = txt ? JSON.parse(txt) : null; } catch { /* réponse vide ou non JSON */ }
  if (!res.ok) throw new ApiError(res.status, json);
  return json;
}

// Adresse de retour des liens envoyés par e-mail : cette page, sans le #.
const back = () => encodeURIComponent(location.origin + location.pathname);

/** Jeton d'accès valable (renouvelé s'il expire dans moins d'une minute). */
async function token() {
  if (!session) throw new ApiError(401, null);
  if (session.expires_at - 60 > Date.now() / 1000) return session.access_token;
  try {
    setSession(await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token } }));
    return session.access_token;
  } catch (e) {
    if (e.status >= 400 && e.status < 500) { setSession(null); emit({ error: 'Session expirée : reconnecte-toi.' }); }
    throw e;
  }
}

export async function signIn(email, password) {
  setSession(await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }));
  emit({ error: null });
  return syncNow();
}

/** Crée un compte. Renvoie 'connecté' ou 'confirmer' (un e-mail de confirmation a été envoyé). */
export async function signUp(email, password) {
  const r = await api('/auth/v1/signup?redirect_to=' + back(), { method: 'POST', body: { email, password } });
  if (r?.access_token) { setSession(r); emit({ error: null }); await syncNow(); return 'connecté'; }
  return 'confirmer';
}

export async function recover(email) {
  await api('/auth/v1/recover?redirect_to=' + back(), { method: 'POST', body: { email } });
}

export async function updatePassword(password) {
  await api('/auth/v1/user', { method: 'PUT', token: await token(), body: { password } });
}

/** Déconnexion : les séances restent sur cet appareil. */
export async function signOut() {
  const t = session?.access_token;
  setSession(null); write(LKEY, null);
  emit({ error: null, last: null });
  if (t) api('/auth/v1/logout', { method: 'POST', token: t }).catch(() => {});
}

/** Session reçue par un lien d'e-mail (voir parseAuthHash). */
export function adoptSession(s) { setSession(s); emit({ error: null }); }

let pulledHook = () => {};
/** fn() est appelée quand une synchronisation a apporté des séances d'un autre appareil. */
export function onPulled(fn) { pulledHook = fn; }

let running = null;
/**
 * Synchronise : lit la copie en ligne, fusionne, enregistre ici et en ligne.
 * replace = true après un import : la copie de l'appareil remplace celle en ligne.
 */
export function syncNow({ replace = false } = {}) {
  if (!enabled() || !session) return Promise.resolve(false);
  if (running) return running.then(() => syncNow({ replace }));
  emit({ busy: true });
  running = (async () => {
    try {
      const t = await token(), uid = session.user.id, before = store.snapshot();
      let merged = before;
      if (!replace) {
        const rows = await api('/rest/v1/progress?select=data&user_id=eq.' + encodeURIComponent(uid), { token: t });
        merged = mergeData(before, rows?.[0]?.data);
      }
      const changed = merged.hist.length !== before.hist.length || JSON.stringify(merged.prefs) !== JSON.stringify(before.prefs);
      if (changed) store.replaceAll(merged);
      await api('/rest/v1/progress', { method: 'POST', token: t, prefer: 'resolution=merge-duplicates,return=minimal',
        body: { user_id: uid, data: merged, updated_at: new Date().toISOString() } });
      const last = Date.now(); write(LKEY, last);
      emit({ busy: false, error: null, last });
      if (changed) pulledHook();
      return true;
    } catch (e) {
      emit({ busy: false, error: e.message });
      return false;
    } finally { running = null; }
  })();
  return running;
}

/** À appeler une fois au démarrage : synchro maintenant, après chaque séance, et au retour dans l'app. */
export function startAutoSync() {
  if (!enabled()) return;
  let timer = 0, replace = false, lastRun = 0;
  const later = (rep = false) => { replace = replace || rep; clearTimeout(timer); timer = setTimeout(() => { const r = replace; replace = false; lastRun = Date.now(); syncNow({ replace: r }); }, 2500); };
  store.onChange(kind => { if (session) later(kind === 'import'); });
  const soon = () => { if (session && Date.now() - lastRun > 60e3) { lastRun = Date.now(); syncNow(); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') soon(); });
  window.addEventListener('online', soon);
  soon();
}
