// Culture aéronautique et ALAT : questions à choix multiples.
// Une partie est générée (alphabet radio, caps), le reste vient d'une petite liste
// de faits écrite pour l'app. À vérifier et compléter avec des sources officielles
// (defense.gouv.fr, sengager.fr) : voir DECISIONS.md.
import { pick, shuffle } from '../core/random.js';
import { NAMES } from './memoire.js';

// [question, bonne réponse, 3 pièges, explication]
export const FACTS = [
  ['Quel est le rôle principal du Tigre ?', 'Hélicoptère d\'attaque et d\'appui-destruction', ['Transport de troupes', 'Hélicoptère école', 'Évacuation sanitaire uniquement'], 'Le Tigre est l\'hélicoptère de combat (appui, destruction, escorte) de l\'ALAT.'],
  ['Quel hélicoptère de l\'ALAT est surtout un appareil de manœuvre et d\'assaut ?', 'NH90 Caïman', ['Tigre', 'Gazelle', 'EC120 Colibri'], 'Le Caïman transporte des troupes et du matériel (manœuvre).'],
  ['Quel est le nom du futur hélicoptère interarmées léger (H160M) ?', 'Guépard', ['Caïman', 'Panthère', 'Cougar'], 'Le programme HIL a donné le H160M Guépard.'],
  ['La Gazelle est surtout utilisée pour…', 'la reconnaissance et l\'attaque légère', ['le transport lourd', 'le ravitaillement en vol', 'la lutte anti-sous-marine'], 'Hélicoptère léger, ancien et très connu de l\'ALAT.'],
  ['Où se trouvent les deux sites de l\'école de l\'ALAT (EALAT) ?', 'Dax et Le Luc', ['Tours et Vincennes', 'Pau et Toulouse', 'Salon-de-Provence et Cognac'], 'Dax (formation de base au pilotage) et Le Luc (spécialisation).'],
  ['Que signifie RHC ?', 'Régiment d\'hélicoptères de combat', ['Régiment héliporté de commandement', 'Réserve hélicoptère de choc', 'Rotor à hélice contrarotative'], 'Les pilotes de l\'ALAT sont affectés en RHC.'],
  ['Dans quelle ville est stationné le 1er RHC ?', 'Phalsbourg', ['Pau', 'Étain', 'Dax'], '1er RHC : Phalsbourg (Moselle).'],
  ['Dans quelle ville est stationné le 5e RHC ?', 'Pau', ['Phalsbourg', 'Étain', 'Valence'], '5e RHC : Pau.'],
  ['Dans quelle ville est stationné le 3e RHC ?', 'Étain', ['Pau', 'Phalsbourg', 'Le Luc'], '3e RHC : Étain (Meuse).'],
  ['Le 4e RHFS est un régiment…', 'd\'hélicoptères des forces spéciales', ['de formation des pilotes', 'de maintenance', 'de transport lourd'], 'RHFS = régiment d\'hélicoptères des forces spéciales.'],
  ['En quelle année l\'ALAT a-t-elle été créée ?', '1954', ['1940', '1968', '1991'], 'L\'Aviation légère de l\'armée de Terre est créée en 1954.'],
  ['Où les officiers de l\'armée de Terre reçoivent-ils leur formation militaire initiale ?', 'Saint-Cyr Coëtquidan', ['Salon-de-Provence', 'Brest', 'Saumur'], 'Écoles de Saint-Cyr Coëtquidan, dans le Morbihan.'],
  ['Le manche cyclique sert à…', 'incliner le disque rotor pour se déplacer', ['monter et descendre', 'contrôler le lacet', 'régler le moteur'], 'Le cyclique incline le plan du rotor : avant, arrière, côtés.'],
  ['Le levier de pas collectif sert à…', 'monter ou descendre', ['tourner à droite', 'freiner au sol', 'changer de cap'], 'Il change le pas de toutes les pales en même temps.'],
  ['Les palonniers agissent sur…', 'le rotor anticouple (lacet)', ['le rotor principal', 'les freins de roues', 'les volets'], 'Ils orientent le nez de l\'appareil (lacet).'],
  ['À quoi sert le rotor de queue ?', 'Compenser le couple du rotor principal', ['Faire avancer l\'hélicoptère', 'Refroidir le moteur', 'Alimenter les instruments'], 'Sans lui, la cabine tournerait en sens inverse du rotor.'],
  ['Qu\'est-ce que l\'autorotation ?', 'Une descente sans moteur, rotor entraîné par l\'air', ['Un virage à plat', 'Un démarrage automatique', 'Un pilote automatique'], 'Elle permet de se poser en cas de panne moteur.'],
  ['L\'effet de sol, c\'est…', 'un gain de portance près du sol', ['une perte de visibilité', 'un vent violent au sol', 'un givrage du rotor'], 'Le souffle du rotor « s\'appuie » sur le sol.'],
  ['1 nœud correspond à…', '1 mille nautique par heure (1,852 km/h)', ['1 km/h', '1 mètre par seconde', '1 pied par minute'], 'Vitesse en aéronautique.'],
  ['Quel instrument indique l\'assiette et l\'inclinaison ?', 'L\'horizon artificiel', ['Le variomètre', 'L\'anémomètre', 'L\'altimètre'], 'Il montre la position de l\'appareil par rapport à l\'horizon.'],
  ['Le variomètre indique…', 'la vitesse verticale', ['la vitesse par rapport au sol', 'le cap', 'la quantité de carburant'], 'Montée ou descente, en pieds par minute.'],
  ['L\'altimètre fonctionne grâce à…', 'la pression de l\'air', ['un GPS uniquement', 'la température', 'un laser'], 'La pression diminue quand on monte.'],
  ['L\'anémomètre mesure…', 'la vitesse par rapport à l\'air', ['la vitesse du vent au sol', 'la vitesse verticale', 'le régime rotor'], 'Vitesse « air », pas vitesse sol.'],
  ['Le calage QNH donne une altitude par rapport…', 'au niveau de la mer', ['au terrain', 'au rotor', 'au centre de la Terre'], 'QFE : hauteur au-dessus du terrain ; QNH : altitude au-dessus de la mer.'],
  ['« Mayday » à la radio signifie…', 'détresse', ['message météo', 'fin de transmission', 'demande de priorité au roulage'], '« Pan pan » = urgence moins grave.'],
  ['Un METAR est…', 'un message d\'observation météo d\'aérodrome', ['un plan de vol', 'un instrument de bord', 'une carte de navigation'], 'Vent, visibilité, nuages, température, pression.'],
  ['En aviation, les heures sont données en…', 'temps universel (UTC, « Zulu »)', ['heure de Paris uniquement', 'heure solaire locale', 'heure du départ'], 'Tout le monde utilise la même référence.'],
  ['Un vent de face, pour un même trajet…', 'augmente le temps de vol', ['diminue le temps de vol', 'ne change rien', 'augmente la vitesse sol'], 'Vitesse sol = vitesse air − vent de face.'],
];

