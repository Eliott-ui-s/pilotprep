// Mini outil de test (sans bibliothèque) : test('nom', () => { ... assert ... }).
import assert from 'node:assert/strict';
export { assert };

let n = 0;
export function test(name, fn) {
  try { fn(); n++; console.log('  ok  ' + name); }
  catch (e) { console.log('  ÉCHEC  ' + name + '\n        ' + e.message); process.exitCode = 1; }
}
/** Répète un test aléatoire de nombreuses fois. */
export const times = (k, fn) => { for (let i = 0; i < k; i++) fn(i); };
