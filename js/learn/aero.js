// Chapitres « Aéronautique » de la partie Apprendre : alphabet radio, radio, hélicoptère,
// instruments et navigation, météo, ALAT, histoire.
// Faits stables et publics uniquement. Ce qui change (noms des chefs, matériels en service)
// est signalé « à vérifier » : voir DECISIONS.md.
import { NAMES } from '../gen/memoire.js';

const tr = rows => `<table class="ltab"><tbody>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;

const DIGITS = [['0', 'Zero'], ['1', 'One (ouane)'], ['2', 'Two (tou)'], ['3', 'Tree'], ['4', 'Fower'], ['5', 'Fife'], ['6', 'Six'], ['7', 'Seven'], ['8', 'Eight'], ['9', 'Niner']];

const alphabet = {
  id: 'alphabet', group: 'aero', name: 'Alphabet radio (Alpha, Bravo… Foxtrot)',
  desc: 'Les 26 lettres et les chiffres de l\'alphabet OTAN / OACI.',
  cards: [
    ...NAMES.map(w => ({ q: `Lettre ${w[0]}`, a: w, g: 'l' })),
    ...DIGITS.map(([d, w]) => ({ q: `Chiffre ${d} à la radio`, a: w, g: 'd' })),
  ],
  lesson: [
    { h: 'À quoi il sert', html: `<p>À la radio, « B » et « D » ou « M » et « N » se confondent. Chaque lettre a donc un mot connu dans le monde entier. On épelle un indicatif, un nom, un code : « F-G-T-X » se dit <b>Foxtrot Golf Tango X-ray</b>. Il est utilisé à la mémorisation de Tours, au QCM de culture aéronautique, et il fait bonne impression à l'entretien.</p>` },
    { h: 'Les 26 lettres', html: `<div class="alpha">${NAMES.map(w => `<span><b>${w[0]}</b>${w}</span>`).join('')}</div>
      <p class="sub">Orthographe officielle de l'OACI : <b>Alfa</b> et <b>Juliett</b> (pour que tout le monde les prononce pareil).</p>` },
    { h: 'Les chiffres', html: `${tr(DIGITS)}<p>On dit chaque chiffre séparément : cap 270 = « two seven zero ». « Niner » évite la confusion avec l'allemand « nein ».</p>` },
    { h: 'Comment l\'apprendre vite', html: `
      <ul><li>Par groupes de 5 lettres : A–E, F–J, K–O, P–T, U–Z.</li>
      <li>Épelle tout ce que tu vois : les plaques d'immatriculation, ton nom, les panneaux. <b>Ton nom et ton prénom</b> doivent sortir sans hésiter.</li>
      <li>Les cartes de l'app te font réviser chaque lettre au bon moment, jusqu'à ce qu'elle soit acquise.</li></ul>` },
  ],
};

