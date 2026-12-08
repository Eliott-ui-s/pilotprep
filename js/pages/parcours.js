// Page « Sélection » : devenir officier sous contrat pilote d'hélicoptère (OSC-P) de l'armée de Terre.
// Conditions, étapes, détail des épreuves (et où s'y entraîner dans l'app), objectif, liste,
// entraînement à l'entretien, formation après l'admission.
// Chaque information dit d'où elle vient : « officiel » (sites de l'armée de Terre) ou
// « site de préparation » (non officiel : formats d'épreuves qui peuvent changer, à confirmer au CIRFA).
// Pages lues le 8 décembre 2026 : voir SOURCES en bas.
import * as store from '../core/store.js';
import { deck } from '../core/order.js';

const OFF = '<span class="src off">officiel</span>';
const PREP = '<span class="src prep">site de préparation</span>';

/** Conditions pour postuler (sengager.fr, fiche OSC pilote). */
const CONDITIONS = [
  'Homme ou femme, de 18 à 32 ans.',
  'Nationalité française, en règle avec la JDC (journée défense et citoyenneté), avec tes droits civiques.',
  'Bac au minimum, général ou professionnel, de préférence scientifique ou électronique.',
  'Bon niveau d\'anglais.',
  'Aptitude médicale de personnel navigant, contrôlée au CEMPN (voir l\'étape 4).',
];

/** Qualités citées par l'armée de Terre (sengager.fr et fiche « Pilotes d'hélicoptère » de l'EALAT). */
const QUALITIES = ['méthodique', 'attiré par la technologie aéronautique', 'sens des responsabilités', 'autonomie',
  'stabilité émotionnelle', 'partage de l\'attention', 'confiance en soi', 'coordination des gestes'];

