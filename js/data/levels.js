// Les propositions jouables du Livre I.
//
// Problème  : { given, par, goal(Q) → liaison | null, hints, proof? }
// Théorème  : { fig: { pts, elems, init, steps } }
//
// Éléments de figure : S = segment, A = angle, T = polygone, C = cercle.
// Couleurs (Byrne) : r rouge, b bleu, y jaune, k noir.
// Étapes : say (texte), s (énoncé), why (raison attendue),
//   build { tools, need } (construction à faire), show / add (éléments
//   révélés au début / à la fin), anim (superposition).
// Dans les textes : [id] pictogramme, [?id:x,y] case à remplir (réponse id,
//   leurres x, y), [R] un angle droit, [2R] deux angles droits.
import * as G from '../geom.js';
import { MORE_LEVELS } from './levels2.js';
import { BOOK2 } from './book2.js';
import { BOOK3 } from './book3.js';
import { BOOK4 } from './book4.js';
import { BOOK5 } from './book5.js';
import { BOOK5B } from './book5b.js';
import { BOOK6 } from './book6.js';
import { BOOK6B } from './book6b.js';
import { ordOf } from './reasons.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const A = (p, c, r = 30, o = {}) => ({ t: 'ang', p: [...p], c, r, ...o });
const T = (p, c, o = {}) => ({ t: 'poly', p: [...p], c, ...o });
const C = (p, c, o = {}) => ({ t: 'circ', p: [...p], c, ...o });

const P = (x, y) => ({ x, y });
const dirOf = (L) => G.norm(G.sub(L.b, L.a));

/** Directions des demi-droites tracées qui partent du point p. */
function raysFrom(Q, p) {
  const out = [];
  for (const L of Q.linesThrough(p)) {
    const u = dirOf(L), t = G.projectT(L, p);
    if (L.t1 > t + 1e-6) out.push(u);
    if (L.t0 < t - 1e-6) out.push(G.mul(u, -1));
  }
  return out;
}
const parallel = (u, w) => Math.abs(G.cross(u, G.norm(w))) < 1e-4;
const perpendicular = (u, w) => Math.abs(G.dot(u, G.norm(w))) < 1e-4;
const onSeg = (Q, p, a, b) => {
  const L = { a, b, t0: 0, t1: 1 };
  return G.distToLine(L, p).d < 1e-3;
};

function lineInter(a, b, c, d) {
  return G.intersectLL({ a, b }, { a: c, b: d }).p;
}

// ---------------------------------------------------------------- I.47 --
const I47 = (() => {
  const B = P(350, 340), Cc = P(550, 340);
  const Ap = P(400, 340 - 100 * Math.sin(Math.PI / 3));
  const out = (p, q, away) => {
    let n = G.rot90(G.sub(q, p));
    if (G.dot(n, G.sub(away, p)) > 0) n = G.mul(n, -1);
    return [G.add(q, n), G.add(p, n)];
  };
  const [E, D] = out(B, Cc, Ap);
  const [F, Gg] = out(Ap, B, Cc);
  const [K, H] = out(Ap, Cc, B);
  return { A: Ap, B, C: Cc, D, E, F, G: Gg, H, K, L: P(Ap.x, D.y), M: P(Ap.x, B.y) };
})();

const I35 = (() => {
  const pts = { A: P(110, 200), D: P(380, 200), E: P(530, 200), F: P(800, 200), B: P(200, 470), C: P(470, 470) };
  pts.G = lineInter(pts.D, pts.C, pts.E, pts.B);
  return pts;
})();

