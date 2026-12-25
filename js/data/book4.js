// Livre IV : les figures inscrites et circonscrites. Seize problèmes.
import * as G from '../geom.js';

const TOL = 1e-3;
const near = (a, b) => Math.abs(a - b) < TOL;
/** Distance d'un point à la droite (infinie) qui porte L. */
const lineDist = (L, p) => G.dist(p, G.linePoint(L, G.projectT(L, p)));
const onCircle = (Qy, c, r) => Qy.pts.filter((p) => near(G.dist(p, c), r));
const sortedAngles = (a, b, c) => [G.angleAt(b, a, c), G.angleAt(a, b, c), G.angleAt(a, c, b)].sort((x, y) => x - y);
const sameAngles = (u, w) => u.every((x, i) => Math.abs(x - w[i]) < 1e-3);
/** c est-il à l'intérieur du polygone convexe P ? */
function inside(P, c) {
  const s = P.map((p, i) => Math.sign(G.cross(G.sub(P[(i + 1) % P.length], p), G.sub(c, p))));
  return s.every((x) => x === s[0] && x !== 0);
}
/** Un polygone régulier à n côtés, inscrit dans le cercle (c, r), sommets marqués et côtés tracés. */
function inscribedRegular(Qy, c, r, n) {
  for (const p of onCircle(Qy, c, r)) {
    const V = [...Array(n)].map((_, k) => G.add(c, G.rotate(G.sub(p, c), (2 * Math.PI * k) / n)));
    if (V.every((q) => Qy.findPoint(q)) && V.every((q, k) => Qy.covers(q, V[(k + 1) % n]))) return {};
  }
  return null;
}
/** Droites tracées qui touchent le cercle (c, r). */
const tangents = (Qy, c, r) => Qy.lines.filter((L) => near(lineDist(L, c), r));
/** Un polygone régulier à n côtés circonscrit au cercle (c, r), côtés tracés. */
function circumscribedRegular(Qy, c, r, n) {
  for (const L of tangents(Qy, c, r)) {
    const foot = G.linePoint(L, G.projectT(L, c));
    const V = [...Array(n)].map((_, k) =>
      G.add(c, G.mul(G.rotate(G.sub(foot, c), ((2 * k + 1) * Math.PI) / n), 1 / Math.cos(Math.PI / n))));
    if (V.every((v, k) => Qy.covers(V[(k + n - 1) % n], v))) return {};
  }
  return null;
}
/** Un cercle tracé qui touche chacun des côtés du polygone P, et qui est dedans. */
function inscribedCircle(Qy, P) {
  return Qy.circles.some((g) => inside(P, g.c) &&
    P.every((p, i) => near(lineDist({ a: p, b: P[(i + 1) % P.length] }, g.c), g.r))) ? {} : null;
}
/** Un cercle tracé qui passe par chacun des sommets de P. */
const circumscribedCircle = (Qy, P) => (Qy.circles.some((g) => P.every((p) => near(G.dist(p, g.c), g.r))) ? {} : null);

const tri = (a, b, c) => [{ p: a, q: b, c: 'k' }, { p: b, q: c, c: 'k' }, { p: c, q: a, c: 'k' }];
const regular = (c, R, n) => Object.fromEntries([...'ABCDE'].slice(0, n).map((k, i) =>
  [k, [c.x + R * Math.sin((2 * Math.PI * i) / n), c.y - R * Math.cos((2 * Math.PI * i) / n)]]));
const PENTA = regular({ x: 450, y: 330 }, 220, 5);
const SQUARE = { A: [300, 170], B: [600, 170], C: [600, 470], D: [300, 470] };
const cycle = (names, color) => names.map((p, i) => ({ p, q: names[(i + 1) % names.length], c: color }));

