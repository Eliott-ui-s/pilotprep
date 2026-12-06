// Tests de la synchronisation : fusion des données, jetons, retour depuis un e-mail.
import { test, assert, times } from './t.js';
import { mergeData, decodeJwt, parseAuthHash, frError } from '../js/core/sync.js';
import { ago } from '../js/pages/compte.js';

console.log('Comptes et synchronisation');
const E = (m, d, score = 1) => ({ m, d: `2026-12-0${d}T10:00:00.000Z`, score });

test('fusion : réunion des séances, sans doublon, triée par date', () => {
  const a = { hist: [E('calc', 1), E('calc', 3)], prefs: {} };
  const b = { hist: [E('calc', 3), E('rotation', 2)], prefs: {} };
  const r = mergeData(a, b);
  assert.deepEqual(r.hist.map(e => e.d.slice(9, 10)), ['1', '2', '3']);
});
test('fusion : l\'ordre ne compte pas, et fusionner deux fois ne change rien', () => {
  times(200, () => {
    const rnd = () => ({ hist: Array.from({ length: Math.floor(Math.random() * 6) }, () => E(Math.random() < .5 ? 'a' : 'b', 1 + Math.floor(Math.random() * 9))), prefs: {} });
    const a = rnd(), b = rnd(), c = rnd();
    const ab = mergeData(a, b), ba = mergeData(b, a);
    assert.deepEqual(ab.hist, ba.hist);                                        // commutative
    assert.deepEqual(mergeData(ab, ab).hist, ab.hist);                          // idempotente
    assert.deepEqual(mergeData(mergeData(a, b), c).hist, mergeData(a, mergeData(b, c)).hist); // associative
  });
});
test('fusion : les préférences modifiées le plus récemment gagnent, les autres clés restent', () => {
  const r = mergeData({ hist: [], prefs: { cible: '2027-03-01', x: 1 }, prefsAt: 200 }, { hist: [], prefs: { cible: '2027-01-01', y: 2 }, prefsAt: 100 });
  assert.deepEqual(r.prefs, { cible: '2027-03-01', x: 1, y: 2 });
  assert.equal(r.prefsAt, 200);
  assert.equal(mergeData({ hist: [], prefs: { cible: 'a' }, prefsAt: 1 }, { hist: [], prefs: { cible: 'b' }, prefsAt: 5 }).prefs.cible, 'b');
});
test('fusion : rien en ligne (premier envoi) = données de l\'appareil', () => {
  const a = { hist: [E('calc', 1)], prefs: { k: 1 }, prefsAt: 3 };
  assert.deepEqual(mergeData(a, null), { hist: a.hist, prefs: a.prefs, prefsAt: 3 });
});
test('fusion : garde au plus 3000 séances (les plus récentes)', () => {
  const hist = Array.from({ length: 3100 }, (_, i) => ({ m: 'calc', d: new Date(Date.UTC(2026, 0, 1) + i * 6e4).toISOString(), score: i }));
  const r = mergeData({ hist, prefs: {} }, null);
  assert.equal(r.hist.length, 3000); assert.equal(r.hist[0].score, 100);
});

// Jeton de test (signature factice : l'app lit seulement le contenu, c'est Supabase qui vérifie la signature).
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = b64u({ alg: 'HS256' }) + '.' + b64u({ sub: 'u-123', email: 'élève@exemple.fr', exp: 2e9 }) + '.sig';
test('decodeJwt : lit l\'identifiant et l\'e-mail (accents compris)', () => {
  assert.deepEqual(decodeJwt(jwt), { sub: 'u-123', email: 'élève@exemple.fr', exp: 2e9 });
  assert.equal(decodeJwt('pas-un-jeton'), null);
});
test('parseAuthHash : session après le lien de confirmation', () => {
  const r = parseAuthHash(`#access_token=${jwt}&expires_in=3600&refresh_token=rt1&token_type=bearer&type=signup`, 1e12);
  assert.equal(r.type, 'signup');
  assert.deepEqual(r.session, { access_token: jwt, refresh_token: 'rt1', expires_at: 1e9 + 3600, user: { id: 'u-123', email: 'élève@exemple.fr' } });
});
test('parseAuthHash : erreur (lien expiré) et adresses normales de l\'app', () => {
  assert.equal(parseAuthHash('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired').error, 'Email link is invalid or has expired');
  assert.equal(parseAuthHash('#/m/calc'), null);
  assert.equal(parseAuthHash(''), null);
});
test('messages d\'erreur en français', () => {
  assert.match(frError(400, { error_code: 'invalid_credentials' }), /incorrect/);
  assert.match(frError(400, { error: 'invalid_grant', error_description: 'Invalid login credentials' }), /incorrect/);
  assert.match(frError(503, null), /serveur/);
});
test('« il y a … »', () => {
  const now = Date.UTC(2026, 11, 6, 12);
  assert.equal(ago(now - 20e3, now), 'à l\'instant');
  assert.equal(ago(now - 5 * 6e4, now), 'il y a 5 min');
  assert.equal(ago(now - 3 * 36e5, now), 'il y a 3 h');
});
