// Livre VI, suite : VI.7, VI.20 à VI.24, VI.32 et VI.33.
import * as G from '../geom.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const A = (p, c, r = 30, o = {}) => ({ t: 'ang', p: [...p], c, r, ...o });
const Py = (p, c) => ({ t: 'poly', p: [...p], c });
const Ci = (p, c = 'k') => ({ t: 'circ', p: [...p], c });
const Ar = (p, c, o = {}) => ({ t: 'arc', p: [...p], c, ...o });
const P = (x, y) => ({ x, y });
const rad = (d) => (d * Math.PI) / 180;
const dir = (d) => P(Math.cos(rad(d)), -Math.sin(rad(d)));
const along = (a, u, l) => G.add(a, G.mul(u, l));
const on = (c, r, d) => along(c, dir(d), r);
/** Image de p par l'homothétie-translation : o + k (p − a). */
const sim = (o, a, k) => (p) => G.add(o, G.mul(G.sub(p, a), k));
/** Seconde rencontre de la droite p→q (p sur le cercle) avec le cercle (c, r). */
function second(p, q, c, r) {
  const u = G.norm(G.sub(q, p)), w = G.sub(p, c), b = G.dot(w, u), k = b * b - (G.dot(w, w) - r * r);
  return G.add(p, G.mul(u, -b + Math.sqrt(k)));
}
/** Sommet d'un triangle posé sur (a, b) : à la fraction s de la base, à la hauteur h (fraction de la base), au-dessus. */
const apex = (a, b, s, h) => { const v = G.sub(b, a); return G.add(G.add(a, G.mul(v, s)), G.mul(G.rot90(v), -h)); };

// VI.7 — triangles semblables (rapport 7/10) ; G, le point supposé de l'absurde.
const F7 = (() => {
  const p = { B: P(80, 460), C: P(400, 460), A: P(180, 190) }, k = 0.7;
  p.E = P(520, 460);
  const m = sim(p.E, p.B, k);
  p.F = m(p.C); p.D = m(p.A);
  p.G = second(p.C, p.A, p.B, G.dist(p.B, p.C));
  return p;
})();

// VI.20 — deux pentagones semblables (rapport 7/10).
const F20 = (() => {
  const p = { A: P(130, 170), B: P(360, 130), C: P(390, 320), D: P(240, 460), E: P(100, 330) };
  const m = sim(P(520, 220), p.A, 0.7);
  Object.assign(p, { F: m(p.A), G: m(p.B), H: m(p.C), K: m(p.D), L: m(p.E) });
  return p;
})();

// VI.21 — trois triangles semblables.
const F21 = (() => {
  const p = { A: P(150, 150), B: P(70, 430), C: P(330, 430) };
  const m1 = sim(P(470, 470), p.B, 0.75), m2 = sim(P(670, 300), p.B, 0.5);
  Object.assign(p, { D: m1(p.A), E: m1(p.B), F: m1(p.C), G: m2(p.A), H: m2(p.B), K: m2(p.C) });
  return p;
})();

// VI.22 — AB : CD = EF : GH (200 : 150 = 160 : 120), troisièmes proportionnelles PQ et RS.
const F22 = (() => {
  const p = {
    A: P(60, 250), B: P(260, 250), C: P(330, 250), D: P(480, 250), P: P(580, 250), Q: P(580 + 150 * 150 / 200, 250),
    E: P(60, 540), F: P(220, 540), G: P(330, 540), H: P(450, 540), R: P(580, 540), S: P(580 + 120 * 120 / 160, 540),
  };
  p.K = apex(p.A, p.B, 0.3, 0.55); p.L = apex(p.C, p.D, 0.3, 0.55);
  p.M = apex(p.E, p.F, 0.75, 0.45); p.N = apex(p.G, p.H, 0.75, 0.45);
  return p;
})();

