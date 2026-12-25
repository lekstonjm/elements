// Livre V : les rapports. Les grandeurs sont des barres de couleur, à la
// manière de Byrne ; un multiple est une rangée de copies mises bout à bout.
//
// Trois « expériences » (kind: 'balance') ouvrent le livre : on y pèse des
// multiples sur la balance d'Eudoxe. Puis les propositions, démontrées comme
// celles des livres précédents.

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const P = (x, y) => ({ x, y });

/**
 * Une rangée de barres à la suite, de gauche à droite, à la hauteur y.
 * spec : [[nom du point de départ], [longueur, couleur, nom du point d'arrivée], ...]
 * Les points sans nom reçoivent un nom caché (« _… », sans étiquette).
 * Renvoie { pts, elems, ids } : ids = identifiants des barres, dans l'ordre.
 */
function row(tag, y, x0, start, bars) {
  const pts = { [start]: P(x0, y) }, elems = {}, ids = [];
  let x = x0, prev = start;
  bars.forEach(([len, c, name], i) => {
    x += len;
    const k = name || `_${tag}${i + 1}`;
    pts[k] = P(x, y);
    const id = `${tag}${i + 1}`;
    elems[id] = S([prev, k], c);
    ids.push(id);
    prev = k;
  });
  return { pts, elems, ids };
}
/** Assemble des rangées et des barres composées en une figure. */
function bars(rows, composites, extra = {}) {
  const fig = { bars: true, gs: 0.36, pts: {}, elems: {}, ...extra };
  for (const r of rows) { Object.assign(fig.pts, r.pts); Object.assign(fig.elems, r.elems); }
  for (const [id, [a, b, parts, c]] of Object.entries(composites)) fig.elems[id] = S([a, b], c, { parts });
  return fig;
}
const rep = (n, len, c, last) => Array.from({ length: n }, (_, i) => [len, c, i === n - 1 ? last : undefined]);

// ------------------------------------------------------------ expériences --
export const BALANCES = [
  {
    id: 'V.D3', book: 5, n: 0, def: 3, ord: 500.03, kind: 'balance', mode: 'approx',
    title: 'Le côté et la diagonale',
    text: 'Peser le côté d’un carré contre sa diagonale, et voir qu’aucun nombre de côtés n’égale jamais un nombre de diagonales.',
    mags: { A: { len: 60, c: 'r', name: 'le côté' }, B: { len: 60 * Math.SQRT2, c: 'b', name: 'la diagonale' } },
    rows: [['A', 'B']], max: 24, tol: 1 / 20,
    intro: 'Le rouge est le côté d’un carré, le bleu sa diagonale. Mets bout à bout des côtés d’une part, des diagonales de l’autre, et cherche à faire tomber la balance juste.',
    goalText: 'Trouve des multiples dont la différence est plus petite que le vingtième du côté.',
    done: 'Si près… et pourtant jamais égal : aussi loin que tu ailles, la balance ne tombe pas juste. Aucune unité, si petite soit-elle, ne mesure à la fois le côté et la diagonale. Les nombres ne suffisent pas à dire leur rapport : c’est pourquoi Eudoxe le définit par les multiples (Déf. V.5).',
  },
  {
    id: 'V.D5', book: 5, n: 0, def: 5, ord: 500.05, kind: 'balance', mode: 'same',
    title: 'Le même rapport',
    text: 'Le rouge est au bleu comme le jaune est au noir : des équimultiples quelconques penchent toujours ensemble.',
    mags: {
      A: { len: 46, c: 'r' }, B: { len: 46 * 1.618034, c: 'b' },
      C: { len: 62, c: 'y' }, D: { len: 62 * 1.618034, c: 'k' },
    },
    rows: [['A', 'B'], ['C', 'D']], max: 12,
    intro: 'En haut, des multiples du rouge contre des multiples du bleu ; en bas, les mêmes multiples du jaune contre le noir. Le premier curseur multiplie le rouge et le jaune ensemble, le second le bleu et le noir.',
    goalText: 'Fais au moins quatre pesées, en faisant pencher la balance du haut d’un côté puis de l’autre, et regarde celle du bas.',
    done: 'Quels que soient les multiples, les deux balances penchent ensemble : c’est ce que veut dire « le rouge est au bleu comme le jaune est au noir » (Déf. V.5). On n’a jamais eu besoin de mesurer leur rapport par un nombre.',
  },
  {
    id: 'V.D7', book: 5, n: 0, def: 7, ord: 500.07, kind: 'balance', mode: 'greater',
    title: 'Un plus grand rapport',
    text: 'Trouver les multiples qui prouvent que le rouge a avec le bleu un plus grand rapport que le jaune avec le noir.',
    mags: {
      A: { len: 54, c: 'r' }, B: { len: 54 * 1.48, c: 'b' },
      C: { len: 58, c: 'y' }, D: { len: 58 * 1.55, c: 'k' },
    },
    rows: [['A', 'B'], ['C', 'D']], max: 12,
    intro: 'Ces rapports se ressemblent beaucoup. Mais ils ne sont pas les mêmes : il existe des multiples pour lesquels les deux balances ne sont pas d’accord.',
    goalText: 'Trouve des multiples où le rouge l’emporte en haut, mais où le jaune ne l’emporte pas en bas.',
    done: 'Ces multiples suffisent : le rouge a avec le bleu un plus grand rapport que le jaune avec le noir (Déf. V.7).',
  },
];