const radio = {
  id: 'radio', group: 'aero', name: 'Radio et phraséologie',
  desc: 'Mayday, Pan Pan, Roger, Wilco, codes transpondeur.',
  cards: [
    { q: 'Mayday (répété 3 fois)', a: 'Message de détresse : danger grave et imminent', g: 'u' },
    { q: 'Pan Pan (répété 3 fois)', a: 'Message d\'urgence : situation sérieuse, sans danger immédiat', g: 'u' },
    { q: 'Roger', a: 'Message reçu', g: 'm' },
    { q: 'Wilco', a: 'Compris, je vais exécuter', g: 'm' },
    { q: 'Affirm', a: 'Oui', g: 'm' },
    { q: 'Negative', a: 'Non', g: 'm' },
    { q: 'Say again', a: 'Répétez', g: 'm' },
    { q: 'Standby', a: 'Attendez, je vous rappelle', g: 'm' },
    { q: 'Read back', a: 'Répétez-moi le message pour vérifier (collationner)', g: 'm' },
    { q: 'Transpondeur 7700', a: 'Urgence', g: 't' },
    { q: 'Transpondeur 7600', a: 'Panne radio', g: 't' },
    { q: 'Transpondeur 7500', a: 'Détournement (intervention illicite)', g: 't' },
    { q: 'Heure « Zulu »', a: 'Temps universel (UTC)', g: 'r' },
    { q: 'METAR', a: 'Observation météo d\'un aérodrome', g: 'r' },
    { q: 'TAF', a: 'Prévision météo d\'un aérodrome', g: 'r' },
    { q: 'QNH', a: 'Calage altimétrique : altitude au-dessus du niveau de la mer', g: 'r' },
    { q: 'QFE', a: 'Calage altimétrique : hauteur au-dessus du terrain', g: 'r' },
    { q: 'Niveau de vol FL100', a: '10 000 ft au calage standard 1013 hPa', g: 'r' },
    { q: 'Vent « 270/15 »', a: 'Vent venant de l\'ouest, 15 nœuds', g: 'r' },
  ],
  lesson: [
    { h: 'Les messages d\'urgence', html: tr([
      ['Mayday ×3', '<b>Détresse</b> : danger grave et imminent, besoin d\'aide immédiate (panne, feu…).'],
      ['Pan Pan ×3', '<b>Urgence</b> : situation sérieuse mais sans danger immédiat (passager malade, petite panne).']]) },
    { h: 'Les mots de la radio', html: tr([
      ['Roger', 'reçu'], ['Wilco', 'compris, j\'exécute (<i>will comply</i>)'], ['Affirm / Negative', 'oui / non'],
      ['Say again', 'répétez'], ['Standby', 'attendez'], ['Read back', 'collationnez (répétez pour vérifier)'],
      ['Break', 'séparation entre deux messages']]) + `<p>Ordre d'un appel : <b>qui j'appelle, qui je suis, où je suis, ce que je veux</b>.</p>` },
    { h: 'Codes transpondeur', html: `${tr([['7700', 'urgence'], ['7600', 'panne radio'], ['7500', 'détournement']])}<p>Le transpondeur envoie un code de 4 chiffres aux radars du contrôle. Ces trois codes déclenchent une alerte immédiate.</p>` },
    { h: 'Heures, pressions, vent', html: `
      <ul><li>Toutes les heures sont en <b>UTC</b> (« Zulu »). En France, l'heure locale = UTC + 1 l'hiver, UTC + 2 l'été.</li>
      <li><b>QNH</b> : l'altimètre affiche l'altitude au-dessus de la mer. <b>QFE</b> : la hauteur au-dessus du terrain (0 posé). <b>Calage standard 1013 hPa</b> : on parle en niveaux de vol (FL100 = 10 000 ft).</li>
      <li>Le vent est donné par la direction <b>d'où il vient</b> : « 270/15 » = vent d'ouest de 15 kt.</li>
      <li><b>METAR</b> : observation météo d'un aérodrome ; <b>TAF</b> : prévision.</li></ul>` },
  ],
};

