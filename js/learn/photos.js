// Chapitre « Reconnaissance d'aéronefs » : vraies photos, sous licence libre, venant de Wikimedia Commons.
// Chaque photo est citée (auteur, licence, lien) dans la section « Crédits photos » du chapitre,
// comme les licences l'exigent. Photos réduites à 800 px de large (modification signalée).
// Les fichiers sont dans img/aero/<clé>-<n>.jpg.

const LIC = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 3.0 fr': 'https://creativecommons.org/licenses/by-sa/3.0/fr/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
};

// [clé, nom, h = hélicoptère / a = avion, armée, signes distinctifs, photos [fichier Commons, licence, auteur]]
export const AIRCRAFT = [
  ['tigre', 'Tigre', 'h', 'Armée de Terre (ALAT)', 'Fuselage très étroit, deux pilotes l\'un derrière l\'autre (en tandem), petites ailes de chaque côté pour l\'armement, canon sous le nez.', [
    ['French Army, 6010, Eurocopter EC 665 Tiger HAD (49580123847).jpg', 'CC BY-SA 2.0', 'Anna Zvereva'],
    ['Eurocopter Tigre de l\'aviation légère de l\'armée de terre.jpg', 'CC BY-SA 3.0', 'Arnaud Lambert'],
    ['French, US forces continue working side by side.jpg', 'Public domain', 'DVIDSHUB']]],
  ['caiman', 'NH90 Caïman', 'h', 'Armée de Terre (ALAT), Marine', 'Gros fuselage arrondi et très lisse, nez rond, grandes portes latérales, rampe à l\'arrière, rotor à 4 pales.', [
    ['NH90 at Paris Air Show 2019 (18).jpg', 'CC BY-SA 4.0', 'Ibex73'],
    ['NH90 at Paris Air Show 2019 (16).jpg', 'CC BY-SA 4.0', 'Ibex73'],
    ['NH90 at Paris Air Show 2019 (6).jpg', 'CC BY-SA 4.0', 'Ibex73']]],
  ['gazelle', 'Gazelle', 'h', 'Armée de Terre (ALAT)', 'Petit hélicoptère, cabine en bulle très vitrée, patins, et surtout le Fenestron : le rotor de queue est caché dans la dérive.', [
    ['French SA341F2 Gazelle during Desert Shield.jpg', 'Public domain', 'TSgt. H.H. Deffner (U.S. Air Force)'],
    ['Gazelle (5096478224).jpg', 'CC BY-SA 2.0', 'Carlos Menendez San Juan'],
    ['SA342M1 Gazelle 2059 GBF (6762180801).jpg', 'CC BY-SA 2.0', 'Alan Wilson']]],
  ['cougar', 'Cougar', 'h', 'Armée de Terre (ALAT)', 'Descendant du Puma (famille Super Puma) : même allure de gros hélicoptère de transport, mais fuselage plus long, avec plus de hublots, et une petite dérive sous la queue.', [
    ['Eurocopter AS-532UL Cougar, France - Army (cropped).jpg', 'CC BY-SA 4.0', 'Mike Freer'],
    ['2007, Army, AS-532 Cougar, CZY, France, Geilenkirchen - 1010481 (54041875326).jpg', 'CC0', 'Jim van de Burgt'],
    ['COUGAR 14 JUILLET 2018 (29529749208).jpg', 'CC BY-SA 2.0', 'Eric Salard']]],
  ['puma', 'Puma', 'h', 'Armée de Terre (ALAT)', 'Le plus ancien des gros hélicoptères de transport : fuselage plus court que le Cougar, pas de dérive sous la queue, roues et carénages latéraux.', [
    ['Aerospatiale SA.330B Puma ‘1036 - DAC’ (33526481734).jpg', 'CC BY-SA 2.0', 'Alan Wilson'],
    ['Aérospatiale SA 330B Puma (54871095085).jpg', 'CC BY-SA 4.0', 'Alexandre Prevot'],
    ['No.1066 BRW an Aerospatiale SA.330Ba Puma of 5 RHC 7 EHM DAOS based at Pau in the south of France (3218019914).jpg', 'CC BY 2.0', 'Jerry Gunner']]],
  ['caracal', 'Caracal (H225M)', 'h', 'Forces spéciales (4e RHFS), armée de l\'Air', 'Le plus long de la famille Super Puma, rotor à 5 pales, souvent une perche de ravitaillement en vol sur le nez.', [
    ['Airbus H225M Caracal - Dutch special forces future helicopter.jpg', 'CC BY-SA 4.0', 'Defensie Nederland'],
    ['Pan 0003 (4280275694).jpg', 'CC BY-SA 2.0', 'Mathieu Marquer'],
    ['Airbus Helicopters EC725 Caracal.jpg', 'CC BY-SA 4.0', 'Dsgn']]],
  ['guepard', 'H160M Guépard', 'h', 'Interarmées (futur)', 'Lignes modernes et fluides, Fenestron incliné dans la dérive, double plan horizontal à l\'arrière. Il est très récent : deux photos montrent des H160 de la Marine, de même forme.', [
    ['French Navy helicopter Airbus Helicopters H160B - F-HBQN-0707.jpg', 'CC BY-SA 4.0', 'Raimond Spekking'],
    ['H160M Marine-003.jpg', 'CC BY-SA 3.0 fr', 'Rama'],
    ['Airbus Helicopters H160M au Salon du Bourget 2025.jpg', 'CC BY 4.0', 'Artvill']]],
  ['colibri', 'EC120 Colibri', 'h', 'École de l\'ALAT (Dax)', 'Petit hélicoptère d\'école à un moteur, cabine arrondie et vitrée, patins, Fenestron. À Dax, les Colibri de l\'école sont blanc et rouge, comme sur ces photos.', [
    ['Dijon-Darois - Eurocopter EC120 Colibri - 25.jpg', 'CC BY-SA 4.0', 'François de Dijon'],
    ['AirExpo 2015 - EC120.jpg', 'CC BY-SA 4.0', 'Gyrostat'],
    ['Dijon-Darois - Eurocopter EC120 Colibri - 12.jpg', 'CC BY-SA 4.0', 'François de Dijon']]],
  ['fennec', 'Fennec', 'h', 'Armée de l\'Air, ALAT', 'Petit hélicoptère à patins de la famille Écureuil, rotor à 3 pales et rotor de queue classique (pas de Fenestron : c\'est ce qui le distingue de la Gazelle et du Colibri).', [
    ['Fennec AS555UN 2.jpg', 'CC BY-SA 2.5', 'Eric Gaba (Sting)'],
    ['H125M FENNEC ARMEE DE L\'AIR 14 JUILLET 2018 (41597647770).jpg', 'CC BY-SA 2.0', 'Eric Salard'],
    ['F-RAVE - Armée de l\'air - AS-555 Fennec - LFBD (rotated).jpg', 'CC0', 'Dylan Agbagni']]],
  ['panther', 'Panther / Dauphin', 'h', 'Marine nationale', 'Hélicoptère moyen à deux moteurs, nez pointu, train à roues, Fenestron. Souvent gris, posé sur un navire.', [
    ['French AS565 Panther on USS Stout (DDG-55) in 2014.JPG', 'Public domain', 'U.S. Navy, Amanda R. Gray'],
    ['French Navy Aircraft Lands on USS Arlington (cropped).jpg', 'Public domain', 'U.S. Navy, John Bellino'],
    ['2021-02 Amsterdam Island - Nivose\'s helicopter 14.jpg', 'CC BY-SA 4.0', 'Antoine Lamielle']]],
  ['rafale', 'Rafale', 'a', 'Armée de l\'Air et de l\'Espace, Marine', 'Avion de chasse à aile delta avec deux petits plans « canard » devant les ailes, deux réacteurs, prises d\'air sous le cockpit.', [
    ['French Air Force Dassault Rafale awaits takeoff from Andersen during Northern Edge 23-2.jpg', 'Public domain', 'U.S. Air Force, Hannah Strobel'],
    ['French Air Force Dassault Rafale at Dubai Airshow 2021.jpg', 'CC BY-SA 4.0', 'Mztourist'],
    ['\'113-GU\' French Air Force Dassault Rafale C at Air14, Payerne, Switzerland (Ank Kumar) 10.jpg', 'CC BY-SA 4.0', 'Ank Kumar']]],
  ['mirage', 'Mirage 2000', 'a', 'Armée de l\'Air et de l\'Espace', 'Aile delta pure sans plans canard, un seul réacteur, prises d\'air en demi-cercle de chaque côté du fuselage.', [
    ['Mirage 2000D (26432497715).jpg', 'CC BY-SA 2.0', 'Rob Schleiffert'],
    ['French Air Force Mirage 2000.jpg', 'Public domain', 'U.S. Air Force, Jonathan Snyder'],
    ['French Air Force Mirage 2000, Trident Juncture 15 (22195753630).jpg', 'CC BY-SA 2.0', 'Allied Joint Force Command Brunssum']]],
  ['alphajet', 'Alpha Jet', 'a', 'Armée de l\'Air (Patrouille de France)', 'Petit biréacteur d\'entraînement, ailes en flèche placées haut, deux places l\'une derrière l\'autre. Bleu-blanc-rouge à la Patrouille de France.', [
    ['Alpha Jet Patrouille de France (3871126530).jpg', 'CC BY-SA 2.0', 'Carlos Menendez San Juan'],
    ['Alpha Jet Patrouille de France (3871126330).jpg', 'CC BY-SA 2.0', 'Carlos Menendez San Juan'],
    ['F-ZJTJ Dassault-Dornier Alpha Jet E (cn E45) Armee de lAir (Dassault). (5644676176).jpg', 'CC BY-SA 2.0', 'Andrew Thomas']]],
  ['a400m', 'A400M Atlas', 'a', 'Armée de l\'Air et de l\'Espace', 'Gros avion de transport : 4 hélices aux pales recourbées, ailes hautes, empennage en T, rampe arrière. Une des photos montre un appareil allemand : même avion.', [
    ['Airbus A400M Atlas of the German Air Force at NATO Days 2026 in Ostrava, 20260919 0949 0588.jpg', 'CC BY 4.0', 'Jakub Hałun'],
    ['Airbus A400M Atlas F-RBAE at Paris Air Show2025 09.jpg', 'CC BY 4.0', 'Ibex73'],
    ['French Air Force arrive in Airbus A400M Atlas 200705-F-WN543-1006.jpg', 'Public domain', 'U.S. Air Force, JaNae Capuno']]],
];