// ------------------------------------------------------------ propositions --
// V.1 — m·E + m·F = m·(E + F)
const V1 = (() => {
  const e = row('e', 100, 80, '_e0', [[60, 'r', '_e1'], [50, 'b', '_f1']]);
  const ab = row('ab', 230, 80, 'A', [[60, 'r', 'G'], [60, 'r', 'H'], [60, 'r', 'B']]);
  const cd = row('cd', 330, 80, 'C', [[50, 'b', 'K'], [50, 'b', 'L'], [50, 'b', 'D']]);
  const w = row('w', 470, 80, '_w0', [[60, 'r'], [50, 'b'], [60, 'r'], [50, 'b'], [60, 'r'], [50, 'b']]);
  const f = bars([e, ab, cd, w], {
    E: ['_e0', '_e1', ['e1'], 'r'], F: ['_e1', '_f1', ['e2'], 'b'], EF: ['_e0', '_f1', ['E', 'F'], 'r'],
    AG: ['A', 'G', ['ab1'], 'r'], GH: ['G', 'H', ['ab2'], 'r'], HB: ['H', 'B', ['ab3'], 'r'], AB: ['A', 'B', ['AG', 'GH', 'HB'], 'r'],
    CK: ['C', 'K', ['cd1'], 'b'], KL: ['K', 'L', ['cd2'], 'b'], LD: ['L', 'D', ['cd3'], 'b'], CD: ['C', 'D', ['CK', 'KL', 'LD'], 'b'],
    W: ['_w0', '_w6', w.ids, 'r'],
  });
  f.init = ['e1', 'e2', ...ab.ids, ...cd.ids];
  f.steps = [
    { say: 'AB contient E autant de fois que CD contient F :', s: '[AB] = 3 × [E] , [CD] = 3 × [F]', why: 'HYP' },
    { say: 'Chaque partie de AB est égale à E, chaque partie de CD à F. Prends-les deux à deux :', s: '[AG] + [CK] = [?EF:E,AB]', why: 'NC2' },
    { s: '[GH] + [KL] = [EF]', why: 'NC2' },
    { s: '[HB] + [LD] = [EF]', why: 'NC2' },
    { say: 'Range toutes ces parties à la suite, deux à deux :', show: w.ids, s: '[W] = [AB] + [CD]', why: 'TOUT' },
    { s: '[W] = 3 × [?EF:E,F]', why: 'TOUT' },
    { say: 'Autant de fois E est dans AB, autant de fois E et F ensemble sont dans AB et CD ensemble :', s: '[AB] + [CD] = 3 × [EF]', why: 'NC1' },
  ];
  return f;
})();