const helico = {
  id: 'helico', group: 'aero', name: 'L\'hélicoptère : comment il vole',
  desc: 'Commandes, rotor, couple, autorotation, effet de sol.',
  cards: [
    { q: 'Manche cyclique', a: 'Incline le disque rotor : avancer, reculer, aller sur le côté', g: 'c' },
    { q: 'Levier de pas collectif', a: 'Change le pas de toutes les pales : monter ou descendre', g: 'c' },
    { q: 'Palonniers', a: 'Agissent sur le rotor anticouple : orientent le nez (lacet)', g: 'c' },
    { q: 'Plateau cyclique', a: 'Transmet les ordres du pilote aux pales du rotor', g: 'c' },
    { q: 'Couple du rotor principal', a: 'Le fuselage tend à tourner dans le sens inverse du rotor', g: 'p' },
    { q: 'Rotor de queue (anticouple)', a: 'Compense le couple du rotor principal', g: 'p' },
    { q: 'Fenestron', a: 'Rotor anticouple caréné, intégré dans la dérive (Gazelle, Guépard)', g: 'p' },
    { q: 'Autorotation', a: 'Descente sans moteur : l\'air qui monte fait tourner le rotor, ce qui permet de se poser', g: 'p' },
    { q: 'Roue libre', a: 'Désaccouple le moteur pour que le rotor tourne seul en autorotation', g: 'p' },
    { q: 'Effet de sol', a: 'Gain de portance près du sol (jusqu\'à environ un diamètre de rotor)', g: 'p' },
    { q: 'Vortex (état d\'anneau tourbillonnaire)', a: 'Descente verticale rapide à faible vitesse : le rotor retombe dans son propre souffle et perd sa portance', g: 'p' },
    { q: 'Dissymétrie de portance', a: 'En vol d\'avancement, la pale qui avance porte plus que celle qui recule (corrigé par le battement des pales)', g: 'p' },
    { q: 'Les 4 forces en vol', a: 'Portance, poids, traction (ou poussée), traînée', g: 'f' },
    { q: 'Portance', a: 'Force qui soutient l\'appareil, créée par l\'air sur les pales ou les ailes', g: 'f' },
    { q: 'Traînée', a: 'Résistance de l\'air qui s\'oppose au déplacement', g: 'f' },
    { q: 'Décrochage (avion)', a: 'Perte brutale de portance quand l\'angle d\'incidence est trop grand', g: 'f' },
    { q: 'Vol stationnaire', a: 'L\'hélicoptère reste immobile en l\'air', g: 'f' },
    { q: 'Turbomoteur', a: 'Moteur à turbine qui entraîne le rotor (sur la plupart des hélicoptères militaires)', g: 'f' },
  ],
  lesson: [
    { h: 'Les trois commandes', html: tr([
      ['Cyclique (manche, main droite)', 'Incline le disque formé par le rotor. Le rotor « tire » dans la direction où il penche : avancer, reculer, glisser sur le côté.'],
      ['Collectif (levier, main gauche)', 'Change en même temps l\'angle (le « pas ») de toutes les pales : plus de pas = plus de portance = on monte.'],
      ['Palonniers (pieds)', 'Changent la poussée du rotor de queue : le nez tourne à gauche ou à droite (lacet).']]) +
      `<p>Le <b>plateau cyclique</b>, sous le rotor, transmet ces ordres aux pales. Les trois commandes agissent les unes sur les autres : c'est ce qui rend le pilotage d'un hélicoptère exigeant (et ce que le simulateur de Tours évalue : la coordination).</p>` },
    { h: 'Le couple et le rotor de queue', html: `<p>Quand le moteur fait tourner le rotor dans un sens, le fuselage a tendance à tourner dans l'autre : c'est le <b>couple</b>. Le <b>rotor de queue</b> (anticouple) pousse sur le côté pour l'empêcher. Variante : le <b>Fenestron</b>, rotor caréné dans la dérive (inventé en France, sur la Gazelle).</p>` },
    { h: 'Phénomènes à connaître', html: `
      <ul><li><b>Autorotation</b> : moteur en panne, le pilote baisse le collectif ; l'air qui traverse le rotor de bas en haut le fait tourner (grâce à la <b>roue libre</b>) et permet de se poser.</li>
      <li><b>Effet de sol</b> : près du sol, le souffle du rotor est freiné, la portance augmente : il faut moins de puissance pour tenir le stationnaire.</li>
      <li><b>Vortex</b> : en descente verticale rapide à faible vitesse, le rotor « s'enfonce » dans ses propres tourbillons et perd sa portance. On en sort en prenant de la vitesse vers l'avant.</li>
      <li><b>Dissymétrie de portance</b> : en avançant, la pale qui avance rencontre l'air plus vite que celle qui recule. Le battement des pales compense.</li></ul>` },
    { h: 'Les bases du vol', html: `<p>Quatre forces : <b>portance</b> (vers le haut) contre <b>poids</b> ; <b>traction</b> (vers l'avant) contre <b>traînée</b>. Une pale ou une aile porte parce que l'air passe plus vite au-dessus (dépression) qu'en dessous. Plus l'angle d'attaque augmente, plus elle porte… jusqu'au <b>décrochage</b>.</p>` },
  ],
};

