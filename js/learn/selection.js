// Chapitres « Langues » et « Tests et entretien » de la partie Apprendre.
// Contenus écrits pour l'app (aucun texte recopié).

const tr = rows => `<table class="ltab"><tbody>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;

const VERBS = [
  ['be', 'was/were', 'been', 'être'], ['have', 'had', 'had', 'avoir'], ['do', 'did', 'done', 'faire'], ['go', 'went', 'gone', 'aller'],
  ['get', 'got', 'got', 'obtenir'], ['make', 'made', 'made', 'fabriquer'], ['take', 'took', 'taken', 'prendre'], ['give', 'gave', 'given', 'donner'],
  ['come', 'came', 'come', 'venir'], ['see', 'saw', 'seen', 'voir'], ['know', 'knew', 'known', 'savoir'], ['think', 'thought', 'thought', 'penser'],
  ['bring', 'brought', 'brought', 'apporter'], ['buy', 'bought', 'bought', 'acheter'], ['catch', 'caught', 'caught', 'attraper'], ['teach', 'taught', 'taught', 'enseigner'],
  ['fly', 'flew', 'flown', 'voler'], ['fall', 'fell', 'fallen', 'tomber'], ['drive', 'drove', 'driven', 'conduire'], ['ride', 'rode', 'ridden', 'monter (à vélo, cheval)'],
  ['write', 'wrote', 'written', 'écrire'], ['speak', 'spoke', 'spoken', 'parler'], ['break', 'broke', 'broken', 'casser'], ['choose', 'chose', 'chosen', 'choisir'],
  ['begin', 'began', 'begun', 'commencer'], ['drink', 'drank', 'drunk', 'boire'], ['swim', 'swam', 'swum', 'nager'], ['run', 'ran', 'run', 'courir'],
  ['eat', 'ate', 'eaten', 'manger'], ['forget', 'forgot', 'forgotten', 'oublier'], ['lead', 'led', 'led', 'mener'], ['leave', 'left', 'left', 'partir, laisser'],
  ['feel', 'felt', 'felt', 'ressentir'], ['keep', 'kept', 'kept', 'garder'], ['lose', 'lost', 'lost', 'perdre'], ['meet', 'met', 'met', 'rencontrer'],
  ['pay', 'paid', 'paid', 'payer'], ['say', 'said', 'said', 'dire'], ['sell', 'sold', 'sold', 'vendre'], ['send', 'sent', 'sent', 'envoyer'],
  ['spend', 'spent', 'spent', 'dépenser, passer (du temps)'], ['stand', 'stood', 'stood', 'être debout'], ['understand', 'understood', 'understood', 'comprendre'], ['win', 'won', 'won', 'gagner'],
  ['wear', 'wore', 'worn', 'porter (un vêtement)'], ['hide', 'hid', 'hidden', 'cacher'], ['rise', 'rose', 'risen', 'se lever, monter'], ['shoot', 'shot', 'shot', 'tirer'],
  ['seek', 'sought', 'sought', 'chercher'], ['fight', 'fought', 'fought', 'combattre'], ['cut', 'cut', 'cut', 'couper'], ['put', 'put', 'put', 'poser'],
  ['let', 'let', 'let', 'laisser'], ['set', 'set', 'set', 'régler, fixer'],
];

const AERO_EN = [
  ['aircraft', 'aéronef, appareil'], ['wing', 'aile'], ['blade', 'pale'], ['tail rotor', 'rotor de queue'], ['fuel', 'carburant'],
  ['take off', 'décoller'], ['landing', 'atterrissage'], ['runway', 'piste'], ['weather', 'météo'], ['wind', 'vent'],
  ['altitude', 'altitude'], ['heading', 'cap'], ['speed', 'vitesse'], ['to climb', 'monter'], ['to descend', 'descendre'],
  ['engine', 'moteur'], ['failure', 'panne'], ['crew', 'équipage'], ['to hover', 'faire du stationnaire'], ['to land', 'se poser'],
  ['soldier', 'soldat'], ['officer', 'officier'], ['mission', 'mission'], ['rescue', 'sauvetage'], ['to deploy', 'déployer'],
];

const anglais = {
  id: 'anglais', group: 'lang', name: 'Anglais : verbes irréguliers et bases',
  desc: '55 verbes irréguliers, temps, prépositions, vocabulaire aéro.',
  cards: [
    ...VERBS.map(([v, p, pp, fr]) => ({ q: `to ${v} (${fr})`, a: `${p} – ${pp}`, g: 'v' })),
    ...AERO_EN.map(([en, fr]) => ({ q: en, a: fr, g: 'w' })),
  ],
  lesson: [
    { h: 'Ce qui est évalué', html: `<p>Au CSO, l'anglais est un long QCM de <b>phrases à trous</b> : il faut reconnaître le bon temps, la bonne préposition, la bonne forme du verbe. Ce sont surtout des <b>règles de grammaire</b> et des <b>verbes irréguliers</b> : ils s'apprennent par cœur, comme les tables. Entraîne-toi ensuite dans l'épreuve <a href="#/m/anglais">Anglais</a>.</p>` },
    { h: 'Les temps à reconnaître', html: tr([
      ['Present simple', 'habitude, vérité : <i>He flies every day.</i> (attention au <b>-s</b> à la 3e personne)'],
      ['Present continuous', 'en ce moment : <i>He is flying now.</i>'],
      ['Preterit', 'action finie, date précise : <i>I went to Pau <b>last year</b> / <b>in</b> 2024 / two days <b>ago</b>.</i>'],
      ['Present perfect', 'lien avec maintenant, pas de date : <i>I have <b>already</b> flown. Have you <b>ever</b>… ? I have lived here <b>for</b> 3 years / <b>since</b> 2023.</i>'],
      ['Future', '<i>will</i> (décision, prédiction) ; <i>be going to</i> (projet déjà décidé)'],
      ['Conditionnel', '<i>If I <b>had</b> time, I <b>would</b> fly.</i> — jamais <i>would</i> après <i>if</i>']]) },
    { h: 'Les pièges classiques', html: `
      <ul><li><b>for</b> + durée (for two hours) / <b>since</b> + point de départ (since Monday).</li>
      <li><b>ago</b> → prétérit : <i>I saw him two days ago.</i></li>
      <li>Après une préposition, verbe en <b>-ing</b> : <i>interested in flying</i>, <i>before leaving</i>. Après <i>look forward to</i> aussi : <i>I look forward to <b>hearing</b> from you.</i></li>
      <li><b>make</b> (fabriquer) / <b>do</b> (faire une activité) : make a decision, do your homework.</li>
      <li><b>much</b> (indénombrable : much fuel) / <b>many</b> (dénombrable : many pilots).</li>
      <li>Comparatifs : <i>faster than</i>, <i>more difficult than</i>, <i>the best</i> ; <i>as fast as</i>.</li>
      <li>Prépositions de temps : <b>at</b> 8 o'clock, <b>on</b> Monday, <b>in</b> June / in 2027.</li>
      <li>Faux amis : <i>actually</i> = en fait ; <i>eventually</i> = finalement ; <i>sensible</i> = raisonnable ; <i>library</i> = bibliothèque.</li></ul>` },
    { h: 'Les verbes irréguliers', html: `<p>Les cartes te les font apprendre par paquets : base verbale → prétérit – participe passé. Dis les trois formes à voix haute (<i>go, went, gone</i>) : le rythme aide à les retenir. Beaucoup se ressemblent par groupes : <i>bring/brought, buy/bought, catch/caught, think/thought, teach/taught</i>.</p>` },
  ],
};