// V.2 — m·C + n·C et m·F + n·F
const V2 = (() => {
  const c = row('c', 90, 80, '_c0', [[50, 'r', '_c1']]);
  const fr = row('f', 150, 80, '_f0', [[60, 'b', '_f1']]);
  const ag = row('ag', 280, 80, 'A', [...rep(3, 50, 'r', 'B'), ...rep(2, 50, 'y', 'G')]);
  const dh = row('dh', 400, 80, 'D', [...rep(3, 60, 'b', 'E'), ...rep(2, 60, 'k', 'H')]);
  const f = bars([c, fr, ag, dh], {
    C: ['_c0', '_c1', ['c1'], 'r'], F: ['_f0', '_f1', ['f1'], 'b'],
    AB: ['A', 'B', ag.ids.slice(0, 3), 'r'], BG: ['B', 'G', ag.ids.slice(3), 'y'], AG: ['A', 'G', ['AB', 'BG'], 'r'],
    DE: ['D', 'E', dh.ids.slice(0, 3), 'b'], EH: ['E', 'H', dh.ids.slice(3), 'k'], DH: ['D', 'H', ['DE', 'EH'], 'b'],
  });
  f.init = ['c1', 'f1', ...ag.ids, ...dh.ids];
  f.steps = [
    { say: 'La première est le même multiple de la deuxième que la troisième l’est de la quatrième :', s: '[AB] = 3 × [C] , [DE] = 3 × [F]', why: 'HYP' },
    { say: 'et la cinquième, le même multiple de la deuxième que la sixième l’est de la quatrième :', s: '[BG] = 2 × [C] , [EH] = 2 × [F]', why: 'HYP' },
    { say: 'AB a autant de parties égales à C que DE en a d’égales à F ; et de même BG et EH. Donc AG en a autant que DH :', s: '[AG] = 5 × [C]', why: 'TOUT' },
    { s: '[DH] = 5 × [?F:C]', why: 'TOUT' },
    { say: 'Le nombre des parties importe peu : la première et la cinquième ensemble sont le même multiple de la deuxième que la troisième et la sixième ensemble le sont de la quatrième.' },
  ];
  return f;
})();

// V.3 — un multiple d'un multiple
const V3 = (() => {
  const b = row('b', 80, 80, '_b0', [[40, 'r', '_b1']]);
  const a = row('a', 80, 220, '_a0', [[40, 'r'], [40, 'r', '_a2']]);
  const d = row('d', 150, 80, '_d0', [[45, 'b', '_d1']]);
  const c = row('c', 150, 220, '_c0', [[45, 'b'], [45, 'b', '_c2']]);
  const ef = row('ef', 290, 80, 'E', [[80, 'r', 'K'], [80, 'r', 'L'], [80, 'r', 'F']]);
  const gh = row('gh', 400, 80, 'G', [[90, 'b', 'M'], [90, 'b', 'N'], [90, 'b', 'H']]);
  const f = bars([b, a, d, c, ef, gh], {
    B: ['_b0', '_b1', ['b1'], 'r'], A: ['_a0', '_a2', a.ids, 'r'], D: ['_d0', '_d1', ['d1'], 'b'], C: ['_c0', '_c2', c.ids, 'b'],
    EK: ['E', 'K', ['ef1'], 'r'], KL: ['K', 'L', ['ef2'], 'r'], EL: ['E', 'L', ['EK', 'KL'], 'r'], EF: ['E', 'F', ef.ids, 'r'],
    GM: ['G', 'M', ['gh1'], 'b'], MN: ['M', 'N', ['gh2'], 'b'], GN: ['G', 'N', ['GM', 'MN'], 'b'], GH: ['G', 'H', gh.ids, 'b'],
  });
  f.init = ['b1', ...a.ids, 'd1', ...c.ids, ...ef.ids, ...gh.ids];
  f.steps = [
    { say: 'A est le même multiple de B que C l’est de D :', s: '[A] = 2 × [B] , [C] = 2 × [D]', why: 'HYP' },
    { say: 'Prends des équimultiples de A et de C :', s: '[EF] = 3 × [A] , [GH] = 3 × [C]', why: 'HYP' },
    { say: 'Partage EF en parties égales à A, et GH en parties égales à C :', s: '[EK] = [A] , [GM] = [C]', why: 'HYP' },
    { s: '[EK] = 2 × [B] , [GM] = 2 × [D]', why: 'NC1' },
    { s: '[KL] = 2 × [B] , [MN] = 2 × [D]', why: 'NC1' },
    { say: 'Ajoute les deux premières parties :', s: '[EL] = 4 × [B] , [GN] = 4 × [D]', why: 'V.2' },
    { say: 'puis la troisième :', s: '[EF] = 6 × [B]', why: 'V.2' },
    { s: '[GH] = 6 × [?D:B,C]', why: 'V.2' },
  ];
  return f;
})();

