// Livre VI : les figures semblables. Les rapports du Livre V s'appliquent
// aux droites et aux aires des figures ; Py(sommets) est un polygone dont
// l'aire est la grandeur (un triangle, un parallélogramme).
import * as G from '../geom.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const A = (p, c, r = 30, o = {}) => ({ t: 'ang', p: [...p], c, r, ...o });
const Py = (p, c) => ({ t: 'poly', p: [...p], c });
const Rc = (a, b, c) => ({ t: 'rect', of: [a, b], c });
const Q = (of, c) => ({ t: 'sq', of, c });
const P = (x, y) => ({ x, y });
const rad = (d) => (d * Math.PI) / 180;
const dir = (d) => P(Math.cos(rad(d)), -Math.sin(rad(d)));
const along = (a, u, l) => G.add(a, G.mul(u, l));
/** Symétrique de p par rapport à la droite (a, b). */
function reflect(p, a, b) {
  const u = G.norm(G.sub(b, a)), t = G.dot(G.sub(p, a), u);
  const f = G.add(a, G.mul(u, t));
  return G.sub(G.mul(f, 2), p);
}
/** Pied de la perpendiculaire menée de p sur la droite (a, b). */
function foot(p, a, b) {
  const u = G.norm(G.sub(b, a));
  return G.add(a, G.mul(u, G.dot(G.sub(p, a), u)));
}

function fin(fig) {
  for (const e of Object.values(fig.elems)) {
    if (e.t === 'sq') e.p = [...fig.elems[e.of].p];
    if (e.t === 'rect') e.p = [...fig.elems[e.of[0]].p, ...fig.elems[e.of[1]].p];
  }
  return fig;
}

// --------------------------------------------------- outils des problèmes --
const TOL = 1e-3;
/** Deux points marqués, joints par une droite tracée, à la distance voulue. */
function markedLength(Qy, len) {
  for (let i = 0; i < Qy.pts.length; i++) {
    for (let j = i + 1; j < Qy.pts.length; j++) {
      const p = Qy.pts[i], q = Qy.pts[j];
      if (Math.abs(G.dist(p, q) - len) < TOL * Math.max(1, len) && Qy.covers(p, q)) return { X: p, Y: q };
    }
  }
  return null;
}
/** Un point marqué de la droite AB, à la fraction t de A vers B. */
const markedAt = (Qy, a, b, t) => Qy.findPoint(G.lerp(a, b, t));

// Formes données (pas de cas particulier : côtés et angles quelconques).
const tri = (a, b, c) => [{ p: a, q: b, c: 'k' }, { p: b, q: c, c: 'k' }, { p: c, q: a, c: 'k' }];

// ------------------------------------------------------------------ figures --
// VI.1 — trois fois la base de gauche, deux fois celle de droite.
const F1 = { H: P(30, 470), G: P(140, 470), B: P(250, 470), C: P(360, 470), D: P(510, 470), L: P(660, 470), A: P(330, 150) };

// VI.2 — DE parallèle à BC, aux deux cinquièmes depuis A.
const F2 = (() => {
  const p = { A: P(300, 120), B: P(120, 480), C: P(640, 480) };
  p.D = G.lerp(p.A, p.B, 0.4); p.E = G.lerp(p.A, p.C, 0.4);
  return p;
})();

// VI.3 — la bissectrice AD, et CE parallèle à AD.
const F3 = (() => {
  const p = { B: P(60, 560), A: P(380, 380), C: P(760, 560) };
  const ab = G.dist(p.A, p.B), ac = G.dist(p.A, p.C);
  p.D = G.lerp(p.B, p.C, ab / (ab + ac));
  p.E = along(p.A, G.norm(G.sub(p.A, p.B)), ac);
  return p;
})();

// VI.4 — deux triangles équiangles, bases en ligne droite (rapport 3/4).
const F4 = (() => {
  const p = { B: P(100, 470), C: P(380, 470), A: P(180, 240) }, k = 0.75;
  p.D = G.add(p.C, G.mul(G.sub(p.A, p.B), k));
  p.E = G.add(p.C, G.mul(G.sub(p.C, p.B), k));
  p.F = G.add(p.B, G.mul(G.sub(p.A, p.B), G.dist(p.B, p.E) / G.dist(p.B, p.C)));
  return p;
})();

// VI.5 — côtés proportionnels (rapport 4/5) ; G, symétrique de D par rapport à EF.
const F5 = (() => {
  const p = { A: P(140, 190), B: P(90, 430), C: P(370, 430) }, k = 0.8;
  p.E = P(520, 400);
  p.F = G.add(p.E, G.mul(G.sub(p.C, p.B), k));
  p.D = G.add(p.E, G.mul(G.sub(p.A, p.B), k));
  p.G = reflect(p.D, p.E, p.F);
  return p;
})();

// VI.6 — un angle égal, côtés autour proportionnels (rapport 7/10).
const F6 = (() => {
  const p = { A: P(150, 180), B: P(80, 450), C: P(380, 420) }, k = 0.7;
  p.D = P(560, 200);
  p.E = G.add(p.D, G.mul(G.sub(p.B, p.A), k));
  p.F = G.add(p.D, G.mul(G.sub(p.C, p.A), k));
  p.G = reflect(p.E, p.D, p.F);
  return p;
})();