export const LEVELS = [
  // ------------------------------------------------------------------ I.1
  {
    id: 'I.1', n: 1, kind: 'problem',
    given: { pts: { A: [360, 400], B: [540, 400] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 4,
    goal(Q) {
      const { A, B } = Q.P, ab = G.dist(A, B);
      for (const p of Q.pts) {
        if (Q.eq(G.dist(p, A), ab) && Q.eq(G.dist(p, B), ab) && Q.covers(A, p) && Q.covers(B, p)) return { C: p };
      }
      return null;
    },
    hints: [
      'Décris le cercle de centre A passant par B (Post. 3).',
      'Décris le cercle de centre B passant par A.',
      'D’un des points où les cercles se coupent, mène des droites vers A et vers B (Post. 1).',
    ],
    proof: {
      pts: (g, b) => ({ A: g.A, B: g.B, C: b.C }),
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'y'), BC: S('BC', 'b'),
        cA: C('AB', 'k'), cB: C('BA', 'k'), tABC: T('ABC', 'y'),
      },
      init: ['cA', 'cB', 'AB', 'AC', 'BC'],
      steps: [
        { say: 'Le triangle est construit ; démontrons qu’il est équilatéral. Ces deux droites sont des rayons du même cercle :', s: '[AC] = [AB]', why: 'D15' },
        { say: 'Celles-ci sont des rayons de l’autre cercle :', s: '[BC] = [AB]', why: 'D15' },
        { say: 'Ces deux droites sont égales à une même troisième :', s: '[AC] = [BC]', why: 'NC1' },
        { say: 'Ses trois côtés sont égaux :', s: '[tABC] est équilatéral', why: 'D20' },
      ],
    },
  },
  // ------------------------------------------------------------------ I.2
  {
    id: 'I.2', n: 2, kind: 'problem',
    given: { pts: { A: [330, 300], B: [450, 260], C: [650, 330] }, lines: [{ p: 'B', q: 'C', c: 'b' }] },
    par: 6,
    goal(Q) {
      const { A, B, C } = Q.P, bc = G.dist(B, C);
      for (const p of Q.pts) {
        if (Q.near(p, A) || Q.near(p, B) || Q.near(p, C)) continue;
        if (Q.eq(G.dist(A, p), bc) && Q.covers(A, p)) return { L: p };
      }
      return null;
    },
    hints: [
      'Le compas d’Euclide se referme dès qu’on le lève : on ne peut pas reporter une longueur directement.',
      'Joins le point A à l’extrémité B de la droite donnée.',
      'Construis sur AB un triangle équilatéral (outil I.1).',
      'Prolonge les deux côtés de ce triangle au-delà de A et au-delà de B.',
      'Décris le cercle de centre B passant par C : il coupe le prolongement en un point G.',
      'Décris le cercle de centre le sommet du triangle, passant par G : il coupe l’autre prolongement en L. AL est la droite cherchée.',
    ],
  },
  // ------------------------------------------------------------------ I.3
  {
    id: 'I.3', n: 3, kind: 'problem',
    given: {
      pts: { A: [180, 470], B: [720, 470], C: [300, 250], D: [490, 190] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'C', q: 'D', c: 'b' }],
    },
    par: 1,
    goal(Q) {
      const { A, B, C, D } = Q.P, cd = G.dist(C, D);
      for (const p of Q.pts) {
        if (!onSeg(Q, p, A, B)) continue;
        if (Q.eq(G.dist(A, p), cd) || Q.eq(G.dist(B, p), cd)) return { E: p };
      }
      return null;
    },
    hints: [
      'La proposition précédente t’a donné un compas qui garde son ouverture.',
      'Reporte la longueur de la droite bleue en prenant A pour centre, puis marque le point où le cercle coupe la droite rouge.',
    ],
  },
  // ------------------------------------------------------------------ I.4
  {
    id: 'I.4', n: 4, kind: 'theorem',
    fig: {
      pts: { A: P(170, 170), B: P(100, 440), C: P(350, 440), D: P(570, 170), E: P(500, 440), F: P(750, 440) },
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'),
        DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        aA: A('BAC', 'k', 32), aB: A('ABC', 'b', 34), aC: A('ACB', 'r', 34),
        aD: A('EDF', 'k', 32), aE: A('DEF', 'b', 34), aF: A('DFE', 'r', 34),
        tABC: T('ABC', 'y'), tDEF: T('DEF', 'y'),
      },
      init: ['AB', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Deux triangles ont deux côtés égaux chacun à chacun, et les angles compris égaux :', s: '[AB] = [DE] , [AC] = [DF] , [aA] = [aD]', why: 'HYP' },
        { say: 'Appliquons le triangle [tABC] sur le triangle [tDEF], le sommet sur le sommet, et [AB] le long de [DE].',
          anim: { move: ['AB', 'AC', 'BC', 'aA'], map: [['A', 'D'], ['B', 'E']] },
          s: 'L’extrémité de [AB] tombe sur celle de [DE], car [AB] = [DE]', why: 'HYP' },
        { s: '[AC] tombe le long de [DF], car [aA] = [aD]', why: 'HYP' },
        { s: 'L’extrémité de [AC] tombe sur celle de [DF], car [AC] = [DF]', why: 'HYP' },
        { say: 'Les extrémités de la base tombent sur celles de l’autre base ; les bases coïncident :', s: '[BC] = [?EF:DE,DF]', why: 'NC4' },
        { s: '[tABC] = [tDEF]', why: 'NC4' },
        { s: '[aB] = [?aE:aD,aF]', why: 'NC4' },
        { s: '[aC] = [?aF:aD,aE]', why: 'NC4' },
      ],
    },
  },
  // ------------------------------------------------------------------ I.5
  {
    id: 'I.5', n: 5, kind: 'theorem',
    fig: {
      pts: { A: P(450, 110), B: P(360, 300), C: P(540, 300), D: P(270, 490), E: P(630, 490), F: P(310.5, 404.5), G: P(589.5, 404.5) },
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'),
        BD: S('BD', 'k', { dash: true }), CE: S('CE', 'k', { dash: true }),
        BF: S('BF', 'b'), CG: S('CG', 'r'),
        AF: S('AF', 'r', { parts: ['AB', 'BF'] }), AG: S('AG', 'b', { parts: ['AC', 'CG'] }),
        FC: S('FC', 'k'), GB: S('GB', 'k'),
        aA: A('BAC', 'y', 30),
        aAFC: A('AFC', 'r', 32), aAGB: A('AGB', 'b', 32),
        aACF: A('ACF', 'r', 46), aABG: A('ABG', 'b', 46),
        aFBC: A('FBC', 'k', 26), aGCB: A('GCB', 'k', 26),
        aBCF: A('BCF', 'y', 22), aCBG: A('CBG', 'y', 22),
        aABC: A('ABC', 'r', 34), aACB: A('ACB', 'b', 34),
        tAFC: T('AFC', 'r'), tAGB: T('AGB', 'b'), tBFC: T('BFC', 'y'), tCGB: T('CGB', 'y'),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Le triangle est isocèle :', s: '[AB] = [AC]', why: 'HYP' },
        { say: 'Prolonge [AB] et [AC] au-delà de la base.', build: { tools: ['produce'], need: ['BD', 'CE'] }, why: 'P2' },
        { say: 'Prends un point au hasard sur le prolongement de [AB].', add: ['BF'] },
        { say: 'Retranche du prolongement de [AC] une droite [CG] telle que :', show: ['CG'], s: '[AG] = [?AF:AB,AC]', why: 'I.3' },
        { say: 'Joins les extrémités de chaque prolongement au pied de l’autre côté.', build: { tools: ['segment'], need: ['FC', 'GB'] }, why: 'P1' },
        { say: 'Dans [tAFC] et [tAGB] : [AF] = [AG], [AC] = [AB], et l’angle [aA] est commun ; donc', s: '[FC] = [?GB:BC,AB]', why: 'I.4' },
        { s: '[aAFC] = [?aAGB:aA,aABG]', why: 'I.4' },
        { s: '[aACF] = [?aABG:aAGB,aCBG]', why: 'I.4' },
        { say: 'Des égales [AF] et [AG], retranchons les égales [AB] et [AC] :', s: '[BF] = [?CG:BC,AB]', why: 'NC3' },
        { say: 'Dans [tBFC] et [tCGB] : [BF] = [CG], [FC] = [GB] et [aAFC] = [aAGB] ; donc', s: '[aFBC] = [?aGCB:aBCF,aCBG]', why: 'I.4' },
        { s: '[aBCF] = [?aCBG:aFBC,aACB]', why: 'I.4' },
        { say: 'Retranchons [aCBG] de [aABG], et [aBCF] de [aACF] :', s: '[aABC] = [?aACB:aCBG,aBCF]', why: 'NC3' },
      ],
    },
  },
  // ------------------------------------------------------------------ I.9
  {
    id: 'I.9', n: 9, kind: 'problem',
    given: {
      pts: { A: [230, 470], B: [740, 470], C: [230 + 330 * Math.cos(0.9), 470 - 330 * Math.sin(0.9)] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'A', q: 'C', c: 'b' }],
      angles: [['B', 'A', 'C', 'y', 60]],
    },
    par: 4,
    goal(Q) {
      const { A, B, C } = Q.P;
      const bis = G.norm(G.add(G.norm(G.sub(B, A)), G.norm(G.sub(C, A))));
      return raysFrom(Q, A).some((u) => parallel(u, bis) && G.dot(u, bis) > 0) ? {} : null;
    },
    hints: [
      'Prends un point D au hasard sur un des côtés.',
      'Décris le cercle de centre le sommet passant par D : il coupe l’autre côté en E (I.3).',
      'Construis sur DE un triangle équilatéral, du côté opposé au sommet (I.1).',
      'Joins le sommet de l’angle au sommet de ce triangle.',
    ],
  },
  // ----------------------------------------------------------------- I.10
  {
    id: 'I.10', n: 10, kind: 'problem',
    given: { pts: { A: [240, 400], B: [660, 400] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 2,
    goal(Q) {
      const m = G.lerp(Q.P.A, Q.P.B, 0.5);
      return Q.findPoint(m) ? { M: m } : null;
    },
    hints: [
      'Construis sur la droite un triangle équilatéral (I.1).',
      'Partage en deux l’angle au sommet de ce triangle (outil Bissectrice, I.9).',
      'Marque le point où la bissectrice coupe la droite : c’est le milieu.',
    ],
  },
  // ----------------------------------------------------------------- I.11
  {
    id: 'I.11', n: 11, kind: 'problem',
    given: {
      pts: { A: [130, 430], B: [770, 430] }, lines: [{ p: 'A', q: 'B', c: 'r' }],
      on: { C: ['AB', 0.47] },
    },
    par: 3,
    goal(Q) {
      const { A, B, C } = Q.P;
      return Q.linesThrough(C).some((L) => perpendicular(dirOf(L), G.sub(B, A))) ? {} : null;
    },
    hints: [
      'Prends un point D au hasard sur la droite.',
      'Décris le cercle de centre C passant par D : il coupe la droite en E, et C est le milieu de DE.',
      'Construis sur DE un triangle équilatéral (I.1).',
      'Joins son sommet au point C.',
    ],
  },
  // ----------------------------------------------------------------- I.12
  {
    id: 'I.12', n: 12, kind: 'problem',
    given: {
      pts: { A: [150, 460], B: [750, 420], C: [430, 170] },
      lines: [{ p: 'A', q: 'B', c: 'r', ext: [true, true] }],
      hidden: ['A', 'B'], // la droite est infinie : ses points ne servent qu’à la tracer
    },
    par: 3,
    goal(Q) {
      const { A, B, C } = Q.P;
      return Q.linesThrough(C).some((L) => perpendicular(dirOf(L), G.sub(B, A))) ? {} : null;
    },
    hints: [
      'Prends un point D de l’autre côté de la droite.',
      'Décris le cercle de centre C passant par D : il coupe la droite en deux points.',
      'Prends le milieu de ces deux points (outil Milieu, I.10).',
      'Joins C à ce milieu.',
    ],
  },
  // ----------------------------------------------------------------- I.13
  {
    id: 'I.13', n: 13, kind: 'theorem',
    fig: {
      pts: { C: P(150, 420), D: P(750, 420), B: P(450, 420), A: P(580, 194.8), E: P(450, 150) },
      elems: {
        CD: S('CD', 'k'), BA: S('BA', 'r'), BE: S('BE', 'y', { dash: true }),
        aCBA: A('CBA', 'b', 36), aABD: A('ABD', 'r', 54),
        aCBE: A('CBE', 'k', 24), aEBD: A('EBD', 'k', 24), aEBA: A('EBA', 'y', 44),
      },
      init: ['CD', 'BA'],
      steps: [
        { say: 'La droite [BA] est élevée sur [CD] ; elle fait les angles [aCBA] et [aABD].' },
        { say: 'Du point où elle tombe, élève une perpendiculaire à [CD].', build: { tools: ['perp'], need: ['BE'] }, why: 'I.11' },
        { s: '[aCBE] = [R] et [aEBD] = [R]', why: 'D10' },
        { s: '[aEBD] = [aEBA] + [?aABD:aCBA,aCBE]', why: 'TOUT' },
        { s: '[aCBA] = [aCBE] + [?aEBA:aABD,aEBD]', why: 'TOUT' },
        { say: 'Ajoutons [aABD] de part et d’autre :', s: '[aCBA] + [aABD] = [aCBE] + [aEBA] + [aABD]', why: 'NC2' },
        { say: 'Ajoutons [aCBE] de part et d’autre :', s: '[aCBE] + [aEBD] = [aCBE] + [aEBA] + [aABD]', why: 'NC2' },
        { s: '[aCBA] + [aABD] = [aCBE] + [aEBD] = [2R]', why: 'NC1' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.15
  {
    id: 'I.15', n: 15, kind: 'theorem',
    fig: {
      pts: { E: P(450, 320), A: P(170, 230), B: P(702, 401), C: P(300, 540), D: P(577.5, 133) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'),
        aAEC: A('AEC', 'y', 42), aCEB: A('CEB', 'b', 42), aBED: A('BED', 'r', 42), aDEA: A('DEA', 'k', 42),
      },
      init: ['AB', 'CD'],
      steps: [
        { say: 'Les droites [AB] et [CD] se coupent.' },
        { say: '[CD] est élevée sur [AB] :', s: '[aAEC] + [aCEB] = [2R]', why: 'I.13' },
        { say: '[AB] est élevée sur [CD] :', s: '[aCEB] + [aBED] = [2R]', why: 'I.13' },
        { s: '[aAEC] + [aCEB] = [aCEB] + [aBED]', why: 'NC1' },
        { say: 'Retranchons [aCEB] de part et d’autre :', s: '[aAEC] = [?aBED:aCEB,aDEA]', why: 'NC3' },
        { say: 'De la même manière :', s: '[aCEB] = [?aDEA:aAEC,aBED]', why: 'NC3' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.22
  {
    id: 'I.22', n: 22, kind: 'problem',
    given: {
      pts: { A: [90, 110], B: [320, 110], C: [90, 160], D: [280, 160], E: [90, 210], F: [240, 210], G: [260, 500], H: [480, 500] },
      lines: [
        { p: 'A', q: 'B', c: 'r' }, { p: 'C', q: 'D', c: 'b' }, { p: 'E', q: 'F', c: 'y' },
        { p: 'G', q: 'H', c: 'k', ext: [false, true] },
      ],
      hidden: ['H'], // H ne donne que la direction de la demi-droite
    },
    par: 5,
    goal(Q) {
      const { A, B, C, D, E, F } = Q.P;
      const want = [G.dist(A, B), G.dist(C, D), G.dist(E, F)];
      const n = Q.pts.length, edges = new Map();
      const key = (i, j) => i * 1000 + j;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const d = G.dist(Q.pts[i], Q.pts[j]);
          const k = want.findIndex((w) => Q.eq(w, d));
          if (k >= 0 && Q.covers(Q.pts[i], Q.pts[j])) edges.set(key(i, j), d);
        }
      }
      const has = (i, j) => edges.get(key(Math.min(i, j), Math.max(i, j)));
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = has(i, j); if (a === undefined) continue;
        for (let k = j + 1; k < n; k++) {
          const b = has(j, k), c = has(i, k);
          if (b === undefined || c === undefined) continue;
          const got = [a, b, c].sort((x, y) => x - y), w = [...want].sort((x, y) => x - y);
          if (got.every((x, m) => Q.eq(x, w[m]))) return {};
        }
      }
      return null;
    },
    hints: [
      'Reporte la droite rouge sur la demi-droite noire, à partir de son origine (outil Compas).',
      'Du premier bout, décris un cercle de rayon la droite bleue ; du second, un cercle de rayon la droite jaune.',
      'Joins un point d’intersection de ces cercles aux deux bouts.',
    ],
  },
  // ----------------------------------------------------------------- I.23
  {
    id: 'I.23', n: 23, kind: 'problem',
    given: {
      // Côtés nettement inégaux (rouge 210, bleu 130, EF 266) : pas de cas particulier trompeur.
      pts: { D: [140, 300], E: [350, 300], F: [117.4, 172], A: [420, 470], B: [640, 470] },
      lines: [{ p: 'D', q: 'E', c: 'r' }, { p: 'D', q: 'F', c: 'b' }, { p: 'A', q: 'B', c: 'k', ext: [false, true] }],
      angles: [['E', 'D', 'F', 'y', 46]],
      hidden: ['B'], // B ne donne que la direction de la demi-droite
    },
    par: 4,
    goal(Q) {
      const { A, B, D, E, F } = Q.P;
      const th = G.angleAt(E, D, F), w = G.norm(G.sub(B, A));
      return raysFrom(Q, A).some((u) => Math.abs(G.angleBetween(u, w) - th) < 1e-4) ? {} : null;
    },
    near(Q) {
      const { A, B } = Q.P, w = G.norm(G.sub(B, A));
      const other = raysFrom(Q, A).filter((u) => G.angleBetween(u, w) > 1e-3);
      if (!other.length) return null;
      return 'L’angle tracé en A n’est pas égal à l’angle jaune. Le triangle construit en A doit avoir les trois côtés du triangle DEF : la droite rouge, la droite bleue, et la distance de E à F.';
    },
    hints: [
      'Reporte la droite rouge sur la demi-droite noire à partir de A (outil Compas) : point G.',
      'Décris le cercle de centre A de rayon la droite bleue (et non la rouge : elle est déjà reportée).',
      'Décris le cercle de centre G de rayon EF : la distance entre les bouts libres des deux côtés de l’angle (le troisième côté du triangle DEF, qui n’est pas tracé).',
      'Joins A à l’intersection de ces cercles : le triangle obtenu a les mêmes côtés (I.22), donc le même angle (I.8).',
    ],
  },
  // ----------------------------------------------------------------- I.29
  {
    id: 'I.29', n: 29, kind: 'theorem',
    fig: {
      pts: { A: P(120, 200), B: P(780, 200), C: P(120, 460), D: P(780, 460), E: P(330, 80), F: P(590, 580), G: P(392.4, 200), H: P(527.6, 460) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), EF: S('EF', 'k'),
        aAGH: A('AGH', 'y', 36), aGHD: A('GHD', 'k', 36), aBGH: A('BGH', 'b', 30), aEGB: A('EGB', 'r', 30),
      },
      init: ['AB', 'CD', 'EF'],
      steps: [
        { say: 'Les droites [AB] et [CD] sont parallèles, et [EF] tombe sur elles.' },
        { absurd: true, say: 'Si [aAGH] n’était pas égal à [aGHD], l’un serait plus grand. Supposons :', s: '[aAGH] > [aGHD]', why: 'HYP' },
        { absurd: true, say: 'Ajoutons [aBGH] de part et d’autre :', s: '[aAGH] + [aBGH] > [aGHD] + [aBGH]', why: 'INEGA' },
        { s: '[aAGH] + [aBGH] = [2R]', why: 'I.13' },
        { absurd: true, s: '[aBGH] + [aGHD] < [2R]', why: 'PLUS' },
        { absurd: true, say: 'Alors [AB] et [CD], prolongées, se rencontreraient du côté où les angles sont plus petits que deux droits.', why: 'P5' },
        { say: 'Or des parallèles ne se rencontrent jamais : la supposition est absurde.', s: '[aAGH] = [?aGHD:aBGH]', why: 'D23' },
        { s: '[aEGB] = [?aAGH:aBGH]', why: 'I.15' },
        { s: '[aEGB] = [aGHD]', why: 'NC1' },
        { say: 'Ajoutons [aBGH] à [aEGB] et à [aGHD] :', s: '[aBGH] + [aGHD] = [aEGB] + [aBGH] = [2R]', why: 'I.13' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.31
  {
    id: 'I.31', n: 31, kind: 'problem',
    given: { pts: { B: [180, 460], C: [720, 460], A: [400, 200] }, lines: [{ p: 'B', q: 'C', c: 'b' }] },
    par: 2,
    goal(Q) {
      const { A, B, C } = Q.P;
      return Q.linesThrough(A).some((L) => parallel(dirOf(L), G.sub(C, B))) ? {} : null;
    },
    hints: [
      'Prends un point D au hasard sur la droite donnée, et joins-le à A.',
      'En A, construis un angle égal à l’angle que fait AD avec la droite, mais de l’autre côté — l’angle alterne (outil Report d’angle, I.23).',
      'Par I.27, des angles alternes égaux font des droites parallèles.',
    ],
  },
  // ----------------------------------------------------------------- I.32
  {
    id: 'I.32', n: 32, kind: 'theorem',
    fig: {
      pts: { A: P(290, 170), B: P(200, 450), C: P(560, 450), D: P(800, 450), E: P(636.5, 212) },
      elems: {
        AB: S('AB', 'b'), AC: S('AC', 'y'), BC: S('BC', 'r'),
        CD: S('CD', 'k', { dash: true }), CE: S('CE', 'b', { dash: true }),
        aBAC: A('BAC', 'y', 34), aABC: A('ABC', 'r', 40), aACB: A('ACB', 'b', 34),
        aACE: A('ACE', 'r', 48), aECD: A('ECD', 'y', 40),
        aACD: A('ACD', 'k', 40, { parts: ['aACE', 'aECD'] }),
        tABC: T('ABC', 'y'),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Soit le triangle [tABC].' },
        { say: 'Prolonge le côté [BC].', build: { tools: ['produce'], need: ['CD'] }, why: 'P2' },
        { say: 'Par l’extrémité de la base, mène une parallèle à [AB].', build: { tools: ['parallel'], need: ['CE'] }, why: 'I.31' },
        { say: '[AC] tombe sur les parallèles [AB] et [CE] :', s: '[aBAC] = [?aACE:aECD,aACB]', why: 'I.29' },
        { say: '[BC] prolongée tombe sur les mêmes parallèles :', s: '[aABC] = [?aECD:aACE,aACB]', why: 'I.29' },
        { say: 'Ajoutons ces égalités :', s: '[aACD] = [aBAC] + [aABC]', why: 'NC2' },
        { say: 'Ajoutons [aACB] de part et d’autre :', s: '[aACD] + [aACB] = [aBAC] + [aABC] + [aACB]', why: 'NC2' },
        { s: '[aACD] + [aACB] = [2R]', why: 'I.13' },
        { s: '[aBAC] + [aABC] + [aACB] = [2R]', why: 'NC1' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.34
  {
    id: 'I.34', n: 34, kind: 'theorem',
    fig: {
      pts: { A: P(220, 180), B: P(620, 180), C: P(120, 450), D: P(520, 450) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), AC: S('AC', 'y'), BD: S('BD', 'k'), BC: S('BC', 'k', { dash: true }),
        aABC: A('ABC', 'y', 40), aBCD: A('BCD', 'r', 40), aACB: A('ACB', 'b', 62), aCBD: A('CBD', 'k', 62),
        aBAC: A('BAC', 'k', 34), aCDB: A('CDB', 'b', 34),
        aABD: A('ABD', 'y', 40, { parts: ['aABC', 'aCBD'] }), aACD: A('ACD', 'b', 40, { parts: ['aACB', 'aBCD'] }),
        tABC: T('ABC', 'y'), tBCD: T('BCD', 'b'),
      },
      init: ['AB', 'CD', 'AC', 'BD'],
      steps: [
        { say: 'Soit un parallélogramme : [AB] est parallèle à [CD], et [AC] à [BD].' },
        { say: 'Trace une diagonale.', build: { tools: ['segment'], need: ['BC'] }, why: 'P1' },
        { say: '[BC] tombe sur les parallèles [AB] et [CD] :', s: '[aABC] = [?aBCD:aACB,aCBD]', why: 'I.29' },
        { say: '[BC] tombe sur les parallèles [AC] et [BD] :', s: '[aACB] = [?aCBD:aABC,aBCD]', why: 'I.29' },
        { say: 'Les triangles ont deux angles égaux chacun à chacun, et le côté [BC] commun ; donc', s: '[AB] = [?CD:AC,BD]', why: 'I.26' },
        { s: '[AC] = [?BD:AB,CD]', why: 'I.26' },
        { s: '[aBAC] = [?aCDB:aABC,aBCD]', why: 'I.26' },
        { say: 'Ajoutons les angles égaux :', s: '[aABD] = [?aACD:aBAC,aCDB]', why: 'NC2' },
        { say: 'Enfin, [AB] = [CD], [BC] est commun et [aABC] = [aBCD] ; donc la diagonale partage la figure en deux :', s: '[tABC] = [tBCD]', why: 'I.4' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.35
  {
    id: 'I.35', n: 35, kind: 'theorem',
    fig: {
      pts: I35,
      elems: {
        AD: S('AD', 'r'), DE: S('DE', 'k', { dash: true }), EF: S('EF', 'b'), BC: S('BC', 'y'),
        AB: S('AB', 'b'), DC: S('DC', 'y'), EB: S('EB', 'r'), FC: S('FC', 'k'),
        AE: S('AE', 'r', { parts: ['AD', 'DE'] }), DF: S('DF', 'b', { parts: ['DE', 'EF'] }),
        AF: S('AF', 'k', { parts: ['AD', 'DE', 'EF'] }),
        aEAB: A('EAB', 'y', 36), aFDC: A('FDC', 'r', 36),
        qABGD: T('ABGD', 'r'), qEGCF: T('EGCF', 'b'), tDGE: T('DGE', 'y'), tGBC: T('GBC', 'k'),
        tEAB: T('EAB', 'r', { parts: ['qABGD', 'tDGE'] }), tFDC: T('FDC', 'b', { parts: ['qEGCF', 'tDGE'] }),
        pABCD: T('ABCD', 'r', { parts: ['qABGD', 'tGBC'] }), pEBCF: T('EBCF', 'b', { parts: ['qEGCF', 'tGBC'] }),
      },
      init: ['AD', 'DE', 'EF', 'BC', 'AB', 'DC', 'EB', 'FC'],
      steps: [
        { say: 'Les parallélogrammes [pABCD] et [pEBCF] sont sur la même base [BC] et entre les mêmes parallèles.' },
        { s: '[AD] = [?BC:DE,AB]', why: 'I.34' },
        { s: '[EF] = [BC]', why: 'I.34' },
        { s: '[AD] = [?EF:DE,AB]', why: 'NC1' },
        { say: 'Ajoutons [DE] de part et d’autre :', s: '[AE] = [?DF:AD,EF]', why: 'NC2' },
        { s: '[AB] = [?DC:EB,FC]', why: 'I.34' },
        { say: '[AF] tombe sur les parallèles [AB] et [DC] :', s: '[aEAB] = [aFDC]', why: 'I.29' },
        { say: 'Deux côtés égaux et l’angle compris égal :', s: '[tEAB] = [?tFDC:tDGE,tGBC]', why: 'I.4' },
        { say: 'Retranchons [tDGE] de part et d’autre :', s: '[qABGD] = [?qEGCF:tGBC,tDGE]', why: 'NC3' },
        { say: 'Ajoutons [tGBC] de part et d’autre :', s: '[pABCD] = [?pEBCF:qEGCF,tEAB]', why: 'NC2' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.41
  {
    id: 'I.41', n: 41, kind: 'theorem',
    fig: {
      pts: { A: P(150, 200), D: P(450, 200), B: P(100, 460), C: P(400, 460), E: P(660, 200) },
      elems: {
        AD: S('AD', 'k'), DE: S('DE', 'k', { dash: true }), AB: S('AB', 'r'), DC: S('DC', 'r'), BC: S('BC', 'y'),
        EB: S('EB', 'b'), EC: S('EC', 'b'), AC: S('AC', 'k', { dash: true }),
        pABCD: T('ABCD', 'r'), tABC: T('ABC', 'y'), tEBC: T('EBC', 'b'), tEDC: T('EDC', 'k'),
      },
      init: ['AD', 'DE', 'AB', 'DC', 'BC', 'EB', 'EC'],
      steps: [
        { say: 'Le parallélogramme [pABCD] et le triangle [tEBC] ont la même base [BC] et sont entre les mêmes parallèles.' },
        { say: 'Trace la diagonale qui part du sommet gauche.', build: { tools: ['segment'], need: ['AC'] }, why: 'P1' },
        { say: 'Même base, mêmes parallèles :', s: '[tABC] = [?tEBC:tEDC]', why: 'I.37' },
        { say: 'La diagonale partage le parallélogramme en deux :', s: '[pABCD] = 2 × [tABC]', why: 'I.34' },
        { s: '[pABCD] = 2 × [tEBC]', why: 'DBL' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.46
  {
    id: 'I.46', n: 46, kind: 'problem',
    given: { pts: { A: [330, 480], B: [570, 480] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 4,
    goal(Q) {
      const { A, B } = Q.P, n = G.rot90(G.sub(B, A));
      for (const s of [1, -1]) {
        const p = G.add(B, G.mul(n, s)), q = G.add(A, G.mul(n, s));
        if (Q.findPoint(p) && Q.findPoint(q) && Q.covers(B, p) && Q.covers(p, q) && Q.covers(q, A)) return { C: p, D: q };
      }
      return null;
    },
    hints: [
      'Élève en A une perpendiculaire à la droite (I.11).',
      'Reporte la droite sur cette perpendiculaire à partir de A (outil Compas) : point D.',
      'Par D, mène la parallèle à la droite donnée ; par B, la parallèle à AD (I.31). Marque leur intersection.',
    ],
  },
  // ----------------------------------------------------------------- I.47
  {
    id: 'I.47', n: 47, kind: 'theorem',
    fig: {
      gs: 0.3,
      pts: I47,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'),
        BD: S('BD', 'y'), DE: S('DE', 'y'), EC: S('EC', 'y'),
        BF: S('BF', 'r'), FG: S('FG', 'r'), GA: S('GA', 'r'),
        AH: S('AH', 'b'), HK: S('HK', 'b'), KC: S('KC', 'b'),
        AL: S('AL', 'k', { dash: true }), AD: S('AD', 'k'), FC: S('FC', 'k'),
        AE: S('AE', 'k', { dash: true }), BK: S('BK', 'k', { dash: true }),
        GC: S('GC', 'r', { parts: ['GA', 'AC'] }),
        aBAC: A('BAC', 'k', 22), aBAG: A('BAG', 'r', 22),
        aDBC: A('DBC', 'r', 24), aFBA: A('FBA', 'b', 24), aABC: A('ABC', 'y', 40),
        aDBA: A('DBA', 'r', 30, { parts: ['aDBC', 'aABC'] }), aFBC: A('FBC', 'b', 30, { parts: ['aFBA', 'aABC'] }),
        tri: T('ABC', 'y'),
        sqAB: T('ABFG', 'r'), sqAC: T('ACKH', 'b'),
        pBL: T('BDLM', 'r'), pCL: T('MLEC', 'b'),
        sqBC: T('BDEC', 'y', { parts: ['pBL', 'pCL'] }),
        tABD: T('ABD', 'y'), tFBC: T('FBC', 'k'), tACE: T('ACE', 'y'), tKCB: T('KCB', 'k'),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Soit le triangle [tri], rectangle :', s: '[aBAC] = [R]', why: 'HYP' },
        { say: 'Sur chacun des trois côtés, décris un carré, à l’extérieur du triangle.',
          build: { tools: ['square'], need: ['BD', 'DE', 'EC', 'BF', 'FG', 'GA', 'AH', 'HK', 'KC'] }, why: 'I.46' },
        { say: 'Par le sommet de l’angle droit, mène une parallèle à [BD].', build: { tools: ['parallel'], need: ['AL'] }, why: 'I.31' },
        { say: 'Joins ce sommet au coin [BD] du grand carré, et le coin [BF] du petit carré au sommet opposé.',
          build: { tools: ['segment'], need: ['AD', 'FC'] }, why: 'P1' },
        { say: 'L’angle du carré est droit :', s: '[aBAG] = [R]', why: 'D22' },
        { say: 'Donc [GA] et [AC] sont en ligne droite :', s: '[aBAC] + [aBAG] = [2R]', why: 'I.14' },
        { s: '[aDBC] = [?aFBA:aABC,aDBA]', why: 'P4' },
        { say: 'Ajoutons [aABC] de part et d’autre :', s: '[aDBA] = [?aFBC:aDBC,aABC]', why: 'NC2' },
        { s: '[BD] = [?BC:AB,AC]', why: 'D22' },
        { s: '[BF] = [?AB:BC,AC]', why: 'D22' },
        { say: 'Deux côtés égaux et l’angle compris égal :', s: '[tABD] = [?tFBC:tACE,tKCB]', why: 'I.4' },
        { say: '[pBL] et [tABD] ont la même base [BD] et sont entre les parallèles [BD] et [AL] :', s: '[pBL] = 2 × [tABD]', why: 'I.41' },
        { say: '[sqAB] et [tFBC] ont la même base [BF] et sont entre les parallèles [BF] et [GC] :', s: '[sqAB] = 2 × [tFBC]', why: 'I.41' },
        { s: '[pBL] = [?sqAB:sqAC,pCL]', why: 'DBL' },
        { say: 'De la même manière, en joignant [AE] et [BK] :', show: ['AE', 'BK'], s: '[pCL] = [?sqAC:sqAB,pBL]', why: 'I.41' },
        { say: 'Le grand carré est la somme de ses deux parties :', s: '[sqBC] = [sqAB] + [sqAC]', why: 'NC2' },
      ],
    },
  },
];

LEVELS.push(...MORE_LEVELS, ...BOOK2, ...BOOK3, ...BOOK4, ...BOOK5, ...BOOK5B, ...[...BOOK6, ...BOOK6B].sort((a, b) => a.n - b.n));
for (const l of LEVELS) { l.book = l.book || 1; l.ord = l.ord ?? ordOf(l.book, l.n); }
LEVELS.sort((a, b) => a.ord - b.ord);

export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Outils disponibles pour une proposition : postulats + outils débloqués avant elle. */
export function toolsFor(level, TOOLS, BASE, ORDER) {
  const out = new Set(BASE);
  for (const [k, t] of Object.entries(TOOLS)) {
    if (t.unlock && LEVEL_BY_ID[t.unlock].ord < level.ord) out.add(k);
  }
  return ORDER.filter((k) => out.has(k));
}