// V.4 — les équimultiples de grandeurs proportionnelles sont proportionnels
const V4 = (() => {
  const a = 40, b = 56, c = 48, d = 67.2;
  const top = row('t', 70, 50, '_t0', [[a, 'r', '_t1']]);
  const top2 = row('u', 70, 150, '_u0', [[b, 'b', '_u1']]);
  const top3 = row('v', 70, 470, '_v0', [[c, 'y', '_v1']]);
  const top4 = row('x', 70, 580, '_x0', [[d, 'k', '_x1']]);
  const e = row('E', 160, 50, '_E0', rep(2, a, 'r', '_E2'));
  const g = row('G', 160, 470, '_G0', rep(2, c, 'y', '_G2'));
  const fr = row('F', 225, 50, '_F0', rep(3, b, 'b', '_F3'));
  const h = row('H', 225, 470, '_H0', rep(3, d, 'k', '_H3'));
  const k = row('K', 330, 50, '_K0', rep(3, 2 * a, 'r', '_K3'));
  const l = row('L', 330, 470, '_L0', rep(3, 2 * c, 'y', '_L3'));
  const m = row('M', 410, 50, '_M0', rep(2, 3 * b, 'b', '_M2'));
  const n = row('N', 410, 470, '_N0', rep(2, 3 * d, 'k', '_N2'));
  const f = bars([top, top2, top3, top4, e, g, fr, h, k, l, m, n], {
    A: ['_t0', '_t1', ['t1'], 'r'], B: ['_u0', '_u1', ['u1'], 'b'], C: ['_v0', '_v1', ['v1'], 'y'], D: ['_x0', '_x1', ['x1'], 'k'],
    E: ['_E0', '_E2', e.ids, 'r'], G: ['_G0', '_G2', g.ids, 'y'], F: ['_F0', '_F3', fr.ids, 'b'], H: ['_H0', '_H3', h.ids, 'k'],
    K: ['_K0', '_K3', k.ids, 'r'], L: ['_L0', '_L3', l.ids, 'y'], M: ['_M0', '_M2', m.ids, 'b'], N: ['_N0', '_N2', n.ids, 'k'],
  }, { gs: 0.3 });
  f.init = ['t1', 'u1', 'v1', 'x1', ...e.ids, ...g.ids, ...fr.ids, ...h.ids];
  f.steps = [
    { say: 'Le rouge est au bleu comme le jaune est au noir :', s: '[A] : [B] = [C] : [D]', why: 'HYP' },
    { say: 'Prends des équimultiples de A et de C,', s: '[E] = 2 × [A] , [G] = 2 × [C]', why: 'HYP' },
    { say: 'et d’autres équimultiples de B et de D :', s: '[F] = 3 × [B] , [H] = 3 × [D]', why: 'HYP' },
    { say: 'Prends maintenant des équimultiples quelconques de E et de G,', show: [...k.ids, ...l.ids], s: '[K] = 3 × [E] , [L] = 3 × [G]', why: 'VD2' },
    { say: 'et d’autres de F et de H :', show: [...m.ids, ...n.ids], s: '[M] = 2 × [F] , [N] = 2 × [H]', why: 'VD2' },
    { say: 'K et L sont le même multiple de A et de C :', s: '[K] = 6 × [A] , [L] = 6 × [C]', why: 'V.3' },
    { say: 'M et N, le même multiple de B et de D :', s: '[M] = 6 × [B] , [N] = 6 × [D]', why: 'V.3' },
    { say: 'Or A est à B comme C est à D : si K surpasse M, L surpasse N ; s’il lui est égal, égal ; s’il est moindre, moindre. Ici :', s: '[M] > [K] , [N] > [L]', why: 'VD5' },
    { say: 'Et cela quels que soient les multiples pris. Donc :', s: '[E] : [F] = [?G:K,A] : [H]', why: 'VD5' },
  ];
  return f;
})();