// Les étapes, dans l'ordre. train = épreuves de l'app, learn = chapitres d'Apprendre.
export const STEPS = [
  { t: 'CIRFA : premier rendez-vous et dossier', src: OFF, when: 'Quand tu veux, dans le CIRFA Terre le plus proche',
    body: `Un conseiller en recrutement vérifie les conditions, t'explique la filière et t'aide à monter le dossier, puis te convoque aux tests. D'après les sites de préparation, tout le parcours dure en général <b>6 mois à 1 an</b>.`,
    tips: ['Arrive avec des questions précises sur la filière OSC pilote : ça montre ta motivation dès le premier contact.', 'Fais tôt un point avec ton médecin (vue, audition, antécédents) : l\'aptitude personnel navigant est exigeante.'] },
  { t: 'CSO : tests de présélection', src: PREP, when: '1 jour à Tours, ou 2 jours dans un autre centre en cas de double candidature',
    body: `Tests psychotechniques (codage, attention, français, rotation, cubes, raisonnement, maths), anglais, questionnaires de personnalité, sport et entretien de motivation. Cette étape est commune avec les candidats pilotes de l'armée de l'Air. Détail des épreuves plus bas.`,
    train: ['codage', 'attention', 'vocabulaire', 'rotation', 'cubeseq', 'comptage', 'suites', 'calc', 'anglais'], learn: ['tables', 'carres', 'fractions', 'psycho', 'anglais', 'francais'], sim: 'cso',
    tips: ['Les tests chronométrés récompensent la régularité : 20 minutes par jour valent mieux que 3 heures la veille.', 'Personnalité : réponds sincèrement et de façon cohérente, il n\'y a pas de « bonne » réponse à apprendre.'] },
  { t: 'SECMA : sélection propre à l\'ALAT', src: PREP, when: 'Environ 3 jours à la base aérienne 705 de Tours (à Vincennes avant 2024)',
    body: `Section d'évaluation des candidats aux métiers de l'aérocombat. Huit épreuves, dont le <b>simulateur de coordination</b>, sur 2 jours et <b>éliminatoire dès le premier</b>, et deux entretiens : avec un psychologue et avec un officier de l'ALAT. Arrivée la veille au soir, nuit en dortoir, pièce d'identité obligatoire. Détail des épreuves plus bas.`,
    train: ['maths', 'orientation', 'memoire', 'differences', 'culture', 'coord', 'reaction'], learn: ['reconnaissance', 'helico', 'alat', 'instruments', 'histoire', 'entretien'], sim: 'secma',
    tips: ['Le simulateur ne s\'apprend pas par cœur : la coordination de l\'app (avec la 3e tâche) travaille le même partage de l\'attention.', 'Connais l\'ALAT : hélicoptères, régiments, missions, écoles. Ça sert au QCM de culture et à l\'entretien.'] },
  { t: 'CEMPN : visite médicale du personnel navigant', src: PREP, when: 'Après la SECMA, à Clamart (Percy), Bordeaux ou Toulon',
    body: `Vue (acuité, couleurs, champ visuel), audition, cœur (électrocardiogramme, épreuve d'effort), prise de sang. Résultat : apte, inapte temporaire ou inapte définitif.`,
    tips: ['Dors bien les jours d\'avant, évite le sport violent la veille et apporte tes comptes rendus médicaux (lunettes, opérations, allergies).'] },
  { t: 'Commission de sélection', src: PREP, when: 'Après la visite médicale',
    body: `Elle regarde tes résultats au CSO et à la SECMA, ton aptitude médicale, ton profil et les besoins de l'ALAT. Trois issues : admission, mise en attente si les places sont prises, ou ajournement. En cas d'échec, on peut se représenter <b>2 ans plus tard</b>.` },
  { t: 'Formation, puis régiment', src: OFF, when: 'Après l\'admission : 2 à 3 ans et demi de formation selon l\'hélicoptère',
    body: `Formation d'officier à <b>Saint-Cyr Coëtquidan</b> (environ 8 mois, dont un stage en régiment), formation de pilote à l'école de <b>Dax</b> (environ 1 an), puis spécialisation sur un hélicoptère de combat au <b>Cannet-des-Maures</b>, près du Luc (de quelques mois à 2 ans selon l'appareil). Ensuite, affectation en régiment d'hélicoptères de combat. Détails plus bas.` },
];

// Les épreuves une par une, d'après les sites de préparation. Pour chacune : où s'entraîner dans l'app.
const EXAMS = {
  cso: [
    ['Codage', 'Coder des informations avec un tableau, vite et sans erreur.', ['codage'], []],
    ['Attention', 'Repérer des cibles dans une grille, sous la pression du temps.', ['attention'], []],
    ['Français', 'Vocabulaire et sens des mots.', ['vocabulaire'], ['francais']],
    ['Vision dans l\'espace', 'Rotations de figures, suites et comptage de cubes.', ['rotation', 'cubeseq', 'comptage'], ['psycho']],
    ['Raisonnement', 'Suites logiques de nombres, lettres ou figures.', ['suites'], ['psycho']],
    ['Mathématiques', 'Calcul mental et petits problèmes.', ['calc'], ['tables', 'carres', 'fractions', 'methodes']],
    ['Anglais', 'QCM d\'environ 55 minutes.', ['anglais'], ['anglais']],
    ['Personnalité', 'Questionnaires (dont OCEAN) : rien à apprendre, réponds sincèrement.', [], []],
    ['Sport', 'Luc Léger, chaise (« test Killy »), tractions ou poulie.', ['#sport'], []],
    ['Entretien de motivation', 'Pourquoi ce métier, ton parcours, ta préparation.', ['#oral'], ['entretien']],
  ],
  secma: [
    ['Lettre de motivation', 'Manuscrite, en 15 minutes, lue aussi pour l\'orthographe.', [], ['entretien', 'francais']],
    ['Mathématiques', '20 questions en 15 minutes : 16 calculs et 4 problèmes, brouillon autorisé.', ['maths'], ['tables', 'carres', 'fractions', 'methodes', 'unites']],
    ['Orientation', 'Compas et horizon artificiel : la position de l\'hélicoptère, environ 45 s par question.', ['orientation'], ['instruments']],
    ['Différences', '13 questions en 10 minutes : associer deux colonnes d\'hélicoptères, une association est impossible, pas de retour en arrière.', ['differences'], []],
    ['Mémorisation', '3 séries de 15 images à associer à des mots.', ['memoire'], []],
    ['Identification', 'QCM d\'environ 20 minutes : aéronefs de l\'ALAT, de la Marine, de l\'armée de l\'Air et étrangers. L\'app couvre 14 appareils français.', [], ['reconnaissance']],
    ['Culture', '40 questions en 15 minutes : aéronautique, armées, ALAT.', ['culture'], ['alat', 'helico', 'histoire', 'radio', 'meteo', 'alphabet']],
    ['Simulateur de coordination', 'Dans le noir, avec manche, levier de pas et palonniers, sur 2 jours. Éliminatoire.', ['coord', 'reaction'], []],
    ['Entretiens', 'Avec un psychologue, puis avec un officier de l\'ALAT.', ['#oral'], ['entretien']],
  ],
};