// VI.8 — triangle rectangle en A, AD perpendiculaire à la base.
const F8 = (() => {
  const p = { B: P(120, 450), C: P(760, 450) };
  p.A = along(P(440, 450), dir(125), 320);
  p.D = foot(p.A, p.B, p.C);
  return p;
})();

// VI.14 — parallélogrammes égaux et équiangles (240 × 150 = 160 × 225).
const F14 = (() => {
  const w = dir(70), B = P(450, 330);
  const p = { B, D: along(B, P(-1, 0), 240), E: along(B, P(1, 0), 160) };
  p.F = along(B, w, 150); p.A = along(p.D, w, 150);
  p.G = along(B, w, -225); p.C = along(p.E, w, -225);
  p.H = along(p.E, w, 150);
  return p;
})();

// VI.15 — triangles égaux opposés par le sommet A (220 × 170 = 150 × AE).
const F15 = (() => {
  const w = dir(125), A0 = P(450, 330);
  return { A: A0, C: along(A0, P(-1, 0), 220), D: along(A0, P(1, 0), 150), B: along(A0, w, 170), E: along(A0, w, -(220 * 170) / 150) };
})();

// VI.16 — AB : CD = KL : MN (240 : 160 = 180 : 120), et les rectangles.
const F16 = {
  A: P(60, 110), B: P(300, 110), G: P(60, 230), U: P(300, 230),
  C: P(420, 110), D: P(580, 110), H: P(420, 290), V: P(580, 290),
  K: P(60, 520), L: P(240, 520), M: P(420, 520), N: P(540, 520),
};

// VI.17 — AB : CD = CD : EF (300 : 240 = 240 : 192).
const F17 = { A: P(80, 150), B: P(380, 150), C: P(80, 300), D: P(320, 300), E: P(80, 450), F: P(272, 450), G: P(500, 300), H: P(740, 300) };

// VI.19 — triangles semblables (rapport 7/10) ; BG troisième proportionnelle.
const F19 = (() => {
  const p = { B: P(80, 470), C: P(380, 470), A: P(150, 230) }, k = 0.7;
  p.E = P(500, 470);
  p.F = G.add(p.E, G.mul(G.sub(p.C, p.B), k));
  p.D = G.add(p.E, G.mul(G.sub(p.A, p.B), k));
  const bc = G.dist(p.B, p.C), ef = G.dist(p.E, p.F);
  p.G = along(p.B, P(1, 0), (ef * ef) / bc);
  return p;
})();

// VI.31 — triangle rectangle en A ; sur chaque côté, un triangle semblable, au dehors.
const F31 = (() => {
  const p = { B: P(180, 380), C: P(640, 380) };
  p.A = along(P(410, 380), dir(118), 230);
  p.D = foot(p.A, p.B, p.C);
  // Le même triangle (sommet à 0,35 de la base, hauteur 0,32 de la base), décrit au dehors.
  const apex = (a, b, away) => {
    const v = G.sub(b, a), n = G.rot90(v);
    const q = G.add(G.add(a, G.mul(v, 0.35)), G.mul(n, 0.32));
    const q2 = G.add(G.add(a, G.mul(v, 0.35)), G.mul(n, -0.32));
    return G.dist(q, away) > G.dist(q2, away) ? q : q2;
  };
  p.X = apex(p.B, p.C, p.A); p.Y = apex(p.B, p.A, p.C); p.Z = apex(p.A, p.C, p.B);
  return p;
})();

// --------------------------------------------------------- problèmes : données --
const QUAD = { C: [90, 430], D: [330, 460], E: [380, 290], F: [130, 210] };