const CAPQ = [[0, 'Nord'], [90, 'Est'], [180, 'Sud'], [270, 'Ouest'], [45, 'Nord-Est'], [135, 'Sud-Est'], [225, 'Sud-Ouest'], [315, 'Nord-Ouest']];

const GEN = [
  // Alphabet radio
  () => {
    const w = pick(NAMES), L = w[0];
    const d = shuffle(NAMES.filter(n => n !== w)).slice(0, 3);
    return [`Dans l'alphabet radio, la lettre ${L} se dit…`, w, d, 'Alphabet radio international (OTAN).'];
  },
  // Caps
  () => {
    const [c, n] = pick(CAPQ), d = shuffle(CAPQ.filter(x => x[0] !== c)).slice(0, 3).map(x => x[1]);
    return [`Un cap de ${String(c).padStart(3, '0')}° correspond à la direction…`, n, d, '0° = nord, puis on tourne dans le sens des aiguilles d\'une montre : 90° est, 180° sud, 270° ouest.'];
  },
  () => pick(FACTS), () => pick(FACTS), () => pick(FACTS),
];

export function genCulture() {
  const [q, a, d, x] = pick(GEN)();
  const choices = shuffle([a, ...d]);
  return { text: q, choices, answer: choices.indexOf(a), reveal: a, explain: x };
}