const instruments = {
  id: 'instruments', group: 'aero', name: 'Instruments et navigation',
  desc: 'Les six instruments de base, les caps, la rose des vents.',
  cards: [
    { q: 'Horizon artificiel', a: 'Assiette (nez haut/bas) et inclinaison', g: 'i' },
    { q: 'Anémomètre', a: 'Vitesse par rapport à l\'air', g: 'i' },
    { q: 'Altimètre', a: 'Altitude, mesurée grâce à la pression de l\'air', g: 'i' },
    { q: 'Variomètre', a: 'Vitesse verticale (montée ou descente)', g: 'i' },
    { q: 'Conservateur de cap (directionnel)', a: 'Le cap suivi', g: 'i' },
    { q: 'Indicateur de virage et bille', a: 'Taux de virage et symétrie du vol', g: 'i' },
    { q: 'Cap 090°', a: 'Est', g: 'k' }, { q: 'Cap 180°', a: 'Sud', g: 'k' }, { q: 'Cap 270°', a: 'Ouest', g: 'k' },
    { q: 'Cap 360°', a: 'Nord', g: 'k' }, { q: 'Cap 045°', a: 'Nord-Est', g: 'k' }, { q: 'Cap 135°', a: 'Sud-Est', g: 'k' },
    { q: 'Cap 225°', a: 'Sud-Ouest', g: 'k' }, { q: 'Cap 315°', a: 'Nord-Ouest', g: 'k' },
    { q: 'Cap inverse de 060°', a: '240°', g: 'v' }, { q: 'Cap inverse de 300°', a: '120°', g: 'v' },
    { q: 'Cap 090°, je tourne de 120° à droite', a: '210°', g: 'v' },
    { q: 'Cap 030°, je tourne de 90° à gauche', a: '300°', g: 'v' },
    { q: 'Déclinaison magnétique', a: 'Écart entre le nord géographique et le nord magnétique', g: 'n' },
    { q: '1 minute de latitude', a: '1 mille nautique', g: 'n' },
    { q: 'Latitude', a: 'Position nord-sud, de 0° (équateur) à 90° (pôles)', g: 'n' },
    { q: 'Longitude', a: 'Position est-ouest par rapport au méridien de Greenwich', g: 'n' },
  ],
  lesson: [
    { h: 'Les six instruments de base', html: `<p>Disposés en « T » devant le pilote :</p>` + tr([
      ['Horizon artificiel', 'au centre : assiette et inclinaison (l\'instrument le plus important en vol sans visibilité)'],
      ['Anémomètre', 'vitesse air, en nœuds'], ['Altimètre', 'altitude, grâce à la pression'],
      ['Conservateur de cap', 'le cap'], ['Variomètre', 'vitesse verticale, en pieds par minute'],
      ['Indicateur de virage et bille', 'taux de virage ; la bille au centre = vol symétrique']]) +
      `<p>L'épreuve d'<a href="#/m/orientation">orientation</a> de Tours utilise l'horizon artificiel et le compas : lis bien ces deux-là.</p>` },
    { h: 'Les caps', html: `
      <p>Un cap se donne en degrés, de 000 à 360, <b>dans le sens des aiguilles d'une montre</b> à partir du nord : 090 = est, 180 = sud, 270 = ouest. Les directions intermédiaires : 045 NE, 135 SE, 225 SO, 315 NO.</p>
      <ul><li><b>Cap inverse</b> (demi-tour) : ajouter 180 si le cap est inférieur à 180, sinon retirer 180. 060 → 240 ; 300 → 120.</li>
      <li><b>Virage à droite</b> : on ajoute ; <b>à gauche</b> : on retire, et on enlève ou ajoute 360 si on dépasse.</li></ul>` },
    { h: 'Se repérer sur Terre', html: `<p><b>Latitude</b> : nord-sud (0° à l'équateur, 90° aux pôles). <b>Longitude</b> : est-ouest à partir du méridien de Greenwich. Une minute de latitude = 1 mille nautique : c'est l'origine de cette unité. La boussole indique le nord <b>magnétique</b>, un peu décalé du nord géographique : cet écart est la <b>déclinaison</b>.</p>` },
  ],
};

