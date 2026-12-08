// Page « Parcours » : les étapes de la sélection OSC pilote ALAT, ce qui est évalué,
// les conseils, une liste de choses à faire et un entraînement à l'entretien.
// Sources : voir la liste en bas de page. Les détails viennent surtout de sites de
// préparation non officiels : tout est à confirmer auprès du CIRFA.
import * as store from '../core/store.js';
import { pick } from '../core/random.js';

const L = id => `<a class="chip" href="#/m/${id}">`;

export const STEPS = [
  { t: 'CIRFA : dossier', when: 'Toute l\'année', body: `Rendez-vous au CIRFA Terre le plus proche : entretien d'information, puis dépôt du dossier (bac, nationalité française, casier judiciaire). Il faut ensuite environ deux mois avant la convocation.`,
    tips: ['Arrive avec des questions précises sur la filière OSC pilote : cela montre ta motivation dès le premier contact.', 'Fais au plus tôt un point avec ton médecin (vue, audition, antécédents) : l\'aptitude « personnel navigant » est exigeante.'] },
  { t: 'CSO : présélection (≈ 2 jours)', when: 'Centre de sélection (ex. Vincennes)', body: `Tests psychotechniques (codage, attention, français, rotation, suites de cubes, mathématiques), test d'anglais (QCM de phrases à trous, environ 150 questions en 55 min), questionnaire de personnalité, épreuves sportives (Luc Léger, tractions, épreuve de maintien type « chaise »), lettre de motivation manuscrite, entretien et visite médicale.`,
    train: ['codage', 'attention', 'vocabulaire', 'rotation', 'cubeseq', 'calc', 'suites', 'comptage', 'anglais'], sim: 'cso',
    tips: ['Les tests chronométrés récompensent la régularité : 20 minutes par jour valent mieux que 3 heures la veille.', 'Questionnaire de personnalité : réponds sincèrement et de façon cohérente, il n\'y a pas de « bonne » réponse à apprendre.', 'Entraîne-toi à écrire une lettre de motivation à la main en 15 minutes, sans ratures ni fautes.'] },
  { t: 'Tours : sélection spécifique ALAT (≈ 2 à 3 jours)', when: 'Environ 1 mois et demi après le CSO', body: `Mathématiques (20 questions en 15 min), orientation (horizon artificiel et compas), mémorisation de formes, différences entre schémas d'hélicoptères (13 questions en 10 min), culture aéronautique (40 questions en 15 min), identification d'aéronefs sur photos, deux passages au simulateur (coordination et partage de l'attention, épreuve réputée décisive), puis entretiens avec un psychologue et un officier de l'ALAT.`,
    train: ['maths', 'orientation', 'memoire', 'differences', 'culture', 'coord', 'reaction'], sim: 'secma',
    tips: ['Le simulateur ne se prépare pas « par cœur » : la coordination double tâche de l\'app travaille la même capacité de partage de l\'attention.', 'Pour l\'identification d\'aéronefs, entraîne-toi dans <a href="#/apprendre/reconnaissance">Apprendre → Reconnaissance d\'aéronefs</a> (42 vraies photos), puis regarde aussi les photos officielles des armées.', 'Connais l\'ALAT : ses hélicoptères, ses régiments, ses missions, ses écoles. C\'est utile pour le QCM et pour l\'entretien.'] },
  { t: 'CEMPN : visite médicale personnel navigant', when: '1 à 2 mois après', body: `Examens de la vue (acuité, couleurs, champ visuel), de l'audition, du cœur (dont épreuve d'effort) et bilans biologiques, dans un centre d'expertise médicale du personnel navigant (Clamart, Bordeaux ou Toulon).`,
    tips: ['Dors bien les jours précédents, évite le sport violent la veille et apporte tes comptes rendus médicaux (lunettes, opérations, allergies…).'] },
  { t: 'Commission de sélection', when: 'Plusieurs fois par an', body: `Le dossier complet passe en commission : admission (liste principale ou complémentaire) ou ajournement. Selon les sites de préparation, en cas d'échec on peut se représenter après un délai de deux ans : renseigne-toi au CIRFA.` },
  { t: 'Formation', when: 'Après l\'admission', body: `Formation militaire d'officier aux écoles de Saint-Cyr Coëtquidan (quelques mois), puis École de l'ALAT : à Dax pour apprendre à piloter (sur EC120 Colibri selon des sites de préparation), puis au Luc pour la spécialisation (vol aux instruments, vol de nuit, combat). Ensuite, affectation dans un régiment d'hélicoptères de combat. Les durées varient selon les sources : demande-les au CIRFA, comme la durée du contrat.` },
];