// V.5 — le reste est le même multiple du reste
const V5 = (() => {
  const cd = row('cd', 120, 80, 'C', [[50, 'r', 'F'], [40, 'b', 'D']]);
  const ab = row('ab', 280, 80, 'G', [...rep(3, 40, 'b', 'A'), ...rep(3, 50, 'r', 'E'), ...rep(3, 40, 'b', 'B')]);
  const f = bars([cd, ab], {
    CF: ['C', 'F', ['cd1'], 'r'], FD: ['F', 'D', ['cd2'], 'b'], CD: ['C', 'D', ['CF', 'FD'], 'r'],
    GA: ['G', 'A', ab.ids.slice(0, 3), 'b'], AE: ['A', 'E', ab.ids.slice(3, 6), 'r'], EB: ['E', 'B', ab.ids.slice(6), 'b'],
    AB: ['A', 'B', ['AE', 'EB'], 'r'], GE: ['G', 'E', ['GA', 'AE'], 'b'],
  });
  f.init = ['cd1', 'cd2', ...ab.ids.slice(3)];
  f.steps = [
    { say: 'Le tout AB est le même multiple du tout CD que la partie AE l’est de la partie CF :', s: '[AB] = 3 × [CD] , [AE] = 3 × [CF]', why: 'HYP' },
    { say: 'Prends GA, le même multiple de FD que AE l’est de CF :', show: ab.ids.slice(0, 3), s: '[GA] = 3 × [FD]', why: 'VD2' },
    { say: 'GA et AE ensemble sont le même multiple de FD et CF ensemble :', s: '[GE] = 3 × [CD]', why: 'V.1' },
    { s: '[GE] = [?AB:AE,GA]', why: 'NC1' },
    { say: 'Retranchons [AE] de part et d’autre :', s: '[GA] = [EB]', why: 'NC3' },
    { s: '[EB] = 3 × [?FD:CF,CD]', why: 'NC1' },
  ];
  return f;
})();

// V.6 — les restes sont égaux aux grandeurs, ou en sont équimultiples
const V6 = (() => {
  const e = row('e', 100, 80, '_e0', [[50, 'r', '_e1']]);
  const fr = row('f', 160, 80, '_f0', [[60, 'b', '_f1']]);
  const ab = row('ab', 280, 140, 'A', [[50, 'r'], [50, 'r', 'G'], [50, 'y', 'B']]);
  const cd = row('cd', 400, 80, 'K', [[60, 'k', 'C'], [60, 'b'], [60, 'b', 'H'], [60, 'y', 'D']]);
  const f = bars([e, fr, ab, cd], {
    E: ['_e0', '_e1', ['e1'], 'r'], F: ['_f0', '_f1', ['f1'], 'b'],
    AG: ['A', 'G', ['ab1', 'ab2'], 'r'], GB: ['G', 'B', ['ab3'], 'y'], AB: ['A', 'B', ['AG', 'GB'], 'r'],
    KC: ['K', 'C', ['cd1'], 'k'], CH: ['C', 'H', ['cd2', 'cd3'], 'b'], HD: ['H', 'D', ['cd4'], 'y'],
    CD: ['C', 'D', ['CH', 'HD'], 'b'], KH: ['K', 'H', ['KC', 'CH'], 'k'],
  });
  f.init = ['e1', 'f1', ...ab.ids, 'cd2', 'cd3', 'cd4'];
  f.steps = [
    { say: 'AB et CD sont équimultiples de E et de F :', s: '[AB] = 3 × [E] , [CD] = 3 × [F]', why: 'HYP' },
    { say: 'et l’on en retranche AG et CH, équimultiples de E et de F :', s: '[AG] = 2 × [E] , [CH] = 2 × [F]', why: 'HYP' },
    { say: 'Soit d’abord le reste GB égal à E :', s: '[GB] = [E]', why: 'HYP' },
    { say: 'Prends KC égal à F.', show: ['cd1'], s: '[KC] = [?F:E,CH]', why: 'I.3' },
    { say: 'AG et GB sont le même multiple de E que CH et KC le sont de F :', s: '[KH] = 3 × [F]', why: 'V.2' },
    { s: '[KH] = [?CD:CH,AB]', why: 'NC1' },
    { say: 'Retranchons [CH] de part et d’autre :', s: '[KC] = [HD]', why: 'NC3' },
    { s: '[HD] = [?F:E,CH]', why: 'NC1' },
    { say: 'De même, si GB était un multiple de E, HD serait le même multiple de F.' },
  ];
  return f;
})();