// VI.23 — parallélogrammes équiangles ; K : L : M en barres.
const F23 = (() => {
  const C = P(450, 290), u = P(1, 0), w = dir(65);
  const p = { C, B: along(C, u, -200), G: along(C, u, 150), D: along(C, w, 130), E: along(C, w, -110) };
  p.A = along(p.B, w, 130); p.H = along(p.G, w, 130); p.F = along(p.G, w, -110);
  const k = 160, l = (k * 150) / 200, m = (l * 110) / 130;
  Object.assign(p, { P: P(80, 570), Q: P(80 + k, 570), R: P(300, 570), T: P(300 + l, 570), U: P(480, 570), V: P(480 + m, 570) });
  return p;
})();

// VI.24 — un parallélogramme et, autour de sa diagonale, un plus petit.
const F24 = (() => {
  const A0 = P(150, 160), u = P(1, 0), w = dir(-62);
  const p = { A: A0, B: along(A0, u, 480), D: along(A0, w, 320) };
  p.C = along(p.B, w, 320);
  const t = 0.45;
  p.E = G.lerp(p.A, p.B, t); p.G = G.lerp(p.A, p.D, t); p.F = G.lerp(p.A, p.C, t);
  return p;
})();

// VI.32 — deux triangles joints en C, côtés homologues parallèles (rapport 7/10).
const F32 = (() => {
  const p = { B: P(90, 480), C: P(380, 400), A: P(130, 160) }, k = 0.7;
  p.D = G.add(p.C, G.mul(G.sub(p.A, p.B), k));
  p.E = G.add(p.C, G.mul(G.sub(p.C, p.B), k));
  return p;
})();

// VI.33 — deux cercles égaux ; trois fois l'arc de gauche, deux fois celui de droite.
const R33 = 150;
const F33 = (() => {
  const g = P(260, 320), h = P(640, 320);
  return {
    G: g, B: on(g, R33, -25), C: on(g, R33, 15), K: on(g, R33, 55), L: on(g, R33, 95),
    H: h, E: on(h, R33, -35), F: on(h, R33, 20), M: on(h, R33, 75),
  };
})();