export const BOOK4 = [
  // ------------------------------------------------------------------ IV.1
  {
    id: 'IV.1', book: 4, n: 1, kind: 'problem',
    given: {
      pts: { O: [400, 320], R: [600, 320], D: [620, 600], E: [890, 510] },
      circles: [{ c: 'O', p: 'R' }], hidden: ['O', 'R'], lines: [{ p: 'D', q: 'E', c: 'r' }],
    },
    par: 2,
    goal(Qy) {
      const { O: c, R: r0, D: d, E: e } = Qy.P, r = G.dist(c, r0), len = G.dist(d, e);
      const on = onCircle(Qy, c, r);
      return on.some((p) => on.some((q) => near(G.dist(p, q), len) && Qy.covers(p, q))) ? {} : null;
    },
    hints: [
      'Prends un point quelconque sur le cercle : ce sera une extrémité.',
      'Autour de ce point, décris avec le Compas un cercle dont le rayon est la droite rouge donnée.',
      'Il coupe le cercle donné : joins ce point au premier.',
    ],
  },
  // ------------------------------------------------------------------ IV.2
  {
    id: 'IV.2', book: 4, n: 2, kind: 'problem',
    given: {
      pts: { O: [300, 330], R: [490, 330], D: [640, 170], E: [580, 450], F: [840, 450] },
      circles: [{ c: 'O', p: 'R' }], hidden: ['O', 'R'], lines: tri('D', 'E', 'F'),
      angles: [['E', 'D', 'F', 'r', 30], ['D', 'E', 'F', 'b', 30], ['E', 'F', 'D', 'y', 30]],
    },
    par: 4,
    goal(Qy) {
      const { O: c, R: r0, D: d, E: e, F: f } = Qy.P, r = G.dist(c, r0), want = sortedAngles(d, e, f);
      const on = onCircle(Qy, c, r);
      for (const a of on) for (const b of on) for (const k of on) {
        if (G.dist(a, b) < 1 || G.dist(b, k) < 1 || G.dist(a, k) < 1) continue;
        if (Qy.covers(a, b) && Qy.covers(b, k) && Qy.covers(a, k) && sameAngles(sortedAngles(a, b, k), want)) return {};
      }
      return null;
    },
    hints: [
      'Prends un point du cercle, et mène-y la tangente (outil Tangente).',
      'Au point de contact, fais avec la tangente, de part et d’autre, deux angles égaux à deux des angles du triangle (Report d’angle).',
      'Joins les deux points où ces droites coupent le cercle : l’angle que fait la tangente avec une corde est égal à l’angle dans le segment alterne (III.32).',
    ],
  },
  // ------------------------------------------------------------------ IV.3
  {
    id: 'IV.3', book: 4, n: 3, kind: 'problem',
    given: {
      pts: { K: [300, 330], R: [420, 330], D: [660, 230], E: [600, 440], F: [800, 440], G: [530, 440], H: [870, 440] },
      circles: [{ c: 'K', p: 'R' }], hidden: ['R'], still: ['D', 'E', 'F', 'G', 'H'],
      lines: [...tri('D', 'E', 'F'), { p: 'G', q: 'E', c: 'k' }, { p: 'F', q: 'H', c: 'k' }],
      angles: [['D', 'E', 'G', 'b', 26], ['D', 'F', 'H', 'y', 26]],
    },
    par: 6,
    goal(Qy) {
      const { K: c, R: r0, D: d, E: e, F: f } = Qy.P, r = G.dist(c, r0), want = sortedAngles(d, e, f);
      const T = tangents(Qy, c, r);
      const X = (L1, L2) => { const s = G.intersectLL(L1, L2); return s && s.p; };
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) for (let k = j + 1; k < T.length; k++) {
        const a = X(T[i], T[j]), b = X(T[j], T[k]), q = X(T[i], T[k]);
        if (!a || !b || !q || !inside([a, b, q], c)) continue;
        if (Qy.covers(a, b) && Qy.covers(b, q) && Qy.covers(a, q) && sameAngles(sortedAngles(a, b, q), want)) return {};
      }
      return null;
    },
    hints: [
      'Mène un rayon du cercle. Au centre, fais avec lui un angle égal à l’angle extérieur bleu, puis, de l’autre côté, un angle égal à l’angle extérieur jaune.',
      'Tu as trois points sur le cercle : mènes-y les trois tangentes.',
      'Dans chaque quadrilatère formé, les angles aux points de contact sont droits : l’angle restant est égal à l’angle du triangle.',
    ],
  },
  // ------------------------------------------------------------------ IV.4
  {
    id: 'IV.4', book: 4, n: 4, kind: 'problem',
    given: { pts: { A: [160, 520], B: [740, 520], C: [330, 170] }, lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'B', q: 'C', c: 'b' }, { p: 'C', q: 'A', c: 'y' }] },
    par: 4,
    goal(Qy) { const { A: a, B: b, C: c } = Qy.P; return inscribedCircle(Qy, [a, b, c]); },
    hints: [
      'Partage en deux deux des angles du triangle (Bissectrice).',
      'Du point où elles se rencontrent, abaisse une perpendiculaire sur un côté.',
      'Ce point est également éloigné des trois côtés : décris le cercle qui passe par le pied de la perpendiculaire.',
    ],
  },
  // ------------------------------------------------------------------ IV.5
  {
    id: 'IV.5', book: 4, n: 5, kind: 'problem',
    given: { pts: { A: [220, 470], B: [700, 520], C: [400, 180] }, lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'B', q: 'C', c: 'b' }, { p: 'C', q: 'A', c: 'y' }] },
    par: 5,
    goal(Qy) { const { A: a, B: b, C: c } = Qy.P; return circumscribedCircle(Qy, [a, b, c]); },
    hints: [
      'Partage deux côtés en deux (Milieu), et élève en ces milieux des perpendiculaires.',
      'Leur point de rencontre est également éloigné des trois sommets (I.4).',
      'Décris de ce point le cercle qui passe par un sommet.',
    ],
  },
  // ------------------------------------------------------------------ IV.6
  {
    id: 'IV.6', book: 4, n: 6, kind: 'problem',
    given: { pts: { O: [450, 320], R: [650, 320] }, circles: [{ c: 'O', p: 'R' }], hidden: ['R'] },
    par: 4,
    goal(Qy) { const { O: c, R: r0 } = Qy.P; return inscribedRegular(Qy, c, G.dist(c, r0), 4); },
    hints: [
      'Mène un diamètre, puis un second diamètre perpendiculaire au premier.',
      'Les quatre extrémités sont les sommets du carré : les angles au centre sont droits, donc les côtés égaux (I.4).',
      'Joins-les (ou décris le carré sur l’un des côtés).',
    ],
  },
  // ------------------------------------------------------------------ IV.7
  {
    id: 'IV.7', book: 4, n: 7, kind: 'problem',
    given: { pts: { O: [450, 320], R: [630, 320] }, circles: [{ c: 'O', p: 'R' }], hidden: ['R'] },
    par: 7,
    goal(Qy) { const { O: c, R: r0 } = Qy.P; return circumscribedRegular(Qy, c, G.dist(c, r0), 4); },
    hints: [
      'Mène deux diamètres perpendiculaires l’un à l’autre.',
      'À leurs quatre extrémités, mène les tangentes (outil Tangente).',
      'Elles forment le carré circonscrit.',
    ],
  },
  // ------------------------------------------------------------------ IV.8
  {
    id: 'IV.8', book: 4, n: 8, kind: 'problem',
    given: { pts: SQUARE, still: ['A', 'B', 'C', 'D'], lines: cycle(['A', 'B', 'C', 'D'], 'r') },
    par: 4,
    goal(Qy) { const { A, B, C, D } = Qy.P; return inscribedCircle(Qy, [A, B, C, D]); },
    hints: [
      'Le centre du cercle est également éloigné des quatre côtés.',
      'Trace les deux diagonales : leur point de rencontre est ce centre.',
      'Décris le cercle qui passe par le milieu d’un côté.',
    ],
  },
  // ------------------------------------------------------------------ IV.9
  {
    id: 'IV.9', book: 4, n: 9, kind: 'problem',
    given: { pts: SQUARE, still: ['A', 'B', 'C', 'D'], lines: cycle(['A', 'B', 'C', 'D'], 'b') },
    par: 3,
    goal(Qy) { const { A, B, C, D } = Qy.P; return circumscribedCircle(Qy, [A, B, C, D]); },
    hints: [
      'Trace les deux diagonales du carré.',
      'Leur point de rencontre est également éloigné des quatre sommets.',
      'Décris de ce point le cercle qui passe par un sommet.',
    ],
  },
  // ----------------------------------------------------------------- IV.10
  {
    id: 'IV.10', book: 4, n: 10, kind: 'problem',
    given: { pts: { A: [180, 540], B: [560, 540] }, lines: [{ p: 'A', q: 'B', c: 'k' }] },
    par: 10,
    goal(Qy) {
      const { A: a, B: b } = Qy.P, ab = G.dist(a, b);
      return Qy.pts.some((d) => near(G.dist(a, d), ab) && Math.abs(G.angleAt(b, a, d) - Math.PI / 5) < 1e-4 &&
        Qy.covers(a, d) && Qy.covers(b, d)) ? {} : null;
    },
    hints: [
      'Coupe d’abord la droite en C, de manière que le rectangle sous la droite entière et l’un des segments soit égal au carré de l’autre (II.11). Par exemple : élève en B une perpendiculaire égale à la moitié de la droite ; décris autour de son extrémité le cercle qui passe par B ; il coupe la droite menée de cette extrémité à A ; ce qui reste vers A est le grand segment.',
      'Décris autour de A le cercle qui passe par B.',
      'Adapte dans ce cercle, à partir de B, une droite égale au grand segment (IV.1), et joins son extrémité à A.',
    ],
  },
  // ----------------------------------------------------------------- IV.11
  {
    id: 'IV.11', book: 4, n: 11, kind: 'problem',
    given: {
      pts: { O: [350, 330], R: [550, 330], F: [740, 320], G: [740 - 200 * Math.tan(Math.PI / 10), 520], H: [740 + 200 * Math.tan(Math.PI / 10), 520] },
      circles: [{ c: 'O', p: 'R' }], hidden: ['R'], still: ['F', 'G', 'H'],
      lines: tri('F', 'G', 'H'),
      angles: [['G', 'F', 'H', 'r', 46], ['F', 'G', 'H', 'y', 26], ['F', 'H', 'G', 'y', 26]],
    },
    par: 10,
    goal(Qy) { const { O: c, R: r0 } = Qy.P; return inscribedRegular(Qy, c, G.dist(c, r0), 5); },
    hints: [
      'Le triangle donné est celui de IV.10 : chaque angle jaune est double de l’angle rouge, et l’angle jaune vaut le cinquième de quatre droits.',
      'Mène un rayon ; au centre, reporte l’angle jaune à la suite, autant de fois qu’il le faut : cinq angles égaux font le tour.',
      'Joins les points où ces droites coupent le cercle.',
    ],
  },
  // ----------------------------------------------------------------- IV.12
  {
    id: 'IV.12', book: 4, n: 12, kind: 'problem',
    given: { pts: { O: [450, 330], R: [620, 330] }, circles: [{ c: 'O', p: 'R' }], hidden: ['R'] },
    par: 6,
    goal(Qy) { const { O: c, R: r0 } = Qy.P; return circumscribedRegular(Qy, c, G.dist(c, r0), 5); },
    hints: [
      'Inscris d’abord un pentagone dans le cercle (outil Pentagone).',
      'Mène les tangentes à ses cinq sommets.',
    ],
  },
  // ----------------------------------------------------------------- IV.13
  {
    id: 'IV.13', book: 4, n: 13, kind: 'problem',
    given: { pts: PENTA, still: Object.keys(PENTA), lines: cycle(Object.keys(PENTA), 'y') },
    par: 4,
    goal(Qy) { const P = 'ABCDE'.split('').map((k) => Qy.P[k]); return inscribedCircle(Qy, P); },
    hints: [
      'Partage en deux deux angles voisins du pentagone (Bissectrice).',
      'Leur point de rencontre est également éloigné des cinq côtés.',
      'Décris de ce point le cercle qui passe par le milieu d’un côté.',
    ],
  },
  // ----------------------------------------------------------------- IV.14
  {
    id: 'IV.14', book: 4, n: 14, kind: 'problem',
    given: { pts: PENTA, still: Object.keys(PENTA), lines: cycle(Object.keys(PENTA), 'r') },
    par: 3,
    goal(Qy) { const P = 'ABCDE'.split('').map((k) => Qy.P[k]); return circumscribedCircle(Qy, P); },
    hints: [
      'Partage en deux deux angles voisins du pentagone (Bissectrice).',
      'Leur point de rencontre est également éloigné des cinq sommets.',
      'Décris de ce point le cercle qui passe par un sommet.',
    ],
  },
  // ----------------------------------------------------------------- IV.15
  {
    id: 'IV.15', book: 4, n: 15, kind: 'problem',
    given: { pts: { O: [450, 320], R: [650, 320] }, circles: [{ c: 'O', p: 'R' }], hidden: ['R'] },
    par: 10,
    goal(Qy) { const { O: c, R: r0 } = Qy.P; return inscribedRegular(Qy, c, G.dist(c, r0), 6); },
    hints: [
      'Le côté de l’hexagone est égal au rayon du cercle.',
      'Autour d’un point du cercle, décris un cercle qui passe par le centre : il coupe le cercle donné en deux sommets voisins.',
      'Recommence autour de ces nouveaux sommets, puis joins les six points.',
    ],
  },
  // ----------------------------------------------------------------- IV.16
  {
    id: 'IV.16', book: 4, n: 16, kind: 'problem',
    given: { pts: { O: [450, 320], R: [650, 320] }, circles: [{ c: 'O', p: 'R' }], hidden: ['R'] },
    par: 5,
    goal(Qy) {
      const { O: c, R: r0 } = Qy.P, r = G.dist(c, r0), side = 2 * r * Math.sin(Math.PI / 15);
      const on = onCircle(Qy, c, r);
      return on.some((p) => on.some((q) => near(G.dist(p, q), side) && Qy.covers(p, q))) ? {} : null;
    },
    hints: [
      'Il suffit d’adapter dans le cercle le côté du pentédécagone ; les autres lui sont égaux (IV.1).',
      'D’un même point du cercle, inscris un pentagone et un triangle équilatéral (ou un hexagone) : l’arc du pentagone vaut trois quinzièmes de la circonférence, celui du triangle cinq.',
      'Entre un sommet du pentagone et un sommet du triangle, il reste deux quinzièmes : coupe cet arc en deux (III.30) — ou cherche deux sommets qui ne soient séparés que d’un quinzième.',
    ],
  },
];
