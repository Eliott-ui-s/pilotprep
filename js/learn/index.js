// Partie « Apprendre » : la liste des chapitres.
// Un chapitre : { id, group, name, desc, lesson: [{ h, html }], cards: [...] ou () => [...], kind? }
// Une carte : { q: question, a: réponse, x?: explication, hint?: astuce, num?: réponse numérique à taper,
//               g?: groupe (les pièges d'un QCM viennent du même groupe), id?: identifiant fixe }
// Sans id, l'identifiant est calculé à partir de la question : changer le texte d'une question
// la fait repartir de zéro (les autres cartes ne sont pas touchées).
import calcul from './calcul.js';
import aero from './aero.js';
import selection from './selection.js';
import reconnaissance from './photos.js';
import { cardId } from '../core/srs.js';

export const GROUPS = [
  { id: 'calc', name: 'Calcul', desc: 'Tables, carrés, pourcentages : les automatismes des épreuves de calcul.' },
  { id: 'aero', name: 'Aéronautique et ALAT', desc: 'Tout ce qu\'il faut pour le QCM de culture aéronautique et l\'entretien.' },
  { id: 'lang', name: 'Anglais et français', desc: 'Grammaire, verbes irréguliers, vocabulaire.' },
  { id: 'sel', name: 'Tests et entretiens', desc: 'Les méthodes des tests psychotechniques et la préparation des entretiens.' },
];

export const CHAPTERS = [...calcul, ...aero, reconnaissance, ...selection];

const cache = new Map();
/** Cartes d'un chapitre, avec leur identifiant. */
export function cardsOf(ch) {
  if (!cache.has(ch.id)) {
    const list = typeof ch.cards === 'function' ? ch.cards() : ch.cards;
    cache.set(ch.id, list.map(c => ({ ...c, id: c.id || cardId(c.q) })));
  }
  return cache.get(ch.id);
}
