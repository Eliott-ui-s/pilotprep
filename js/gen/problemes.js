// Problèmes « aéronautiques » à résoudre de tête (format type : 4 problèmes
// après 16 calculs). Chaque générateur choisit les nombres pour que le résultat
// tombe juste, et renvoie { text, answer, kind?, tol?, tolAbs?, explain, check }.
// check = le même calcul refait autrement, utilisé par les tests.
import { R, pick } from '../core/random.js';

const nb = n => n.toLocaleString('fr-FR');
const hm = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;

export const PROBLEMS = {
  // distance = vitesse × temps
  distance() {
    const v = pick([120, 150, 180, 210, 240]), t = pick([10, 20, 30, 40, 50]);
    const d = v * t / 60;
    return { text: `Un hélicoptère vole à ${v} km/h. Quelle distance parcourt-il en ${t} minutes (en km) ?`, answer: d,
      explain: `${v} km/h = ${v / 60} km par minute, donc ${v / 60} × ${t} = ${d} km.`, check: () => v / 60 * t };
  },
  // temps = distance ÷ vitesse
  temps() {
    const v = pick([120, 150, 180, 240]), t = pick([15, 20, 25, 30, 35, 40, 45]);
    const d = v * t / 60;
    return { text: `Il faut parcourir ${d} km à ${v} km/h. Combien de minutes dure le vol ?`, answer: t,
      explain: `Temps = distance ÷ vitesse = ${d} ÷ ${v} h = ${t} min.`, check: () => d / v * 60 };
  },
  // consommation horaire
  carburant() {
    const c = pick([300, 360, 420, 480, 540, 600]), t = pick([10, 20, 30, 40, 50, 70, 90]);
    const l = c * t / 60;
    return { text: `L'appareil consomme ${c} L/h. Combien de litres pour ${t} minutes de vol ?`, answer: l,
      explain: `${c} L/h = ${c / 60} L par minute, × ${t} = ${l} L.`, check: () => c / 60 * t };
  },
  // heure d'arrivée (réponse hhmm)
  arrivee() {
    const dep = R(6, 20) * 60 + 5 * R(0, 11), dur = 5 * R(7, 30), arr = (dep + dur) % 1440;
    const ans = String(Math.floor(arr / 60)).padStart(2, '0') + String(arr % 60).padStart(2, '0');
    return { kind: 'text', placeholder: 'hhmm', inputmode: 'numeric', answer: ans, reveal: hm(arr),
      text: `Décollage à ${hm(dep)}, vol de ${hm(dur).replace(/^0 h /, '')}${dur < 60 ? ' min' : ''}. Heure d'arrivée ? (écris hhmm, ex. 1625)`,
      explain: `${hm(dep)} + ${dur} min = ${hm(arr)}.`, check: () => ans };
  },
  // vent : vitesse sol = vitesse air ± vent, puis temps
  vent() {
    const va = pick([150, 180, 210, 240]), w = pick([20, 30, 40, 60]), face = R(0, 1) === 1;
    const vs = face ? va - w : va + w, t = pick([20, 30, 40, 60]), d = vs * t / 60;
    return { text: `Vitesse propre ${va} km/h, vent ${face ? 'de face' : 'arrière'} de ${w} km/h. Combien de minutes pour ${nb(d)} km ?`, answer: t,
      explain: `Vitesse sol = ${va} ${face ? '−' : '+'} ${w} = ${vs} km/h ; ${d} km ÷ ${vs} km/h = ${t} min.`, check: () => d / (face ? va - w : va + w) * 60 };
  },
  // pourcentage de remplissage
  reservoir() {
    const cap = pick([400, 500, 600, 800, 1000, 1200]), p = pick([25, 40, 60, 75, 80, 90]);
    return { text: `Un réservoir de ${nb(cap)} L est rempli à ${p} %. Combien de litres contient-il ?`, answer: cap * p / 100,
      explain: `${p} % de ${cap} = ${cap} × ${p} / 100 = ${cap * p / 100} L.`, check: () => cap / 100 * p };
  },
  // milles nautiques → km (arrondi à l'unité)
  milles() {
    const m = pick([10, 20, 50, 100, 150, 200, 300, 500]), km = m * 1.852;
    return { text: `1 mille nautique = 1,852 km. Combien font ${m} NM en km (arrondi à l'unité) ?`, answer: Math.round(km), tolAbs: 1,
      explain: `${m} × 1,852 ≈ ${nb(Math.round(km * 10) / 10)} km. Astuce : × 2 puis − 7 % environ.`, check: () => Math.round(m * 1.852) };
  },
  // pieds → mètres, à 10 % près
  pieds() {
    const ft = pick([1000, 1500, 2000, 3000, 5000, 8000, 10000]), m = Math.round(ft * 0.3048);
    return { text: `1 pied ≈ 0,3 m. ${nb(ft)} ft ≈ combien de mètres (à 10 % près) ?`, answer: m, tol: 0.1,
      explain: `${nb(ft)} × 0,3048 ≈ ${nb(m)} m (en gros : divise par 10 puis × 3).`, check: () => ft * 0.3048 };
  },
  // règle de trois
  regle3() {
    const n1 = pick([2, 3, 4, 5]), per = pick([12, 15, 18, 20, 25]), n2 = n1 * pick([2, 3]) + pick([0, n1]);
    return { text: `${n1} hélicoptères transportent ${n1 * per} soldats. Combien en transportent ${n2} hélicoptères identiques ?`, answer: n2 * per,
      explain: `1 hélicoptère = ${per} soldats, donc ${n2} × ${per} = ${n2 * per}.`, check: () => n1 * per / n1 * n2 };
  },
};

export function genProbleme(fam = pick(Object.keys(PROBLEMS))) {
  return { fam, ...PROBLEMS[fam]() };
}
