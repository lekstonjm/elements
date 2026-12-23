// Les propositions ajoutées : le reste du Livre I et la réciproque de
// Pythagore. Même format que levels.js. Les étapes marquées « absurd »
// se font sous une supposition que la démonstration réfute : elles sont
// fausses sur la figure, et les tests ne les vérifient pas.
import * as G from '../geom.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const A = (p, c, r = 30, o = {}) => ({ t: 'ang', p: [...p], c, r, ...o });
const T = (p, c, o = {}) => ({ t: 'poly', p: [...p], c, ...o });
const P = (x, y) => ({ x, y });
const at = (a, b, t) => G.lerp(a, b, t);
const inter = (a, b, c, d) => G.intersectLL({ a, b }, { a: c, b: d }).p;
const along = (a, b, l) => G.add(a, G.mul(G.norm(G.sub(b, a)), l));
const translate = (pts, dx, names) => Object.fromEntries(names.map((k, i) => [k, P(pts[i].x + dx, pts[i].y)]));

/** Carré sur pq, du côté opposé à « loin ». */
function square(p, q, away) {
  let n = G.rot90(G.sub(q, p));
  if (G.dot(n, G.sub(away, p)) > 0) n = G.mul(n, -1);
  return [G.add(q, n), G.add(p, n)];
}

const area = (pts) => Math.abs(pts.reduce((s, p, i) => s + G.cross(p, pts[(i + 1) % pts.length]), 0)) / 2;

/**
 * Cherche un parallélogramme tracé (côtés éventuellement en plusieurs
 * morceaux alignés) d'aire et d'angle donnés. fixed : [A, B] imposés.
 */
export function findParallelogram(Q, { aire, theta, fixed = null, square = false }) {
  const pts = Q.pts, n = pts.length;
  const adj = new Map();
  const key = (i, j) => (i < j ? i * 4096 + j : j * 4096 + i);
  const cov = (i, j) => {
    const k = key(i, j);
    if (!adj.has(k)) adj.set(k, Q.coversChain(pts[i], pts[j]));
    return adj.get(k);
  };
  const idx = (p) => pts.findIndex((q) => Q.near(p, q));
  const ok = (p, q, s) => {
    const u = G.sub(q, p), w = G.sub(s, p);
    const a = Math.abs(G.cross(u, w));
    if (Math.abs(a - aire) > 1e-3 * aire) return false;
    if (square && Math.abs(G.len(u) - G.len(w)) > 1e-3 * G.len(u)) return false;
    const th = G.angleBetween(u, w);
    return Math.abs(th - theta) < 1e-4 || Math.abs(Math.PI - th - theta) < 1e-4;
  };
  const tryQuad = (i, j, k) => {
    const r = G.add(pts[j], G.sub(pts[k], pts[i]));
    const l = idx(r);
    return l >= 0 && l !== i && cov(j, l) && cov(k, l) && ok(pts[i], pts[j], pts[k]);
  };
  if (fixed) {
    const i = idx(fixed[0]), j = idx(fixed[1]);
    if (i < 0 || j < 0 || !cov(i, j)) return false;
    for (let k = 0; k < n; k++) if (k !== i && k !== j && cov(i, k) && tryQuad(i, j, k)) return true;
    return false;
  }
  for (let i = 0; i < n; i++) {
    const nb = [];
    for (let j = 0; j < n; j++) if (j !== i && cov(i, j)) nb.push(j);
    for (const j of nb) for (const k of nb) if (j < k && tryQuad(i, j, k)) return true;
  }
  return false;
}

// ------------------------------------------------------------- figures --
const F24 = (() => {
  const a = P(200, 170), b = P(100, 440), c = P(370, 420);
  const d = P(620, 170), e = P(520, 440), g = P(790, 420);
  const big = G.angleAt(b, a, c);
  let f = null;
  for (const s of [1, -1]) {
    const q = G.add(d, G.rotate(G.sub(c, a), s * 0.45));
    if (G.angleAt(e, d, q) < big) f = q;
  }
  return { A: a, B: b, C: c, D: d, E: e, F: f, G: g };
})();

const F21 = (() => {
  const p = { A: P(380, 150), B: P(150, 470), C: P(700, 470), D: P(420, 360) };
  p.E = inter(p.B, p.D, p.A, p.C);
  return p;
})();

const F30 = (() => {
  const p = { A: P(120, 180), B: P(780, 180), E: P(120, 320), F: P(780, 320), C: P(120, 470), D: P(780, 470), X: P(330, 90), Y: P(560, 560) };
  p.G = inter(p.X, p.Y, p.A, p.B); p.H = inter(p.X, p.Y, p.E, p.F); p.K = inter(p.X, p.Y, p.C, p.D);
  return p;
})();

const F48 = (() => {
  const p = { A: P(430, 300), B: P(430, 110), C: P(680, 300), D: P(430, 490) };
  [p.B1, p.B2] = square(p.B, p.A, p.C); // carré sur BA
  [p.C1, p.C2] = square(p.A, p.C, p.B); // carré sur AC (vers le bas)
  [p.E1, p.E2] = square(p.B, p.C, p.A); // carré sur BC
  [p.D1, p.D2] = square(p.D, p.A, p.C); // carré sur DA
  [p.F1, p.F2] = square(p.D, p.C, p.A); // carré sur DC
  return p;
})();

const F18 = (() => {
  const p = { A: P(300, 170), B: P(200, 450), C: P(700, 450) };
  p.D = along(p.A, p.C, G.dist(p.A, p.B));
  return p;
})();

const F20 = (() => {
  const p = { B: P(150, 470), C: P(650, 470), A: P(480, 250) };
  p.D = along(p.A, G.add(p.A, G.sub(p.A, p.B)), G.dist(p.A, p.C));
  return p;
})();

const F43 = (() => {
  const p = { A: P(200, 150), D: P(650, 150), B: P(120, 470), C: P(570, 470) };
  p.K = at(p.A, p.C, 0.4);
  const ab = G.sub(p.B, p.A);
  p.E = inter(p.K, G.add(p.K, G.sub(p.D, p.A)), p.A, p.B);
  p.F = inter(p.K, G.add(p.K, G.sub(p.D, p.A)), p.D, p.C);
  p.H = inter(p.K, G.add(p.K, ab), p.A, p.D);
  p.G = inter(p.K, G.add(p.K, ab), p.B, p.C);
  return p;
})();