const francais = {
  id: 'francais', group: 'lang', name: 'Français : vocabulaire et pièges',
  desc: 'Synonymes, contraires, mots savants, accords difficiles.',
  cards: [
    ['Synonyme de « prolixe »', 'bavard'], ['Contraire de « prolixe »', 'concis'], ['Synonyme de « pérenne »', 'durable'], ['Contraire de « éphémère »', 'durable'],
    ['Synonyme de « intrépide »', 'courageux'], ['Contraire de « intrépide »', 'craintif'], ['Synonyme de « ardu »', 'difficile'], ['Synonyme de « véloce »', 'rapide'],
    ['Synonyme de « pugnace »', 'combatif'], ['Synonyme de « laconique »', 'bref'], ['Contraire de « prodigue »', 'avare'], ['Synonyme de « fortuit »', 'accidentel'],
    ['Contraire de « hostile »', 'bienveillant'], ['Synonyme de « méticuleux »', 'minutieux'], ['Synonyme de « vétuste »', 'délabré'], ['Contraire de « opaque »', 'transparent'],
    ['Synonyme de « intègre »', 'honnête'], ['Synonyme de « austère »', 'sévère'], ['Contraire de « véridique »', 'mensonger'], ['Synonyme de « candide »', 'naïf'],
    ['Synonyme de « exhaustif »', 'complet'], ['Synonyme de « inopiné »', 'imprévu'], ['Contraire de « loquace »', 'taciturne'], ['Synonyme de « affable »', 'aimable'],
    ['« Anti- » (antidater)', 'avant'], ['« Anti- » (antibiotique)', 'contre'], ['« Hydro- »', 'eau'], ['« Chrono- »', 'temps'], ['« -phobe »', 'qui craint, déteste'], ['« Hémi- »', 'moitié'],
  ].map(([q, a]) => ({ q, a, g: q.startsWith('«') ? 'p' : q.startsWith('Contraire') ? 'c' : 's' })),
  lesson: [
    { h: 'Synonymes et contraires', html: `
      <ul><li>Cherche d'abord la <b>nature du mot</b> (nom, adjectif, verbe) : la bonne réponse a la même.</li>
      <li>Fais une phrase avec le mot : « un discours <i>prolixe</i> » → trop long → bavard.</li>
      <li>Méfie-toi des mots qui se ressemblent mais n'ont rien à voir (<i>éminent / imminent</i>, <i>conjecture / conjoncture</i>, <i>infecter / infester</i>).</li>
      <li>Élimine les propositions sûrement fausses, puis choisis la plus précise.</li></ul>` },
    { h: 'Les racines qui aident', html: tr([
      ['anté- / anti-', 'avant (antérieur) / contre (antivol)'], ['bi-, di-', 'deux'], ['hémi-, semi-', 'moitié'],
      ['hydro-', 'eau'], ['chrono-', 'temps'], ['-cide', 'qui tue'], ['-phile / -phobe', 'qui aime / qui craint'],
      ['péri-', 'autour'], ['pré-', 'avant'], ['rétro-', 'en arrière']]) },
    { h: 'Les accords qui reviennent', html: `
      <ul><li>Participe passé avec <b>être</b> : accord avec le sujet (elles sont parties). Avec <b>avoir</b> : accord avec le complément seulement s'il est placé avant (les lettres que j'ai écrit<b>es</b>).</li>
      <li><b>-é</b> ou <b>-er</b> ? Remplace par « vendre / vendu » : « il faut partir » (vendre) ; « il est parti » (vendu).</li>
      <li><b>a / à</b>, <b>ou / où</b>, <b>ce / se</b>, <b>ces / ses</b> : remplace par avait, ou bien, cela, les siens.</li></ul>
      <p>La <b>lettre de motivation manuscrite</b> est aussi lue pour l'orthographe : relis-toi en cherchant une seule chose à la fois (accords, puis homophones, puis ponctuation).</p>` },
  ],
};