export const BOOK6 = [
  // ------------------------------------------------------------------ VI.1
  {
    id: 'VI.1', book: 6, n: 1, kind: 'theorem',
    fig: {
      pts: F1,
      elems: {
        HG: S('HG', 'y'), GB: S('GB', 'y'), BC: S('BC', 'y'), CD: S('CD', 'b'), DL: S('DL', 'b'),
        HC: S('HC', 'y', { parts: ['HG', 'GB', 'BC'] }), CL: S('CL', 'b', { parts: ['CD', 'DL'] }),
        AH: S('AH', 'k'), AG: S('AG', 'k'), AB: S('AB', 'k'), AC: S('AC', 'k'), AD: S('AD', 'k'), AL: S('AL', 'k'),
        tABC: Py('ABC', 'y'), tACD: Py('ACD', 'b'), tAGB: Py('AGB', 'y'), tAHG: Py('AHG', 'y'),
        tAHC: Py('AHC', 'y'), tACL: Py('ACL', 'b'),
      },
      init: ['BC', 'CD', 'AB', 'AC', 'AD'],
      steps: [
        { say: 'Les triangles [tABC] et [tACD] ont la même hauteur : leur sommet est commun, leurs bases sur une même droite.', why: 'HYP' },
        { say: 'Prolonge la base, et prends des droites égales à [BC], autant qu’on veut, et d’autres égales à [CD] :', show: ['HG', 'GB', 'DL'], s: '[GB] = [BC] , [HG] = [BC] , [DL] = [CD]', why: 'I.3' },
        { say: 'Joins le sommet à ces points. Sur des bases égales et entre les mêmes parallèles :', show: ['AH', 'AG', 'AL'], s: '[tAHG] = [tAGB] , [tAGB] = [tABC]', why: 'I.38' },
        { say: 'Autant de fois [BC] est dans [HC], autant de fois le triangle [tABC] est dans [tAHC] :', s: '[HC] = 3 × [BC] , [tAHC] = 3 × [tABC]', why: 'TOUT' },
        { s: '[CL] = 2 × [CD] , [tACL] = 2 × [tACD]', why: 'TOUT' },
        { say: 'Si [HC] surpasse [CL], le triangle [tAHC] surpasse [tACL] ; si elle lui est égale, il lui est égal ; si moindre, moindre :', s: '[HC] > [CL] , [tAHC] > [tACL]', why: 'I.38' },
        { say: 'Et cela quels que soient les multiples. Les triangles sont donc comme leurs bases :', s: '[tABC] : [tACD] = [BC] : [?CD:HC,CL]', why: 'VD5' },
        { say: 'Les parallélogrammes de même hauteur, doubles de ces triangles (I.41), sont aussi comme leurs bases.', why: 'V.15' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.2
  {
    id: 'VI.2', book: 6, n: 2, kind: 'theorem',
    fig: {
      pts: F2,
      elems: {
        AD: S('AD', 'r'), DB: S('DB', 'b'), AE: S('AE', 'y'), EC: S('EC', 'k'), DE: S('DE', 'k'), BC: S('BC', 'k'),
        BE: S('BE', 'k', { dash: true }), CD: S('CD', 'k', { dash: true }),
        tBDE: Py('BDE', 'b'), tCDE: Py('CDE', 'k'), tADE: Py('ADE', 'r'),
      },
      init: ['AD', 'DB', 'AE', 'EC', 'DE', 'BC'],
      steps: [
        { say: '[DE] est parallèle à [BC], l’un des côtés du triangle.', why: 'HYP' },
        { say: 'Joins [BE] et [CD].', build: { tools: ['segment'], need: ['BE', 'CD'] }, why: 'P1' },
        { say: 'Sur la même base [DE], et entre les mêmes parallèles :', s: '[tBDE] = [tCDE]', why: 'I.37' },
        { s: '[tBDE] : [tADE] = [tCDE] : [tADE]', why: 'V.7' },
        { say: 'De même hauteur, les triangles sont comme leurs bases :', s: '[tBDE] : [tADE] = [DB] : [?AD:AE,DB]', why: 'VI.1' },
        { s: '[tCDE] : [tADE] = [EC] : [?AE:AD,EC]', why: 'VI.1' },
        { s: '[DB] : [AD] = [EC] : [AE]', why: 'V.11' },
        { say: 'Réciproquement, si les côtés sont coupés proportionnellement, [tBDE] et [tCDE] ont le même rapport à [tADE] : ils sont égaux (V.9), et [DE] est parallèle à [BC].', why: 'I.39' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.3
  {
    id: 'VI.3', book: 6, n: 3, kind: 'theorem',
    fig: {
      pts: F3,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BD: S('BD', 'y'), DC: S('DC', 'k'), AD: S('AD', 'k'),
        AE: S('AE', 'b', { dash: true }), CE: S('CE', 'k', { dash: true }),
        aBAD: A('BAD', 'y', 44), aDAC: A('DAC', 'y', 52), aACE: A('ACE', 'r', 30), aAEC: A('AEC', 'b', 30),
      },
      init: ['AB', 'AC', 'BD', 'DC', 'AD'],
      steps: [
        { say: '[AD] partage l’angle en A en deux parties égales :', s: '[aBAD] = [aDAC]', why: 'HYP' },
        { say: 'Par C, mène une parallèle à [AD], et prolonge [AB] jusqu’à elle.', build: { tools: ['parallel', 'produce'], need: ['CE', 'AE'] }, why: 'I.31' },
        { say: 'La droite [AC] tombe sur deux parallèles : les angles alternes sont égaux,', s: '[aACE] = [aDAC]', why: 'I.29' },
        { say: 'et l’angle extérieur est égal à l’angle intérieur opposé :', s: '[aAEC] = [aBAD]', why: 'I.29' },
        { s: '[aACE] = [aAEC]', why: 'NC1' },
        { s: '[AE] = [?AC:AB,CE]', why: 'I.6' },
        { say: 'Dans le grand triangle, [AD] est parallèle à [CE] :', s: '[AB] : [AE] = [BD] : [DC]', why: 'VI.2' },
        { s: '[AB] : [AC] = [BD] : [?DC:BD,AC]', why: 'V.7' },
        { say: 'Réciproquement, si les segments de la base sont comme les côtés, [AE] est égale à [AC] (V.9), et [AD] partage l’angle en deux.', why: 'V.9' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.4
  {
    id: 'VI.4', book: 6, n: 4, kind: 'theorem',
    fig: {
      pts: F4,
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'y'), CA: S('CA', 'b'), DC: S('DC', 'r'), CE: S('CE', 'y'), ED: S('ED', 'b'),
        AF: S('AF', 'k', { dash: true }), FD: S('FD', 'k', { dash: true }),
        aABC: A('ABC', 'r', 34), aDCE: A('DCE', 'r', 30), aACB: A('ACB', 'b', 34), aDEC: A('DEC', 'b', 30),
        aBAC: A('BAC', 'y', 30), aCDE: A('CDE', 'y', 26),
      },
      init: ['AB', 'BC', 'CA', 'DC', 'CE', 'ED'],
      steps: [
        { say: 'Les triangles sont équiangles :', s: '[aABC] = [aDCE] , [aACB] = [aDEC]', why: 'HYP' },
        { s: '[aBAC] = [?aCDE:aDCE,aDEC]', why: 'I.32' },
        { say: 'Place-les de sorte que [BC] et [CE] soient en ligne droite. Les angles en B et en E font moins de deux droits : [AB] et [ED], prolongées, se rencontrent.', show: ['AF', 'FD'], why: 'P5' },
        { say: 'Les angles correspondants étant égaux, [AF] est parallèle à [DC], et [FD] à [CA] : la figure entre ces quatre droites est un parallélogramme.', why: 'I.28' },
        { s: '[AF] = [?DC:CA,ED]', why: 'I.34' },
        { say: 'Dans le grand triangle, [CA] est parallèle au côté opposé :', s: '[AB] : [AF] = [BC] : [CE]', why: 'VI.2' },
        { s: '[AB] : [DC] = [BC] : [CE]', why: 'V.7' },
        { say: 'Par raison alterne :', s: '[AB] : [BC] = [DC] : [?CE:ED,BC]', why: 'V.16' },
        { say: 'De même, [DC] étant parallèle à [AF] :', s: '[BC] : [CE] = [FD] : [ED]', why: 'VI.2' },
        { s: '[FD] = [CA]', why: 'I.34' },
        { s: '[BC] : [CE] = [CA] : [ED]', why: 'V.7' },
        { say: 'Par raison alterne :', s: '[BC] : [CA] = [CE] : [?ED:DC,CE]', why: 'V.16' },
        { say: 'Les côtés autour des angles égaux sont proportionnels, et les côtés homologues sont opposés aux angles égaux.' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.5
  {
    id: 'VI.5', book: 6, n: 5, kind: 'theorem',
    fig: {
      pts: F5,
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'y'), CA: S('CA', 'b'), DE: S('DE', 'r'), EF: S('EF', 'y'), FD: S('FD', 'b'),
        GE: S('GE', 'r', { dash: true }), GF: S('GF', 'b', { dash: true }),
        aABC: A('ABC', 'y', 34), aACB: A('ACB', 'b', 34), aBAC: A('BAC', 'r', 30),
        aDEF: A('DEF', 'y', 30), aDFE: A('DFE', 'b', 30), aEDF: A('EDF', 'r', 26),
        aGEF: A('GEF', 'y', 30), aGFE: A('GFE', 'b', 30), aEGF: A('EGF', 'r', 26),
      },
      init: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD'],
      steps: [
        { say: 'Les côtés sont proportionnels :', s: '[AB] : [BC] = [DE] : [EF] , [BC] : [CA] = [EF] : [FD]', why: 'HYP' },
        { say: 'Sur [EF], de l’autre côté, construis les angles [aGEF] et [aGFE] égaux à [aABC] et à [aACB] :', show: ['GE', 'GF'], s: '[aGEF] = [aABC] , [aGFE] = [aACB]', why: 'I.23' },
        { s: '[aEGF] = [?aBAC:aABC,aACB]', why: 'I.32' },
        { say: 'Les triangles de gauche et du bas sont équiangles :', s: '[AB] : [BC] = [GE] : [EF] , [BC] : [CA] = [EF] : [GF]', why: 'VI.4' },
        { s: '[DE] : [EF] = [GE] : [EF] , [EF] : [FD] = [EF] : [GF]', why: 'V.11' },
        { s: '[DE] = [?GE:GF,EF]', why: 'V.9' },
        { s: '[FD] = [GF]', why: 'V.9' },
        { say: 'Les trois côtés sont égaux chacun à chacun :', s: '[aDEF] = [aGEF] , [aDFE] = [aGFE] , [aEDF] = [aEGF]', why: 'I.8' },
        { s: '[aDEF] = [?aABC:aACB,aBAC]', why: 'NC1' },
        { s: '[aDFE] = [aACB] , [aEDF] = [aBAC]', why: 'NC1' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.6
  {
    id: 'VI.6', book: 6, n: 6, kind: 'theorem',
    fig: {
      pts: F6,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        DG: S('DG', 'r', { dash: true }), FG: S('FG', 'y', { dash: true }),
        aBAC: A('BAC', 'k', 30), aEDF: A('EDF', 'k', 26), aFDG: A('FDG', 'k', 34),
        aACB: A('ACB', 'b', 30), aDFE: A('DFE', 'b', 30), aDFG: A('DFG', 'b', 38),
        aABC: A('ABC', 'r', 30), aDEF: A('DEF', 'r', 26), aDGF: A('DGF', 'r', 26),
      },
      init: ['AB', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Un angle égal à un angle, et les côtés autour de ces angles proportionnels :', s: '[aBAC] = [aEDF] , [AB] : [AC] = [DE] : [DF]', why: 'HYP' },
        { say: 'Sur [DF], de l’autre côté, construis les angles [aFDG] et [aDFG] égaux à [aBAC] et à [aACB] :', show: ['DG', 'FG'], s: '[aFDG] = [aBAC] , [aDFG] = [aACB]', why: 'I.23' },
        { s: '[aDGF] = [?aABC:aACB,aBAC]', why: 'I.32' },
        { say: 'Les triangles de gauche et de la nouvelle figure sont équiangles :', s: '[AB] : [AC] = [DG] : [DF]', why: 'VI.4' },
        { s: '[DE] : [DF] = [DG] : [DF]', why: 'V.11' },
        { s: '[DE] = [?DG:DF,EF]', why: 'V.9' },
        { say: '[DF] est commune, et les angles en D sont égaux :', s: '[aEDF] = [aFDG]', why: 'NC1' },
        { s: '[aDFE] = [aDFG] , [aDEF] = [aDGF]', why: 'I.4' },
        { s: '[aDFE] = [?aACB:aABC,aBAC]', why: 'NC1' },
        { s: '[aDEF] = [aABC]', why: 'NC1' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.8
  {
    id: 'VI.8', book: 6, n: 8, kind: 'theorem',
    fig: {
      pts: F8,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BD: S('BD', 'y'), DC: S('DC', 'k'), BC: S('BC', 'y', { parts: ['BD', 'DC'] }), AD: S('AD', 'k'),
        aBAC: A('BAC', 'y', 30), aADB: A('ADB', 'k', 22), aABD: A('ABD', 'r', 40), aACD: A('ACD', 'b', 50),
        aBAD: A('BAD', 'b', 40), aDAC: A('DAC', 'r', 54),
      },
      init: ['AB', 'AC', 'BD', 'DC', 'AD'],
      steps: [
        { say: 'L’angle en A est droit, et [AD] est perpendiculaire à la base :', s: '[aBAC] = [R] , [aADB] = [R]', why: 'HYP' },
        { s: '[aADB] = [aBAC]', why: 'P4' },
        { say: 'Le triangle de gauche et le triangle entier ont l’angle [aABD] commun ; le troisième angle est donc égal au troisième :', s: '[aBAD] = [?aACD:aABD,aDAC]', why: 'I.32' },
        { say: 'Ils sont équiangles ; leurs côtés sont proportionnels :', s: '[BD] : [AD] = [AB] : [AC]', why: 'VI.4' },
        { say: 'De même, le triangle de droite et le triangle entier ont l’angle [aACD] commun :', s: '[aDAC] = [?aABD:aACD,aBAD]', why: 'I.32' },
        { say: 'Les deux triangles adjacents à la perpendiculaire sont donc équiangles entre eux :', s: '[BD] : [AD] = [AD] : [?DC:BD,AC]', why: 'VI.4' },
        { say: 'La perpendiculaire est moyenne proportionnelle entre les deux segments de la base.' },
      ],
    },
  },
  // ------------------------------------------------------------------ VI.9
  {
    id: 'VI.9', book: 6, n: 9, kind: 'problem', title: 'Le tiers d’une droite',
    text: 'D’une droite donnée, retrancher une partie demandée : ici, le tiers.',
    given: { pts: { A: [200, 420], B: [700, 420] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 5,
    goal(Qy) {
      const { A: a, B: b } = Qy.P;
      const p = markedAt(Qy, a, b, 1 / 3) || markedAt(Qy, a, b, 2 / 3);
      return p ? { G: p } : null;
    },
    hints: [
      'De l’extrémité A, mène une droite quelconque qui fasse un angle avec la droite donnée, et prends-y un point D.',
      'Avec le Compas, reporte deux fois la droite AD à la suite : tu obtiens AF, trois fois AD.',
      'Joins F à B, et mène par D une parallèle à FB : elle coupe la droite donnée au tiers (VI.2). Marque ce point.',
    ],
  },
  // ----------------------------------------------------------------- VI.10
  {
    id: 'VI.10', book: 6, n: 10, kind: 'problem', title: 'Couper semblablement',
    given: {
      pts: { A: [150, 450], B: [750, 450], C: [150 + 420 * Math.cos(rad(35)), 450 - 420 * Math.sin(rad(35))] },
      lines: [{ p: 'A', q: 'B', c: 'k' }, { p: 'A', q: 'C', c: 'b' }],
      on: { D: ['AC', 130 / 420], E: ['AC', 300 / 420] },
    },
    par: 3,
    goal(Qy) {
      const { A: a, B: b, C: c, D: d, E: e } = Qy.P, ac = G.dist(a, c);
      const f = markedAt(Qy, a, b, G.dist(a, d) / ac), g = markedAt(Qy, a, b, G.dist(a, e) / ac);
      return f && g ? { F: f, G: g } : null;
    },
    hints: [
      'Joins l’extrémité C de la droite coupée à l’extrémité B de la droite à couper.',
      'Par chacun des points de section D et E, mène une parallèle à CB (Parallèle).',
      'Marque les points où ces parallèles coupent AB : elle est coupée comme AC (VI.2).',
    ],
  },
  // ----------------------------------------------------------------- VI.11
  {
    id: 'VI.11', book: 6, n: 11, kind: 'problem', title: 'Troisième proportionnelle',
    text: 'Deux droites, la rouge et la bleue, étant données, en trouver une troisième, telle que la rouge soit à la bleue comme la bleue est à cette troisième.',
    given: {
      pts: { A: [200, 450], B: [400, 450], C: [200 + 260 * Math.cos(rad(40)), 450 - 260 * Math.sin(rad(40))] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'A', q: 'C', c: 'b' }],
    },
    par: 5,
    goal(Qy) {
      const { A: a, B: b, C: c } = Qy.P, ab = G.dist(a, b), ac = G.dist(a, c);
      return markedLength(Qy, (ac * ac) / ab);
    },
    hints: [
      'Prolonge les deux droites au-delà de B et de C.',
      'Sur le prolongement de la rouge, à partir de B, reporte une droite BD égale à la bleue (Compas).',
      'Joins B à C, et mène par D une parallèle à BC : elle coupe le prolongement de la bleue en E. Marque E : la droite CE est la troisième proportionnelle (VI.2).',
    ],
  },
  // ----------------------------------------------------------------- VI.12
  {
    id: 'VI.12', book: 6, n: 12, kind: 'problem', title: 'Quatrième proportionnelle',
    text: 'Trois droites, rouge, bleue et jaune, étant données, en trouver une quatrième, telle que la rouge soit à la bleue comme la jaune est à cette quatrième.',
    given: {
      pts: { A: [80, 90], B: [260, 90], C: [80, 150], D: [320, 150], E: [80, 210], F: [230, 210] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'C', q: 'D', c: 'b' }, { p: 'E', q: 'F', c: 'y' }],
    },
    par: 7,
    goal(Qy) {
      const { A, B, C, D, E, F } = Qy.P;
      return markedLength(Qy, (G.dist(C, D) * G.dist(E, F)) / G.dist(A, B));
    },
    hints: [
      'D’un point G, mène deux droites qui fassent un angle, assez longues.',
      'Sur la première, reporte à partir de G la rouge, puis la bleue à la suite ; sur la seconde, reporte la jaune à partir de G. Marque ces points.',
      'Joins le bout de la rouge au bout de la jaune, et mène une parallèle par le bout de la bleue : marque le point où elle coupe la seconde droite (VI.2).',
    ],
  },
  // ----------------------------------------------------------------- VI.13
  {
    id: 'VI.13', book: 6, n: 13, kind: 'problem', title: 'Moyenne proportionnelle',
    text: 'Deux droites, la rouge et la bleue, étant données, en trouver une moyenne proportionnelle.',
    given: {
      pts: { A: [200, 400], B: [520, 400], C: [700, 400] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'B', q: 'C', c: 'b' }],
      still: ['A', 'B', 'C'],
    },
    par: 3,
    goal(Qy) {
      const { A, B, C } = Qy.P;
      return markedLength(Qy, Math.sqrt(G.dist(A, B) * G.dist(B, C)));
    },
    hints: [
      'Décris un demi-cercle sur la droite entière AC : prends-en le milieu, et décris le cercle qui passe par A.',
      'Au point B où les deux droites se joignent, élève une perpendiculaire.',
      'Marque le point où elle rencontre le cercle : la perpendiculaire est moyenne proportionnelle (VI.8).',
    ],
  },
  // ----------------------------------------------------------------- VI.14
  {
    id: 'VI.14', book: 6, n: 14, kind: 'theorem',
    fig: {
      pts: F14,
      elems: {
        DB: S('DB', 'r'), BE: S('BE', 'y'), BF: S('BF', 'b'), GB: S('GB', 'k'),
        AD: S('AD', 'k'), AF: S('AF', 'k'), EC: S('EC', 'k'), CG: S('CG', 'k'),
        FH: S('FH', 'k', { dash: true }), HE: S('HE', 'k', { dash: true }),
        pAB: Py('DBFA', 'r'), pBC: Py('BECG', 'b'), pFE: Py('BEHF', 'y'),
      },
      init: ['DB', 'BE', 'BF', 'GB', 'AD', 'AF', 'EC', 'CG'],
      steps: [
        { say: 'Les parallélogrammes sont égaux et équiangles. Place-les de sorte que [DB] et [BE] soient en ligne droite : [BF] et [GB] le sont aussi.', s: '[pAB] = [pBC]', why: 'HYP' },
        { say: 'Achève le parallélogramme [pFE].', show: ['FH', 'HE'], why: 'I.31' },
        { s: '[pAB] : [pFE] = [pBC] : [pFE]', why: 'V.7' },
        { say: 'De même hauteur, les parallélogrammes sont comme leurs bases :', s: '[pAB] : [pFE] = [DB] : [?BE:BF,GB]', why: 'VI.1' },
        { s: '[pBC] : [pFE] = [GB] : [?BF:BE,DB]', why: 'VI.1' },
        { s: '[DB] : [BE] = [GB] : [BF]', why: 'V.11' },
        { say: 'Réciproquement, si les côtés sont réciproquement proportionnels, les deux parallélogrammes ont le même rapport à [pFE] : ils sont égaux.', why: 'V.9' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.15
  {
    id: 'VI.15', book: 6, n: 15, kind: 'theorem',
    fig: {
      pts: F15,
      elems: {
        CA: S('CA', 'r'), AD: S('AD', 'y'), AB: S('AB', 'b'), EA: S('EA', 'k'), BC: S('BC', 'k'), DE: S('DE', 'k'),
        BD: S('BD', 'k', { dash: true }),
        aBAC: A('BAC', 'y', 30), aDAE: A('DAE', 'y', 30),
        tABC: Py('ABC', 'r'), tADE: Py('ADE', 'b'), tABD: Py('ABD', 'y'),
      },
      init: ['CA', 'AD', 'AB', 'EA', 'BC', 'DE'],
      steps: [
        { say: 'Les triangles sont égaux, et ont un angle égal à un angle :', s: '[tABC] = [tADE] , [aBAC] = [aDAE]', why: 'HYP' },
        { say: 'Place-les de sorte que [CA] et [AD] soient en ligne droite : [EA] et [AB] le sont aussi (I.14). Joins [BD].', show: ['BD'], why: 'I.14' },
        { s: '[tABC] : [tABD] = [tADE] : [tABD]', why: 'V.7' },
        { s: '[tABC] : [tABD] = [CA] : [?AD:AB,EA]', why: 'VI.1' },
        { s: '[tADE] : [tABD] = [EA] : [?AB:AD,CA]', why: 'VI.1' },
        { s: '[CA] : [AD] = [EA] : [AB]', why: 'V.11' },
        { say: 'Réciproquement, si les côtés sont réciproquement proportionnels, les deux triangles ont le même rapport à [tABD] : ils sont égaux.', why: 'V.9' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.16
  {
    id: 'VI.16', book: 6, n: 16, kind: 'theorem',
    fig: fin({
      pts: F16,
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), KL: S('KL', 'y'), MN: S('MN', 'k'),
        AG: S('AG', 'k'), GU: S('GU', 'k', { dash: true }), UB: S('UB', 'k', { dash: true }),
        CH: S('CH', 'y'), HV: S('HV', 'k', { dash: true }), VD: S('VD', 'k', { dash: true }),
        rAG: Rc('AB', 'AG', 'r'), rCH: Rc('CD', 'CH', 'b'),
      },
      init: ['AB', 'CD', 'KL', 'MN'],
      steps: [
        { say: 'Quatre droites proportionnelles :', s: '[AB] : [CD] = [KL] : [MN]', why: 'HYP' },
        { say: 'En A et en C, élève des perpendiculaires égales à la dernière et à la troisième, et achève les rectangles :', show: ['AG', 'GU', 'UB', 'CH', 'HV', 'VD'], s: '[AG] = [MN] , [CH] = [KL]', why: 'I.3' },
        { s: '[AB] : [CD] = [CH] : [?AG:CD,CH]', why: 'V.7' },
        { say: 'Les rectangles sont équiangles, et leurs côtés réciproquement proportionnels :', s: '[rAG] = [rCH]', why: 'VI.14' },
        { say: 'Le rectangle des extrêmes est donc égal au rectangle des moyennes. Réciproquement, si ces rectangles sont égaux, leurs côtés sont réciproquement proportionnels, et les quatre droites sont proportionnelles.', why: 'VI.14' },
      ],
    }),
  },
  // ----------------------------------------------------------------- VI.17
  {
    id: 'VI.17', book: 6, n: 17, kind: 'theorem',
    fig: fin({
      pts: F17,
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), EF: S('EF', 'y'), GH: S('GH', 'b', { dash: true }),
        rABEF: Rc('AB', 'EF', 'r'), rCDGH: Rc('CD', 'GH', 'b'), sCD: Q('CD', 'b'),
      },
      init: ['AB', 'CD', 'EF'],
      steps: [
        { say: 'Trois droites proportionnelles :', s: '[AB] : [CD] = [CD] : [EF]', why: 'HYP' },
        { say: 'Prends [GH] égale à [CD] :', show: ['GH'], s: '[GH] = [CD]', why: 'I.3' },
        { s: '[AB] : [CD] = [GH] : [EF]', why: 'V.7' },
        { say: 'Quatre droites proportionnelles : le rectangle des extrêmes est égal au rectangle des moyennes,', s: '[rABEF] = [rCDGH]', why: 'VI.16' },
        { say: 'et le rectangle de deux droites égales est un carré :', s: '[rCDGH] = [sCD]', why: 'D22' },
        { s: '[rABEF] = [sCD]', why: 'NC1' },
        { say: 'Réciproquement, si le rectangle des extrêmes est égal au carré de la moyenne, les trois droites sont proportionnelles (VI.16).', why: 'VI.16' },
      ],
    }),
  },
  // ----------------------------------------------------------------- VI.18
  {
    id: 'VI.18', book: 6, n: 18, kind: 'problem', title: 'Une figure semblable',
    text: 'Sur la droite donnée, décrire une figure semblable, et semblablement placée, au quadrilatère donné : le côté rouge du quadrilatère répond à la droite donnée.',
    given: {
      pts: { ...QUAD, A: [500, 560], B: [706, 590] },
      lines: [{ p: 'C', q: 'D', c: 'r' }, { p: 'D', q: 'E', c: 'k' }, { p: 'E', q: 'F', c: 'k' }, { p: 'F', q: 'C', c: 'k' }, { p: 'A', q: 'B', c: 'r' }],
    },
    par: 4,
    goal(Qy) {
      const { A: a, B: b, C: c, D: d, E: e, F: f } = Qy.P;
      // La similitude qui envoie C sur A et D sur B, directe ou retournée.
      const k = G.dist(a, b) / G.dist(c, d);
      const th = Math.atan2(b.y - a.y, b.x - a.x) - Math.atan2(d.y - c.y, d.x - c.x);
      const map = (z) => G.add(a, G.mul(G.rotate(G.sub(z, c), th), k));
      for (const flip of [false, true]) {
        const m = (z) => (flip ? reflect(map(z), a, b) : map(z));
        const h = m(e), g = m(f);
        if (Qy.findPoint(h) && Qy.findPoint(g) && Qy.covers(a, g) && Qy.covers(g, h) && Qy.covers(h, b)) return { G: g, H: h };
      }
      return null;
    },
    hints: [
      'Partage le quadrilatère en deux triangles en pensant à la diagonale DF (sans la tracer).',
      'En A, reporte l’angle du quadrilatère en C ; en B, l’angle entre DC et DF (Report d’angle). Marque le point où ces deux droites se coupent.',
      'De même, sur ce nouveau triangle, reporte les angles du second triangle (en F et en D), et marque le dernier sommet.',
    ],
  },
  // ----------------------------------------------------------------- VI.19
  {
    id: 'VI.19', book: 6, n: 19, kind: 'theorem',
    fig: {
      pts: F19,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BG: S('BG', 'y'), GC: S('GC', 'k'), BC: S('BC', 'y', { parts: ['BG', 'GC'] }),
        DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'), AG: S('AG', 'k', { dash: true }),
        aABC: A('ABC', 'k', 30), aDEF: A('DEF', 'k', 26),
        tABC: Py('ABC', 'r'), tDEF: Py('DEF', 'b'), tABG: Py('ABG', 'y'),
      },
      init: ['AB', 'AC', 'BG', 'GC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Les triangles sont semblables, l’angle en B égal à l’angle en E :', s: '[aABC] = [aDEF] , [AB] : [BC] = [DE] : [EF]', why: 'HYP' },
        { say: 'Prends [BG], troisième proportionnelle à [BC] et à [EF], et joins [AG] :', show: ['AG'], s: '[BC] : [EF] = [EF] : [BG]', why: 'VI.11' },
        { say: 'Par raison alterne :', s: '[AB] : [DE] = [BC] : [EF]', why: 'V.16' },
        { s: '[AB] : [DE] = [EF] : [?BG:BC,EF]', why: 'V.11' },
        { say: 'Les côtés autour des angles égaux en B et en E sont réciproquement proportionnels :', s: '[tABG] = [tDEF]', why: 'VI.15' },
        { s: '[tABC] : [tABG] = [BC] : [BG]', why: 'VI.1' },
        { s: '[tABC] : [tDEF] = [BC] : [BG]', why: 'V.7' },
        { say: 'Or [BC] a avec [BG] une raison doublée de celle de [BC] à [EF] : les triangles semblables sont en raison doublée de leurs côtés homologues.', why: 'VD9' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.30
  {
    id: 'VI.30', book: 6, n: 30, kind: 'problem', title: 'Extrême et moyenne raison',
    given: { pts: { A: [300, 260], B: [600, 260] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 6,
    goal(Qy) {
      const { A: a, B: b } = Qy.P, ab = G.dist(a, b);
      for (const p of Qy.pts) {
        if (Qy.near(p, a) || Qy.near(p, b)) continue;
        if (G.distToLine({ a, b, t0: 0, t1: 1 }, p).d > 1e-6) continue;
        const ap = G.dist(a, p), pb = G.dist(p, b);
        if (Math.abs(ap * ap - ab * pb) < 1e-3 * ab * ab) return { H: p };
        if (Math.abs(pb * pb - ab * ap) < 1e-3 * ab * ab) return { H: p };
      }
      return null;
    },
    hints: [
      'Il s’agit de couper la droite de sorte que le rectangle de la droite entière et d’un segment soit égal au carré de l’autre segment (VI.17) : c’est le problème II.11.',
      'Décris un carré sur la droite donnée ; partage en deux le côté issu d’une extrémité, et décris le cercle de ce milieu passant par l’autre extrémité de la droite donnée.',
      'Prolonge ce côté jusqu’au cercle, et décris le carré de la droite ajoutée, du côté de la droite donnée : son coin est le point cherché.',
    ],
  },
  // ----------------------------------------------------------------- VI.31
  {
    id: 'VI.31', book: 6, n: 31, kind: 'theorem',
    fig: {
      pts: F31,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BD: S('BD', 'y'), DC: S('DC', 'y'), BC: S('BC', 'y', { parts: ['BD', 'DC'] }),
        AD: S('AD', 'k', { dash: true }),
        BX: S('BX', 'k'), XC: S('XC', 'k'), BY: S('BY', 'k'), YA: S('YA', 'k'), AZ: S('AZ', 'k'), ZC: S('ZC', 'k'),
        aBAC: A('BAC', 'k', 26),
        fBC: Py('BXC', 'y'), fBA: Py('BYA', 'r'), fAC: Py('AZC', 'b'),
      },
      init: ['AB', 'AC', 'BD', 'DC', 'BX', 'XC', 'BY', 'YA', 'AZ', 'ZC'],
      steps: [
        { say: 'L’angle en A est droit ; sur les trois côtés sont décrites des figures semblables, et semblablement placées.', s: '[aBAC] = [R]', why: 'HYP' },
        { say: 'Abaisse la perpendiculaire [AD] :', show: ['AD'], s: '[BC] : [AB] = [AB] : [BD]', why: 'VI.8' },
        { say: 'Trois droites proportionnelles : la première est à la troisième comme la figure sur la première est à la figure semblable sur la deuxième.', s: '[fBC] : [fBA] = [BC] : [BD]', why: 'VI.20' },
        { s: '[fBC] : [fAC] = [BC] : [?DC:BD,AC]', why: 'VI.20' },
        { say: 'Par raison inverse, et en composant :', s: '[fBA] + [fAC] : [fBC] = [BD] + [DC] : [BC]', why: 'V.24' },
        { say: 'Or [BD] et [DC] font ensemble [BC] :', s: '[fBA] + [fAC] = [fBC]', why: 'V.9' },
        { say: 'La figure sur le côté opposé à l’angle droit est égale aux figures semblables sur les deux autres côtés : c’est le théorème de Pythagore, pour toutes les figures.' },
      ],
    },
  },
];