const meteo = {
  id: 'meteo', group: 'aero', name: 'Météo aéronautique',
  desc: 'Atmosphère standard, nuages dangereux, vent, givrage.',
  cards: [
    { q: 'Température au niveau de la mer (atmosphère standard)', a: '15 °C', g: 's' },
    { q: 'Pression au niveau de la mer (atmosphère standard)', a: '1013,25 hPa', g: 's' },
    { q: 'Baisse de température avec l\'altitude (standard)', a: 'Environ 2 °C par 1000 ft', g: 's' },
    { q: 'Couche de l\'atmosphère où se forment les nuages', a: 'La troposphère', g: 's' },
    { q: 'Cumulonimbus', a: 'Nuage d\'orage : turbulences, grêle, foudre, givrage. À éviter', g: 'n' },
    { q: 'Cumulus', a: 'Nuage en « chou-fleur » de beau temps, signe d\'air instable', g: 'n' },
    { q: 'Stratus', a: 'Nuage bas en couche uniforme, gris', g: 'n' },
    { q: 'Cirrus', a: 'Nuage très haut, fin, fait de cristaux de glace', g: 'n' },
    { q: 'Brouillard', a: 'Visibilité inférieure à 1 km', g: 'n' },
    { q: 'Givrage', a: 'Glace qui se dépose sur l\'appareil dans un nuage ou une pluie par température négative', g: 'd' },
    { q: 'Vent de face au décollage', a: 'Favorable : moins de distance et de puissance nécessaires', g: 'd' },
    { q: 'Vent de face en croisière', a: 'Augmente le temps de vol (vitesse sol plus faible)', g: 'd' },
    { q: 'Air chaud ou en altitude', a: 'Moins dense : l\'appareil porte moins et le moteur donne moins', g: 'd' },
  ],
  lesson: [
    { h: 'L\'atmosphère standard', html: `<p>Référence utilisée par tous les instruments : au niveau de la mer, <b>15 °C</b> et <b>1013,25 hPa</b>. La température baisse d'environ <b>2 °C par 1000 ft</b> (6,5 °C par km) dans la <b>troposphère</b>, la couche où se forment les nuages (jusqu'à 11 km environ sous nos latitudes).</p>` },
    { h: 'Les nuages à connaître', html: tr([
      ['Cumulonimbus', 'orage : turbulence violente, grêle, foudre, givrage. Le plus dangereux, on le contourne.'],
      ['Cumulus', 'en chou-fleur, air instable, petites turbulences'],
      ['Stratus', 'bas, en couche grise : plafond bas, mauvaise visibilité'],
      ['Cirrus', 'très hauts, en filaments de glace']]) },
    { h: 'Ce qui gêne un hélicoptère', html: `
      <ul><li><b>Visibilité et plafond bas</b> (brouillard : visibilité &lt; 1 km).</li>
      <li><b>Givrage</b> : par température négative dans les nuages ou la pluie, la glace alourdit l'appareil et dégrade la portance.</li>
      <li><b>Air chaud et altitude</b> : l'air est moins dense, le rotor porte moins et le moteur donne moins de puissance.</li>
      <li><b>Vent</b> : on décolle et on se pose face au vent ; en croisière, le vent de face rallonge le trajet.</li></ul>` },
  ],
};