// Ma liste : les clés existantes sont gardées telles quelles (elles sont dans les comptes).
const CHECK = [
  ['jdc', 'Faire la JDC (journée défense et citoyenneté) et garder le certificat'],
  ['cirfa', 'Prendre rendez-vous au CIRFA'], ['medecin', 'Faire un point médical (vue, audition)'], ['dossier', 'Déposer le dossier'],
  ['psy', 'S\'entraîner aux tests psychotechniques chaque jour'], ['anglais', 'Anglais : 15 min par jour'],
  ['sport', 'Sport : 3 séances par semaine (course, tractions, gainage)'], ['alat', 'Connaître les hélicoptères et régiments de l\'ALAT'],
  ['bia', 'Passer le BIA (brevet d\'initiation aéronautique) : pas obligatoire, mais bon pour la culture et l\'entretien'],
  ['lettre', 'Écrire une lettre de motivation à la main en 15 min'], ['entretien', 'Répéter l\'entretien à voix haute'],
  ['simcso', 'Réussir une simulation CSO complète'], ['simsecma', 'Réussir une simulation SECMA complète'],
];

// Questions d'entraînement à l'oral (écrites pour l'app, du type qu'on peut attendre).
export const QUESTIONS = [
  'Présente-toi en deux minutes.', 'Pourquoi veux-tu devenir pilote d\'hélicoptère dans l\'armée de Terre plutôt que dans le civil ?',
  'Pourquoi être officier ? Qu\'est-ce qu\'un bon chef pour toi ?', 'Que sais-tu des missions de l\'ALAT ?',
  'Cite les hélicoptères de l\'ALAT et leur rôle.', 'Que feras-tu si tu n\'es pas retenu comme pilote ?',
  'Quelles sont tes deux principales qualités et un défaut, avec un exemple pour chacun ?',
  'Raconte une situation où tu as dû gérer le stress.', 'Raconte une fois où tu as mené un groupe ou pris une initiative.',
  'Comment ta famille et tes proches voient-ils ton projet ?', 'Comment te prépares-tu à la sélection ?',
  'Es-tu prêt à partir en opération extérieure, loin de chez toi, plusieurs mois ?', 'Qu\'est-ce qui te plaît dans la vie militaire ?',
  'Pourquoi l\'armée de Terre et pas l\'armée de l\'Air ou la Marine ?', 'Que sais-tu du parcours de formation après la sélection ?',
  'Parle-nous d\'un échec et de ce que tu en as appris.', 'Quel sport pratiques-tu, et qu\'est-ce qu\'il t\'apporte ?',
];