// ------------------------------------------------------------- niveaux --
export const MORE_LEVELS = [
  // ------------------------------------------------------------------ I.6
  {
    id: 'I.6', n: 6, kind: 'theorem',
    fig: {
      pts: { A: P(450, 140), B: P(330, 420), C: P(570, 420), D: at(P(330, 420), P(450, 140), 0.72) },
      elems: {
        AB0: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'k'), DB: S('DB', 'y'), DC: S('DC', 'k', { dash: true }),
        aB: A('ABC', 'y', 36), aC: A('ACB', 'r', 36),
        tDBC: T('DBC', 'y'), tACB: T('ACB', 'b'), tADC: T('ADC', 'k'),
      },
      init: ['AB0', 'AC', 'BC'],
      steps: [
        { say: 'Les angles à la base sont égaux :', s: '[aB] = [aC]', why: 'HYP' },
        { absurd: true, say: 'Si [AB0] n’était pas égal à [AC], l’un serait plus grand. Supposons [AB0] plus grand, et retranchons-en une droite égale à [AC] :', show: ['DB'], s: '[DB] = [AC]', why: 'I.3' },
        { absurd: true, say: 'Trace [DC].', build: { tools: ['segment'], need: ['DC'] }, why: 'P1' },
        { absurd: true, say: 'Dans [tDBC] et [tACB] : [DB] = [AC], [BC] est commun, et [aB] = [aC] ; donc', s: '[tDBC] = [?tACB:tADC]', why: 'I.4' },
        { say: 'La partie serait égale au tout : c’est absurde.', why: 'NC5' },
        { say: 'Donc', s: '[AB0] = [?AC:BC]' },
      ],
    },
  },
  // ------------------------------------------------------------------ I.7
  {
    id: 'I.7', n: 7, kind: 'theorem',
    fig: {
      pts: { A: P(250, 450), B: P(650, 450), C: P(400, 180), D: P(520, 200) },
      elems: {
        AB: S('AB', 'k'), AC: S('AC', 'r'), CB: S('CB', 'b'), AD: S('AD', 'y'), DB: S('DB', 'k'), CD: S('CD', 'k', { dash: true }),
        aACD: A('ACD', 'y', 52), aDCB: A('DCB', 'b', 30), aADC: A('ADC', 'r', 32), aCDB: A('CDB', 'k', 52),
        tACB: T('ACB', 'r'), tADB: T('ADB', 'y'),
      },
      init: ['AB', 'AC', 'CB', 'AD', 'DB'],
      steps: [
        { absurd: true, say: 'Sur la même base, du même côté, supposons deux triangles [tACB] et [tADB] tels que', s: '[AC] = [AD] , [CB] = [DB]', why: 'HYP' },
        { say: 'Trace la droite qui joint les deux sommets.', build: { tools: ['segment'], need: ['CD'] }, why: 'P1' },
        { absurd: true, s: '[aACD] = [?aADC:aCDB,aDCB]', why: 'I.5' },
        { s: '[aACD] > [aDCB]', why: 'NC5' },
        { absurd: true, s: '[aADC] > [aDCB]', why: 'PLUS' },
        { s: '[aCDB] > [aADC]', why: 'NC5' },
        { absurd: true, s: '[aCDB] > [aDCB]', why: 'PLUS' },
        { absurd: true, say: 'Mais [CB] = [DB], donc', s: '[aCDB] = [aDCB]', why: 'I.5' },
        { say: 'Un angle ne peut être à la fois égal et plus grand : la supposition est absurde.', why: 'NC5' },
      ],
    },
  },
  // ------------------------------------------------------------------ I.8
  {
    id: 'I.8', n: 8, kind: 'theorem',
    fig: {
      pts: { A: P(230, 170), B: P(110, 440), C: P(360, 440), D: P(650, 170), E: P(530, 440), F: P(780, 440) },
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        aA: A('BAC', 'k', 32), aD: A('EDF', 'k', 32), aE: A('DEF', 'b', 32), aF: A('DFE', 'r', 32),
        tABC: T('ABC', 'y'), tDEF: T('DEF', 'y'),
      },
      init: ['AB', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Les trois côtés sont égaux chacun à chacun :', s: '[AB] = [DE] , [AC] = [DF] , [BC] = [EF]', why: 'HYP' },
        { say: 'Appliquons [tABC] sur [tDEF], la base [BC] sur la base [EF].',
          anim: { move: ['AB', 'AC', 'BC'], map: [['B', 'E'], ['C', 'F']] },
          s: 'Les bases coïncident, car [BC] = [EF]', why: 'HYP' },
        { say: 'Si le sommet ne tombait pas sur le sommet, il y aurait, sur la même base et du même côté, deux triangles aux côtés égaux chacun à chacun : c’est impossible.', why: 'I.7' },
        { say: 'Les côtés coïncident donc, et', s: '[aA] = [?aD:aE,aF]', why: 'NC4' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.14
  {
    id: 'I.14', n: 14, kind: 'theorem',
    fig: {
      pts: { B: P(450, 400), A: P(560, 150), C: P(150, 400), D: P(750, 400), E: P(750, 330) },
      elems: {
        CB: S('CB', 'k'), BA: S('BA', 'r'), BD: S('BD', 'b'), BE: S('BE', 'k', { dash: true }),
        aABC: A('ABC', 'y', 40), aABD: A('ABD', 'b', 54), aABE: A('ABE', 'r', 34),
      },
      init: ['CB', 'BA', 'BD'],
      steps: [
        { say: 'Les deux droites font avec [BA] des angles de suite égaux à deux droits :', s: '[aABC] + [aABD] = [2R]', why: 'HYP' },
        { absurd: true, say: 'Si [BD] n’était pas dans le prolongement de [CB], soit [BE] ce prolongement.', show: ['BE'], why: 'P2' },
        { absurd: true, s: '[aABC] + [aABE] = [2R]', why: 'I.13' },
        { absurd: true, s: '[aABC] + [aABE] = [aABC] + [aABD]', why: 'NC1' },
        { absurd: true, say: 'Retranchons [aABC] :', s: '[aABE] = [?aABD:aABC]', why: 'NC3' },
        { say: 'La partie serait égale au tout : c’est absurde. Donc [BD] est dans le prolongement de [CB].', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.16
  {
    id: 'I.16', n: 16, kind: 'theorem',
    fig: {
      pts: { B: P(150, 450), C: P(500, 450), A: P(300, 170), D: P(760, 450), E: P(400, 310), F: P(650, 170), G: P(600, 590) },
      elems: {
        AB: S('AB', 'r'), BC: S('BC', 'k'), CD: S('CD', 'k', { dash: true }), AE: S('AE', 'y'), EC: S('EC', 'b'), AC: S('AC', 'b', { parts: ['AE', 'EC'] }),
        BE: S('BE', 'k'), EF: S('EF', 'k', { dash: true }), FC: S('FC', 'r', { dash: true }), CG: S('CG', 'k', { dash: true }),
        aAEB: A('AEB', 'r', 30), aFEC: A('FEC', 'b', 30), aAEF: A('AEF', 'y', 30), aBEC: A('BEC', 'k', 30),
        aBAE: A('BAE', 'y', 34), aECF: A('ECF', 'b', 32), aECD: A('ECD', 'r', 54),
        aABC: A('ABC', 'k', 36), aBCG: A('BCG', 'y', 36),
        tABC: T('ABC', 'y'), tABE: T('ABE', 'r'), tCFE: T('CFE', 'b'),
      },
      init: ['AB', 'BC', 'CD', 'AE', 'EC'],
      steps: [
        { say: 'Soit le triangle [tABC], dont le côté [BC] est prolongé. Le côté [AE] [EC] est partagé en deux :', s: '[AE] = [EC]', why: 'I.10' },
        { say: 'Joins le sommet opposé au milieu, et prolonge d’une droite égale :', show: ['BE', 'EF'], s: '[EF] = [?BE:AE,EC]', why: 'I.3' },
        { say: 'Trace [FC].', build: { tools: ['segment'], need: ['FC'] }, why: 'P1' },
        { s: '[aAEB] = [?aFEC:aAEF,aBEC]', why: 'I.15' },
        { say: 'Dans [tABE] et [tCFE] : [AE] = [EC], [BE] = [EF], [aAEB] = [aFEC] ; donc', s: '[aBAE] = [?aECF:aECD,aFEC]', why: 'I.4' },
        { s: '[aECD] > [aECF]', why: 'NC5' },
        { s: '[aECD] > [aBAE]', why: 'PLUS' },
        { say: 'De même, en partageant [BC] en deux et en prolongeant [AC], on montre que [aBCG] est plus grand que [aABC]. Or', show: ['CG'], s: '[aBCG] = [aECD]', why: 'I.15' },
        { s: '[aECD] > [aABC]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.17
  {
    id: 'I.17', n: 17, kind: 'theorem',
    fig: {
      pts: { A: P(330, 180), B: P(180, 450), C: P(540, 450), D: P(780, 450) },
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), CD: S('CD', 'k', { dash: true }),
        aACD: A('ACD', 'r', 34), aABC: A('ABC', 'k', 40), aACB: A('ACB', 'b', 40), aBAC: A('BAC', 'y', 30),
        tABC: T('ABC', 'y'),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Soit le triangle [tABC]. Prolonge [BC].', build: { tools: ['produce'], need: ['CD'] }, why: 'P2' },
        { say: 'L’angle extérieur est plus grand que l’angle intérieur opposé :', s: '[?aACD:aACB] > [aABC]', why: 'I.16' },
        { say: 'Ajoutons [aACB] de part et d’autre :', s: '[aACD] + [aACB] > [aABC] + [aACB]', why: 'INEGA' },
        { s: '[aACD] + [aACB] = [2R]', why: 'I.13' },
        { s: '[aABC] + [aACB] < [2R]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.18
  {
    id: 'I.18', n: 18, kind: 'theorem',
    fig: {
      pts: F18,
      elems: {
        AB: S('AB', 'r'), AC0: S('AC', 'b'), AD: S('AD', 'y'), DC: S('DC', 'b'), BC: S('BC', 'k'), BD: S('BD', 'k', { dash: true }),
        aADB: A('ADB', 'y', 30), aACB: A('ACB', 'b', 40), aABD: A('ABD', 'r', 30), aABC: A('ABC', 'k', 48), aDBC: A('DBC', 'b', 22),
        tBDC: T('BDC', 'b'),
      },
      init: ['AB', 'AC0', 'BC'],
      steps: [
        { say: 'Dans ce triangle, un côté est plus grand qu’un autre :', s: '[AC0] > [AB]', why: 'HYP' },
        { say: 'Retranche du plus grand une droite égale au plus petit :', show: ['AD'], s: '[AD] = [?AB:BC,DC]', why: 'I.3' },
        { say: 'Trace [BD].', build: { tools: ['segment'], need: ['BD'] }, why: 'P1' },
        { say: '[aADB] est un angle extérieur du triangle [tBDC] :', s: '[aADB] > [aACB]', why: 'I.16' },
        { s: '[aADB] = [?aABD:aABC,aDBC]', why: 'I.5' },
        { s: '[aABC] > [aABD]', why: 'NC5' },
        { s: '[aABC] > [aACB]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.19
  {
    id: 'I.19', n: 19, kind: 'theorem',
    fig: {
      pts: { A: P(300, 170), B: P(200, 450), C: P(700, 450) },
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'k'),
        aABC: A('ABC', 'k', 44), aACB: A('ACB', 'b', 44),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Dans ce triangle, un angle est plus grand qu’un autre :', s: '[aABC] > [aACB]', why: 'HYP' },
        { absurd: true, say: 'Si [AC] était égal à [AB], on aurait', s: '[aABC] = [aACB]', why: 'I.5' },
        { absurd: true, say: 'ce qui n’est pas. Si [AC] était plus petit que [AB], on aurait', s: '[aABC] < [aACB]', why: 'I.18' },
        { say: 'ce qui n’est pas non plus. Donc', s: '[AC] > [AB]' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.20
  {
    id: 'I.20', n: 20, kind: 'theorem',
    fig: {
      pts: F20,
      elems: {
        BA: S('BA', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), AD: S('AD', 'k'), DC: S('DC', 'k', { dash: true }),
        BD: S('BD', 'r', { parts: ['BA', 'AD'] }),
        aADC: A('ADC', 'y', 40), aACD: A('ACD', 'r', 36), aBCD: A('BCD', 'k', 60), aACB: A('ACB', 'b', 30),
        tABC: T('ABC', 'y'), tBDC: T('BDC', 'k'),
      },
      init: ['BA', 'AC', 'BC'],
      steps: [
        { say: 'Soit le triangle [tABC]. Prolonge [BA] au-delà du sommet.', build: { tools: ['produce'], need: ['AD'] }, why: 'P2' },
        { say: 'et prends-y une droite égale à [AC] :', s: '[AD] = [?AC:BA,BC]', why: 'I.3' },
        { say: 'Trace [DC].', build: { tools: ['segment'], need: ['DC'] }, why: 'P1' },
        { s: '[aADC] = [?aACD:aBCD,aACB]', why: 'I.5' },
        { s: '[aBCD] > [aACD]', why: 'NC5' },
        { s: '[aBCD] > [aADC]', why: 'PLUS' },
        { say: 'Dans [tBDC], le plus grand angle est opposé au plus grand côté :', s: '[BD] > [BC]', why: 'I.19' },
        { say: 'Or [AD] = [AC] ; ajoutons [BA] :', s: '[BA] + [AC] = [BD]', why: 'NC2' },
        { s: '[BA] + [AC] > [BC]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.21
  {
    id: 'I.21', n: 21, kind: 'theorem',
    fig: {
      pts: F21,
      elems: {
        AB: S('AB', 'r'), AE: S('AE', 'b'), EC: S('EC', 'y'), BC: S('BC', 'k'),
        BD: S('BD', 'b'), DC: S('DC', 'r'), DE: S('DE', 'k', { dash: true }),
        AC: S('AC', 'b', { parts: ['AE', 'EC'] }), BE: S('BE', 'b', { parts: ['BD', 'DE'] }),
        aBDC: A('BDC', 'y', 30), aCED: A('CED', 'b', 30), aBAC: A('BAC', 'k', 30),
        tABC: T('ABC', 'y'),
      },
      init: ['AB', 'AE', 'EC', 'BC', 'BD', 'DC'],
      steps: [
        { say: 'Des extrémités de [BC], deux droites [BD] et [DC] se rencontrent à l’intérieur du triangle [tABC]. Prolonge [BD] jusqu’au côté.',
          build: { tools: ['produce'], need: ['DE'] }, why: 'P2' },
        { s: '[AB] + [AE] > [BE]', why: 'I.20' },
        { say: 'Ajoutons [EC] :', s: '[AB] + [AC] > [BE] + [EC]', why: 'INEGA' },
        { s: '[EC] + [DE] > [DC]', why: 'I.20' },
        { say: 'Ajoutons [BD] :', s: '[EC] + [BE] > [DC] + [BD]', why: 'INEGA' },
        { s: '[AB] + [AC] > [BD] + [DC]', why: 'PLUS' },
        { say: 'Pour les angles :', s: '[aBDC] > [aCED]', why: 'I.16' },
        { s: '[aCED] > [aBAC]', why: 'I.16' },
        { s: '[aBDC] > [aBAC]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.24
  {
    id: 'I.24', n: 24, kind: 'theorem',
    fig: {
      pts: F24,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        DG: S('DG', 'k'), EG: S('EG', 'y', { dash: true }), FG: S('FG', 'k', { dash: true }),
        aBAC: A('BAC', 'k', 30), aEDF: A('EDF', 'k', 30), aEDG: A('EDG', 'r', 46),
        aDFG: A('DFG', 'y', 26), aDGF: A('DGF', 'b', 26), aEGF: A('EGF', 'r', 44), aEFG: A('EFG', 'k', 44),
        tABC: T('ABC', 'y'), tDEG: T('DEG', 'y'), tEFG: T('EFG', 'k'),
      },
      init: ['AB', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Deux côtés égaux chacun à chacun, mais l’angle compris plus grand :', s: '[AB] = [DE] , [AC] = [DF] , [aBAC] > [aEDF]', why: 'HYP' },
        { say: 'Sur [DE], construis un angle égal à [aBAC], et prends sur son côté une droite égale à [DF] :', show: ['DG'], s: '[aEDG] = [aBAC]', why: 'I.23' },
        { s: '[DG] = [?DF:DE,EF]', why: 'I.3' },
        { say: 'Trace [EG] et [FG].', build: { tools: ['segment'], need: ['EG', 'FG'] }, why: 'P1' },
        { say: 'Dans [tABC] et [tDEG] : [AB] = [DE], [AC] = [DG], [aBAC] = [aEDG] ; donc', s: '[BC] = [?EG:EF,FG]', why: 'I.4' },
        { s: '[aDFG] = [?aDGF:aEGF,aEFG]', why: 'I.5' },
        { s: '[aDGF] > [aEGF]', why: 'NC5' },
        { s: '[aEFG] > [aDFG]', why: 'NC5' },
        { s: '[aEFG] > [aEGF]', why: 'PLUS' },
        { say: 'Dans [tEFG], le plus grand angle est opposé au plus grand côté :', s: '[EG] > [EF]', why: 'I.19' },
        { s: '[BC] > [EF]', why: 'PLUS' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.25
  {
    id: 'I.25', n: 25, kind: 'theorem',
    fig: {
      pts: F24,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        aBAC: A('BAC', 'k', 32), aEDF: A('EDF', 'k', 32),
      },
      init: ['AB', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Deux côtés égaux chacun à chacun, mais la base plus grande :', s: '[AB] = [DE] , [AC] = [DF] , [BC] > [EF]', why: 'HYP' },
        { absurd: true, say: 'Si [aBAC] était égal à [aEDF], on aurait', s: '[BC] = [EF]', why: 'I.4' },
        { absurd: true, say: 'ce qui n’est pas. S’il était plus petit, on aurait', s: '[BC] < [EF]', why: 'I.24' },
        { say: 'ce qui n’est pas non plus. Donc', s: '[aBAC] > [aEDF]' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.26
  {
    id: 'I.26', n: 26, kind: 'theorem',
    fig: {
      pts: { A: P(230, 170), B: P(110, 450), C: P(380, 450), D: P(650, 170), E: P(530, 450), F: P(800, 450), G: at(P(110, 450), P(230, 170), 0.7) },
      elems: {
        AB0: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), DE: S('DE', 'r'), DF: S('DF', 'b'), EF: S('EF', 'y'),
        GB: S('GB', 'k'), GC: S('GC', 'k', { dash: true }),
        aA: A('BAC', 'y', 30), aB: A('ABC', 'k', 34), aC: A('ACB', 'r', 46), aGCB: A('GCB', 'b', 30),
        aD: A('EDF', 'y', 30), aE: A('DEF', 'k', 34), aF: A('DFE', 'r', 46),
        tGBC: T('GBC', 'k'), tDEF: T('DEF', 'y'),
      },
      init: ['AB0', 'AC', 'BC', 'DE', 'DF', 'EF'],
      steps: [
        { say: 'Deux angles égaux chacun à chacun, et le côté qu’ils comprennent égal :', s: '[aB] = [aE] , [aC] = [aF] , [BC] = [EF]', why: 'HYP' },
        { absurd: true, say: 'Si [AB0] n’était pas égal à [DE], l’un serait plus grand ; soit [AB0] le plus grand, et retranchons-en', show: ['GB'], s: '[GB] = [DE]', why: 'I.3' },
        { absurd: true, say: 'Trace [GC].', build: { tools: ['segment'], need: ['GC'] }, why: 'P1' },
        { absurd: true, say: 'Dans [tGBC] et [tDEF] : [GB] = [DE], [BC] = [EF], [aB] = [aE] ; donc', s: '[aGCB] = [?aF:aD,aE]', why: 'I.4' },
        { absurd: true, s: '[aGCB] = [aC]', why: 'NC1' },
        { say: 'La partie serait égale au tout : c’est absurde. Donc', s: '[AB0] = [?DE:DF,EF]', why: 'NC5' },
        { say: 'Les deux triangles ont alors deux côtés égaux et l’angle compris égal :', s: '[AC] = [DF]', why: 'I.4' },
        { s: '[aA] = [?aD:aE,aF]', why: 'I.4' },
        { say: 'Le second cas, où le côté égal est opposé à l’un des angles égaux, se démontre de même, avec I.16 au lieu de la partie et du tout.' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.27
  {
    id: 'I.27', n: 27, kind: 'theorem',
    fig: {
      pts: { A: P(100, 220), B: P(600, 220), C: P(100, 440), D: P(600, 440), E: P(300, 220), F: P(420, 440), G: P(820, 330) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), EF: S('EF', 'k'), BG: S('BG', 'r', { dash: true }), DG: S('DG', 'b', { dash: true }),
        aAEF: A('AEF', 'y', 30), aEFD: A('EFD', 'k', 30),
      },
      init: ['AB', 'CD', 'EF'],
      steps: [
        { say: 'La droite [EF] tombe sur [AB] et [CD] et fait les angles alternes égaux :', s: '[aAEF] = [aEFD]', why: 'HYP' },
        { absurd: true, say: 'Si [AB] et [CD] n’étaient pas parallèles, prolongées, elles se rencontreraient, par exemple du côté droit.', show: ['BG', 'DG'], why: 'D23' },
        { absurd: true, say: 'Dans le triangle ainsi formé, [aAEF] est un angle extérieur :', s: '[aAEF] > [aEFD]', why: 'I.16' },
        { say: 'Or ces angles sont égaux : c’est impossible. [AB] et [CD] ne se rencontrent donc d’aucun côté : elles sont parallèles.', why: 'D23' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.28
  {
    id: 'I.28', n: 28, kind: 'theorem',
    fig: {
      pts: { A: P(120, 200), B: P(780, 200), C: P(120, 460), D: P(780, 460), E: P(330, 80), F: P(590, 580), G: P(392.4, 200), H: P(527.6, 460) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), EF: S('EF', 'k'),
        aAGH: A('AGH', 'y', 36), aGHD: A('GHD', 'k', 36), aBGH: A('BGH', 'b', 30), aEGB: A('EGB', 'r', 30),
      },
      init: ['AB', 'CD', 'EF'],
      steps: [
        { say: '[EF] tombe sur [AB] et [CD], et fait l’angle extérieur égal à l’intérieur opposé :', s: '[aEGB] = [aGHD]', why: 'HYP' },
        { s: '[aEGB] = [?aAGH:aBGH]', why: 'I.15' },
        { s: '[aAGH] = [aGHD]', why: 'NC1' },
        { say: 'Les angles alternes sont égaux : [AB] et [CD] sont parallèles.', why: 'I.27' },
        { say: 'Second cas : les angles intérieurs du même côté valent deux droits.', s: '[aBGH] + [aGHD] = [2R]', why: 'HYP' },
        { s: '[aAGH] + [aBGH] = [2R]', why: 'I.13' },
        { s: '[aAGH] + [aBGH] = [aBGH] + [aGHD]', why: 'NC1' },
        { s: '[aAGH] = [?aGHD:aBGH]', why: 'NC3' },
        { say: 'Et l’on conclut comme plus haut.', why: 'I.27' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.30
  {
    id: 'I.30', n: 30, kind: 'theorem',
    fig: {
      pts: F30,
      elems: {
        AB: S('AB', 'r'), EF: S('EF', 'y'), CD: S('CD', 'b'), XY: S('XY', 'k'),
        aAGH: A('AGH', 'k', 30), aGHF: A('GHF', 'r', 30), aGHE: A('GHE', 'b', 30), aBGH: A('BGH', 'b', 26), aHKD: A('HKD', 'y', 30),
      },
      init: ['AB', 'EF', 'CD', 'XY'],
      steps: [
        { say: '[AB] et [CD] sont toutes deux parallèles à [EF] ; la droite [XY] les coupe.' },
        { say: '[XY] tombe sur les parallèles [AB] et [EF] :', s: '[aAGH] = [?aGHF:aGHE,aBGH]', why: 'I.29' },
        { say: '[XY] tombe sur les parallèles [EF] et [CD] :', s: '[aGHF] = [?aHKD:aGHE,aBGH]', why: 'I.29' },
        { s: '[aAGH] = [aHKD]', why: 'NC1' },
        { say: 'Les angles alternes sont égaux : [AB] et [CD] sont parallèles.', why: 'I.27' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.33
  {
    id: 'I.33', n: 33, kind: 'theorem',
    fig: {
      pts: { A: P(220, 180), B: P(620, 180), C: P(120, 450), D: P(520, 450) },
      elems: {
        AB: S('AB', 'r'), CD: S('CD', 'b'), AC: S('AC', 'y'), BD: S('BD', 'k'), BC: S('BC', 'k', { dash: true }),
        aABC: A('ABC', 'y', 40), aBCD: A('BCD', 'r', 40), aACB: A('ACB', 'b', 62), aCBD: A('CBD', 'k', 62),
        tABC: T('ABC', 'y'), tDCB: T('DCB', 'b'),
      },
      init: ['AB', 'CD'],
      steps: [
        { say: '[AB] et [CD] sont égales et parallèles :', s: '[AB] = [CD]', why: 'HYP' },
        { say: 'Joins leurs extrémités, du même côté.', build: { tools: ['segment'], need: ['AC', 'BD'] }, why: 'P1' },
        { say: 'Trace la diagonale [BC].', build: { tools: ['segment'], need: ['BC'] }, why: 'P1' },
        { s: '[aABC] = [?aBCD:aACB,aCBD]', why: 'I.29' },
        { say: 'Dans [tABC] et [tDCB] : [AB] = [CD], [BC] est commun, [aABC] = [aBCD] ; donc', s: '[AC] = [?BD:AB,BC]', why: 'I.4' },
        { s: '[aACB] = [?aCBD:aABC,aBCD]', why: 'I.4' },
        { say: 'Ces angles alternes étant égaux, [AC] et [BD] sont parallèles.', why: 'I.27' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.36
  {
    id: 'I.36', n: 36, kind: 'theorem',
    fig: {
      pts: { A: P(100, 200), D: P(300, 200), E: P(470, 200), H: P(670, 200), B: P(170, 460), C: P(370, 460), F: P(560, 460), G: P(760, 460) },
      elems: {
        AD: S('AD', 'k'), DE: S('DE', 'k', { dash: true }), EH: S('EH', 'k'), BC: S('BC', 'y'), CF: S('CF', 'k', { dash: true }), FG: S('FG', 'y'),
        AB: S('AB', 'r'), DC: S('DC', 'r'), EF: S('EF', 'b'), HG: S('HG', 'b'), BE: S('BE', 'k', { dash: true }), CH: S('CH', 'k', { dash: true }),
        pABCD: T('ABCD', 'r'), pEFGH: T('EFGH', 'b'), pEBCH: T('EBCH', 'y'),
      },
      init: ['AD', 'DE', 'EH', 'BC', 'CF', 'FG', 'AB', 'DC', 'EF', 'HG'],
      steps: [
        { say: 'Les parallélogrammes [pABCD] et [pEFGH] sont sur des bases égales et entre les mêmes parallèles :', s: '[BC] = [FG]', why: 'HYP' },
        { say: 'Trace [BE] et [CH].', build: { tools: ['segment'], need: ['BE', 'CH'] }, why: 'P1' },
        { s: '[FG] = [EH]', why: 'I.34' },
        { s: '[BC] = [?EH:EF,CH]', why: 'NC1' },
        { say: '[BC] et [EH] sont égales et parallèles ; donc', s: '[BE] = [?CH:EF,BC]', why: 'I.33' },
        { say: '[pEBCH] est donc un parallélogramme, sur la même base [BC] que [pABCD] :', s: '[pABCD] = [pEBCH]', why: 'I.35' },
        { say: 'et sur la même base [EH] que [pEFGH] :', s: '[pEBCH] = [pEFGH]', why: 'I.35' },
        { s: '[pABCD] = [pEFGH]', why: 'NC1' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.37
  {
    id: 'I.37', n: 37, kind: 'theorem',
    fig: {
      pts: { B: P(260, 460), C: P(560, 460), A: P(330, 220), D: P(500, 220), E: P(30, 220), F: P(800, 220) },
      elems: {
        AD: S('AD', 'k', { dash: true }), EA: S('EA', 'k', { dash: true }), DF: S('DF', 'k', { dash: true }), BC: S('BC', 'y'),
        AB: S('AB', 'r'), AC: S('AC', 'r'), DB: S('DB', 'b'), DC: S('DC', 'b'), BE: S('BE', 'r', { dash: true }), CF: S('CF', 'b', { dash: true }),
        tABC: T('ABC', 'r'), tDBC: T('DBC', 'b'), pEBCA: T('EBCA', 'r'), pDBCF: T('DBCF', 'b'), qABCD: T('ABCD', 'k'),
      },
      init: ['AD', 'BC', 'AB', 'AC', 'DB', 'DC'],
      steps: [
        { say: 'Les triangles [tABC] et [tDBC] ont la même base [BC], et leurs sommets sont sur une même parallèle [AD] à la base.' },
        { say: 'Prolonge [AD] des deux côtés.', build: { tools: ['produce'], need: ['EA', 'DF'] }, why: 'P2' },
        { say: 'Mène une parallèle à [AC] par l’extrémité gauche de la base, et une parallèle à [DB] par l’extrémité droite.', build: { tools: ['parallel'], need: ['BE', 'CF'] }, why: 'I.31' },
        { s: '[pEBCA] = [?pDBCF:qABCD]', why: 'I.35' },
        { s: '[pEBCA] = 2 × [tABC]', why: 'I.34' },
        { s: '[pDBCF] = 2 × [tDBC]', why: 'I.34' },
        { s: '[tABC] = [tDBC]', why: 'MOIT' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.38
  {
    id: 'I.38', n: 38, kind: 'theorem',
    fig: {
      pts: { B: P(120, 460), C: P(360, 460), E: P(480, 460), F: P(720, 460), A: P(260, 220), D: P(560, 220), G: P(20, 220), H: P(800, 220) },
      elems: {
        AD: S('AD', 'k', { dash: true }), GA: S('GA', 'k', { dash: true }), DH: S('DH', 'k', { dash: true }),
        BC: S('BC', 'y'), CE: S('CE', 'k', { dash: true }), EF: S('EF', 'y'),
        AB: S('AB', 'r'), AC: S('AC', 'r'), DE: S('DE', 'b'), DF: S('DF', 'b'), BG: S('BG', 'r', { dash: true }), FH: S('FH', 'b', { dash: true }),
        tABC: T('ABC', 'r'), tDEF: T('DEF', 'b'), pGBCA: T('GBCA', 'r'), pDEFH: T('DEFH', 'b'), qACED: T('ACED', 'k'),
      },
      init: ['AD', 'BC', 'CE', 'EF', 'AB', 'AC', 'DE', 'DF'],
      steps: [
        { say: 'Les triangles [tABC] et [tDEF] sont sur des bases égales et entre les mêmes parallèles :', s: '[BC] = [EF]', why: 'HYP' },
        { say: 'Prolonge [AD] des deux côtés.', build: { tools: ['produce'], need: ['GA', 'DH'] }, why: 'P2' },
        { say: 'Mène une parallèle à [AC] par l’extrémité gauche de la première base, et une parallèle à [DE] par l’extrémité droite de la seconde.',
          build: { tools: ['parallel'], need: ['BG', 'FH'] }, why: 'I.31' },
        { s: '[pGBCA] = [?pDEFH:qACED]', why: 'I.36' },
        { s: '[pGBCA] = 2 × [tABC]', why: 'I.34' },
        { s: '[pDEFH] = 2 × [tDEF]', why: 'I.34' },
        { s: '[tABC] = [tDEF]', why: 'MOIT' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.39
  {
    id: 'I.39', n: 39, kind: 'theorem',
    fig: {
      pts: { B: P(250, 460), C: P(580, 460), A: P(340, 220), D: P(520, 220), E: at(P(250, 460), P(520, 220), 0.8) },
      elems: {
        BC: S('BC', 'y'), AB: S('AB', 'r'), AC: S('AC', 'r'), DB: S('DB', 'b'), DC: S('DC', 'b'),
        AD: S('AD', 'k', { dash: true }), AE: S('AE', 'k', { dash: true }), EC: S('EC', 'k'),
        tABC: T('ABC', 'r'), tDBC: T('DBC', 'b'), tEBC: T('EBC', 'k'),
      },
      init: ['BC', 'AB', 'AC', 'DB', 'DC'],
      steps: [
        { say: 'Deux triangles égaux sont sur la même base [BC], du même côté :', s: '[tABC] = [tDBC]', why: 'HYP' },
        { say: 'Joins leurs sommets.', build: { tools: ['segment'], need: ['AD'] }, why: 'P1' },
        { absurd: true, say: 'Si [AD] n’était pas parallèle à [BC], mène par le premier sommet la parallèle [AE] à [BC], et trace [EC].', show: ['AE', 'EC'], why: 'I.31' },
        { absurd: true, s: '[tABC] = [?tEBC:tDBC]', why: 'I.37' },
        { absurd: true, s: '[tDBC] = [tEBC]', why: 'NC1' },
        { say: 'Le plus grand serait égal au plus petit : c’est absurde. Donc [AD] est parallèle à [BC].', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.40
  {
    id: 'I.40', n: 40, kind: 'theorem',
    fig: {
      pts: { B: P(120, 460), C: P(360, 460), E: P(480, 460), F: P(720, 460), A: P(260, 220), D: P(560, 220), G: at(P(480, 460), P(560, 220), 0.8) },
      elems: {
        BC: S('BC', 'y'), CE: S('CE', 'k', { dash: true }), EF: S('EF', 'y'), AB: S('AB', 'r'), AC: S('AC', 'r'), DE: S('DE', 'b'), DF: S('DF', 'b'),
        AD: S('AD', 'k', { dash: true }), AG: S('AG', 'k', { dash: true }), GF: S('GF', 'k'),
        tABC: T('ABC', 'r'), tDEF: T('DEF', 'b'), tGEF: T('GEF', 'k'),
      },
      init: ['BC', 'CE', 'EF', 'AB', 'AC', 'DE', 'DF'],
      steps: [
        { say: 'Deux triangles égaux sont sur des bases égales, du même côté :', s: '[BC] = [EF] , [tABC] = [tDEF]', why: 'HYP' },
        { say: 'Joins leurs sommets.', build: { tools: ['segment'], need: ['AD'] }, why: 'P1' },
        { absurd: true, say: 'Si [AD] n’était pas parallèle à la base, mène par le premier sommet la parallèle [AG], qui coupe [DE], et trace [GF].', show: ['AG', 'GF'], why: 'I.31' },
        { absurd: true, s: '[tABC] = [?tGEF:tDEF]', why: 'I.38' },
        { absurd: true, s: '[tDEF] = [tGEF]', why: 'NC1' },
        { say: 'Le plus grand serait égal au plus petit : c’est absurde. Donc [AD] est parallèle à la base.', why: 'NC5' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.42
  {
    id: 'I.42', n: 42, kind: 'problem',
    given: {
      pts: { A: [170, 170], B: [90, 430], C: [350, 430], D: [560, 500], E: [800, 500], F: [650, 360] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'A', q: 'C', c: 'b' }, { p: 'B', q: 'C', c: 'y' }, { p: 'D', q: 'E', c: 'k' }, { p: 'D', q: 'F', c: 'k' }],
      angles: [['E', 'D', 'F', 'y', 46]],
    },
    par: 4,
    goal(Q) {
      const { A: a, B: b, C: c, D: d, E: e, F: f } = Q.P;
      return findParallelogram(Q, { aire: area([a, b, c]), theta: G.angleAt(e, d, f) }) ? {} : null;
    },
    hints: [
      'Partage la base du triangle en deux (outil Milieu).',
      'Au milieu, sur la moitié de la base, construis un angle égal à l’angle donné (outil Report d’angle), du côté du sommet.',
      'Par le sommet du triangle, mène la parallèle à la base ; par l’extrémité de la base, la parallèle au côté de l’angle.',
      'Marque les points d’intersection : le parallélogramme a la moitié de la base et la même hauteur que le triangle, donc il lui est égal (I.41).',
    ],
  },
  // ----------------------------------------------------------------- I.43
  {
    id: 'I.43', n: 43, kind: 'theorem',
    fig: {
      pts: F43,
      elems: {
        AB: S('AB', 'r'), DC: S('DC', 'r'), AD: S('AD', 'b'), BC: S('BC', 'b'), AC: S('AC', 'k', { dash: true }), EF: S('EF', 'y'), HG: S('HG', 'y'),
        pABCD: T('ABCD', 'y'), tABC: T('ABC', 'y'), tACD: T('ACD', 'b'),
        tAEK: T('AEK', 'r'), tAHK: T('AHK', 'b'), tKGC: T('KGC', 'y'), tKFC: T('KFC', 'k'),
        pAEKH: T('AEKH', 'r'), pKGCF: T('KGCF', 'y'), pEBGK: T('EBGK', 'b'), pHKFD: T('HKFD', 'k'),
      },
      init: ['AB', 'DC', 'AD', 'BC', 'AC', 'EF', 'HG'],
      steps: [
        { say: 'Dans le parallélogramme [pABCD], autour de la diagonale, sont les parallélogrammes [pAEKH] et [pKGCF] ; [pEBGK] et [pHKFD] sont leurs compléments.' },
        { s: '[tABC] = [?tACD:tAEK,tKGC]', why: 'I.34' },
        { s: '[tAEK] = [?tAHK:tKFC,tABC]', why: 'I.34' },
        { s: '[tKGC] = [?tKFC:tAHK,tAEK]', why: 'I.34' },
        { say: 'Ajoutons ces égalités :', s: '[tAEK] + [tKGC] = [tAHK] + [tKFC]', why: 'NC2' },
        { say: 'Retranchons-les des triangles égaux [tABC] et [tACD] :', s: '[pEBGK] = [?pHKFD:pAEKH,pKGCF]', why: 'NC3' },
      ],
    },
  },
  // ----------------------------------------------------------------- I.44
  {
    id: 'I.44', n: 44, kind: 'problem',
    given: {
      pts: { A: [300, 330], B: [450, 330], T: [110, 110], U: [60, 230], V: [200, 230], D: [600, 560], E: [800, 560], F: [690, 450] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'T', q: 'U', c: 'b' }, { p: 'T', q: 'V', c: 'b' }, { p: 'U', q: 'V', c: 'b' },
        { p: 'D', q: 'E', c: 'k' }, { p: 'D', q: 'F', c: 'k' }],
      angles: [['E', 'D', 'F', 'y', 46]],
    },
    par: 14,
    goal(Q) {
      const { A: a, B: b, T: t, U: u, V: v, D: d, E: e, F: f } = Q.P;
      return findParallelogram(Q, { aire: area([t, u, v]), theta: G.angleAt(e, d, f), fixed: [a, b] }) ? {} : null;
    },
    hints: [
      'C’est le problème le plus difficile du livre. Commence par construire, comme en I.42, un parallélogramme égal au triangle bleu, dans l’angle donné, dont un côté prolonge la droite rouge au-delà de son extrémité droite.',
      'Pour cela : prolonge la droite rouge, reporte la moitié de la base du triangle à partir de son extrémité, copie l’angle donné à cette extrémité, et reporte la hauteur du triangle (perpendiculaire et compas) pour mener la parallèle du haut.',
      'Par l’extrémité gauche de la droite rouge, mène la parallèle aux côtés obliques de ce parallélogramme ; elle coupe le côté du haut prolongé.',
      'Joins ce point à l’extrémité droite de la droite rouge, et prolonge cette diagonale jusqu’au côté oblique droit prolongé vers le bas.',
      'Par ce dernier point, mène la parallèle à la droite rouge ; prolonge aussi vers le bas le côté oblique gauche. Le complément ainsi formé sur la droite rouge est égal au premier parallélogramme (I.43).',
    ],
  },
  // ----------------------------------------------------------------- I.45
  {
    id: 'I.45', n: 45, kind: 'problem',
    given: {
      pts: { A: [167, 278], B: [111, 470], C: [311, 510], D: [351, 302], E: [600, 560], F: [800, 560], G: [690, 440] },
      lines: [{ p: 'A', q: 'B', c: 'r' }, { p: 'B', q: 'C', c: 'b' }, { p: 'C', q: 'D', c: 'y' }, { p: 'D', q: 'A', c: 'k' },
        { p: 'E', q: 'F', c: 'k' }, { p: 'E', q: 'G', c: 'k' }],
      angles: [['F', 'E', 'G', 'y', 46]],
    },
    par: 2,
    goal(Q) {
      const { A: a, B: b, C: c, D: d, E: e, F: f, G: g } = Q.P;
      return findParallelogram(Q, { aire: area([a, b, c, d]), theta: G.angleAt(f, e, g) }) ? {} : null;
    },
    hints: [
      'Partage la figure en deux triangles par une diagonale.',
      'Construis, dans l’angle donné, un parallélogramme égal au premier triangle (outil Parallélogramme, I.42).',
      'Applique sur un côté de ce parallélogramme, dans le même angle, un parallélogramme égal au second triangle (outil Application, I.44), de façon que les deux n’en forment qu’un.',
    ],
  },
  // ----------------------------------------------------------------- I.48
  {
    id: 'I.48', n: 48, kind: 'theorem',
    fig: {
      gs: 0.2,
      pts: F48,
      elems: {
        AB: S('AB', 'r'), AC: S('AC', 'b'), BC: S('BC', 'y'), AD: S('AD', 'r', { dash: true }), DC: S('DC', 'y', { dash: true }),
        sqBA: T(['B', 'A', 'B1', 'B2'], 'r'), sqAC: T(['A', 'C', 'C1', 'C2'], 'b'), sqBC: T(['B', 'C', 'E1', 'E2'], 'y'),
        sqDA: T(['D', 'A', 'D1', 'D2'], 'r'), sqDC: T(['D', 'C', 'F1', 'F2'], 'y'),
        aBAC: A('BAC', 'k', 26), aDAC: A('DAC', 'r', 26), aACB: A('ACB', 'b', 34), aABC: A('ABC', 'y', 34),
        tBAC: T('BAC', 'y'), tDAC: T('DAC', 'r'),
      },
      init: ['AB', 'AC', 'BC'],
      steps: [
        { say: 'Le carré d’un côté est égal aux carrés des deux autres :', s: '[sqBC] = [sqBA] + [sqAC]', why: 'HYP' },
        { say: 'Au sommet commun, élève une perpendiculaire à [AC].', build: { tools: ['perp'], need: ['AD'] }, why: 'I.11' },
        { say: 'et prends-y une droite égale à [AB] :', s: '[AD] = [?AB:AC,BC]', why: 'I.3' },
        { say: 'Trace [DC].', build: { tools: ['segment'], need: ['DC'] }, why: 'P1' },
        { say: 'Les carrés de droites égales coïncident :', s: '[sqDA] = [sqBA]', why: 'NC4' },
        { say: 'Ajoutons [sqAC] :', s: '[sqDA] + [sqAC] = [sqBA] + [sqAC]', why: 'NC2' },
        { say: 'L’angle [aDAC] est droit :', s: '[sqDC] = [sqDA] + [sqAC]', why: 'I.47' },
        { s: '[sqDC] = [?sqBC:sqBA,sqAC]', why: 'NC1' },
        { say: 'Des carrés égaux ont des côtés égaux :', s: '[DC] = [?BC:AC,AB]' },
        { say: 'Dans [tDAC] et [tBAC] : [AD] = [AB], [AC] est commun, [DC] = [BC] ; donc', s: '[aBAC] = [?aDAC:aACB,aABC]', why: 'I.8' },
        { s: '[aBAC] = [R]', why: 'NC1' },
      ],
    },
  },
];