const psycho = {
  id: 'psycho', group: 'sel', name: 'Tests psychotechniques : les méthodes',
  desc: 'Suites logiques, rotation mentale, cubes, codage, attention.',
  cards: [
    { q: '2, 5, 8, 11, … ?', a: '14', num: true, x: 'On ajoute 3 (suite arithmétique).' },
    { q: '3, 6, 12, 24, … ?', a: '48', num: true, x: 'On multiplie par 2 (suite géométrique).' },
    { q: '1, 4, 9, 16, 25, … ?', a: '36', num: true, x: 'Carrés : 1², 2², 3²…' },
    { q: '1, 1, 2, 3, 5, 8, … ?', a: '13', num: true, x: 'Chaque terme = somme des deux précédents (Fibonacci).' },
    { q: '2, 3, 5, 8, 12, … ?', a: '17', num: true, x: 'Les écarts augmentent : +1, +2, +3, +4, +5.' },
    { q: '10, 3, 12, 5, 14, 7, … ?', a: '16', num: true, x: 'Deux suites mélangées : 10, 12, 14, 16 et 3, 5, 7.' },
    { q: '2, 6, 7, 21, 22, … ?', a: '66', num: true, x: 'On alterne × 3 et + 1.' },
    { q: '1, 2, 6, 24, … ?', a: '120', num: true, x: '× 2, × 3, × 4, × 5.' },
    { q: '2, 3, 5, 7, 11, 13, … ?', a: '17', num: true, x: 'Nombres premiers.' },
    { q: '81, 27, 9, 3, … ?', a: '1', num: true, x: 'On divise par 3.' },
    { q: 'Première chose à faire devant une suite', a: 'Écrire les écarts entre les termes' },
    { q: 'Rotation mentale : comment éliminer vite', a: 'Repérer un détail asymétrique et voir où il se trouve sur chaque proposition' },
    { q: 'Une image miroir peut-elle s\'obtenir par rotation ?', a: 'Non : c\'est le piège classique' },
  ],
  lesson: [
    { h: 'Les suites logiques', html: `<p>Méthode : <b>écrire les écarts</b> entre les termes, puis les écarts des écarts.</p>` + tr([
      ['Écart constant', '+3 : 2, 5, 8, 11'], ['Rapport constant', '× 2 : 3, 6, 12, 24'], ['Écarts qui augmentent', '+1, +2, +3… : 2, 3, 5, 8, 12'],
      ['Carrés, cubes', '1, 4, 9, 16 / 1, 8, 27, 64'], ['Fibonacci', 'somme des deux précédents : 1, 1, 2, 3, 5, 8'],
      ['Deux suites mélangées', 'regarder un terme sur deux'], ['Opérations alternées', '× 3, + 1, × 3, + 1'],
      ['Si rien ne marche', 'nombres premiers, × n croissant (1, 2, 6, 24), lettres de l\'alphabet (A = 1)']]) },
    { h: 'Rotation mentale et cubes', html: `
      <ul><li>Choisis un <b>détail asymétrique</b> (un bout plus long, un coude) et suis-le sur chaque proposition plutôt que de tourner toute la figure.</li>
      <li>Le piège : l'<b>image miroir</b>. Elle ressemble, mais aucune rotation ne permet de l'obtenir.</li>
      <li>Cubes : compte <b>par colonnes</b> (hauteur de chaque pile) et pense aux cubes cachés qui soutiennent ceux du dessus.</li></ul>` },
    { h: 'Codage et attention', html: `
      <ul><li>Codage : apprends le code par <b>petits blocs</b> au début plutôt que de le relire à chaque fois.</li>
      <li>Attention : balaye ligne par ligne, toujours dans le même sens, sans revenir en arrière.</li>
      <li>Toutes ces épreuves sont chronométrées : <b>la précision d'abord</b>, la vitesse vient avec l'entraînement quotidien.</li></ul>` },
    { h: 'Le jour J', html: `<ul><li>Dors bien les jours d'avant : la fatigue fait plus baisser les scores que le manque d'entraînement la veille.</li>
      <li>Lis bien la consigne et l'exemple : chaque épreuve a ses règles.</li>
      <li>Ne bloque pas sur une question : passe et reviens si tu as le temps.</li>
      <li>Questionnaire de personnalité : réponds sincèrement et de façon cohérente. Il n'y a rien à apprendre par cœur.</li></ul>` },
  ],
};

