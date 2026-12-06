// Modules Anglais (phrases à trous) et Vocabulaire (synonymes et contraires).
import { genEnglish, genVocab } from '../gen/langues.js';
import { esc } from '../core/engine.js';

export const anglais = {
  id: 'anglais', name: 'Anglais', phase: 'cso',
  desc: 'Phrases à trous : grammaire et vocabulaire.',
  intro: 'Format décrit pour le test d\'anglais : beaucoup de phrases à trous en peu de temps (environ 150 en 55 min, soit 22 s par phrase). Ici : 20 phrases en 7 min 20.',
  tips: [
    'Lis toute la phrase : un mot comme since, for, ago, yesterday ou already indique le temps à utiliser.',
    'Apprends 5 verbes irréguliers par jour (fly – flew – flown) : c\'est un piège fréquent.',
    'Si tu hésites plus de 20 secondes, choisis et passe : le rythme compte.',
    'Écoute de l\'anglais tous les jours (séries, podcasts aviation) : l\'oreille aide à « sentir » la bonne réponse.',
  ],
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 20, sec: 440 }, short: { n: 10, sec: 220 },
  next() {
    const q = genEnglish();
    return {
      kind: 'choice', textChoices: true, answer: q.answer, reveal: q.reveal, explain: q.explain,
      html: `<p class="prob">${esc(q.text).replace('___', '<span class="gap">_____</span>')}</p>`,
      choices: q.choices.map(c => `<span class="ctext">${esc(c)}</span>`),
    };
  },
};

export const vocabulaire = {
  id: 'vocabulaire', name: 'Vocabulaire', phase: 'cso',
  desc: 'Synonymes et contraires (épreuve de français).',
  intro: 'Trouve le synonyme (même sens) ou le contraire du mot. 20 mots en 4 minutes.',
  tips: [
    'Lis bien la consigne : synonyme ou contraire ? C\'est l\'erreur la plus fréquente.',
    'Remplace le mot dans une phrase : « un pilote courageux » → « un pilote brave » garde le sens.',
    'Lis un peu chaque jour (presse, romans) : le vocabulaire vient avec la lecture.',
  ],
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 20, sec: 240 }, short: { n: 10, sec: 120 },
  next() {
    const q = genVocab();
    return {
      kind: 'choice', textChoices: true, answer: q.answer, reveal: q.reveal,
      html: `<p class="kicker">${q.type === 'synonyme' ? 'Synonyme' : 'Contraire'}</p><div class="big">${q.word}</div>`,
      choices: q.choices.map(c => `<span class="ctext">${c}</span>`),
    };
  },
};
