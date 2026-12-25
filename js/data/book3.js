// Livre III : le cercle. En plus des éléments des livres précédents,
// Ar(centre, début, fin) est un arc, parcouru dans le sens direct
// (contraire des aiguilles d'une montre) du début à la fin.
import * as G from '../geom.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const A = (p, c, r = 30, o = {}) => ({ t: 'ang', p: [...p], c, r, ...o });
const Ci = (p, c = 'k') => ({ t: 'circ', p: [...p], c });
const Ar = (p, c, o = {}) => ({ t: 'arc', p: [...p], c, ...o });
const Q = (of, c) => ({ t: 'sq', of, c });
const Rc = (a, b, c) => ({ t: 'rect', of: [a, b], c });
const P = (x, y) => ({ x, y });
const rad = (d) => (d * Math.PI) / 180;

/** Point du cercle (c, r) à l'angle d (en degrés, sens direct, 0 = à droite). */
const on = (c, r, d) => P(c.x + r * Math.cos(rad(d)), c.y - r * Math.sin(rad(d)));
const O = P(450, 320), R0 = 200;
const K = (d) => on(O, R0, d);
const mid = (a, b) => G.lerp(a, b, 0.5);
const inter = (a, b, c, d) => G.intersectLL({ a, b }, { a: c, b: d }).p;
/** Rencontre la plus lointaine du rayon (e, direction u) avec le cercle (c, r). */
function rayHit(e, u, c, r) {
  u = G.norm(u);
  const w = G.sub(e, c), b = G.dot(w, u), k = b * b - (G.dot(w, w) - r * r);
  return k < 0 ? null : G.add(e, G.mul(u, -b + Math.sqrt(k)));
}
/** Seconde rencontre de la droite p→q (p sur le cercle ou dehors) avec le cercle. */
function second(p, q, c, r) {
  const u = G.norm(G.sub(q, p)), w = G.sub(p, c), b = G.dot(w, u), k = b * b - (G.dot(w, w) - r * r);
  return G.add(p, G.mul(u, -b + Math.sqrt(k)));
}

function fin(fig) {
  for (const e of Object.values(fig.elems)) {
    if (e.t === 'sq') e.p = [...fig.elems[e.of].p];
    if (e.t === 'rect') e.p = [...fig.elems[e.of[0]].p, ...fig.elems[e.of[1]].p];
  }
  return fig;
}

// --------------------------------------------------------------- figures --
const F2 = (() => {
  const p = { D: O, A: K(200), B: K(320) };
  p.E = G.lerp(p.A, p.B, 0.4);
  p.F = G.add(O, G.mul(G.norm(G.sub(p.E, O)), R0));
  return p;
})();

const F4 = (() => {
  const p = { F: O, A: K(140), C: K(350), B: K(80), D: K(230) };
  p.E = inter(p.A, p.C, p.B, p.D);
  return p;
})();

const F5 = (() => {
  const p = { M: P(380, 320), N: P(560, 320), E: P(470, 360) };
  const r1 = 170, r2 = 150;
  // C : rencontre haute des deux cercles.
  const d = G.dist(p.M, p.N), x = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  p.C = P(p.M.x + x, p.M.y - Math.sqrt(r1 * r1 - x * x));
  p.R1 = P(p.M.x - r1, p.M.y); p.R2 = P(p.N.x + r2, p.N.y);
  const u = G.V(-0.3, 1);
  p.F = rayHit(p.E, u, p.M, r1); p.G = rayHit(p.E, u, p.N, r2);
  if (G.dist(p.E, p.F) > G.dist(p.E, p.G)) [p.F, p.G] = [p.G, p.F];
  return p;
})();

const F6 = (() => {
  const p = { M: O, N: P(330, 320), C: P(250, 320), E: P(360, 340) };
  const u = G.V(0.35, 1);
  p.F = rayHit(p.E, u, p.N, 80); p.G = rayHit(p.E, u, p.M, R0);
  if (G.dist(p.E, p.F) > G.dist(p.E, p.G)) [p.F, p.G] = [p.G, p.F];
  return p;
})();

const F14 = (() => {
  const p = { E: O, A: P(290, 200), B: P(610, 200), F: P(450, 200) };
  const rot = (q) => G.add(O, G.rotate(G.sub(q, O), rad(-130)));
  p.C = rot(p.A); p.D = rot(p.B); p.G = rot(p.F);
  return p;
})();

const F15 = (() => {
  const hb = Math.sqrt(R0 * R0 - 80 * 80), hf = Math.sqrt(R0 * R0 - 150 * 150);
  return {
    E: O, A: K(180), D: K(0), B: P(450 - hb, 240), C: P(450 + hb, 240), H: P(450, 240),
    F: P(450 - hf, 470), G: P(450 + hf, 470), K: P(450, 470),
  };
})();

const F16 = (() => {
  const p = { D: O, B: K(90), A: K(270), E: P(720, 520), C: P(600, 520) };
  return p;
})();

const F18 = (() => {
  const p = { F: O, C: K(270), D: P(200, 520), E: P(720, 520), G: P(580, 520) };
  p.B = G.add(O, G.mul(G.norm(G.sub(p.G, O)), R0));
  return p;
})();

const F19 = { C: K(270), D: P(200, 520), E: P(720, 520), A: K(90), O, F: P(530, 300) };

const F23 = (() => {
  const p = { A: P(250, 460), B: P(650, 460), M1: P(450, 560), M2: P(450, 470) };
  const r1 = G.dist(p.M1, p.A), r2 = G.dist(p.M2, p.A);
  const u = G.sub(P(440, 150), p.A);
  p.C = second(p.A, G.add(p.A, u), p.M1, r1);
  p.D = second(p.A, G.add(p.A, u), p.M2, r2);
  return p;
})();

// Deux cercles égaux.
const G1 = P(240, 330), H1 = P(660, 330), r2 = 165;
const F26 = {
  G: G1, H: H1,
  B: on(G1, r2, 200), C: on(G1, r2, 320), A: on(G1, r2, 90), K: on(G1, r2, 290),
  E: on(H1, r2, 210), F: on(H1, r2, 330), D: on(H1, r2, 110),
};

const F35 = (() => {
  const p = { F: O, A: K(160), C: K(10), B: K(100), D: K(250) };
  p.E = inter(p.A, p.C, p.B, p.D);
  p.G = mid(p.A, p.C); p.H = mid(p.B, p.D);
  return p;
})();

const F36 = (() => {
  const c = O, r = 160, D = P(800, 420);
  const d = G.dist(D, c), u = G.norm(G.sub(D, c));
  const B = G.add(c, G.mul(G.rotate(u, -Math.acos(r / d)), r));
  const B2 = G.add(c, G.mul(G.rotate(u, Math.acos(r / d)), r));
  const A = on(c, r, 160);
  const C = second(A, D, c, r) && (() => {
    // C : la rencontre la plus proche de D sur la sécante D→A.
    const uu = G.norm(G.sub(A, D)), w = G.sub(D, c), b = G.dot(w, uu), k = b * b - (G.dot(w, w) - r * r);
    return G.add(D, G.mul(uu, -b - Math.sqrt(k)));
  })();
  return { E: c, D, B, B2, A, C, F: mid(A, C), R: on(c, r, 0) };
})();