const entretien = {
  id: 'entretien', group: 'sel', name: 'Entretiens et motivation',
  desc: 'Se présenter, structurer ses réponses, ce qu\'il faut savoir.',
  cards: [
    { q: 'Durée visée pour te présenter', a: 'Environ 2 minutes' },
    { q: 'Plan de la présentation', a: 'Qui je suis, mon parcours, mes activités, pourquoi ce métier, comment je m\'y prépare' },
    { q: 'Méthode pour raconter une expérience', a: 'Situation, ce que j\'ai fait, le résultat, ce que j\'en retiens' },
    { q: 'Un défaut : comment le présenter', a: 'Un vrai défaut, un exemple, et ce que tu fais pour le corriger' },
    { q: '« Et si tu n\'es pas retenu ? »', a: 'Montrer un plan B réfléchi et ta détermination à repasser' },
    { q: 'Pourquoi l\'ALAT plutôt que le civil ?', a: 'Ta réponse personnelle : servir, le combat aéroterrestre, l\'équipage, être officier' },
    { q: 'Ce qu\'il faut connaître avant l\'entretien', a: 'Les missions, hélicoptères, régiments de l\'ALAT et le parcours de formation' },
    { q: 'Tenue pour l\'entretien', a: 'Sobre et soignée, chaussures propres, rasé ou coiffé' },
    { q: 'Face à une question piège', a: 'Prendre une seconde, rester calme et honnête, ne pas inventer' },
  ],
  lesson: [
    { h: 'Les entretiens de la sélection', html: `<p>Il y a des entretiens au CSO, puis à Tours avec un <b>psychologue</b> et un <b>officier de l'ALAT</b>. Ils vérifient ta <b>motivation</b>, ta <b>connaissance du métier</b>, ta <b>maturité</b> et ta capacité à devenir un chef. Une bonne préparation se voit tout de suite.</p>` },
    { h: 'Te présenter en 2 minutes', html: `<ol><li>Qui tu es (âge, ville, situation).</li><li>Ton parcours (études, bac).</li><li>Tes activités (sport, associations, responsabilités) avec un exemple.</li><li>Pourquoi pilote d'hélicoptère dans l'armée de Terre, et depuis quand.</li><li>Comment tu te prépares (entraînement, sport, CIRFA).</li></ol>
      <p>Répète-la à voix haute jusqu'à la dire naturellement, <b>sans réciter</b>.</p>` },
    { h: 'Structurer chaque réponse', html: `<p>Pour « raconte une fois où… » : <b>la situation</b>, <b>ce que tu as fait</b> (dis « je », pas « on »), <b>le résultat</b>, <b>ce que tu en retiens</b>. Prépare 4 ou 5 histoires vraies : un travail d'équipe, une responsabilité, un échec, une situation de stress, un effort sportif. Elles servent à presque toutes les questions.</p>` },
    { h: 'Ce qu\'ils veulent entendre (et ce qui ne marche pas)', html: `
      <ul><li><b>Oui</b> : une motivation précise et ancienne, la volonté d'être officier et de commander, l'envie de servir, la connaissance des missions et des sacrifices (opérations extérieures, mutations).</li>
      <li><b>Non</b> : « j'aime les sensations », « c'est la formation gratuite », un discours appris par cœur, critiquer quelqu'un, inventer.</li>
      <li>Un <b>plan B</b> réfléchi ne montre pas un manque de motivation : il montre de la maturité.</li></ul>` },
    { h: 'Le jour J', html: `<ul><li>Tenue sobre et soignée, à l'heure, poignée de main franche, regarder dans les yeux.</li>
      <li>Tu peux prendre une seconde pour réfléchir. « Je ne sais pas » vaut mieux qu'une invention.</li>
      <li>Prépare une ou deux questions à poser à la fin.</li>
      <li>Révise la veille les cartes <a href="#/apprendre/alat">ALAT</a> et l'actualité de la Défense.</li></ul>
      <p><a class="btn alt" href="#/parcours#entretien">S'entraîner avec des questions d'entretien</a></p>` },
  ],
};

export default [anglais, francais, psycho, entretien];