const src = (k, i) => `img/aero/${k}-${i + 1}.jpg`;
const page = f => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
const credit = (f, lic, who) => `${who} · ${LIC[lic] ? `<a href="${LIC[lic]}" target="_blank" rel="noopener">${lic}</a>` : lic} · <a href="${page(f)}" target="_blank" rel="noopener">source</a>`;

const reconnaissance = {
  id: 'reconnaissance', group: 'aero', name: 'Reconnaissance d\'aéronefs (photos)',
  desc: '14 hélicoptères et avions militaires français, 42 vraies photos.',
  // Ordre « en tranches » : la photo 1 de chaque appareil, puis la photo 2…, pour que les
  // nouvelles cartes d'une séance montrent des appareils différents (et non 3 fois le même).
  // Les identifiants ne changent pas : la progression déjà faite est gardée.
  cards: [0, 1, 2].flatMap(i => AIRCRAFT.map(([k, name, g, , tip]) => ({
    id: `p-${k}-${i + 1}`, q: `Photo ${i + 1} : ${name}`, a: name, img: src(k, i), g, x: tip,
  }))),
  lesson: [
    { h: 'L\'épreuve', html: `<p>À la SECMA (Tours), l'épreuve d'identification est un QCM d'environ 20 minutes : reconnaître des aéronefs sur photos. Selon les sites de préparation, il y a ceux de l'ALAT, mais aussi de la Marine, de l'armée de l'Air et des appareils étrangers. On ne te demande pas de tout savoir sur eux, mais de les <b>identifier vite</b>. La méthode : repérer 2 ou 3 <b>signes distinctifs</b> pour chaque appareil, puis t'entraîner sur des photos prises sous différents angles. Les photos de l'épreuve ne sont pas celles-ci : apprends les formes, pas les images.</p>
      <p class="sub">Ce chapitre couvre 14 appareils français (l'ALAT et les plus connus des autres armées). Pour les appareils étrangers (par exemple Apache, Chinook, Black Hawk), complète avec les photos officielles des armées.</p>` },
    { h: 'Questions à se poser', html: `<ol><li><b>Hélicoptère ou avion ?</b></li><li>Hélicoptère : <b>gros ou petit</b> ? Rotor de queue <b>classique ou caché dans la dérive (Fenestron)</b> ? <b>Patins ou roues</b> ? Pilotes <b>côte à côte ou l'un derrière l'autre</b> ?</li><li>Avion : <b>un ou deux réacteurs</b> ? <b>Plans canard</b> devant les ailes ? Ailes <b>hautes ou basses</b> ? Hélices ?</li></ol>` },
    { h: 'Les appareils', html: `<div class="acgrid">${AIRCRAFT.map(([k, name, , army, tip, files]) => `<figure class="ac"><img src="${src(k, 0)}" alt="${name}" loading="lazy" width="800" height="533"><figcaption><b>${name}</b> <small>${army}</small><span>${tip}</span><small class="cred">Photo : ${credit(...files[0])}</small></figcaption></figure>`).join('')}</div>` },
    { h: 'Les familles qui se ressemblent', html: `<ul>
      <li><b>Puma → Cougar → Caracal</b> : même famille, de plus en plus long. Le Puma n'a pas de petite dérive sous la queue ; le Caracal a 5 pales.</li>
      <li><b>Gazelle, Colibri, Fennec</b> : petits à patins. Le Fenestron (Gazelle, Colibri) contre le rotor de queue classique (Fennec). La Gazelle a une bulle vitrée plus allongée.</li>
      <li><b>Rafale ou Mirage 2000</b> : le Rafale a des plans canard et deux réacteurs, le Mirage 2000 n'en a pas et n'a qu'un réacteur.</li></ul>` },
    { h: 'Crédits photos', html: `<p class="sub">Photos de Wikimedia Commons, sous licence libre ou dans le domaine public, réduites pour l'application.</p>
      <ul class="credits">${AIRCRAFT.flatMap(([k, name, , , , files]) => files.map((f, i) => `<li>${name} ${i + 1} : ${credit(...f)}</li>`)).join('')}</ul>` },
  ],
};

export default reconnaissance;
