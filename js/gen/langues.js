// Anglais (phrases à trous) et français (synonymes / contraires).
// Les phrases et les mots ont été écrits pour cette app (aucun n'est recopié d'un
// site) ; le hasard choisit la phrase, l'ordre des propositions et les pièges.
import { pick, shuffle, random } from '../core/random.js';

// [phrase avec ___, bonne réponse, 3 pièges, explication courte]
export const ENGLISH = [
  ['She ___ to London last year.', 'went', ['has gone', 'goes', 'go'], 'Moment passé précis (last year) → prétérit.'],
  ['I ___ here since 2023.', 'have lived', ['live', 'lived', 'am living'], 'since + point de départ → present perfect.'],
  ['We have known each other ___ ten years.', 'for', ['since', 'during', 'ago'], 'for + durée ; since + point de départ.'],
  ['The helicopter took off two hours ___.', 'ago', ['before', 'since', 'for'], '« il y a » = ago, après la durée.'],
  ['The briefing starts ___ 8 a.m.', 'at', ['in', 'on', 'by'], 'at + heure.'],
  ['My birthday is ___ June.', 'in', ['on', 'at', 'by'], 'in + mois ; on + jour précis.'],
  ['The exam is ___ Monday.', 'on', ['in', 'at', 'to'], 'on + jour.'],
  ['If it rains tomorrow, we ___ the flight.', 'will cancel', ['would cancel', 'cancelled', 'cancel'], 'If + présent → will + verbe.'],
  ['If I ___ you, I would study more.', 'were', ['am', 'will be', 'be'], 'Condition imaginaire : If I were…'],
  ['There isn\'t ___ fuel left.', 'much', ['many', 'a few', 'few'], 'Indénombrable (fuel) → much.'],
  ['How ___ pilots are in your unit?', 'many', ['much', 'lot', 'often'], 'Dénombrable (pilots) → many.'],
  ['This helicopter is ___ than the old one.', 'faster', ['more fast', 'fastest', 'most fast'], 'Adjectif court → -er than.'],
  ['It is the ___ mission of the year.', 'most difficult', ['more difficult', 'difficultest', 'most difficultest'], 'Adjectif long → the most…'],
  ['He ___ a uniform every day.', 'wears', ['wear', 'is wearing', 'worn'], 'Habitude → présent simple, -s à la 3e personne.'],
  ['Look! The rotor ___.', 'is turning', ['turns', 'turned', 'has turn'], 'Action en cours (Look!) → be + -ing.'],
  ['You ___ smoke near the aircraft.', 'must not', ['don\'t have to', 'needn\'t', 'could'], 'Interdiction → must not.'],
  ['The pilot ___ check the weather before every flight.', 'has to', ['have to', 'must to', 'should to'], 'Obligation : he/she has to.'],
  ['Did you ___ the report?', 'read', ['reads', 'reading', 'readed'], 'Après did → base verbale.'],
  ['She has never ___ in a helicopter.', 'flown', ['flew', 'fly', 'flied'], 'fly – flew – flown.'],
  ['They ___ the target yesterday.', 'saw', ['seen', 'see', 'have saw'], 'see – saw – seen ; hier → prétérit.'],
  ['The aircraft ___ by a famous engineer.', 'was designed', ['designed', 'has design', 'is design'], 'Passif : be + participe passé.'],
  ['___ you ever been to Dax?', 'Have', ['Did', 'Are', 'Do'], 'Expérience → Have you ever been…'],
  ['We arrived ___ the airport late.', 'at', ['to', 'in', 'on'], 'arrive at (un lieu précis).'],
  ['He is interested ___ aviation.', 'in', ['on', 'by', 'about'], 'interested in.'],
  ['She is good ___ mathematics.', 'at', ['in', 'on', 'for'], 'good at.'],
  ['I look forward to ___ you.', 'meeting', ['meet', 'met', 'be meeting'], 'look forward to + -ing.'],
  ['___ the weather was bad, they flew.', 'Although', ['Despite', 'Because', 'However'], 'Although + phrase ; despite + nom.'],
  ['He speaks English very ___.', 'well', ['good', 'better', 'nice'], 'Adverbe de good → well.'],
  ['The fuel tank is ___ empty.', 'almost', ['most', 'mostly', 'at most'], 'presque = almost.'],
  ['The pilot pulled the collective to ___ altitude.', 'gain', ['win', 'earn', 'take off'], 'gain altitude = prendre de l\'altitude.'],
  ['The tower gave us permission to ___.', 'land', ['ground', 'earth', 'floor'], 'land = atterrir.'],
  ['We need to ___ the aircraft before the next mission.', 'refuel', ['refill up', 'regas', 'recharge'], 'refuel = refaire le plein.'],
  ['Visibility was poor because of the ___.', 'fog', ['frog', 'fox', 'fig'], 'fog = brouillard.'],
  ['The ___ wind slowed us down.', 'head', ['face', 'front', 'nose'], 'headwind = vent de face ; tailwind = vent arrière.'],
  ['Please ___ your seat belt.', 'fasten', ['close', 'lock in', 'attach up'], 'fasten your seat belt.'],
  ['The mission was ___ because of the storm.', 'postponed', ['posted', 'postured', 'positioned'], 'postpone = reporter.'],
  ['He has been working here ___ two years.', 'for', ['since', 'from', 'ago'], 'for + durée.'],
  ['Neither the pilot ___ the gunner was injured.', 'nor', ['or', 'and', 'neither'], 'neither… nor.'],
  ['By the time we arrived, the helicopter ___.', 'had left', ['has left', 'left', 'leaves'], 'Antériorité dans le passé → past perfect.'],
];