export const BOOK6B = [
  // ------------------------------------------------------------------ VI.7
  {
    id: 'VI.7', book: 6, n: 7, kind: 'theorem',
    fig: {
      pts: F7,
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'y'), AC: S('AC', 'b'), DE: S('DE', 'r'), EF: S('EF', 'y'), DF: S('DF', 'b'),
        BG: S('BG', 'k', { dash: true }),
        aBAC: A('BAC', 'k', 30), aEDF: A('EDF', 'k', 26), aABC: A('ABC', 'r', 34), aDEF: A('DEF', 'r', 28),
        aACB: A('ACB', 'b', 34), aDFE: A('DFE', 'b', 30), aABG: A('ABG', 'r', 56),
        aAGB: A('AGB', 'y', 26), aBGC: A('BGC', 'k', 22),
      },
      init: ['AB', 'BC', 'AC', 'DE', 'EF', 'DF'],
      steps: [
        { say: 'Un angle égal à un angle, les côtés autour des angles en B et en E proportionnels, et les angles en C et en F tous deux plus petits qu’un droit :', s: '[aBAC] = [aEDF] , [AB] : [BC] = [DE] : [EF]', why: 'HYP' },
        { absurd: true, say: 'Si [aABC] n’était pas égal à [aDEF], l’un serait plus grand ; soit [aABC]. En B, construis l’angle [aABG] égal à [aDEF] :', show: ['BG'], s: '[aABG] = [aDEF]', why: 'I.23' },
        { absurd: true, say: 'Les triangles ABG et DEF sont équiangles :', s: '[aAGB] = [aDFE]', why: 'I.32' },
        { absurd: true, s: '[AB] : [BG] = [DE] : [EF]', why: 'VI.4' },
        { absurd: true, s: '[AB] : [BG] = [AB] : [BC]', why: 'V.11' },
        { absurd: true, s: '[BG] = [BC]', why: 'V.9' },
        { absurd: true, s: '[aBGC] = [aACB]', why: 'I.5' },
        { absurd: true, say: 'L’angle en C est plus petit qu’un droit ; [aBGC] aussi, et l’angle de suite [aAGB] est donc plus grand qu’un droit :', s: '[aAGB] > [R]', why: 'I.13' },
        { absurd: true, s: '[aDFE] > [R]', why: 'PLUS' },
        { say: 'Or l’angle en F est plus petit qu’un droit : c’est absurde. Donc :', s: '[aABC] = [?aDEF:aEDF,aDFE]', why: 'HYP' },
        { s: '[aACB] = [aDFE]', why: 'I.32' },
        { say: 'Si les angles en C et en F étaient tous deux non plus petits qu’un droit, le même raisonnement conduirait encore à l’absurde.' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.20
  {
    id: 'VI.20', book: 6, n: 20, kind: 'theorem',
    fig: {
      pts: F20,
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'b'), CD: S('CD', 'y'), DE: S('DE', 'k'), EA: S('EA', 'k'),
        FG: S('FG', 'r'), GH: S('GH', 'b'), HK: S('HK', 'y'), KL: S('KL', 'k'), LF: S('LF', 'k'),
        BE: S('BE', 'k', { dash: true }), EC: S('EC', 'k', { dash: true }), GL: S('GL', 'k', { dash: true }), LH: S('LH', 'k', { dash: true }),
        aBAE: A('BAE', 'y', 30), aGFL: A('GFL', 'y', 24), aABC: A('ABC', 'k', 30), aFGH: A('FGH', 'k', 24),
        aABE: A('ABE', 'r', 44), aFGL: A('FGL', 'r', 36), aEBC: A('EBC', 'b', 56), aLGH: A('LGH', 'b', 46),
        aBCE: A('BCE', 'r', 34), aGHL: A('GHL', 'r', 28),
        tABE: Py('ABE', 'r'), tEBC: Py('EBC', 'b'), tECD: Py('ECD', 'y'),
        tFGL: Py('FGL', 'r'), tLGH: Py('LGH', 'b'), tLHK: Py('LHK', 'y'),
        pA: Py('ABCDE', 'r'), pF: Py('FGHKL', 'b'),
      },
      init: ['AB', 'BC', 'CD', 'DE', 'EA', 'FG', 'GH', 'HK', 'KL', 'LF'],
      steps: [
        { say: 'Les polygones sont semblables : angles égaux chacun à chacun, côtés autour proportionnels.', s: '[aBAE] = [aGFL] , [AB] : [EA] = [FG] : [LF]', why: 'HYP' },
        { say: 'Mène les diagonales [BE], [EC], et les homologues [GL], [LH]. Un angle égal, les côtés autour proportionnels :', show: ['BE', 'EC', 'GL', 'LH'], s: '[aABE] = [?aFGL:aGFL,aFGH]', why: 'VI.6' },
        { say: 'Des angles entiers égaux [aABC] et [aFGH], retranche ces angles égaux :', s: '[aEBC] = [aLGH]', why: 'NC3' },
        { say: 'Par raison d’égalité, les côtés autour de ces angles sont proportionnels :', s: '[BE] : [BC] = [GL] : [GH]', why: 'V.22' },
        { s: '[aBCE] = [aGHL]', why: 'VI.6' },
        { say: 'De même pour les derniers triangles. Les triangles semblables sont en raison doublée de leurs côtés homologues :', s: '[tABE] : [tFGL] = [tEBC] : [tLGH]', why: 'VI.19' },
        { s: '[tEBC] : [tLGH] = [tECD] : [tLHK]', why: 'VI.19' },
        { say: 'Un antécédent est à son conséquent comme tous les antécédents à tous les conséquents :', s: '[tABE] : [tFGL] = [pA] : [pF]', why: 'V.12' },
        { say: 'Le triangle [tABE] est à [tFGL] en raison doublée de [AB] à [FG] : les polygones aussi.', why: 'VI.19' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.21
  {
    id: 'VI.21', book: 6, n: 21, kind: 'theorem',
    fig: {
      pts: F21,
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'y'), CA: S('CA', 'b'), DE: S('DE', 'r'), EF: S('EF', 'y'), FD: S('FD', 'b'),
        GH: S('GH', 'r'), HK: S('HK', 'y'), KG: S('KG', 'b'),
        aBAC: A('BAC', 'k', 30), aEDF: A('EDF', 'k', 26), aHGK: A('HGK', 'k', 22), aDEF: A('DEF', 'r', 26),
      },
      init: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD', 'GH', 'HK', 'KG'],
      steps: [
        { say: 'Les deux premiers triangles sont semblables au troisième :', s: '[aBAC] = [aHGK] , [aEDF] = [aHGK]', why: 'HYP' },
        { s: '[aBAC] = [?aEDF:aDEF]', why: 'NC1' },
        { s: '[AB] : [CA] = [GH] : [KG] , [DE] : [FD] = [GH] : [KG]', why: 'HYP' },
        { s: '[AB] : [CA] = [DE] : [?FD:DE,CA]', why: 'V.11' },
        { say: 'De même pour les autres angles et les autres côtés : les deux premiers triangles sont semblables entre eux.', why: 'VID1' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.22
  {
    id: 'VI.22', book: 6, n: 22, kind: 'theorem',
    fig: {
      pts: F22,
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), PQ: S('PQ', 'k', { dash: true }), EF: S('EF', 'y'), GH: S('GH', 'k'), RS: S('RS', 'k', { dash: true }),
        AK: S('AK', 'k'), KB: S('KB', 'k'), CL: S('CL', 'k'), LD: S('LD', 'k'),
        EM: S('EM', 'k'), MF: S('MF', 'k'), GN: S('GN', 'k'), NH: S('NH', 'k'),
        fAB: Py('AKB', 'r'), fCD: Py('CLD', 'b'), fEF: Py('EMF', 'y'), fGH: Py('GNH', 'k'),
      },
      init: ['AB', 'CD', 'EF', 'GH', 'AK', 'KB', 'CL', 'LD', 'EM', 'MF', 'GN', 'NH'],
      steps: [
        { say: 'Quatre droites proportionnelles ; sur les deux premières, des figures semblables, et sur les deux dernières, d’autres semblables entre elles.', s: '[AB] : [CD] = [EF] : [GH]', why: 'HYP' },
        { say: 'Prends [PQ], troisième proportionnelle à [AB] et [CD], et [RS], troisième proportionnelle à [EF] et [GH] :', show: ['PQ', 'RS'], s: '[AB] : [CD] = [CD] : [PQ] , [EF] : [GH] = [GH] : [RS]', why: 'VI.11' },
        { s: '[CD] : [PQ] = [GH] : [?RS:GH,EF]', why: 'V.11' },
        { say: 'Par raison d’égalité :', s: '[AB] : [PQ] = [EF] : [RS]', why: 'V.22' },
        { say: 'Les figures semblables sont en raison doublée de leurs côtés : la première est à la troisième proportionnelle comme la figure à la figure.', s: '[fAB] : [fCD] = [AB] : [PQ] , [fEF] : [fGH] = [EF] : [RS]', why: 'VI.20' },
        { s: '[fAB] : [fCD] = [fEF] : [fGH]', why: 'V.11' },
        { say: 'Réciproquement, si les figures sont proportionnelles, les droites le sont (V.11, VI.18).', why: 'VI.18' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.23
  {
    id: 'VI.23', book: 6, n: 23, kind: 'theorem',
    fig: {
      pts: F23,
      elems: {
        BC: S('BC', 'r'), CG: S('CG', 'y'), DC: S('DC', 'b'), CE: S('CE', 'k'),
        AB: S('AB', 'k'), AD: S('AD', 'k'), GF: S('GF', 'k'), FE: S('FE', 'k'),
        DH: S('DH', 'k', { dash: true }), HG: S('HG', 'k', { dash: true }),
        K: S('PQ', 'r'), L: S('RT', 'y'), M: S('UV', 'b'),
        pAC: Py('BCDA', 'r'), pCF: Py('CGFE', 'b'), pCH: Py('CGHD', 'y'),
      },
      init: ['BC', 'CG', 'DC', 'CE', 'AB', 'AD', 'GF', 'FE'],
      steps: [
        { say: 'Les parallélogrammes sont équiangles ; place-les de sorte que [BC] et [CG] soient en ligne droite : [DC] et [CE] le sont aussi.', why: 'HYP' },
        { say: 'Achève le parallélogramme [pCH].', show: ['DH', 'HG'], why: 'I.31' },
        { say: 'Prends une droite [K] ; puis [L], et [M], telles que :', show: ['K', 'L', 'M'], s: '[BC] : [CG] = [K] : [L] , [DC] : [CE] = [L] : [M]', why: 'VI.12' },
        { say: 'De même hauteur, les parallélogrammes sont comme leurs bases :', s: '[pAC] : [pCH] = [BC] : [?CG:CE,DC]', why: 'VI.1' },
        { s: '[pAC] : [pCH] = [K] : [L]', why: 'V.11' },
        { s: '[pCH] : [pCF] = [DC] : [CE]', why: 'VI.1' },
        { s: '[pCH] : [pCF] = [L] : [M]', why: 'V.11' },
        { say: 'Par raison d’égalité :', s: '[pAC] : [pCF] = [K] : [M]', why: 'V.22' },
        { say: 'Or le rapport de [K] à [M] est composé du rapport de [K] à [L], qui est celui des côtés [BC] et [CG], et du rapport de [L] à [M], qui est celui des côtés [DC] et [CE].', why: 'VID5' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.24
  {
    id: 'VI.24', book: 6, n: 24, kind: 'theorem',
    fig: {
      pts: F24,
      elems: {
        AE: S('AE', 'r'), EB: S('EB', 'k'), AB: S('AB', 'r', { parts: ['AE', 'EB'] }),
        AG: S('AG', 'b'), GD: S('GD', 'k'), AD: S('AD', 'b', { parts: ['AG', 'GD'] }),
        BC: S('BC', 'b'), CD: S('CD', 'r'), EF: S('EF', 'y'), FG: S('FG', 'k'),
        AF: S('AF', 'k', { dash: true }), FC: S('FC', 'k', { dash: true }),
        aABC: A('ABC', 'y', 34), aAEF: A('AEF', 'y', 30), aACB: A('ACB', 'r', 40), aAFE: A('AFE', 'r', 30),
      },
      init: ['AE', 'EB', 'AG', 'GD', 'BC', 'CD', 'EF', 'FG', 'AF', 'FC'],
      steps: [
        { say: 'Autour de la diagonale, un parallélogramme plus petit : [EF] est parallèle à [BC], et [FG] à [AB].', why: 'HYP' },
        { say: '[EF] est parallèle à [BC] : les angles correspondants sont égaux.', s: '[aAEF] = [aABC] , [aAFE] = [aACB]', why: 'I.29' },
        { say: 'Les triangles de la diagonale sont équiangles :', s: '[AB] : [BC] = [AE] : [EF]', why: 'VI.4' },
        { say: 'Les côtés opposés des parallélogrammes sont égaux :', s: '[BC] = [AD] , [EF] = [AG]', why: 'I.34' },
        { s: '[AB] : [AD] = [AE] : [?AG:AE,GD]', why: 'V.7' },
        { say: 'De même pour les autres côtés ; et les angles sont égaux, les côtés étant parallèles. Le parallélogramme autour de la diagonale est semblable au parallélogramme entier ; et de même l’autre, au coin opposé.', why: 'VID1' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.32
  {
    id: 'VI.32', book: 6, n: 32, kind: 'theorem',
    fig: {
      pts: F32,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DC: S('DC', 'r'), DE: S('DE', 'b'), CE: S('CE', 'y', { dash: true }),
        aBAC: A('BAC', 'k', 30), aACD: A('ACD', 'k', 34), aCDE: A('CDE', 'k', 26),
        aABC: A('ABC', 'r', 34), aDCE: A('DCE', 'r', 26), aACB: A('ACB', 'y', 30), aACE: A('ACE', 'b', 50),
      },
      init: ['AB', 'AC', 'BC', 'DC', 'DE'],
      steps: [
        { say: 'Deux côtés proportionnels à deux côtés, joints en C, les homologues parallèles : [AB] à [DC], [AC] à [DE].', s: '[AB] : [AC] = [DC] : [DE]', why: 'HYP' },
        { say: '[AC] tombe sur les parallèles [AB] et [DC] :', s: '[aBAC] = [?aACD:aACB,aABC]', why: 'I.29' },
        { say: 'et sur les parallèles [AC] et [DE], [DC] :', s: '[aCDE] = [aACD]', why: 'I.29' },
        { s: '[aBAC] = [aCDE]', why: 'NC1' },
        { say: 'Un angle égal, les côtés autour proportionnels : les triangles sont équiangles.', s: '[aABC] = [aDCE]', why: 'VI.6' },
        { say: 'Mène [CE]. L’angle [aACE] vaut les deux angles [aACD] et [aDCE] :', show: ['CE'], s: '[aACE] = [aBAC] + [aABC]', why: 'NC2' },
        { s: '[aACE] + [aACB] = [aBAC] + [aABC] + [aACB]', why: 'NC2' },
        { s: '[aACE] + [aACB] = [2R]', why: 'I.32' },
        { say: 'Les angles de suite valent deux droits : [BC] et [CE] sont en ligne droite.', why: 'I.14' },
      ],
    },
  },
  // ----------------------------------------------------------------- VI.33
  {
    id: 'VI.33', book: 6, n: 33, kind: 'theorem',
    fig: {
      pts: F33,
      elems: {
        circ1: Ci('GB'), circ2: Ci('HE'),
        GB: S('GB', 'k'), GC: S('GC', 'k'), GK: S('GK', 'k', { dash: true }), GL: S('GL', 'k', { dash: true }),
        HE: S('HE', 'k'), HF: S('HF', 'k'), HM: S('HM', 'k', { dash: true }),
        arBC: Ar('GBC', 'r'), arCK: Ar('GCK', 'r', { dash: true }), arKL: Ar('GKL', 'r', { dash: true }),
        arBL: Ar('GBL', 'r', { parts: ['arBC', 'arCK', 'arKL'] }),
        arEF: Ar('HEF', 'b'), arFM: Ar('HFM', 'b', { dash: true }), arEM: Ar('HEM', 'b', { parts: ['arEF', 'arFM'] }),
        aBGC: A('BGC', 'r', 40), aCGK: A('CGK', 'r', 40), aKGL: A('KGL', 'r', 40), aBGL: A('BGL', 'y', 24),
        aEHF: A('EHF', 'b', 40), aFHM: A('FHM', 'b', 40), aEHM: A('EHM', 'y', 24),
      },
      init: ['circ1', 'circ2', 'GB', 'GC', 'HE', 'HF', 'arBC', 'arEF'],
      steps: [
        { say: 'Deux cercles égaux ; les angles [aBGC] et [aEHF] sont à leurs centres.', s: '[GB] = [HE]', why: 'HYP' },
        { say: 'Prends, à la suite de l’arc [arBC], des arcs égaux à lui, autant qu’on veut ; et à la suite de [arEF], d’autres égaux à [arEF] :', show: ['arCK', 'arKL', 'GK', 'GL', 'arFM', 'HM'], s: '[arCK] = [arBC] , [arKL] = [arBC] , [arFM] = [arEF]', why: 'III.28' },
        { say: 'Sur des arcs égaux, les angles au centre sont égaux :', s: '[aCGK] = [aBGC] , [aKGL] = [aBGC] , [aFHM] = [aEHF]', why: 'III.27' },
        { say: 'Autant de fois l’arc [arBC] est dans [arBL], autant de fois l’angle [aBGC] est dans [aBGL] :', s: '[arBL] = 3 × [arBC] , [aBGL] = 3 × [aBGC]', why: 'TOUT' },
        { s: '[arEM] = 2 × [arEF] , [aEHM] = 2 × [aEHF]', why: 'TOUT' },
        { say: 'Si l’arc [arBL] surpasse [arEM], l’angle [aBGL] surpasse [aEHM] ; s’il est égal, égal ; s’il est moindre, moindre :', s: '[arBL] > [arEM] , [aBGL] > [aEHM]', why: 'III.27' },
        { say: 'Et cela quels que soient les multiples :', s: '[aBGC] : [aEHF] = [arBC] : [?arEF:arBC,arEM]', why: 'VD5' },
        { say: 'Les angles à la circonférence, moitiés des angles au centre (III.20), sont aussi comme les arcs.', why: 'V.15' },
      ],
    },
  },
];
