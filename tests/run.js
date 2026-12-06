// Lance tous les fichiers tests/*.test.js : node tests/run.js
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let fail = 0;
for (const f of readdirSync('tests').filter(f => f.endsWith('.test.js')).sort()) {
  const r = spawnSync(process.execPath, ['tests/' + f], { stdio: 'inherit' });
  if (r.status !== 0) fail++;
}
console.log(fail ? `\n${fail} fichier(s) en échec` : '\nTous les tests passent.');
process.exit(fail ? 1 : 0);