// V.1, prolongement : pour un nombre quelconque de fois, par récurrence.
const V1N = (() => {
  const e = row('e', 90, 80, '_e0', [[60, 'r', '_e1'], [50, 'b', '_f1']]);
  // n fois E : deux copies, des points de suspension, une dernière copie ; puis une copie de plus.
  const ne = row('ne', 230, 80, '_ne0', [[60, 'r'], [60, 'r'], [70, 'k'], [60, 'r', '_ne4'], [60, 'r', '_ne5']]);
  const nf = row('nf', 350, 80, '_nf0', [[50, 'b'], [50, 'b'], [70, 'k'], [50, 'b', '_nf4'], [50, 'b', '_nf5']]);
  ne.elems.ne3.dash = true; nf.elems.nf3.dash = true;
  const f = bars([e, ne, nf], {
    E: ['_e0', '_e1', ['e1'], 'r'], F: ['_e1', '_f1', ['e2'], 'b'], EF: ['_e0', '_f1', ['E', 'F'], 'r'],
    nE: ['_ne0', '_ne4', ['ne1', 'ne2', 'ne3', 'ne4'], 'r'], nE1: ['_ne0', '_ne5', ['nE', 'ne5'], 'r'],
    nF: ['_nf0', '_nf4', ['nf1', 'nf2', 'nf3', 'nf4'], 'b'], nF1: ['_nf0', '_nf5', ['nF', 'nf5'], 'b'],
  });
  f.init = ['e1', 'e2', 'ne1', 'ne2', 'ne3', 'ne4', 'nf1', 'nf2', 'nf3', 'nf4'];
  f.steps = [
    { say: 'Pour une seule fois, la chose est évidente :', s: '[E] + [F] = [?EF:E,F]', why: 'TOUT' },
    { say: 'Supposons-la vraie pour un certain nombre de fois, n (les pointillés tiennent la place des copies qu’on ne dessine pas) :', s: '[nE] + [nF] = n × [EF]', why: 'HYP' },
    { say: 'Ajoutons une fois de plus E d’un côté, F de l’autre :', show: ['ne5', 'nf5'], s: '[nE1] + [nF1] = [nE] + [nF] + [E] + [F]', why: 'TOUT' },
    { s: '[nE1] + [nF1] = n × [EF] + [?EF:E,F]', why: 'NC2' },
    { say: 'n fois, et une fois de plus :', s: '[nE1] + [nF1] = (n + 1) × [EF]', why: 'TOUT' },
    { say: 'Vraie pour une fois, et passant de chaque nombre au suivant, la proposition est vraie pour un nombre quelconque de fois.', why: 'REC' },
  ];
  return f;
})();

export const BOOK5 = [
  ...BALANCES,
  {
    id: 'V.1', book: 5, n: 1, kind: 'theorem', fig: V1,
    ext: {
      fig: V1N, reasons: ['REC'],
      offer: 'Euclide raisonne sur trois copies, comme si le nombre importait peu. Le démontrer pour un nombre quelconque demande un principe qu’il n’énonce pas : la récurrence.',
      intro: 'Au-delà d’Euclide : la même proposition, pour un nombre quelconque de copies, par récurrence.',
      done: 'Démontré pour tout nombre.',
    },
  },
  { id: 'V.2', book: 5, n: 2, kind: 'theorem', fig: V2 },
  { id: 'V.3', book: 5, n: 3, kind: 'theorem', fig: V3 },
  { id: 'V.4', book: 5, n: 4, kind: 'theorem', fig: V4 },
  { id: 'V.5', book: 5, n: 5, kind: 'theorem', fig: V5 },
  { id: 'V.6', book: 5, n: 6, kind: 'theorem', fig: V6 },
];