// Synonymes : [mot, synonyme]. Contraires : [mot, contraire].
export const SYN = [
  ['rapide', 'véloce'], ['commencer', 'débuter'], ['finir', 'achever'], ['courageux', 'brave'], ['peur', 'crainte'],
  ['aider', 'secourir'], ['habile', 'adroit'], ['calme', 'serein'], ['erreur', 'faute'], ['énorme', 'gigantesque'],
  ['rusé', 'malin'], ['vérifier', 'contrôler'], ['briser', 'casser'], ['triste', 'mélancolique'], ['obstacle', 'entrave'],
  ['ordonner', 'commander'], ['précis', 'exact'], ['rare', 'exceptionnel'], ['fatigué', 'épuisé'], ['conduire', 'piloter'],
  ['danger', 'péril'], ['bâtir', 'construire'], ['modeste', 'humble'], ['diriger', 'guider'], ['loyal', 'fidèle'],
  ['soudain', 'brusque'], ['gaieté', 'joie'], ['examiner', 'inspecter'], ['permettre', 'autoriser'], ['vigilant', 'attentif'],
];
export const ANT = [
  ['monter', 'descendre'], ['ancien', 'récent'], ['avancer', 'reculer'], ['augmenter', 'diminuer'], ['accepter', 'refuser'],
  ['facile', 'difficile'], ['allumer', 'éteindre'], ['lent', 'rapide'], ['victoire', 'défaite'], ['solide', 'fragile'],
  ['courage', 'lâcheté'], ['ouvrir', 'fermer'], ['précis', 'approximatif'], ['décoller', 'atterrir'], ['calme', 'agité'],
  ['clair', 'obscur'], ['gagner', 'perdre'], ['prudent', 'imprudent'], ['abondant', 'rare'], ['sincère', 'hypocrite'],
];

export function genEnglish() {
  const [s, a, d, x] = pick(ENGLISH);
  const choices = shuffle([a, ...d]);
  return { text: s, choices, answer: choices.indexOf(a), reveal: a, explain: x };
}

export function genVocab() {
  const syn = random() < 0.55, list = syn ? SYN : ANT;
  const i = Math.floor(random() * list.length), [w, good] = list[i];
  // Pièges : des mots d'autres paires, jamais le mot demandé ni un mot de sa paire.
  const pool = shuffle(list.filter((_, k) => k !== i).flat().filter(m => m !== w && m !== good));
  const choices = shuffle([good, ...pool.slice(0, 3)]);
  return { type: syn ? 'synonyme' : 'contraire', word: w, choices, answer: choices.indexOf(good), reveal: good };
}
