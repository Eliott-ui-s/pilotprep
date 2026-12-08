// Liste des modules et des grandes étapes de la sélection.
// Pour ajouter un exercice : créer js/modules/mon-module.js (avec un champ phase)
// puis l'importer ici.
import rotation from './rotation.js';
import cubeseq from './cubeseq.js';
import comptage from './comptage.js';
import calc from './calc.js';
import suites from './suites.js';
import codage from './codage.js';
import attention from './attention.js';
import { anglais, vocabulaire } from './langues.js';
import maths from './maths.js';
import orientation from './orientation.js';
import memoire from './memoire.js';
import differences from './differences.js';
import culture from './culture.js';
import coord from './coord.js';
import reaction from './reaction.js';

export default [
  rotation, cubeseq, comptage, calc, suites, codage, attention, vocabulaire, anglais,
  maths, orientation, memoire, differences, culture,
  coord, reaction,
];

export const PHASES = [
  { id: 'cso', name: 'Présélection (CSO)', desc: 'Tests psychotechniques, anglais et français.' },
  { id: 'secma', name: 'SECMA : sélection ALAT (Tours)', desc: 'Maths, orientation, mémoire, différences, culture.' },
  { id: 'simu', name: 'Simulateur et réflexes', desc: 'Coordination, partage de l\'attention, réaction.' },
];

// Simulations « jour J » : enchaînement des épreuves dans leur format complet.
export const SIMS = {
  cso: { name: 'Simulation CSO', ids: ['codage', 'attention', 'vocabulaire', 'rotation', 'cubeseq', 'calc', 'anglais'] },
  secma: { name: 'Simulation SECMA (Tours)', ids: ['maths', 'orientation', 'memoire', 'differences', 'culture', 'coord'] },
};