export const SOURCES = [
  ['sengager.fr : officier sous contrat pilote d\'hélicoptère / d\'avion', 'https://www.sengager.fr/tous-nos-postes/officier-pilote-dhelicoptere-davion', OFF],
  ['terre.defense.gouv.fr : les formations de l\'école de l\'ALAT (EALAT)', 'https://www.terre.defense.gouv.fr/ealat/nos-formations', OFF],
  ['terre.defense.gouv.fr : fiche « Pilotes d\'hélicoptère » de l\'EALAT (PDF, sans date)', 'https://www.terre.defense.gouv.fr/sites/default/files/ealat/pilote%20d%27h%C3%A9licopt%C3%A8re.pdf', OFF],
  ['devenez-pilote.fr : parcours de sélection ALAT', 'https://www.devenez-pilote.fr/alat/parcours-de-selection', PREP],
  ['devenez-pilote.fr : le CSO', 'https://www.devenez-pilote.fr/alat/cso', PREP],
  ['devenez-pilote.fr : la SECMA à Tours', 'https://www.devenez-pilote.fr/alat/selection-secma', PREP],
];

const SECTIONS = [['conditions', 'Conditions'], ['etapes', 'Étapes'], ['epreuves', 'Épreuves'], ['liste', 'Ma liste'], ['entretien', 'Entretien'], ['formation', 'Formation'], ['sources', 'Sources']];
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
let nextQuestion = deck(QUESTIONS); // gardé entre deux visites : pas deux fois la même question avant d'avoir vu toutes les autres