const alat = {
  id: 'alat', group: 'aero', name: 'L\'ALAT et l\'armée de Terre',
  desc: 'Hélicoptères, régiments, écoles, missions, grades.',
  cards: [
    { q: 'Que signifie ALAT ?', a: 'Aviation légère de l\'armée de Terre', g: 'o' },
    { q: 'Année de création de l\'ALAT', a: '1954', g: 'o' },
    { q: 'Tigre', a: 'Hélicoptère d\'attaque et d\'appui (canon de 30 mm, roquettes, missiles)', g: 'h' },
    { q: 'NH90 Caïman', a: 'Hélicoptère de manœuvre : transport de troupes et de matériel', g: 'h' },
    { q: 'Gazelle', a: 'Hélicoptère léger : reconnaissance et attaque antichar', g: 'h' },
    { q: 'Cougar et Puma', a: 'Hélicoptères de manœuvre plus anciens (transport)', g: 'h' },
    { q: 'Caracal (H225M)', a: 'Hélicoptère de manœuvre des forces spéciales', g: 'h' },
    { q: 'H160M Guépard', a: 'Futur hélicoptère interarmées léger (HIL)', g: 'h' },
    { q: 'EC120 Colibri', a: 'Hélicoptère d\'entraînement de l\'école de Dax', g: 'h' },
    { q: 'RHC', a: 'Régiment d\'hélicoptères de combat', g: 'o' },
    { q: '1er RHC', a: 'Phalsbourg (Moselle)', g: 'v' },
    { q: '3e RHC', a: 'Étain (Meuse)', g: 'v' },
    { q: '5e RHC', a: 'Pau (Pyrénées-Atlantiques)', g: 'v' },
    { q: '4e RHFS', a: 'Régiment d\'hélicoptères des forces spéciales, à Pau', g: 'v' },
    { q: '4e BAC', a: '4e brigade d\'aérocombat, à Clermont-Ferrand (regroupe les RHC)', g: 'v' },
    { q: '9e BSAM', a: 'Bataillon de soutien aux matériels aéronautiques, à Montauban', g: 'v' },
    { q: 'Écoles de l\'ALAT (EALAT)', a: 'Dax (apprendre à piloter) et Le Luc – Le Cannet-des-Maures (spécialisation)', g: 'o' },
    { q: 'Formation militaire des officiers', a: 'Écoles de Saint-Cyr Coëtquidan (Morbihan)', g: 'o' },
    { q: 'Chef des armées en France', a: 'Le président de la République (article 15 de la Constitution)', g: 'o' },
    { q: 'Aérocombat', a: 'Combat mené par les hélicoptères au plus près des troupes au sol, intégré à la manœuvre terrestre', g: 'o' },
    { q: 'Grades d\'officier, dans l\'ordre', a: 'Sous-lieutenant, lieutenant, capitaine, commandant, lieutenant-colonel, colonel, puis généraux', g: 'g' },
    { q: 'Grades de sous-officier, dans l\'ordre', a: 'Sergent, sergent-chef, adjudant, adjudant-chef, major', g: 'g' },
    { q: 'Grades de militaire du rang, dans l\'ordre', a: 'Soldat, soldat de 1re classe, caporal, caporal-chef', g: 'g' },
    { q: 'Les trois armées françaises', a: 'Armée de Terre, Marine nationale, armée de l\'Air et de l\'Espace', g: 'o' },
  ],
  lesson: [
    { h: 'L\'ALAT en bref', html: `<p>L'<b>Aviation légère de l'armée de Terre</b>, créée en <b>1954</b>, met en œuvre les hélicoptères de l'armée de Terre. Ses pilotes combattent au plus près des troupes au sol : c'est l'<b>aérocombat</b>. Missions : appui-feu et destruction, reconnaissance, transport de troupes et d'assaut, évacuation sanitaire, soutien des forces spéciales.</p>` },
    { h: 'Les hélicoptères', html: tr([
      ['Tigre', 'attaque et appui : canon de 30 mm, roquettes, missiles. Deux pilotes en tandem.'],
      ['NH90 Caïman', 'manœuvre : transport d\'une vingtaine de soldats équipés ou de matériel.'],
      ['Gazelle', 'léger, ancien et très connu : reconnaissance, missiles antichars HOT.'],
      ['Cougar, Puma', 'manœuvre, générations précédentes, progressivement remplacés par le Caïman.'],
      ['Caracal (H225M)', 'manœuvre longue distance, forces spéciales.'],
      ['H160M Guépard', 'futur hélicoptère interarmées léger (programme HIL), doit remplacer plusieurs modèles anciens.'],
      ['EC120 Colibri', 'hélicoptère d\'école à Dax.']]) +
      `<p class="sub">Les appareils en service évoluent : avant tes tests, vérifie sur le site officiel de l'armée de Terre lesquels sont encore utilisés.</p>` },
    { h: 'Les unités et les écoles', html: tr([
      ['1er RHC', 'Phalsbourg'], ['3e RHC', 'Étain'], ['5e RHC', 'Pau'], ['4e RHFS', 'Pau (forces spéciales)'],
      ['4e BAC', 'Clermont-Ferrand : la brigade d\'aérocombat qui regroupe les RHC'], ['9e BSAM', 'Montauban : maintenance des hélicoptères'],
      ['EALAT', 'Dax (formation de base au pilotage) et Le Luc – Le Cannet-des-Maures (spécialisation, combat)'],
      ['Saint-Cyr Coëtquidan', 'formation militaire des officiers']]) +
      `<p>Astuce : place-les sur une carte de France (Phalsbourg et Étain au nord-est, Pau et Dax au sud-ouest, Le Luc dans le Var).</p>` },
    { h: 'Les grades de l\'armée de Terre', html: tr([
      ['Officiers', 'sous-lieutenant, lieutenant, capitaine, commandant, lieutenant-colonel, colonel ; puis général de brigade, de division, de corps d\'armée, d\'armée'],
      ['Sous-officiers', 'sergent, sergent-chef, adjudant, adjudant-chef, major'],
      ['Militaires du rang', 'soldat, soldat de 1re classe, caporal, caporal-chef']]) +
      `<p>Selon l'arme, le grade de commandant porte un autre nom (chef de bataillon, chef d'escadron(s)). En OSC pilote, tu seras officier.</p>` },
    { h: 'L\'organisation de la Défense', html: `<p>Le <b>président de la République</b> est le chef des armées (article 15 de la Constitution). Sous l'autorité du ministre des Armées, le chef d'état-major des armées (CEMA) commande les opérations ; chaque armée a son chef d'état-major (pour la Terre : le CEMAT). Les trois armées : <b>Terre, Marine nationale, Air et Espace</b>.</p>
      <p class="sub">On peut te demander le nom du ministre ou du CEMAT actuel : vérifie-les dans l'actualité juste avant tes tests.</p>` },
  ],
};