const CHECK = [
  ['cirfa', 'Prendre rendez-vous au CIRFA'], ['medecin', 'Faire un point médical (vue, audition)'], ['dossier', 'Déposer le dossier'],
  ['psy', 'S\'entraîner aux tests psychotechniques chaque jour'], ['anglais', 'Anglais : 15 min par jour'], ['sport', 'Sport : 3 séances par semaine (course, tractions, gainage)'],
  ['alat', 'Connaître les hélicoptères et régiments de l\'ALAT'], ['lettre', 'Écrire une lettre de motivation à la main en 15 min'],
  ['entretien', 'Répéter l\'entretien à voix haute'], ['simcso', 'Réussir une simulation CSO complète'], ['simsecma', 'Réussir une simulation Tours complète'],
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
  ['sengager.fr — recrutement de l\'armée de Terre (officiel)', 'https://www.sengager.fr/'],
  ['Armée de Terre — Commandement de l\'ALAT (officiel)', 'https://www.defense.gouv.fr/terre/unites-larmee-terre/nos-brigades/commandement-laviation-legere-larmee-terre'],
  ['L\'Etudiant — fiche officier pilote d\'hélicoptère', 'https://www.letudiant.fr/metiers/secteur/armee/officier-pilote-d-helicoptere.html'],
  ['devenez-pilote.fr — parcours de sélection ALAT (site de préparation)', 'https://www.devenez-pilote.fr/alat/parcours-de-selection'],
  ['pilotemilitaire.fr — ALAT (site de préparation)', 'https://pilotemilitaire.fr/alat/'],
  ['piloteready.fr — épreuves ALAT (site de préparation)', 'https://piloteready.fr/alat/epreuves'],
];

export function showParcours(app, MODS) {
  const name = id => MODS.find(m => m.id === id)?.name || id;
  const target = store.pref('cible');
  const days = target ? Math.ceil((new Date(target + 'T08:00') - new Date()) / 864e5) : null;
  app.innerHTML = `
  <p class="crumb"><a href="#/">← Accueil</a></p>
  <h1>Le parcours OSC pilote ALAT</h1>
  <p class="sub">Officier sous contrat pilote d'hélicoptère, recruté après le bac. Voici les étapes et ce qui est évalué, d'après des sources publiques. Plusieurs détails viennent de sites de préparation non officiels et changent d'une année à l'autre : <b>vérifie tout auprès du CIRFA</b>.</p>

  <section class="card goal">
    <h2>Mon objectif</h2>
    <div class="row"><label for="cible">Date de mes tests (CSO ou Tours) :</label><input type="date" id="cible" value="${target || ''}"></div>
    <p class="big2">${days == null ? 'Indique une date pour voir le compte à rebours.' : days > 0 ? `J − ${days}` : days === 0 ? 'C\'est aujourd\'hui. Bonne chance !' : 'Date passée : mets à jour ton objectif.'}</p>
    ${days > 0 ? `<p class="sub" style="margin:0">Avec une séance par jour, tu auras fait <b>${days}</b> séances d'ici là.</p>` : ''}
  </section>

  <h2>Conditions (à confirmer au CIRFA)</h2>
  <ul class="facts">
    <li>Baccalauréat, nationalité française, casier judiciaire vierge.</li>
    <li>Âge : la brochure officielle sengager.fr indique moins de 32 ans ; d'anciennes sources donnent des limites plus basses.</li>
    <li>Aptitude médicale « personnel navigant » (vue, audition, cœur…), contrôlée au CEMPN.</li>
  </ul>

  <h2>Les étapes</h2>
  <ol class="steps">${STEPS.map((s, i) => `<li>
    <div class="stepn">${i + 1}</div>
    <div><h3>${s.t}</h3><p class="when">${s.when}</p><p>${s.body}</p>
    ${s.train ? `<p class="trainl">S'entraîner : ${s.train.map(id => `${L(id)}${name(id)}</a>`).join(' ')}</p>` : ''}
    ${s.sim ? `<p><a class="btn alt" href="#/sim/${s.sim}">Simulation complète ${s.sim === 'cso' ? 'CSO' : 'Tours'}</a></p>` : ''}
    ${s.tips ? `<ul class="tips">${s.tips.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div></li>`).join('')}</ol>

  <h2>Ma liste</h2>
  <ul class="checks">${CHECK.map(([id, t]) => `<li><label><input type="checkbox" data-c="${id}" ${store.pref('check.' + id) ? 'checked' : ''}> ${t}</label></li>`).join('')}</ul>

  <h2>S'entraîner à l'entretien</h2>
  <section class="card oral">
    <p class="sub">Tire une question, réponds à voix haute (ou filme-toi) en 2 minutes maximum. Structure : un fait, un exemple, ce que tu en retires.</p>
    <p class="big2 oq">Appuie sur « Question ».</p>
    <div class="row"><button class="btn oqb" type="button">Question</button><span class="meta"><b class="ot">2:00</b></span></div>
  </section>

  <h2>Sport</h2>
  <p>Course navette Luc Léger, tractions et épreuve de maintien : la page <a href="#/sport">Sport</a> donne les bips du Luc Léger, un chrono et un carnet pour suivre tes progrès.</p>

  <h2>Sources</h2>
  <ul class="facts">${SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
  <p class="note">Sources consultées en décembre 2026. Les formats des épreuves (nombres de questions, durées) sont ceux décrits par ces sites et peuvent changer.</p>`;

  app.querySelector('#cible').onchange = e => { store.pref('cible', e.target.value || null); showParcours(app, MODS); };
  app.querySelectorAll('[data-c]').forEach(c => c.onchange = () => store.pref('check.' + c.dataset.c, c.checked));
  let tm = 0;
  app.querySelector('.oqb').onclick = () => {
    app.querySelector('.oq').textContent = pick(QUESTIONS);
    clearInterval(tm); const end = Date.now() + 120000, ot = app.querySelector('.ot');
    tm = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (!ot.isConnected) return clearInterval(tm);
      ot.textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`;
      if (!l) clearInterval(tm);
    }, 250);
  };
  return () => clearInterval(tm);
}