// ------------------------------------------------------------------ niveaux --
export const BOOK3 = [
  // ------------------------------------------------------------------ III.1
  {
    id: 'III.1', book: 3, n: 1, kind: 'problem',
    given: { pts: { O: [450, 320], R: [650, 320] }, circles: [{ c: 'O', p: 'R' }], hidden: ['O', 'R'] },
    par: 4,
    goal(Qy) {
      const c = Qy.P.O;
      return Qy.pts.some((p) => Qy.near(p, c)) ? {} : null;
    },
    hints: [
      'Mène une droite quelconque dont les extrémités sont sur le cercle (une corde).',
      'Partage-la en deux (Milieu), et élève en ce milieu une perpendiculaire.',
      'Cette perpendiculaire coupe le cercle en deux points : le milieu de la droite qui les joint est le centre.',
    ],
  },
  // ------------------------------------------------------------------ III.2
  {
    id: 'III.2', book: 3, n: 2, kind: 'theorem',
    fig: {
      pts: F2,
      elems: {
        circ: Ci('DA'), AB: S('AB', 'y'), DA: S('DA', 'r'), DB: S('DB', 'b'), DE: S('DE', 'k'), EF: S('EF', 'k', { dash: true }),
        DF: S('DF', 'k', { parts: ['DE', 'EF'] }),
        aDAE: A('DAE', 'r', 34), aDBE: A('DBE', 'b', 34), aDEB: A('DEB', 'y', 26),
      },
      init: ['circ', 'AB'],
      steps: [
        { say: 'Soient deux points du cercle, joints par [AB]. Prends le centre D et un point E de [AB] ; joins-les au centre.', show: ['DA', 'DB', 'DE'], why: 'III.1' },
        { s: '[DA] = [?DB:DE,AB]', why: 'D15' },
        { s: '[aDAE] = [?aDBE:aDEB]', why: 'I.5' },
        { say: 'L’angle extérieur du triangle de gauche :', s: '[aDEB] > [aDAE]', why: 'I.16' },
        { s: '[aDEB] > [aDBE]', why: 'PLUS' },
        { say: 'Au plus grand angle est opposé le plus grand côté :', s: '[DB] > [DE]', why: 'I.19' },
        { say: 'Prolonge [DE] jusqu’au cercle :', show: ['EF'], s: '[DF] = [?DB:DE,AB]', why: 'D15' },
        { s: '[DF] > [DE]', why: 'PLUS' },
        { say: 'Le point E est donc à l’intérieur du cercle ; et ainsi de tout point de [AB].' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.3
  {
    id: 'III.3', book: 3, n: 3, kind: 'theorem',
    fig: {
      pts: { E: O, A: K(210), B: K(330), C: K(90), D: K(270), F: P(450, 420) },
      elems: {
        circ: Ci('EC'), CE: S('CE', 'k'), EF: S('EF', 'k'), FD: S('FD', 'k'), AF: S('AF', 'r'), FB: S('FB', 'b'),
        AB: S('AB', 'k', { parts: ['AF', 'FB'] }), EA: S('EA', 'y', { dash: true }), EB: S('EB', 'y', { dash: true }),
        aAFE: A('AFE', 'r', 26), aBFE: A('BFE', 'b', 26), aEAF: A('EAF', 'y', 40), aEBF: A('EBF', 'y', 40),
      },
      init: ['circ', 'CE', 'EF', 'FD', 'AF', 'FB'],
      steps: [
        { say: 'Le diamètre partage la corde en deux parties égales :', s: '[AF] = [FB]', why: 'HYP' },
        { say: 'Joins le centre aux extrémités de la corde.', build: { tools: ['segment'], need: ['EA', 'EB'] }, why: 'P1' },
        { s: '[EA] = [?EB:EF,AF]', why: 'D15' },
        { say: 'Les trois côtés sont égaux chacun à chacun :', s: '[aAFE] = [?aBFE:aEAF,aEBF]', why: 'I.8' },
        { say: 'Des angles de suite égaux sont droits :', s: '[aAFE] = [R]', why: 'D10' },
        { say: 'Réciproquement, si [EF] est perpendiculaire à la corde :', s: '[aEAF] = [aEBF]', why: 'I.5' },
        { s: '[AF] = [?FB:EF,EA]', why: 'I.26' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.4
  {
    id: 'III.4', book: 3, n: 4, kind: 'theorem',
    fig: {
      pts: F4,
      elems: {
        circ: Ci('FA'), AE: S('AE', 'r'), EC: S('EC', 'r'), BE: S('BE', 'b'), ED: S('ED', 'b'), FE: S('FE', 'k', { dash: true }),
        aFEA: A('FEA', 'y', 30), aFEB: A('FEB', 'k', 44),
      },
      init: ['circ', 'AE', 'EC', 'BE', 'ED'],
      steps: [
        { absurd: true, say: 'Supposons que deux cordes qui ne passent pas par le centre se coupent mutuellement en deux parties égales :', s: '[AE] = [EC] , [BE] = [ED]', why: 'HYP' },
        { say: 'Joins le centre F au point de section.', build: { tools: ['segment'], need: ['FE'] }, why: 'P1' },
        { absurd: true, say: '[FE] passe par le centre et partage [AE] [EC] en deux :', s: '[aFEA] = [R]', why: 'III.3' },
        { absurd: true, say: 'de même pour [BE] [ED] :', s: '[aFEB] = [R]', why: 'III.3' },
        { absurd: true, s: '[aFEA] = [aFEB]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde.', why: 'NC5' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.5
  {
    id: 'III.5', book: 3, n: 5, kind: 'theorem',
    fig: {
      pts: F5,
      elems: {
        c1: Ci(['M', 'R1']), c2: Ci(['N', 'R2']), EC: S('EC', 'r'), EF: S('EF', 'b'), FG: S('FG', 'y'),
        EG: S('EG', 'b', { parts: ['EF', 'FG'] }),
      },
      init: ['c1', 'c2'],
      steps: [
        { absurd: true, say: 'Supposons que deux cercles qui se coupent aient le même centre E. Joins-le à un point de section, et mène une autre droite qui coupe les deux cercles.', show: ['EC', 'EF', 'FG'], why: 'P1' },
        { absurd: true, say: 'Dans le premier cercle :', s: '[EC] = [EF]', why: 'D15' },
        { absurd: true, say: 'dans le second :', s: '[EC] = [EG]', why: 'D15' },
        { absurd: true, s: '[EF] = [EG]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde.', why: 'NC5' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.6
  {
    id: 'III.6', book: 3, n: 6, kind: 'theorem',
    fig: {
      pts: F6,
      elems: {
        c1: Ci(['M', 'C']), c2: Ci(['N', 'C']), EC: S('EC', 'r'), EF: S('EF', 'b'), FG: S('FG', 'y'),
        EG: S('EG', 'b', { parts: ['EF', 'FG'] }),
      },
      init: ['c1', 'c2'],
      steps: [
        { absurd: true, say: 'Supposons que deux cercles qui se touchent intérieurement aient le même centre E. Joins-le au point de contact, et mène une autre droite.', show: ['EC', 'EF', 'FG'], why: 'P1' },
        { absurd: true, s: '[EC] = [EF]', why: 'D15' },
        { absurd: true, s: '[EC] = [EG]', why: 'D15' },
        { absurd: true, s: '[EF] = [EG]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde.', why: 'NC5' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.7
  {
    id: 'III.7', book: 3, n: 7, kind: 'theorem',
    fig: {
      pts: { E: O, A: K(180), D: K(0), F: P(560, 320), B: K(120), C: K(70), G: K(30) },
      elems: {
        circ: Ci('EA'), AE: S('AE', 'k'), EF: S('EF', 'r'), FD: S('FD', 'y'),
        AF: S('AF', 'k', { parts: ['AE', 'EF'] }), ED: S('ED', 'k', { parts: ['EF', 'FD'] }),
        BF: S('BF', 'b'), CF: S('CF', 'r'), GF: S('GF', 'y'), BE: S('BE', 'k', { dash: true }), CE: S('CE', 'k', { dash: true }), GE: S('GE', 'k', { dash: true }),
        aBEF: A('BEF', 'b', 30), aCEF: A('CEF', 'r', 44),
      },
      init: ['circ', 'AE', 'EF', 'FD', 'BF', 'CF', 'GF'],
      steps: [
        { say: 'Soit F un point du diamètre, autre que le centre E. Joins le centre aux extrémités de [BF] et de [CF].', show: ['BE', 'CE'], why: 'P1' },
        { s: '[BE] + [EF] > [BF]', why: 'I.20' },
        { s: '[BE] = [?AE:EF,FD]', why: 'D15' },
        { s: '[AF] > [BF]', why: 'PLUS' },
        { say: 'Dans les triangles de [BF] et de [CF] : [BE] = [CE], [EF] est commun, et', s: '[aBEF] > [aCEF]', why: 'NC5' },
        { s: '[BF] > [CF]', why: 'I.24' },
        { say: 'Pour la plus petite, joins [GE] :', show: ['GE'], s: '[GF] + [EF] > [GE]', why: 'I.20' },
        { s: '[GE] = [?ED:EF,FD]', why: 'D15' },
        { say: 'Retranchons [EF] :', s: '[GF] > [FD]', why: 'INEGR' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.8
  {
    id: 'III.8', book: 3, n: 8, kind: 'theorem',
    fig: {
      pts: { M: O, D: P(800, 320), G: on(O, 160, 0), A: on(O, 160, 180), E: on(O, 160, 140), L: on(O, 160, 40) },
      elems: {
        circ: Ci('MG'), DG: S('DG', 'r'), GM: S('GM', 'k'), MA: S('MA', 'k'),
        DM: S('DM', 'k', { parts: ['DG', 'GM'] }), DA: S('DA', 'k', { parts: ['DG', 'GM', 'MA'] }),
        DE: S('DE', 'b'), DL: S('DL', 'y'), ME: S('ME', 'k', { dash: true }), LM: S('LM', 'k', { dash: true }),
      },
      init: ['circ', 'DG', 'GM', 'MA', 'DE', 'DL'],
      steps: [
        { say: 'Soit D un point hors du cercle ; [DA] passe par le centre M. Joins le centre à l’extrémité de [DE].', show: ['ME'], why: 'P1' },
        { s: '[ME] + [DM] > [DE]', why: 'I.20' },
        { s: '[ME] = [?MA:DG,DM]', why: 'D15' },
        { s: '[DA] > [DE]', why: 'PLUS' },
        { say: 'Sur la partie convexe, joins [LM] :', show: ['LM'], s: '[DL] + [LM] > [DM]', why: 'I.20' },
        { s: '[LM] = [?GM:DG,DL]', why: 'D15' },
        { say: 'Retranchons-les :', s: '[DL] > [DG]', why: 'INEGR' },
      ],
    },
  },
  // ------------------------------------------------------------------ III.9
  {
    id: 'III.9', book: 3, n: 9, kind: 'theorem',
    fig: (() => {
      const p = { D: O, A: K(150), B: K(70), C: K(-20) };
      p.E = mid(p.A, p.B); p.F = mid(p.B, p.C);
      return {
        pts: p,
        elems: {
          circ: Ci('DA'), DA: S('DA', 'r'), DB: S('DB', 'b'), DC: S('DC', 'y'),
          AE: S('AE', 'k'), EB: S('EB', 'k'), BF: S('BF', 'k'), FC: S('FC', 'k'),
          AB: S('AB', 'k', { parts: ['AE', 'EB'] }), BC: S('BC', 'k', { parts: ['BF', 'FC'] }),
          ED: S('ED', 'k', { dash: true }), FD: S('FD', 'k', { dash: true }),
          aAED: A('AED', 'r', 22), aBED: A('BED', 'b', 22), aEBD: A('EBD', 'y', 30), aBFD: A('BFD', 'b', 22), aCFD: A('CFD', 'y', 22),
        },
        init: ['circ', 'DA', 'DB', 'DC'],
        steps: [
          { say: 'D’un point intérieur, trois droites égales vont à la circonférence :', s: '[DA] = [DB] = [DC]', why: 'HYP' },
          { say: 'Joins leurs extrémités.', build: { tools: ['segment'], need: ['AB', 'BC'] }, why: 'P1' },
          { say: 'Partage-les en deux, et joins les milieux au point D :', show: ['ED', 'FD'], s: '[AE] = [EB] , [BF] = [FC]', why: 'I.10' },
          { s: '[aAED] = [?aBED:aEBD]', why: 'I.8' },
          { say: 'Ces angles de suite sont donc droits ; or la perpendiculaire au milieu d’une corde passe par le centre.', why: 'III.1' },
          { s: '[aBFD] = [aCFD]', why: 'I.8' },
          { say: 'Le centre est sur les deux droites [ED] et [FD], qui ne se rencontrent qu’en D : D est le centre.', why: 'III.1' },
        ],
      };
    })(),
  },
  // ----------------------------------------------------------------- III.10
  {
    id: 'III.10', book: 3, n: 10, kind: 'theorem',
    fig: (() => {
      const k = P(400, 320), r = 180;
      const B = on(k, r, 60), G2 = on(k, r, -40), F = on(k, r, 200);
      return {
        pts: { K: k, B, G: G2, F, N: P(640, 300), Z: B },
        elems: {
          c1: Ci(['K', 'B']), c2: Ci(['N', 'Z']), KB: S('KB', 'r'), KG: S('KG', 'b'), KF: S('KF', 'y'),
        },
        init: ['c1', 'c2'],
        steps: [
          { say: 'Supposons que deux cercles se coupent en plus de deux points, B, G et F. Joins-les au centre K du premier.', show: ['KB', 'KG', 'KF'], why: 'III.1' },
          { s: '[KB] = [KG] = [KF]', why: 'D15' },
          { absurd: true, say: 'Ces trois points étant aussi sur le second cercle, et K à l’intérieur de celui-ci, K en serait aussi le centre.', why: 'III.9' },
          { say: 'Mais deux cercles qui se coupent n’ont pas le même centre : c’est absurde.', why: 'III.5' },
        ],
      };
    })(),
  },
  // ----------------------------------------------------------------- III.11
  {
    id: 'III.11', book: 3, n: 11, kind: 'theorem',
    fig: {
      pts: { F: O, G: P(370, 320), T: K(180), A: K(140), H: K(0) },
      elems: {
        big: Ci('FT'), small: Ci('GT'), AF: S('AF', 'r'), AG: S('AG', 'b'), GF: S('GF', 'y'), FH: S('FH', 'k', { dash: true }),
      },
      init: ['big', 'small'],
      steps: [
        { absurd: true, say: 'Deux cercles se touchent intérieurement. Si la droite des centres ne passait pas par le point de contact A, joins A aux deux centres.', show: ['AF', 'AG', 'GF', 'FH'], why: 'P1' },
        { absurd: true, s: '[AG] + [GF] > [AF]', why: 'I.20' },
        { absurd: true, say: 'Or [AF] = [FH], rayons du grand cercle ; retranchons [GF] : le rayon [AG] du petit cercle surpasserait la droite qui va de son centre au-delà de sa circonférence.', why: 'NC3' },
        { say: 'Le plus petit serait plus grand : c’est absurde. La droite des centres passe par le point de contact.', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.12
  {
    id: 'III.12', book: 3, n: 12, kind: 'theorem',
    fig: {
      pts: { F: P(330, 320), G: P(600, 320), T: P(480, 320), A: P(470, 270) },
      elems: {
        c1: Ci('FT'), c2: Ci('GT'), FA: S('FA', 'r'), AG: S('AG', 'b'), FG: S('FG', 'y'),
      },
      init: ['c1', 'c2', 'FG'],
      steps: [
        { absurd: true, say: 'Deux cercles se touchent extérieurement en A. Si la droite des centres [FG] ne passait pas par A, joins A aux deux centres.', show: ['FA', 'AG'], why: 'P1' },
        { absurd: true, say: '[FA] et [AG] seraient égales aux rayons pris sur [FG], qui ne la remplissent pas toute :', s: '[FA] + [AG] < [FG]', why: 'NC5' },
        { say: 'Or deux côtés d’un triangle sont plus grands que le troisième : c’est absurde.', why: 'I.20' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.13
  {
    id: 'III.13', book: 3, n: 13, kind: 'theorem',
    fig: {
      pts: { M: P(400, 320), N: P(520, 320), B: P(220, 320), D: P(700, 320) },
      elems: { c1: Ci(['M', 'B']), c2: Ci(['N', 'D']), BD: S('BD', 'k', { dash: true }) },
      init: ['c1', 'c2'],
      steps: [
        { absurd: true, say: 'Si deux cercles se touchaient intérieurement en deux points B et D, la droite des centres passerait par chacun d’eux.', why: 'III.11' },
        { absurd: true, say: 'La droite [BD] serait alors un diamètre de chacun des cercles, et le centre de l’un serait le centre de l’autre.', show: ['BD'], why: 'D15' },
        { say: 'Or des cercles qui se touchent intérieurement n’ont pas le même centre.', why: 'III.6' },
        { say: 'Et s’ils se touchaient extérieurement en deux points, la droite qui les joint tomberait dans chacun d’eux, donc dans l’un et hors de l’autre à la fois : c’est absurde.', why: 'III.2' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.14
  {
    id: 'III.14', book: 3, n: 14, kind: 'theorem',
    fig: fin({
      gs: 0.2,
      pts: F14,
      elems: {
        circ: Ci('EA'), AF: S('AF', 'r'), FB: S('FB', 'r'), CG: S('CG', 'b'), GD: S('GD', 'b'),
        AB: S('AB', 'r', { parts: ['AF', 'FB'] }), CD: S('CD', 'b', { parts: ['CG', 'GD'] }),
        FE: S('FE', 'k', { dash: true }), GE: S('GE', 'k', { dash: true }), EA: S('EA', 'y'), EC: S('EC', 'y'),
        qEA: Q('EA', 'y'), qEC: Q('EC', 'y'), qAF: Q('AF', 'r'), qCG: Q('CG', 'b'), qFE: Q('FE', 'k'), qGE: Q('GE', 'k'),
      },
      init: ['circ', 'AF', 'FB', 'CG', 'GD'],
      steps: [
        { say: 'Les cordes sont égales :', s: '[AB] = [CD]', why: 'HYP' },
        { say: 'Abaisse du centre les perpendiculaires sur ces cordes.', build: { tools: ['perp'], need: ['FE', 'GE'] }, why: 'I.12' },
        { say: 'Joins le centre aux extrémités.', build: { tools: ['segment'], need: ['EA', 'EC'] }, why: 'P1' },
        { s: '[AF] = [?FB:FE,EA]', why: 'III.3' },
        { say: 'Les moitiés de choses égales :', s: '[AF] = [CG]', why: 'MOIT' },
        { s: '[EA] = [?EC:FE,CG]', why: 'D15' },
        { s: '[qEA] = [qAF] + [qFE]', why: 'I.47' },
        { s: '[qEC] = [qCG] + [qGE]', why: 'I.47' },
        { s: '[qAF] + [qFE] = [qCG] + [qGE]', why: 'NC1' },
        { say: 'Retranchons les carrés égaux des moitiés :', s: '[qFE] = [?qGE:qAF,qEA]', why: 'NC3' },
        { say: 'Les cordes sont donc également éloignées du centre :', s: '[FE] = [GE]' },
        { say: 'Réciproquement, si [FE] = [GE], le même calcul donne [AF] = [CG], et les doubles sont égaux.', why: 'DBL' },
      ],
    }),
  },
  // ----------------------------------------------------------------- III.15
  {
    id: 'III.15', book: 3, n: 15, kind: 'theorem',
    fig: fin({
      gs: 0.2,
      pts: F15,
      elems: {
        circ: Ci('EA'), AE: S('AE', 'k'), ED: S('ED', 'k'), AD: S('AD', 'k', { parts: ['AE', 'ED'] }),
        BH: S('BH', 'r'), HC: S('HC', 'r'), BC: S('BC', 'r', { parts: ['BH', 'HC'] }),
        FK: S('FK', 'b'), KG: S('KG', 'b'), FG: S('FG', 'b', { parts: ['FK', 'KG'] }),
        BE: S('BE', 'y', { dash: true }), EC: S('EC', 'y', { dash: true }), FE: S('FE', 'y', { dash: true }),
        EH: S('EH', 'k', { dash: true }), EK: S('EK', 'k', { dash: true }),
        qEB: Q('BE', 'y'), qEF: Q('FE', 'y'), qBH: Q('BH', 'r'), qFK: Q('FK', 'b'), qHE: Q('EH', 'k'), qKE: Q('EK', 'k'),
      },
      init: ['circ', 'AE', 'ED', 'BH', 'HC', 'FK', 'KG'],
      steps: [
        { say: 'Le diamètre est la plus grande : joins le centre aux extrémités de [BC].', show: ['BE', 'EC'], s: '[BE] + [EC] > [BC]', why: 'I.20' },
        { s: '[BE] + [EC] = [?AD:BC,FG]', why: 'D15' },
        { s: '[AD] > [BC]', why: 'PLUS' },
        { say: 'Soit [BC] plus voisine du centre que [FG] :', show: ['EH', 'EK', 'FE'], s: '[EK] > [EH]', why: 'HYP' },
        { s: '[qEB] = [qBH] + [qHE]', why: 'I.47' },
        { s: '[qEF] = [qFK] + [qKE]', why: 'I.47' },
        { s: '[qEB] = [?qEF:qBH,qFK]', why: 'D15' },
        { say: 'Le carré [qKE] étant le plus grand,', s: '[qBH] > [qFK]', why: 'INEGR' },
        { s: '[BH] > [FK]' },
        { say: 'Et les cordes sont doubles de ces moitiés :', s: '[BC] > [FG]', why: 'III.3' },
      ],
    }),
  },
  // ----------------------------------------------------------------- III.16
  {
    id: 'III.16', book: 3, n: 16, kind: 'theorem',
    fig: {
      pts: F16,
      elems: {
        circ: Ci('DA'), BA: S('BA', 'k'), AE: S('AE', 'r'), DC: S('DC', 'k', { dash: true }),
        aDAE: A('DAE', 'y', 30), aDAC: A('DAC', 'b', 40), aDCA: A('DCA', 'b', 40),
      },
      init: ['circ', 'BA'],
      steps: [
        { say: 'À l’extrémité du diamètre, élève une perpendiculaire.', build: { tools: ['perp'], need: ['AE'] }, why: 'I.11' },
        { s: '[aDAE] = [R]', why: 'D10' },
        { absurd: true, say: 'Si elle tombait à l’intérieur, elle rencontrerait le cercle en un point C. Trace [DC] :', show: ['DC'], s: '[aDAC] = [aDCA]', why: 'I.5' },
        { absurd: true, say: 'Deux angles de ce triangle seraient droits, donc égaux à deux droits.', why: 'NC1' },
        { say: 'Or ils sont plus petits que deux droits : c’est absurde. La perpendiculaire tombe hors du cercle : elle le touche.', why: 'I.17' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.17
  {
    id: 'III.17', book: 3, n: 17, kind: 'problem',
    given: { pts: { E: [430, 340], R: [580, 340], A: [780, 160] }, circles: [{ c: 'E', p: 'R' }], hidden: ['R'] },
    par: 5,
    goal(Qy) {
      const { E: e, R: r0, A: a } = Qy.P, r = G.dist(e, r0);
      return Qy.lines.some((L) => {
        const d = G.distToLine({ ...L, t0: -Infinity, t1: Infinity }, a).d;
        if (d > 1e-6) return false;
        const t = G.distToLine(L, e);
        return Math.abs(t.d - r) < 1e-3 && G.dist(G.linePoint(L, t.t), a) > 1;
      }) ? {} : null;
    },
    hints: [
      'Joins le point au centre ; cette droite coupe le cercle.',
      'Décris, autour du même centre, le cercle qui passe par le point donné.',
      'Au point où la droite coupe le petit cercle, élève une perpendiculaire jusqu’au grand cercle ; joins ce point au centre.',
      'Cette dernière droite coupe le petit cercle au point de contact : joins-le au point donné (III.18).',
    ],
  },
  // ----------------------------------------------------------------- III.18
  {
    id: 'III.18', book: 3, n: 18, kind: 'theorem',
    fig: {
      pts: F18,
      elems: {
        circ: Ci('FC'), DC: S('DC', 'r'), CG: S('CG', 'r'), GE: S('GE', 'r'), DE: S('DE', 'r', { parts: ['DC', 'CG', 'GE'] }),
        CF: S('CF', 'b'), FB: S('FB', 'k', { dash: true }), BG: S('BG', 'k', { dash: true }), FG: S('FG', 'k', { parts: ['FB', 'BG'] }),
        aFCE: A('FCE', 'b', 30), aFGC: A('FGC', 'y', 24), aFCG: A('FCG', 'k', 40),
      },
      init: ['circ', 'DC', 'CG', 'GE'],
      steps: [
        { say: 'La droite [DE] touche le cercle en C. Joins le centre au point de contact.', build: { tools: ['segment'], need: ['CF'] }, why: 'P1' },
        { absurd: true, say: 'Si [CF] n’était pas perpendiculaire à [DE], soit [FG] la perpendiculaire :', show: ['FB', 'BG'], s: '[aFGC] = [R]', why: 'I.12' },
        { absurd: true, s: '[aFCG] < [R]', why: 'I.17' },
        { absurd: true, s: '[CF] > [FG]', why: 'I.19' },
        { absurd: true, say: 'Or [FB] = [CF] :', s: '[FB] > [FG]', why: 'PLUS' },
        { say: 'La partie serait plus grande que le tout : c’est absurde. Donc', s: '[aFCE] = [R]', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.19
  {
    id: 'III.19', book: 3, n: 19, kind: 'theorem',
    fig: {
      pts: F19,
      elems: {
        circ: Ci(['O', 'C']), DC: S('DC', 'r'), CE: S('CE', 'r'), CA: S('CA', 'b'), CF: S('CF', 'k', { dash: true }),
        aFCE: A('FCE', 'y', 46), aACE: A('ACE', 'b', 30),
      },
      init: ['circ', 'DC', 'CE'],
      steps: [
        { say: 'La droite touche le cercle en C. Élève au point de contact une perpendiculaire à la tangente.', build: { tools: ['perp'], need: ['CA'] }, why: 'I.11' },
        { s: '[aACE] = [R]', why: 'D10' },
        { absurd: true, say: 'Si le centre n’était pas sur [CA], soit F ce centre ; trace [CF] :', show: ['CF'], s: '[aFCE] = [R]', why: 'III.18' },
        { absurd: true, s: '[aFCE] = [aACE]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde. Le centre est sur [CA].', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.20
  {
    id: 'III.20', book: 3, n: 20, kind: 'theorem',
    fig: {
      pts: { E: O, A: K(110), B: K(220), C: K(320), F: K(290) },
      elems: {
        circ: Ci('EA'), AB: S('AB', 'r'), AC: S('AC', 'b'), EB: S('EB', 'k'), EC: S('EC', 'k'), AE: S('AE', 'y'), EF: S('EF', 'y', { dash: true }),
        aBAE: A('BAE', 'r', 44), aEAC: A('EAC', 'b', 44), aEBA: A('EBA', 'r', 34), aBEF: A('BEF', 'r', 26), aFEC: A('FEC', 'b', 26),
        aBAC: A('BAC', 'k', 44, { parts: ['aBAE', 'aEAC'] }), aBEC: A('BEC', 'k', 26, { parts: ['aBEF', 'aFEC'] }),
      },
      init: ['circ', 'AB', 'AC', 'EB', 'EC'],
      steps: [
        { say: 'L’angle au centre et l’angle à la circonférence s’appuient sur le même arc. Joins A au centre, et prolonge.', show: ['AE', 'EF'], why: 'P2' },
        { s: '[AE] = [?EB:AB,AC]', why: 'D15' },
        { s: '[aBAE] = [?aEBA:aBEF,aEAC]', why: 'I.5' },
        { say: 'L’angle extérieur :', s: '[aBEF] = [aBAE] + [aEBA]', why: 'I.32' },
        { s: '[aBEF] = 2 × [aBAE]', why: 'NC1' },
        { say: 'De même, de l’autre côté :', s: '[aFEC] = 2 × [aEAC]', why: 'I.32' },
        { s: '[aBEC] = 2 × [?aBAC:aBAE,aEAC]', why: 'NC2' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.21
  {
    id: 'III.21', book: 3, n: 21, kind: 'theorem',
    fig: {
      pts: { F: O, B: K(200), D: K(340), A: K(80), E: K(130) },
      elems: {
        circ: Ci('FB'), AB: S('AB', 'r'), AD: S('AD', 'r'), EB: S('EB', 'b'), ED: S('ED', 'b'), BF: S('BF', 'k', { dash: true }), DF: S('DF', 'k', { dash: true }),
        aBAD: A('BAD', 'r', 36), aBED: A('BED', 'b', 36), aBFD: A('BFD', 'y', 30), aABD: A('ABD', 'k', 30),
      },
      init: ['circ', 'AB', 'AD', 'EB', 'ED'],
      steps: [
        { say: 'Deux angles sont dans le même segment. Joins le centre aux extrémités de la base.', build: { tools: ['segment'], need: ['BF', 'DF'] }, why: 'P1' },
        { s: '[aBFD] = 2 × [?aBAD:aABD]', why: 'III.20' },
        { s: '[aBFD] = 2 × [aBED]', why: 'III.20' },
        { s: '[aBAD] = [aBED]', why: 'MOIT' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.22
  {
    id: 'III.22', book: 3, n: 22, kind: 'theorem',
    fig: {
      pts: { O, A: K(150), B: K(220), C: K(320), D: K(60) },
      elems: {
        circ: Ci(['O', 'A']), AB: S('AB', 'r'), BC: S('BC', 'b'), CD: S('CD', 'y'), DA: S('DA', 'k'),
        AC: S('AC', 'k', { dash: true }), BD: S('BD', 'k', { dash: true }),
        aABC: A('ABC', 'r', 34), aBAC: A('BAC', 'b', 38), aBCA: A('BCA', 'y', 38), aBDC: A('BDC', 'b', 30), aADB: A('ADB', 'y', 30),
        aADC: A('ADC', 'k', 30, { parts: ['aADB', 'aBDC'] }),
      },
      init: ['circ', 'AB', 'BC', 'CD', 'DA'],
      steps: [
        { say: 'Le quadrilatère est inscrit dans le cercle. Trace ses diagonales.', build: { tools: ['segment'], need: ['AC', 'BD'] }, why: 'P1' },
        { s: '[aABC] + [aBAC] + [aBCA] = [2R]', why: 'I.32' },
        { say: 'Dans le même segment :', s: '[aBAC] = [?aBDC:aADB,aABC]', why: 'III.21' },
        { s: '[aBCA] = [?aADB:aBDC,aABC]', why: 'III.21' },
        { s: '[aBAC] + [aBCA] = [aADC]', why: 'NC2' },
        { s: '[aABC] + [aADC] = [2R]', why: 'NC1' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.23
  {
    id: 'III.23', book: 3, n: 23, kind: 'theorem',
    fig: {
      pts: F23,
      elems: {
        AB: S('AB', 'k'), arc1: Ar(['M1', 'B', 'A'], 'r'), arc2: Ar(['M2', 'B', 'A'], 'b'),
        AC: S('AC', 'k', { dash: true }), CD: S('CD', 'k', { dash: true }), CB: S('CB', 'r'), DB: S('DB', 'b'),
        aACB: A('ACB', 'r', 28), aADB: A('ADB', 'b', 28),
      },
      init: ['AB', 'arc1', 'arc2'],
      steps: [
        { absurd: true, say: 'Supposons deux segments semblables et inégaux sur [AB], du même côté. Mène une droite qui les coupe, et joins-la à l’autre extrémité.', show: ['AC', 'CD', 'CB', 'DB'], s: '[aACB] = [aADB]', why: 'IIID11' },
        { say: 'Or l’angle extérieur du triangle est plus grand :', s: '[aACB] > [aADB]', why: 'I.16' },
        { say: 'Ce qui est impossible : les segments ne peuvent être à la fois semblables et inégaux.' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.24
  {
    id: 'III.24', book: 3, n: 24, kind: 'theorem',
    fig: (() => {
      const A1 = P(120, 430), B1 = P(380, 430), M1 = P(250, 500);
      const A2 = P(520, 430), B2 = P(780, 430), M2 = P(650, 500);
      return {
        pts: { A: A1, B: B1, M: M1, C: A2, D: B2, N: M2 },
        elems: {
          AB: S('AB', 'r'), CD: S('CD', 'r'), arc1: Ar(['M', 'B', 'A'], 'b'), arc2: Ar(['N', 'D', 'C'], 'b'),
        },
        init: ['AB', 'CD', 'arc1', 'arc2'],
        steps: [
          { say: 'Deux segments semblables sont sur des droites égales :', s: '[AB] = [CD]', why: 'HYP' },
          { say: 'Applique le premier sur le second : [AB] tombe sur [CD], puisqu’elles sont égales.',
            anim: { move: ['AB', 'arc1'], map: [['A', 'C'], ['B', 'D']] }, why: 'NC4' },
          { say: 'Le segment tombe sur le segment : sinon, il y aurait deux segments semblables et inégaux sur la même droite.', why: 'III.23' },
          { s: '[arc1] = [?arc2:AB]', why: 'NC4' },
        ],
      };
    })(),
  },
  // ----------------------------------------------------------------- III.25
  {
    id: 'III.25', book: 3, n: 25, kind: 'problem',
    given: { pts: { A: [230, 420], B: [400, 230], C: [690, 380] }, lines: [{ p: 'A', q: 'C', c: 'k' }] },
    par: 7,
    goal(Qy) {
      const { A: a, B: b, C: c } = Qy.P;
      return Qy.circles.some((g) => [a, b, c].every((p) => Math.abs(G.dist(p, g.c) - g.r) < 1e-3)) ? {} : null;
    },
    hints: [
      'Le segment de cercle passe par les trois points donnés : son centre est également éloigné des trois.',
      'Joins deux de ces points, partage la droite en deux et élève-y une perpendiculaire (III.1). Fais de même pour deux autres.',
      'Les deux perpendiculaires se coupent au centre : décris le cercle.',
    ],
  },
  // ----------------------------------------------------------------- III.26
  {
    id: 'III.26', book: 3, n: 26, kind: 'theorem',
    fig: {
      pts: F26,
      elems: {
        c1: Ci(['G', 'B']), c2: Ci(['H', 'E']),
        AB: S('AB', 'k'), AC: S('AC', 'k'), DE: S('DE', 'k'), DF: S('DF', 'k'),
        GB: S('GB', 'y', { dash: true }), GC: S('GC', 'y', { dash: true }), HE: S('HE', 'y', { dash: true }), HF: S('HF', 'y', { dash: true }),
        BC: S('BC', 'r', { dash: true }), EF: S('EF', 'r', { dash: true }),
        arcBC: Ar(['G', 'B', 'C'], 'b'), arcEF: Ar(['H', 'E', 'F'], 'b'), arcCB: Ar(['G', 'C', 'B'], 'y'), arcFE: Ar(['H', 'F', 'E'], 'y'),
        aBAC: A('BAC', 'r', 30), aEDF: A('EDF', 'r', 30), aBGC: A('BGC', 'b', 26), aEHF: A('EHF', 'b', 26),
      },
      init: ['c1', 'c2', 'AB', 'AC', 'DE', 'DF', 'arcBC', 'arcEF'],
      steps: [
        { say: 'Dans deux cercles égaux, les angles à la circonférence sont égaux :', s: '[aBAC] = [aEDF]', why: 'HYP' },
        { say: 'Joins les centres aux extrémités des arcs.', show: ['GB', 'GC', 'HE', 'HF'], s: '[aBGC] = [aEHF]', why: 'III.20' },
        { say: 'Trace les cordes.', build: { tools: ['segment'], need: ['BC', 'EF'] }, why: 'P1' },
        { say: 'Les rayons des cercles égaux sont égaux, et les angles au centre aussi :', s: '[BC] = [?EF:GB,AB]', why: 'I.4' },
        { say: 'Les segments sur ces cordes reçoivent des angles égaux : ils sont semblables, et sur des droites égales :', show: ['arcCB', 'arcFE'], s: '[arcCB] = [?arcFE:arcEF,arcBC]', why: 'III.24' },
        { say: 'Retranchons-les des cercles égaux :', s: '[arcBC] = [arcEF]', why: 'NC3' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.27
  {
    id: 'III.27', book: 3, n: 27, kind: 'theorem',
    fig: {
      pts: F26,
      elems: {
        c1: Ci(['G', 'B']), c2: Ci(['H', 'E']),
        AB: S('AB', 'k'), AC: S('AC', 'k'), DE: S('DE', 'k'), DF: S('DF', 'k'),
        GB: S('GB', 'y'), GC: S('GC', 'y'), HE: S('HE', 'y'), HF: S('HF', 'y'), GK: S('GK', 'k', { dash: true }),
        arcBC: Ar(['G', 'B', 'C'], 'b'), arcEF: Ar(['H', 'E', 'F'], 'b'), arcBK: Ar(['G', 'B', 'K'], 'r'),
        aBAC: A('BAC', 'r', 30), aEDF: A('EDF', 'r', 30), aBGC: A('BGC', 'b', 26), aEHF: A('EHF', 'b', 26), aBGK: A('BGK', 'r', 40),
      },
      init: ['c1', 'c2', 'AB', 'AC', 'DE', 'DF', 'GB', 'GC', 'HE', 'HF', 'arcBC', 'arcEF'],
      steps: [
        { say: 'Dans deux cercles égaux, les arcs sont égaux :', s: '[arcBC] = [arcEF]', why: 'HYP' },
        { absurd: true, say: 'Si [aBGC] n’était pas égal à [aEHF], construis sur [GB] un angle égal à [aEHF] :', show: ['GK'], s: '[aBGK] = [aEHF]', why: 'I.23' },
        { absurd: true, s: '[arcBK] = [arcEF]', why: 'III.26' },
        { absurd: true, s: '[arcBK] = [arcBC]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde. Donc', s: '[aBGC] = [aEHF]', why: 'NC5' },
        { say: 'et les angles à la circonférence, moitiés de ceux-là :', s: '[aBAC] = [?aEDF:aBGC]', why: 'MOIT' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.28
  {
    id: 'III.28', book: 3, n: 28, kind: 'theorem',
    fig: {
      pts: F26,
      elems: {
        c1: Ci(['G', 'B']), c2: Ci(['H', 'E']), BC: S('BC', 'r'), EF: S('EF', 'r'),
        BG: S('BG', 'y', { dash: true }), CG: S('CG', 'y', { dash: true }), EH: S('EH', 'y', { dash: true }), FH: S('FH', 'y', { dash: true }),
        arcBC: Ar(['G', 'B', 'C'], 'b'), arcEF: Ar(['H', 'E', 'F'], 'b'), arcCB: Ar(['G', 'C', 'B'], 'k'), arcFE: Ar(['H', 'F', 'E'], 'k'),
        aBGC: A('BGC', 'b', 26), aEHF: A('EHF', 'b', 26),
      },
      init: ['c1', 'c2', 'BC', 'EF'],
      steps: [
        { say: 'Dans deux cercles égaux, les cordes sont égales :', s: '[BC] = [EF]', why: 'HYP' },
        { say: 'Joins les centres aux extrémités des cordes.', build: { tools: ['segment'], need: ['BG', 'CG', 'EH', 'FH'] }, why: 'P1' },
        { s: '[BG] = [?EH:BC]', why: 'IIID1' },
        { s: '[aBGC] = [aEHF]', why: 'I.8' },
        { show: ['arcBC', 'arcEF'], s: '[arcBC] = [?arcEF:arcFE]', why: 'III.26' },
        { say: 'Retranchons-les des cercles égaux :', show: ['arcCB', 'arcFE'], s: '[arcCB] = [arcFE]', why: 'NC3' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.29
  {
    id: 'III.29', book: 3, n: 29, kind: 'theorem',
    fig: {
      pts: F26,
      elems: {
        c1: Ci(['G', 'B']), c2: Ci(['H', 'E']), BC: S('BC', 'r', { dash: true }), EF: S('EF', 'r', { dash: true }),
        BG: S('BG', 'y'), CG: S('CG', 'y'), EH: S('EH', 'y'), FH: S('FH', 'y'),
        arcBC: Ar(['G', 'B', 'C'], 'b'), arcEF: Ar(['H', 'E', 'F'], 'b'),
        aBGC: A('BGC', 'b', 26), aEHF: A('EHF', 'b', 26),
      },
      init: ['c1', 'c2', 'arcBC', 'arcEF'],
      steps: [
        { say: 'Dans deux cercles égaux, les arcs sont égaux :', s: '[arcBC] = [arcEF]', why: 'HYP' },
        { say: 'Joins les centres aux extrémités des arcs.', show: ['BG', 'CG', 'EH', 'FH'], s: '[aBGC] = [aEHF]', why: 'III.27' },
        { say: 'Trace les cordes.', build: { tools: ['segment'], need: ['BC', 'EF'] }, why: 'P1' },
        { say: 'Deux côtés égaux comprenant des angles égaux :', s: '[BC] = [?EF:BG]', why: 'I.4' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.30
  {
    id: 'III.30', book: 3, n: 30, kind: 'problem',
    given: { pts: { O: [450, 380], A: [270, 380] }, circles: [{ c: 'O', p: 'A' }], hidden: ['O'], on: { B: ['cO', -0.6] } },
    par: 3,
    goal(Qy) {
      const { O: o, A: a, B: b } = Qy.P, r = G.dist(o, a);
      const side = (p) => Math.sign(G.cross(G.sub(b, a), G.sub(p, a)));
      return Qy.pts.some((p) => Math.abs(G.dist(p, o) - r) < 1e-3 && Math.abs(G.dist(p, a) - G.dist(p, b)) < 1e-3 &&
        side(p) !== side(o)) ? {} : null;
    },
    hints: [
      'L’arc à couper est le plus petit des deux arcs compris entre les deux points donnés.',
      'Joins les deux points, et partage cette droite en deux (Milieu).',
      'Élève au milieu une perpendiculaire : elle coupe le petit arc en son milieu (III.28).',
    ],
  },
  // ----------------------------------------------------------------- III.31
  {
    id: 'III.31', book: 3, n: 31, kind: 'theorem',
    fig: {
      pts: { E: O, B: K(180), C: K(0), A: K(110), D: K(60) },
      elems: {
        circ: Ci('EB'), BE: S('BE', 'k'), EC: S('EC', 'k'), AB: S('AB', 'r'), AC: S('AC', 'b'), AE: S('AE', 'y', { dash: true }),
        AD: S('AD', 'k', { dash: true }), DC: S('DC', 'k', { dash: true }),
        aABC: A('ABC', 'r', 36), aACB: A('ACB', 'b', 36), aBAE: A('BAE', 'r', 30), aEAC: A('EAC', 'b', 30),
        aBAC: A('BAC', 'y', 30, { parts: ['aBAE', 'aEAC'] }), aADC: A('ADC', 'k', 22),
      },
      init: ['circ', 'BE', 'EC', 'AB', 'AC'],
      steps: [
        { say: 'L’angle [aBAC] est dans le demi-cercle. Joins son sommet au centre.', build: { tools: ['segment'], need: ['AE'] }, why: 'P1' },
        { s: '[aABC] = [?aBAE:aEAC,aACB]', why: 'I.5' },
        { s: '[aACB] = [aEAC]', why: 'I.5' },
        { s: '[aBAC] = [aABC] + [aACB]', why: 'NC2' },
        { s: '[aBAC] + [aABC] + [aACB] = [2R]', why: 'I.32' },
        { say: 'L’angle est la moitié de deux droits :', s: '[aBAC] = [R]', why: 'MOIT' },
        { say: 'Dans le plus grand segment, l’angle est plus petit qu’un droit :', s: '[aABC] < [R]', why: 'I.17' },
        { say: 'Dans le plus petit segment : le quadrilatère inscrit donne', show: ['AD', 'DC'], s: '[aADC] + [aABC] = [2R]', why: 'III.22' },
        { s: '[aADC] > [R]', why: 'INEGR' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.32
  {
    id: 'III.32', book: 3, n: 32, kind: 'theorem',
    fig: {
      pts: { O, B: K(270), E: P(200, 520), F: P(700, 520), A: K(90), D: K(20), C: K(330) },
      elems: {
        circ: Ci(['O', 'B']), EB: S('EB', 'k'), BF: S('BF', 'k'), BD: S('BD', 'r'), BA: S('BA', 'k', { dash: true }),
        AD: S('AD', 'b', { dash: true }), DC: S('DC', 'y', { dash: true }), CB: S('CB', 'y', { dash: true }),
        aDBF: A('DBF', 'r', 40), aBAD: A('BAD', 'r', 34), aADB: A('ADB', 'k', 22), aABD: A('ABD', 'b', 50),
        aABF: A('ABF', 'k', 24, { parts: ['aABD', 'aDBF'] }), aDBE: A('DBE', 'y', 30), aBCD: A('BCD', 'y', 26),
      },
      init: ['circ', 'EB', 'BF', 'BD'],
      steps: [
        { say: 'La droite touche le cercle en B. Élève au point de contact une perpendiculaire : elle passe par le centre.', build: { tools: ['perp'], need: ['BA'] }, why: 'III.19' },
        { say: 'Trace [AD].', build: { tools: ['segment'], need: ['AD'] }, why: 'P1' },
        { s: '[aADB] = [R]', why: 'III.31' },
        { s: '[aBAD] + [aABD] = [R]', why: 'I.32' },
        { s: '[aABF] = [R]', why: 'D10' },
        { s: '[aABD] + [aDBF] = [?aABF:aADB]', why: 'TOUT' },
        { say: 'Retranchons [aABD] :', s: '[aDBF] = [?aBAD:aABD,aADB]', why: 'NC3' },
        { say: 'Pour l’autre angle, prends un point C sur l’autre arc :', show: ['DC', 'CB'], s: '[aBCD] + [aBAD] = [2R]', why: 'III.22' },
        { s: '[aDBE] + [aDBF] = [2R]', why: 'I.13' },
        { s: '[aDBE] = [?aBCD:aBAD,aDBF]', why: 'NC3' },
      ],
    },
  },
  // ----------------------------------------------------------------- III.33
  {
    id: 'III.33', book: 3, n: 33, kind: 'problem',
    given: {
      pts: { A: [280, 470], B: [580, 470], V: [660, 200], S1: [850, 200], S2: [770, 100] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'V', q: 'S1', c: 'k' }, { p: 'V', q: 'S2', c: 'k' }],
      angles: [['S1', 'V', 'S2', 'y', 40]],
    },
    par: 5,
    goal(Qy) {
      const { A: a, B: b, V: v, S1: s1, S2: s2 } = Qy.P;
      const th = G.angleAt(s1, v, s2), ab = G.dist(a, b);
      return Qy.circles.some((g) => Math.abs(G.dist(a, g.c) - g.r) < 1e-3 && Math.abs(G.dist(b, g.c) - g.r) < 1e-3 &&
        Math.abs(ab / (2 * g.r) - Math.sin(th)) < 1e-4) ? {} : null;
    },
    hints: [
      'À une extrémité de la droite, fais avec elle un angle égal à l’angle donné (Report d’angle) : ce sera la tangente (III.32).',
      'Élève sur cette tangente, au même point, une perpendiculaire : le centre y sera (III.19).',
      'Élève au milieu de la droite donnée une perpendiculaire : le centre y sera aussi. Décris le cercle.',
    ],
  },
  // ----------------------------------------------------------------- III.34
  {
    id: 'III.34', book: 3, n: 34, kind: 'problem',
    given: {
      pts: { O: [360, 340], R: [560, 340], V: [660, 560], S1: [890, 560], S2: [760, 450] },
      circles: [{ c: 'O', p: 'R' }], hidden: ['R'],
      lines: [{ p: 'V', q: 'S1', c: 'k' }, { p: 'V', q: 'S2', c: 'k' }],
      angles: [['S1', 'V', 'S2', 'y', 40]],
    },
    par: 4,
    goal(Qy) {
      const { O: o, R: r0, V: v, S1: s1, S2: s2 } = Qy.P, r = G.dist(o, r0), th = G.angleAt(s1, v, s2);
      const onC = Qy.pts.filter((p) => Math.abs(G.dist(p, o) - r) < 1e-3);
      for (const p of onC) for (const q of onC) {
        if (G.dist(p, q) < 1 || !Qy.covers(p, q)) continue;
        if (Math.abs(G.dist(p, q) / (2 * r) - Math.sin(th)) < 1e-4) return {};
      }
      return null;
    },
    hints: [
      'Prends un point du cercle, et mène-y la tangente (outil Tangente, ou perpendiculaire au rayon).',
      'Au point de contact, fais avec la tangente un angle égal à l’angle donné (Report d’angle) ; la droite coupe le cercle.',
      'La corde ainsi menée retranche le segment cherché (III.32). Marque le point où elle coupe le cercle.',
    ],
  },
  // ----------------------------------------------------------------- III.35
  {
    id: 'III.35', book: 3, n: 35, kind: 'theorem',
    fig: fin({
      gs: 0.18,
      pts: F35,
      elems: {
        circ: Ci('FA'), AE: S('AE', 'r'), EC: S('EC', 'b'), BE: S('BE', 'y'), ED: S('ED', 'k'),
        AC: S('AC', 'k', { parts: ['AE', 'EC'] }), BD: S('BD', 'k', { parts: ['BE', 'ED'] }),
        FG: S('FG', 'k', { dash: true }), FE: S('FE', 'y', { dash: true }), FC: S('FC', 'b', { dash: true }), FB: S('FB', 'r', { dash: true }),
        AG: S('AG', 'k'), GC: S('GC', 'b'), GE: S('GE', 'r'),
        rAEC: Rc('AE', 'EC'), rBED: Rc('BE', 'ED'),
        qGE: Q('GE', 'r'), qGC: Q('GC', 'b'), qGF: Q('FG', 'k'), qFE: Q('FE', 'y'), qFC: Q('FC', 'b'), qFB: Q('FB', 'r'),
      },
      init: ['circ', 'AE', 'EC', 'BE', 'ED'],
      steps: [
        { say: 'Deux cordes se coupent en E. Du centre F, abaisse la perpendiculaire sur l’une, et joins F au point de section et à ses extrémités.', show: ['FG', 'FE', 'FC', 'FB'], why: 'I.12' },
        { s: '[AG] = [GC]', why: 'III.3' },
        { say: '[AC] est coupée en parties égales en G, et inégales en E :', s: '[rAEC] + [qGE] = [qGC]', why: 'II.5' },
        { say: 'Ajoutons [qGF] :', s: '[rAEC] + [qGE] + [qGF] = [qGC] + [qGF]', why: 'NC2' },
        { s: '[qFE] = [qGE] + [qGF]', why: 'I.47' },
        { s: '[qFC] = [qGC] + [qGF]', why: 'I.47' },
        { s: '[rAEC] + [qFE] = [qFC]', why: 'NC1' },
        { say: 'De même, pour l’autre corde :', s: '[rBED] + [qFE] = [qFB]', why: 'II.5' },
        { s: '[qFC] = [?qFB:qFE,qGC]', why: 'D15' },
        { say: 'Retranchons [qFE] :', s: '[rAEC] = [?rBED:qFE,qGC]', why: 'NC3' },
      ],
    }),
  },
  // ----------------------------------------------------------------- III.36
  {
    id: 'III.36', book: 3, n: 36, kind: 'theorem',
    fig: fin({
      gs: 0.17,
      pts: F36,
      elems: {
        circ: Ci(['E', 'R']), DB: S('DB', 'r'), DC: S('DC', 'b'), CF: S('CF', 'y'), FA: S('FA', 'y'),
        CA: S('CA', 'y', { parts: ['CF', 'FA'] }), DA: S('DA', 'k', { parts: ['DC', 'CF', 'FA'] }), DF: S('DF', 'k', { parts: ['DC', 'CF'] }),
        EF: S('EF', 'k', { dash: true }), EC: S('EC', 'k', { dash: true }), EB: S('EB', 'k', { dash: true }), ED: S('ED', 'k', { dash: true }),
        aEBD: A('EBD', 'k', 22),
        rADC: Rc('DA', 'DC'), qFC: Q('CF', 'y'), qFD: Q('DF', 'k'), qFE: Q('EF', 'k'), qEC: Q('EC', 'k'), qED: Q('ED', 'k'),
        qEB: Q('EB', 'k'), qDB: Q('DB', 'r'),
      },
      init: ['circ', 'DB', 'DC', 'CF', 'FA'],
      steps: [
        { say: 'De D, [DB] touche le cercle et [DA] le coupe. Du centre E, abaisse la perpendiculaire sur la sécante, et joins E à C, à B et à D.', show: ['EF', 'EC', 'EB', 'ED'], why: 'I.12' },
        { s: '[CF] = [?FA:DC,EF]', why: 'III.3' },
        { say: '[CA] est coupée en deux en F, et on lui ajoute [DC] :', s: '[rADC] + [qFC] = [qFD]', why: 'II.6' },
        { say: 'Ajoutons [qFE] :', s: '[rADC] + [qFC] + [qFE] = [qFD] + [qFE]', why: 'NC2' },
        { say: 'Les angles en F sont droits :', s: '[rADC] + [qEC] = [qED]', why: 'I.47' },
        { s: '[aEBD] = [R]', why: 'III.18' },
        { s: '[qED] = [qEB] + [?qDB:qEC,qFE]', why: 'I.47' },
        { s: '[qEC] = [qEB]', why: 'D15' },
        { say: 'Retranchons-les :', s: '[rADC] = [?qDB:qEB,qFC]', why: 'NC3' },
      ],
    }),
  },
  // ----------------------------------------------------------------- III.37
  {
    id: 'III.37', book: 3, n: 37, kind: 'theorem',
    fig: fin({
      gs: 0.17,
      pts: { ...F36, E: F36.B2, F: F36.E },
      elems: {
        circ: Ci(['F', 'R']), DB: S('DB', 'r'), DC: S('DC', 'b'), CA: S('CA', 'y'), DA: S('DA', 'k', { parts: ['DC', 'CA'] }),
        DE: S('DE', 'b', { dash: true }), FB: S('FB', 'k', { dash: true }), FE: S('FE', 'k', { dash: true }), FD: S('FD', 'k', { dash: true }),
        aFBD: A('FBD', 'r', 22), aFED: A('FED', 'b', 22),
        rADC: Rc('DA', 'DC'), qDB: Q('DB', 'r'), qDE: Q('DE', 'b'),
      },
      init: ['circ', 'DB', 'DC', 'CA'],
      steps: [
        { say: 'Le rectangle sous la sécante entière et sa partie extérieure égale le carré de [DB] :', s: '[rADC] = [qDB]', why: 'HYP' },
        { say: 'Mène de D la tangente [DE].', show: ['DE'], why: 'III.17' },
        { s: '[rADC] = [qDE]', why: 'III.36' },
        { s: '[qDB] = [qDE]', why: 'NC1' },
        { s: '[DB] = [?DE:DC,CA]' },
        { say: 'Joins le centre à B, à E et à D.', show: ['FB', 'FE', 'FD'], s: '[FB] = [FE]', why: 'D15' },
        { s: '[aFBD] = [aFED]', why: 'I.8' },
        { s: '[aFED] = [R]', why: 'III.18' },
        { s: '[aFBD] = [R]', why: 'NC1' },
        { say: '[DB] est perpendiculaire au rayon à son extrémité : elle touche le cercle.', why: 'III.16' },
      ],
    }),
  },
];