export function showParcours(app, MODS) {
  const name = id => MODS.find(m => m.id === id)?.name || id;
  const target = store.pref('cible');
  const days = target ? Math.ceil((new Date(target + 'T08:00') - new Date()) / 864e5) : null;
  const sims = store.pref('sims') || [];
  const checked = id => !!store.pref('check.' + id) || (id === 'simcso' && sims.includes('cso')) || (id === 'simsecma' && sims.includes('secma'));
  const nDone = CHECK.filter(([id]) => checked(id)).length;
  // Liens « s'entraîner » : une épreuve (#/m/…), ou la page Sport, ou l'entraînement à l'oral de cette page.
  const trainChip = id => id === '#sport' ? '<a class="chip" href="#/sport">Sport</a>'
    : id === '#oral' ? '<a class="chip" href="#/parcours#entretien">Entretien à voix haute</a>'
    : `<a class="chip" href="#/m/${id}">${name(id)}</a>`;
  const learnChip = id => `<a class="chip learn" href="#/apprendre/${id}">${LEARN_NAMES[id] || id}</a>`;
  const exams = list => `<ul class="exams">${list.map(([t, d, tr, le]) => `<li><div class="et"><strong>${t}</strong><span>${d}</span></div>
    <div class="trainl">${tr.map(trainChip).join(' ')}${le.map(learnChip).join(' ')}${!tr.length && !le.length ? '<small>Rien à réviser</small>' : ''}</div></li>`).join('')}</ul>`;

  app.innerHTML = `
  <h1>Devenir pilote d'hélicoptère de l'armée de Terre</h1>
  <p class="sub">Officier sous contrat pilote (OSC-P), recruté avec le bac. Ce qu'il faut pour postuler, les étapes, et comment t'y préparer ici. Chaque information indique sa source : ${OFF} pour les sites de l'armée de Terre, ${PREP} pour les autres. Les formats d'épreuves changent d'une année à l'autre : vérifie-les au CIRFA.</p>
  <nav class="toc pagetoc" aria-label="Sur cette page"><p>Sur cette page</p><ol>${SECTIONS.map(([id, t]) => `<li><button type="button" class="link" data-to="${id}">${t}</button></li>`).join('')}</ol></nav>

  <section class="card goal">
    <h2>Mon objectif</h2>
    <div class="row"><label for="cible">Date de mes tests (CSO ou SECMA) :</label><input type="date" id="cible" value="${target || ''}"></div>
    <p class="big2">${days == null ? 'Indique une date pour voir le compte à rebours.' : days > 0 ? `J − ${days}` : days === 0 ? 'C\'est aujourd\'hui. Bonne chance !' : 'Date passée : mets à jour ton objectif.'}</p>
    ${days > 0 ? `<p class="sub" style="margin:0">Avec la check-list du jour faite chaque jour, tu auras fait <b>${days}</b> séances d'ici là. Pas besoin de plus : la régularité compte plus que la durée.</p>` : ''}
  </section>

  <h2 id="conditions">Les conditions ${OFF}</h2>
  <ul class="facts">${CONDITIONS.map(c => `<li>${c}</li>`).join('')}</ul>
  <p class="note">Les sites de préparation ajoutent : casier judiciaire vierge, et l'âge compte à la signature du contrat. Demande au CIRFA à partir de quand tu peux commencer les démarches.</p>
  <h3 class="qualh">Les qualités recherchées ${OFF}</h3>
  <p class="quals">${QUALITIES.map(q => `<span>${q}</span>`).join('')}</p>
  <p class="note">Pour l'entretien, prépare un exemple vécu (sport, études, association, job) qui montre chacune de ces qualités.</p>

  <h2 id="etapes">Les étapes</h2>
  <ol class="steps">${STEPS.map((s, i) => `<li>
    <div class="stepn">${i + 1}</div>
    <div><h3>${s.t} ${s.src}</h3><p class="when">${s.when}</p><p>${s.body}</p>
    ${s.train ? `<p class="trainl"><span class="tl">S'entraîner</span>${s.train.map(trainChip).join(' ')}</p>` : ''}
    ${s.learn ? `<p class="trainl"><span class="tl">Apprendre</span>${s.learn.map(learnChip).join(' ')}</p>` : ''}
    ${s.sim ? `<p><a class="btn alt" href="#/sim/${s.sim}">Simulation complète ${s.sim === 'cso' ? 'du CSO' : 'de la SECMA'}</a></p>` : ''}
    ${s.tips ? `<ul class="tips">${s.tips.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div></li>`).join('')}</ol>

  <h2 id="epreuves">Les épreuves une par une ${PREP}</h2>
  <p class="sub">Pour chaque épreuve : ce qu'on y fait, et où t'y entraîner dans l'app (épreuves en gris, chapitres à apprendre en bleu).</p>
  <details class="examd"><summary>Le CSO en détail</summary>${exams(EXAMS.cso)}</details>
  <details class="examd"><summary>La SECMA (Tours) en détail</summary>${exams(EXAMS.secma)}</details>

  <h2 id="liste">Ma liste <small class="sub">${nDone} / ${CHECK.length}</small></h2>
  <ul class="checks">${CHECK.map(([id, t]) => `<li><label><input type="checkbox" data-c="${id}" ${checked(id) ? 'checked' : ''}> ${t}</label></li>`).join('')}</ul>

  <h2 id="entretien">S'entraîner à l'entretien</h2>
  <section class="card oral">
    <p class="sub">Tire une question et réponds à voix haute (ou filme-toi), en 2 minutes au plus. Structure : un fait, un exemple vécu, ce que tu en retires. Les questions ne reviennent pas avant que tu aies vu toutes les autres.</p>
    <p class="big2 oq" aria-live="polite">Appuie sur « Question ».</p>
    <div class="row"><button class="btn oqb" type="button">Question</button><span class="meta"><b class="ot">2:00</b></span></div>
    <p class="note" style="margin-top:12px">Les réponses types et la méthode sont dans <a href="#/apprendre/entretien">Apprendre : entretiens</a>.</p>
  </section>

  <h2 id="formation">La formation après l'admission ${OFF}</h2>
  <ol class="facts">
    <li><b>Saint-Cyr Coëtquidan</b> (Morbihan) : formation militaire d'officier. Environ 8 mois selon sengager.fr, 8 mois et demi selon la fiche de l'EALAT (dont 2 mois en régiment), 6 mois selon la page des formations de l'EALAT.</li>
    <li><b>Dax</b> (Landes), base école du 6<sup>e</sup> régiment d'hélicoptères de combat : formation de pilote, environ 1 an (14 mois selon la fiche de l'EALAT).</li>
    <li><b>Le Cannet-des-Maures</b> (Var, école du Luc), base école du 2<sup>e</sup> régiment d'hélicoptères de combat : spécialisation sur un hélicoptère de combat, de 4 mois à 1 an selon la fiche de l'EALAT, 24 mois selon sengager.fr.</li>
    <li>Affectation dans un régiment d'hélicoptères de combat, par exemple les 1<sup>er</sup>, 3<sup>e</sup> ou 5<sup>e</sup> RHC.</li>
  </ol>
  <p>La formation donne une licence de pilote professionnel d'hélicoptère, CPL(H), et une qualification de vol aux instruments, IR(H), selon l'hélicoptère. Ensuite, les meilleurs peuvent devenir chef de bord, chef de patrouille, moniteur, ou poursuivre comme officier supérieur.</p>
  <p class="note">Les durées diffèrent un peu d'un document officiel à l'autre : demande la version à jour au CIRFA. Selon sengager.fr en décembre 2026 : 2 618 € brut par mois après une première année en régiment (célibataire sans enfant, hors primes), jusqu'à 2,5 fois plus en opération extérieure, et 45 jours de permissions par an.</p>

  <h2>Sport</h2>
  <p>Luc Léger, chaise et tractions : la page <a href="#/sport">Sport</a> donne les bips du Luc Léger, un chrono et un carnet pour suivre tes progrès.</p>

  <h2 id="sources">Sources</h2>
  <ul class="facts srcs">${SOURCES.map(([t, u, k]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a> ${k}</li>`).join('')}</ul>
  <p class="note">Pages lues le 8 décembre 2026. Un site de préparation n'est pas une source officielle : il décrit ce que des candidats ont vécu, et les formats peuvent avoir changé.</p>`;

  app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => app.querySelector('#' + b.dataset.to).scrollIntoView({ behavior: smooth(), block: 'start' }));
  app.querySelector('#cible').onchange = e => { store.pref('cible', e.target.value || null); showParcours(app, MODS); };
  app.querySelectorAll('[data-c]').forEach(c => c.onchange = () => {
    store.pref('check.' + c.dataset.c, c.checked);
    app.querySelector('#liste small').textContent = `${app.querySelectorAll('[data-c]:checked').length} / ${CHECK.length}`;
  });
  let tm = 0;
  app.querySelector('.oqb').onclick = () => {
    app.querySelector('.oq').textContent = nextQuestion();
    app.querySelector('.oqb').textContent = 'Autre question';
    clearInterval(tm); const end = Date.now() + 120000, ot = app.querySelector('.ot');
    ot.textContent = '2:00';
    tm = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (!ot.isConnected) return clearInterval(tm);
      ot.textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`;
      if (!l) clearInterval(tm);
    }, 250);
  };
  return () => clearInterval(tm);
}

// Noms courts des chapitres d'Apprendre cités sur cette page.
const LEARN_NAMES = {
  tables: 'Tables', carres: 'Carrés et puissances', fractions: 'Fractions et pourcentages', methodes: 'Méthodes de calcul', unites: 'Unités',
  psycho: 'Méthodes des tests', anglais: 'Anglais', francais: 'Français', reconnaissance: 'Reconnaissance d\'aéronefs',
  helico: 'Comment vole l\'hélicoptère', alat: 'L\'ALAT', instruments: 'Instruments', histoire: 'Histoire', radio: 'Radio', meteo: 'Météo',
  alphabet: 'Alphabet radio', entretien: 'Entretiens',
};