const histoire = {
  id: 'histoire', group: 'aero', name: 'Histoire de l\'aviation',
  desc: 'Les grandes dates, de Clément Ader à l\'hélicoptère à turbine.',
  cards: [
    { q: '1890', a: 'Clément Ader décolle avec l\'Éole (on lui doit le mot « avion »)' },
    { q: '1903', a: 'Premier vol motorisé et contrôlé des frères Wright (États-Unis)' },
    { q: '1907', a: 'Paul Cornu : premier vol libre d\'un hélicoptère piloté (quelques secondes)' },
    { q: '1909', a: 'Louis Blériot traverse la Manche en avion' },
    { q: '1913', a: 'Roland Garros traverse la Méditerranée' },
    { q: '1927', a: 'Charles Lindbergh traverse l\'Atlantique seul et sans escale' },
    { q: '1939', a: 'Igor Sikorsky fait voler le VS-300, ancêtre des hélicoptères modernes' },
    { q: '1947', a: 'Chuck Yeager franchit le mur du son' },
    { q: '1954', a: 'Création de l\'ALAT' },
    { q: '1955', a: 'Premier vol de l\'Alouette II, premier hélicoptère à turbine produit en série (français)' },
    { q: '1961', a: 'Youri Gagarine, premier homme dans l\'espace' },
    { q: '1969', a: 'Premier vol du Concorde ; premiers pas sur la Lune' },
    { q: '1976', a: 'Valérie André, médecin et pilote d\'hélicoptère, première femme générale en France' },
  ],
  lesson: [
    { h: 'Les grandes dates', html: tr([
      ['1890', 'Clément Ader et l\'Éole'], ['1903', 'frères Wright'], ['1907', 'Paul Cornu, premier hélicoptère piloté à quitter le sol'],
      ['1909', 'Blériot traverse la Manche'], ['1913', 'Roland Garros traverse la Méditerranée'], ['1927', 'Lindbergh traverse l\'Atlantique'],
      ['1939', 'Sikorsky VS-300'], ['1947', 'mur du son (Yeager)'], ['1954', 'création de l\'ALAT'],
      ['1955', 'Alouette II, premier hélicoptère à turbine de série'], ['1961', 'Gagarine'], ['1969', 'Concorde, la Lune'],
      ['1976', 'Valérie André, première femme générale']]) },
    { h: 'Pourquoi c\'est utile', html: `<p>Le QCM de culture aéronautique et l'entretien peuvent porter sur l'histoire. Une ou deux références bien choisies (la France pionnière de l'hélicoptère avec Cornu et l'Alouette, Valérie André en Indochine) montrent que ta passion est réelle.</p>` },
  ],
};

export default [alphabet, radio, helico, instruments, meteo, alat, histoire];
