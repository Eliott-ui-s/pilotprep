// Module Culture aéronautique et ALAT.
import { genCulture } from '../gen/culture.js';
import { esc } from '../core/engine.js';

export default {
  id: 'culture', name: 'Culture aéronautique', phase: 'secma',
  desc: 'Hélicoptères, régiments, instruments, radio.',
  intro: 'Questions sur l\'ALAT, les hélicoptères et l\'aéronautique. Format décrit pour la sélection : 40 questions en 15 minutes. Ici : 20 questions en 7 min 30. L\'explication s\'affiche après chaque réponse.',
  tips: [
    'Connais les appareils de l\'ALAT (Tigre, Caïman, Gazelle, Cougar, Guépard) et leur rôle : c\'est aussi utile pour l\'entretien.',
    'Situe les régiments sur une carte de France : cela se retient beaucoup mieux qu\'une liste.',
    'Suis l\'actualité de l\'ALAT sur le site officiel de l\'armée de Terre (defense.gouv.fr/terre).',
    'Pour l\'identification d\'aéronefs sur photos, va dans <a href="#/apprendre/reconnaissance">Apprendre → Reconnaissance d\'aéronefs</a>, puis complète avec les photos officielles des armées.',
  ],
  explainAlways: true,
  better: 'high', fmt: s => s == null ? '—' : s + ' justes',
  cfg: { n: 20, sec: 450 }, short: { n: 10, sec: 225 },
  next() {
    const q = genCulture();
    return {
      kind: 'choice', textChoices: true, answer: q.answer, reveal: q.reveal, explain: q.explain,
      html: `<p class="prob">${esc(q.text)}</p>`,
      choices: q.choices.map(c => `<span class="ctext">${esc(c)}</span>`),
    };
  },
};
