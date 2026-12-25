// Livre V, propositions 7 à 25 : les règles des proportions.
// Les grandeurs sont des barres ; les multiples, des rangées de copies.

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const P = (x, y) => ({ x, y });

/**
 * Assemble une figure de barres.
 *  one  : { A: [x, y, longueur, couleur] }  — une grandeur seule ;
 *  mult : { G: [x, y, nombre, longueur, couleur] } — une rangée de copies ;
 *  line : { AB: [x, y, [['A'], [60, 'r', 'E'], [40, 'b', 'B']]] } — une barre coupée en parties nommées ;
 *  comp : { AB: [début, fin, [parties], couleur] } — une barre composée ;
 * init et show peuvent nommer des barres composées : elles sont remplacées par leurs parties.
 */
function figure({ one = {}, mult = {}, line = {}, comp = {}, init = [], steps = [], tags, gs = 0.3 }) {
  const f = { bars: true, gs, pts: {}, elems: {}, tags };
  for (const [id, [x, y, len, c]] of Object.entries(one)) {
    f.pts[`_${id}0`] = P(x, y); f.pts[`_${id}1`] = P(x + len, y);
    f.elems[id] = S([`_${id}0`, `_${id}1`], c);
  }
  for (const [id, [x, y, n, len, c]] of Object.entries(mult)) {
    const parts = [];
    for (let k = 0; k <= n; k++) f.pts[`_${id}${k}`] = P(x + k * len, y);
    for (let k = 1; k <= n; k++) { f.elems[`${id}_${k}`] = S([`_${id}${k - 1}`, `_${id}${k}`], c); parts.push(`${id}_${k}`); }
    f.elems[id] = S([`_${id}0`, `_${id}${n}`], c, { parts });
  }
  for (const [, [x, y, spec]] of Object.entries(line)) {
    let cx = x, prev = spec[0][0];
    f.pts[prev] = P(x, y);
    for (const [len, c, name] of spec.slice(1)) {
      cx += len; f.pts[name] = P(cx, y);
      f.elems[prev + name] = S([prev, name], c);
      prev = name;
    }
  }
  for (const [id, [a, b, parts, c]] of Object.entries(comp)) f.elems[id] = S([a, b], c, { parts });
  const leaves = (id) => (f.elems[id].parts ? f.elems[id].parts.flatMap(leaves) : [id]);
  f.init = init.flatMap(leaves);
  f.steps = steps.map((st) => (st.show ? { ...st, show: st.show.flatMap(leaves) } : st));
  return f;
}

const T = (n, fig) => ({ id: `V.${n}`, book: 5, n, kind: 'theorem', fig: figure(fig) });

export const BOOK5B = [
  // ------------------------------------------------------------------ V.7
  T(7, {
    one: { A: [60, 80, 60, 'r'], B: [200, 80, 60, 'y'], C: [340, 80, 80, 'b'] },
    mult: { D: [60, 230, 3, 60, 'r'], E: [60, 310, 3, 60, 'y'], F: [60, 390, 2, 80, 'b'] },
    init: ['A', 'B', 'C'],
    steps: [
      { say: 'Les grandeurs rouge et jaune sont égales :', s: '[A] = [B]', why: 'HYP' },
      { say: 'Prends des équimultiples de A et de B, et un multiple quelconque de C :', show: ['D', 'E', 'F'], s: '[D] = 3 × [A] , [E] = 3 × [B] , [F] = 2 × [C]', why: 'VD2' },
      { say: 'Des équimultiples de grandeurs égales sont égaux :', s: '[D] = [?E:F,A]', why: 'NC2' },
      { say: 'Si D surpasse F, E le surpasse aussi ; si égal, égal ; si moindre, moindre. Ici :', s: '[D] > [F] , [E] > [F]', why: 'PLUS' },
      { say: 'Et cela quels que soient les multiples :', s: '[A] : [C] = [B] : [?C:A,B]', why: 'VD5' },
      { say: 'De même, F est à D comme à E ; donc :', s: '[C] : [A] = [C] : [B]', why: 'VD5' },
    ],
  }),
  // ------------------------------------------------------------------ V.8
  T(8, {
    line: { AB: [60, 80, [['A'], [60, 'r', 'E'], [40, 'k', 'B']]] },
    one: { C: [260, 80, 60, 'y'], D: [400, 80, 70, 'b'] },
    comp: { AB: ['A', 'B', ['AE', 'EB'], 'r'], FG: ['_FG0', '_FG2', ['FG_1', 'FG_2'], 'r'], GH: ['_GH0', '_GH2', ['GH_1', 'GH_2'], 'k'], FH: ['_FG0', '_GH2', ['FG', 'GH'], 'r'] },
    mult: { FG: [60, 230, 2, 60, 'r'], GH: [180, 230, 2, 40, 'k'], K: [60, 330, 2, 60, 'y'], N: [60, 430, 2, 70, 'b'] },
    init: ['AB', 'C', 'D'],
    steps: [
      { say: 'AB surpasse C ; soit AE égale à C :', s: '[AE] = [C]', why: 'HYP' },
      { say: 'Prends des équimultiples de AE et de l’excès EB, assez grands pour que celui de EB surpasse D :', show: ['FG', 'GH'], s: '[FG] = 2 × [AE] , [GH] = 2 × [EB]', why: 'VD2' },
      { s: '[GH] > [D]', why: 'VD4' },
      { say: 'Prends K, le même multiple de C :', show: ['K'], s: '[K] = 2 × [C] , [K] = [FG]', why: 'NC2' },
      { say: 'Prends N, le premier multiple de D qui surpasse K ; le multiple précédent, ici D lui-même, ne le surpasse pas :', show: ['N'], s: '[N] > [K] , [D] < [K]', why: 'HYP' },
      { say: 'FG n’est pas moindre que D, et GH le surpasse : FH surpasse donc deux fois D.', s: '[FH] > [N]', why: 'PLUS' },
      { say: 'Le multiple de AB surpasse celui de D, et celui de C ne le surpasse pas :', s: '[AB] : [D] > [C] : [D]', why: 'VD7' },
      { say: 'De même, le multiple de D surpasse celui de C, et non celui de AB :', s: '[D] : [C] > [D] : [AB]', why: 'VD7' },
    ],
  }),
  // ------------------------------------------------------------------ V.9
  T(9, {
    one: { A: [80, 160, 70, 'r'], B: [80, 260, 70, 'y'], C: [80, 380, 90, 'b'] },
    init: ['A', 'B', 'C'],
    steps: [
      { say: 'Les grandeurs rouge et jaune ont le même rapport avec la bleue :', s: '[A] : [C] = [B] : [C]', why: 'HYP' },
      { absurd: true, say: 'Si elles n’étaient pas égales, l’une serait plus grande ; soit la rouge :', s: '[A] > [B]', why: 'HYP' },
      { absurd: true, s: '[A] : [C] > [B] : [C]', why: 'V.8' },
      { say: 'Ce qui contredit l’hypothèse ; et de même si la jaune était plus grande. Donc :', s: '[A] = [?B:C]', why: 'V.8' },
      { say: 'De même, si la bleue a le même rapport avec la rouge et avec la jaune, elles sont égales.' },
    ],
  }),
  // ----------------------------------------------------------------- V.10
  T(10, {
    one: { A: [80, 160, 90, 'r'], B: [80, 260, 70, 'y'], C: [80, 380, 100, 'b'] },
    init: ['A', 'B', 'C'],
    steps: [
      { say: 'La rouge a avec la bleue un plus grand rapport que la jaune :', s: '[A] : [C] > [B] : [C]', why: 'HYP' },
      { absurd: true, say: 'Si la rouge était égale à la jaune, elles auraient le même rapport avec la bleue :', s: '[A] : [C] = [B] : [C]', why: 'V.7' },
      { absurd: true, say: 'Si elle était plus petite, son rapport serait plus petit :', s: '[A] : [C] < [B] : [C]', why: 'V.8' },
      { say: 'L’un et l’autre contredisent l’hypothèse. Donc :', s: '[A] > [?B:C]', why: 'V.8' },
      { say: 'De même, celle avec laquelle la bleue a le plus grand rapport est la plus petite.' },
    ],
  }),
  // ----------------------------------------------------------------- V.11
  T(11, {
    one: { A: [40, 70, 40, 'r'], B: [40, 120, 55, 'r'], C: [320, 70, 48, 'y'], D: [320, 120, 66, 'y'], E: [620, 70, 56, 'b'], F: [620, 120, 77, 'b'] },
    mult: {
      G: [40, 260, 3, 40, 'r'], L: [40, 320, 2, 55, 'r'], H: [320, 260, 3, 48, 'y'], M: [320, 320, 2, 66, 'y'],
      K: [620, 260, 3, 56, 'b'], N: [620, 320, 2, 77, 'b'],
    },
    tags: { B: '1ᵉʳ rapport', D: '2ᵉ rapport', F: '3ᵉ rapport' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'Le premier rapport, [A] : [B], est le même que le deuxième, [C] : [D], et le deuxième le même que le troisième, [E] : [F] :', s: '[A] : [B] = [C] : [D] , [C] : [D] = [E] : [F]', why: 'HYP' },
      { say: 'Prends des équimultiples des antécédents,', show: ['G', 'H', 'K'], s: '[G] = 3 × [A] , [H] = 3 × [C] , [K] = 3 × [E]', why: 'VD2' },
      { say: 'et d’autres des conséquents :', show: ['L', 'M', 'N'], s: '[L] = 2 × [B] , [M] = 2 × [D] , [N] = 2 × [F]', why: 'VD2' },
      { say: 'Puisque A est à B comme C est à D, si G surpasse L, H surpasse M :', s: '[G] > [L] , [H] > [M]', why: 'VD5' },
      { say: 'et puisque C est à D comme E est à F, si H surpasse M, K surpasse N :', s: '[H] > [M] , [K] > [N]', why: 'VD5' },
      { say: 'G et K surpassent, égalent ou sont moindres ensemble, quels que soient les multiples :', s: '[A] : [B] = [E] : [?F:B,D]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.12
  T(12, {
    line: {
      ACE: [40, 80, [['_a'], [40, 'r', '_c'], [48, 'y', '_e'], [56, 'b', '_f']]],
      BDF: [40, 140, [['_b'], [55, 'r', '_d'], [66, 'y', '_g'], [77, 'b', '_h']]],
    },
    mult: {
      G: [40, 290, 2, 40, 'r'], H: [120, 290, 2, 48, 'y'], K: [216, 290, 2, 56, 'b'],
      L: [40, 380, 2, 55, 'r'], M: [150, 380, 2, 66, 'y'], N: [282, 380, 2, 77, 'b'],
    },
    comp: {
      A: ['_a', '_c', ['_a_c'], 'r'], C: ['_c', '_e', ['_c_e'], 'y'], E: ['_e', '_f', ['_e_f'], 'b'], ACE: ['_a', '_f', ['A', 'C', 'E'], 'r'],
      B: ['_b', '_d', ['_b_d'], 'r'], D: ['_d', '_g', ['_d_g'], 'y'], F: ['_g', '_h', ['_g_h'], 'b'], BDF: ['_b', '_h', ['B', 'D', 'F'], 'r'],
      GHK: ['_G0', '_K2', ['G', 'H', 'K'], 'r'], LMN: ['_L0', '_N2', ['L', 'M', 'N'], 'r'],
    },
    init: ['ACE', 'BDF'],
    steps: [
      { say: 'Les antécédents (en haut) sont à leurs conséquents (en bas) dans le même rapport :', s: '[A] : [B] = [C] : [D] , [C] : [D] = [E] : [F]', why: 'HYP' },
      { say: 'Prends des équimultiples des antécédents, et d’autres des conséquents :', show: ['GHK', 'LMN'], s: '[G] = 2 × [A] , [H] = 2 × [C] , [K] = 2 × [E]', why: 'VD2' },
      { s: '[L] = 2 × [B] , [M] = 2 × [D] , [N] = 2 × [F]', why: 'VD2' },
      { say: 'Les sommes sont les mêmes multiples des sommes :', s: '[GHK] = 2 × [ACE] , [LMN] = 2 × [BDF]', why: 'V.1' },
      { say: 'Si G est moindre que L, H l’est que M et K que N ; donc la somme est moindre que la somme :', s: '[G] < [L] , [GHK] < [LMN]', why: 'PLUS' },
      { say: 'Et cela quels que soient les multiples. Un antécédent est donc à son conséquent comme tous les antécédents à tous les conséquents :', s: '[A] : [B] = [ACE] : [?BDF:B,LMN]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.13
  T(13, {
    one: { A: [40, 70, 40, 'r'], B: [40, 120, 60, 'r'], C: [320, 70, 48, 'y'], D: [320, 120, 72, 'y'], E: [620, 70, 40, 'b'], F: [620, 120, 70, 'b'] },
    mult: {
      H: [320, 270, 5, 48, 'y'], M: [320, 330, 3, 72, 'y'], K: [320, 430, 5, 40, 'b'], N: [320, 490, 3, 70, 'b'],
      G: [40, 270, 5, 40, 'r'], L: [40, 330, 3, 60, 'r'],
    },
    tags: { B: '1ᵉʳ rapport', D: '2ᵉ rapport', F: '3ᵉ rapport' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'Le premier rapport, [A] : [B], est le même que le deuxième, [C] : [D], et le deuxième plus grand que le troisième, [E] : [F] :', s: '[A] : [B] = [C] : [D] , [C] : [D] > [E] : [F]', why: 'HYP' },
      { say: 'Il est donc des multiples tels que celui de C surpasse celui de D, sans que celui de E surpasse celui de F :', show: ['H', 'M', 'K', 'N'], s: '[H] > [M] , [K] < [N]', why: 'VD7' },
      { say: 'Prends G et L, les mêmes multiples de A et de B :', show: ['G', 'L'], s: '[G] = 5 × [A] , [L] = 3 × [B]', why: 'VD2' },
      { say: 'Puisque A est à B comme C est à D :', s: '[G] > [?L:M,N]', why: 'VD5' },
      { say: 'Le multiple de A surpasse celui de B, et celui de E ne surpasse pas celui de F :', s: '[A] : [B] > [E] : [F]', why: 'VD7' },
    ],
  }),
  // ----------------------------------------------------------------- V.14
  T(14, {
    one: { A: [80, 140, 90, 'r'], B: [80, 200, 60, 'b'], C: [80, 340, 72, 'y'], D: [80, 400, 48, 'k'] },
    init: ['A', 'B', 'C', 'D'],
    steps: [
      { say: 'Le rouge est au bleu comme le jaune est au noir, et le rouge surpasse le jaune :', s: '[A] : [B] = [C] : [D] , [A] > [C]', why: 'HYP' },
      { s: '[A] : [B] > [C] : [B]', why: 'V.8' },
      { s: '[C] : [D] > [C] : [B]', why: 'V.13' },
      { s: '[B] > [?D:C,A]', why: 'V.10' },
      { say: 'De même, si le rouge est égal au jaune, le bleu est égal au noir (V.7, V.9) ; s’il est plus petit, plus petit.' },
    ],
  }),
  // ----------------------------------------------------------------- V.15
  T(15, {
    one: { C: [80, 80, 50, 'r'], F: [220, 80, 70, 'b'] },
    line: { AB: [80, 240, [['A'], [50, 'r', 'G'], [50, 'r', 'H'], [50, 'r', 'B']]], DE: [80, 360, [['D'], [70, 'b', 'K'], [70, 'b', 'L'], [70, 'b', 'E']]] },
    comp: { AB: ['A', 'B', ['AG', 'GH', 'HB'], 'r'], DE: ['D', 'E', ['DK', 'KL', 'LE'], 'b'] },
    init: ['C', 'F', 'AB', 'DE'],
    steps: [
      { say: 'AB et DE sont équimultiples de C et de F :', s: '[AB] = 3 × [C] , [DE] = 3 × [F]', why: 'HYP' },
      { say: 'Partage-les en parties égales à C et à F. Des grandeurs égales ont le même rapport :', s: '[AG] : [DK] = [GH] : [KL] , [GH] : [KL] = [HB] : [LE]', why: 'V.7' },
      { say: 'Un antécédent est à son conséquent comme tous à tous :', s: '[AG] : [DK] = [AB] : [?DE:AB,GH]', why: 'V.12' },
      { say: 'Or AG est égale à C, et DK à F :', s: '[C] : [F] = [AB] : [DE]', why: 'V.7' },
    ],
  }),
  // ----------------------------------------------------------------- V.16
  T(16, {
    one: { A: [60, 70, 60, 'r'], B: [60, 120, 40, 'b'], C: [460, 70, 75, 'y'], D: [460, 120, 50, 'k'] },
    mult: { E: [60, 270, 3, 60, 'r'], F: [60, 330, 3, 40, 'b'], G: [460, 270, 2, 75, 'y'], H: [460, 330, 2, 50, 'k'] },
    init: ['A', 'B', 'C', 'D'],
    steps: [
      { say: 'Le rouge est au bleu comme le jaune est au noir :', s: '[A] : [B] = [C] : [D]', why: 'HYP' },
      { say: 'Prends des équimultiples de A et de B,', show: ['E', 'F'], s: '[E] = 3 × [A] , [F] = 3 × [B]', why: 'VD2' },
      { say: 'et d’autres de C et de D :', show: ['G', 'H'], s: '[G] = 2 × [C] , [H] = 2 × [D]', why: 'VD2' },
      { s: '[E] : [F] = [A] : [B] , [G] : [H] = [C] : [D]', why: 'V.15' },
      { s: '[E] : [F] = [G] : [?H:F,D]', why: 'V.11' },
      { say: 'Si E surpasse G, F surpasse H ; si égal, égal ; si moindre, moindre :', s: '[E] > [G] , [F] > [H]', why: 'V.14' },
      { say: 'Quels que soient les multiples. Par raison alterne :', s: '[A] : [C] = [B] : [D]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.17
  T(17, {
    line: { AB: [60, 70, [['A'], [60, 'r', 'E'], [40, 'b', 'B']]], CD: [460, 70, [['C'], [75, 'y', 'F'], [50, 'k', 'D']]] },
    mult: {
      GH: [60, 240, 2, 60, 'r'], HK: [180, 240, 2, 40, 'b'], KX: [260, 240, 2, 40, 'b'],
      LM: [460, 330, 2, 75, 'y'], MN: [610, 330, 2, 50, 'k'], NP: [710, 330, 2, 50, 'k'],
    },
    comp: {
      AB: ['A', 'B', ['AE', 'EB'], 'r'], CD: ['C', 'D', ['CF', 'FD'], 'y'],
      GK: ['_GH0', '_HK2', ['GH', 'HK'], 'r'], HX: ['_HK0', '_KX2', ['HK', 'KX'], 'b'],
      LN: ['_LM0', '_MN2', ['LM', 'MN'], 'y'], MP: ['_MN0', '_NP2', ['MN', 'NP'], 'k'],
    },
    init: ['AB', 'CD'],
    steps: [
      { say: 'Le tout AB est à la partie EB comme le tout CD à la partie FD :', s: '[AB] : [EB] = [CD] : [FD]', why: 'HYP' },
      { say: 'Prends des équimultiples de AE, EB, CF et FD :', show: ['GH', 'HK', 'LM', 'MN'], s: '[GH] = 2 × [AE] , [HK] = 2 × [EB] , [LM] = 2 × [CF] , [MN] = 2 × [FD]', why: 'VD2' },
      { say: 'et d’autres équimultiples de EB et de FD :', show: ['KX', 'NP'], s: '[KX] = 2 × [EB] , [NP] = 2 × [FD]', why: 'VD2' },
      { s: '[GK] = 2 × [AB] , [LN] = 2 × [CD]', why: 'V.1' },
      { s: '[HX] = 4 × [EB] , [MP] = 4 × [FD]', why: 'V.2' },
      { say: 'Puisque AB est à EB comme CD à FD, si GK surpasse HX, LN surpasse MP :', s: '[GK] > [HX] , [LN] > [MP]', why: 'VD5' },
      { say: 'Retranchons HK et MN de part et d’autre :', s: '[GH] > [KX] , [LM] > [NP]', why: 'INEGR' },
      { say: 'Quels que soient les multiples. Par division de raison :', s: '[AE] : [EB] = [CF] : [?FD:CD,EB]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.18
  T(18, {
    line: { AB: [80, 160, [['A'], [60, 'r', 'E'], [40, 'b', 'B']]], CD: [80, 320, [['C'], [75, 'y', 'F'], [25, 'k', 'G'], [25, 'k', 'D']]] },
    comp: { AB: ['A', 'B', ['AE', 'EB'], 'r'], CD: ['C', 'D', ['CF', 'FG', 'GD'], 'y'], FD: ['F', 'D', ['FG', 'GD'], 'k'], CG: ['C', 'G', ['CF', 'FG'], 'y'] },
    init: ['AE', 'EB', 'CF', 'FG', 'GD'],
    steps: [
      { say: 'Les parties sont proportionnelles :', s: '[AE] : [EB] = [CF] : [FD]', why: 'HYP' },
      { absurd: true, say: 'Si AB n’était pas à EB comme CD à FD, AB serait à EB comme CD à une autre grandeur DG ; soit-elle plus petite que FD :', s: '[AB] : [EB] = [CD] : [GD]', why: 'HYP' },
      { absurd: true, say: 'Par division de raison :', s: '[AE] : [EB] = [CG] : [GD]', why: 'V.17' },
      { absurd: true, s: '[CG] : [GD] = [CF] : [FD]', why: 'V.11' },
      { absurd: true, say: 'Or CG surpasse CF :', s: '[GD] > [FD]', why: 'V.14' },
      { say: 'Mais GD est plus petite que FD : c’est absurde ; de même si DG était plus grande. Par composition de raison :', s: '[AB] : [EB] = [CD] : [?FD:GD,CF]', why: 'V.14' },
    ],
  }),
  // ----------------------------------------------------------------- V.19
  T(19, {
    line: { AB: [100, 160, [['A'], [60, 'r', 'E'], [40, 'b', 'B']]], CD: [100, 320, [['C'], [75, 'y', 'F'], [50, 'k', 'D']]] },
    comp: { AB: ['A', 'B', ['AE', 'EB'], 'r'], CD: ['C', 'D', ['CF', 'FD'], 'y'] },
    init: ['AB', 'CD'],
    steps: [
      { say: 'Le tout est au tout comme la partie retranchée à la partie retranchée :', s: '[AB] : [CD] = [AE] : [CF]', why: 'HYP' },
      { say: 'Par raison alterne :', s: '[AB] : [AE] = [CD] : [CF]', why: 'V.16' },
      { say: 'Par division de raison :', s: '[EB] : [AE] = [FD] : [CF]', why: 'V.17' },
      { say: 'Par raison alterne :', s: '[EB] : [FD] = [AE] : [CF]', why: 'V.16' },
      { s: '[EB] : [FD] = [AB] : [?CD:CF,AE]', why: 'V.11' },
    ],
  }),
  // ----------------------------------------------------------------- V.20
  T(20, {
    one: { A: [80, 120, 90, 'r'], B: [80, 180, 60, 'y'], C: [80, 240, 75, 'b'], D: [480, 120, 72, 'r'], E: [480, 180, 48, 'y'], F: [480, 240, 60, 'b'] },
    tags: { A: '1ʳᵉ', B: '2ᵉ', C: '3ᵉ', D: '4ᵉ', E: '5ᵉ', F: '6ᵉ' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'Deux à deux, les grandeurs sont dans le même rapport :', s: '[A] : [B] = [D] : [E] , [B] : [C] = [E] : [F]', why: 'HYP' },
      { say: 'Et la première [A] surpasse la troisième [C] :', s: '[A] > [C]', why: 'HYP' },
      { s: '[A] : [B] > [C] : [B]', why: 'V.8' },
      { s: '[D] : [E] > [C] : [B]', why: 'V.13' },
      { say: 'Par raison inverse :', s: '[C] : [B] = [F] : [?E:D,F]', why: 'VD13' },
      { s: '[D] : [E] > [F] : [E]', why: 'V.13' },
      { s: '[D] > [F]', why: 'V.10' },
      { say: 'De même, si la première [A] est égale à la troisième [C], la quatrième [D] est égale à la sixième [F] ; si plus petite, plus petite.' },
    ],
  }),
  // ----------------------------------------------------------------- V.21
  T(21, {
    one: { A: [80, 120, 90, 'r'], B: [80, 180, 60, 'y'], C: [80, 240, 75, 'b'], D: [480, 120, 48, 'y'], E: [480, 180, 60, 'r'], F: [480, 240, 40, 'b'] },
    tags: { A: '1ʳᵉ', B: '2ᵉ', C: '3ᵉ', D: '4ᵉ', E: '5ᵉ', F: '6ᵉ' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'La proportion est troublée : A est à B comme E à F, et B à C comme D à E :', s: '[A] : [B] = [E] : [F] , [B] : [C] = [D] : [E]', why: 'HYP' },
      { s: '[A] > [C]', why: 'HYP' },
      { s: '[A] : [B] > [C] : [B]', why: 'V.8' },
      { s: '[E] : [F] > [C] : [B]', why: 'V.13' },
      { say: 'Par raison inverse :', s: '[C] : [B] = [E] : [?D:F,E]', why: 'VD13' },
      { s: '[E] : [F] > [E] : [D]', why: 'V.13' },
      { say: 'Celle avec laquelle une même grandeur a le plus grand rapport est la plus petite :', s: '[D] > [F]', why: 'V.10' },
    ],
  }),
  // ----------------------------------------------------------------- V.22
  T(22, {
    one: { A: [40, 70, 60, 'r'], B: [40, 115, 40, 'y'], C: [40, 160, 50, 'b'], D: [460, 70, 72, 'r'], E: [460, 115, 48, 'y'], F: [460, 160, 60, 'b'] },
    mult: {
      G: [40, 290, 3, 60, 'r'], K: [40, 345, 2, 40, 'y'], M: [40, 400, 2, 50, 'b'],
      H: [460, 290, 3, 72, 'r'], L: [460, 345, 2, 48, 'y'], N: [460, 400, 2, 60, 'b'],
    },
    tags: { A: '1ʳᵉ', B: '2ᵉ', C: '3ᵉ', D: '4ᵉ', E: '5ᵉ', F: '6ᵉ' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'Deux à deux, les grandeurs sont dans le même rapport :', s: '[A] : [B] = [D] : [E] , [B] : [C] = [E] : [F]', why: 'HYP' },
      { say: 'Prends des équimultiples de A et de D,', show: ['G', 'H'], s: '[G] = 3 × [A] , [H] = 3 × [D]', why: 'VD2' },
      { say: 'de B et de E,', show: ['K', 'L'], s: '[K] = 2 × [B] , [L] = 2 × [E]', why: 'VD2' },
      { say: 'et de C et de F :', show: ['M', 'N'], s: '[M] = 2 × [C] , [N] = 2 × [F]', why: 'VD2' },
      { s: '[G] : [K] = [H] : [L] , [K] : [M] = [L] : [N]', why: 'V.4' },
      { say: 'Si G surpasse M, H surpasse N ; si égal, égal ; si moindre, moindre :', s: '[G] > [M] , [H] > [N]', why: 'V.20' },
      { say: 'Quels que soient les multiples. Par raison d’égalité :', s: '[A] : [C] = [D] : [?F:E,C]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.23
  T(23, {
    one: { A: [40, 70, 60, 'r'], B: [40, 115, 40, 'y'], C: [40, 160, 50, 'b'], D: [460, 70, 60, 'r'], E: [460, 115, 75, 'y'], F: [460, 160, 50, 'b'] },
    mult: {
      G: [40, 290, 3, 60, 'r'], H: [40, 345, 3, 40, 'y'], K: [40, 400, 2, 50, 'b'],
      L: [460, 290, 3, 60, 'r'], M: [460, 345, 2, 75, 'y'], N: [460, 400, 2, 50, 'b'],
    },
    tags: { A: '1ʳᵉ', B: '2ᵉ', C: '3ᵉ', D: '4ᵉ', E: '5ᵉ', F: '6ᵉ' },
    init: ['A', 'B', 'C', 'D', 'E', 'F'],
    steps: [
      { say: 'La proportion est troublée : A est à B comme E à F, et B à C comme D à E :', s: '[A] : [B] = [E] : [F] , [B] : [C] = [D] : [E]', why: 'HYP' },
      { say: 'Prends des équimultiples de A, B et D,', show: ['G', 'H', 'L'], s: '[G] = 3 × [A] , [H] = 3 × [B] , [L] = 3 × [D]', why: 'VD2' },
      { say: 'et d’autres de C, E et F :', show: ['K', 'M', 'N'], s: '[K] = 2 × [C] , [M] = 2 × [E] , [N] = 2 × [F]', why: 'VD2' },
      { s: '[G] : [H] = [A] : [B] , [M] : [N] = [E] : [F]', why: 'V.15' },
      { s: '[G] : [H] = [M] : [N]', why: 'V.11' },
      { s: '[H] : [K] = [L] : [M]', why: 'V.4' },
      { say: 'La proportion étant troublée, si G surpasse K, L surpasse N :', s: '[G] > [K] , [L] > [N]', why: 'V.21' },
      { say: 'Quels que soient les multiples. Par raison d’égalité :', s: '[A] : [C] = [D] : [?F:E,B]', why: 'VD5' },
    ],
  }),
  // ----------------------------------------------------------------- V.24
  T(24, {
    line: { AG: [80, 120, [['A'], [80, 'r', 'B'], [40, 'y', 'G']]], DH: [80, 260, [['D'], [96, 'r', 'E'], [48, 'y', 'H']]] },
    one: { C: [80, 400, 50, 'b'], F: [80, 460, 60, 'k'] },
    comp: { AG: ['A', 'G', ['AB', 'BG'], 'r'], DH: ['D', 'H', ['DE', 'EH'], 'r'] },
    tags: { AB: '1ʳᵉ', C: '2ᵉ', DE: '3ᵉ', F: '4ᵉ', BG: '5ᵉ', EH: '6ᵉ' },
    init: ['AG', 'DH', 'C', 'F'],
    steps: [
      { say: 'La première [AB] est à la deuxième [C] comme la troisième [DE] à la quatrième [F], et la cinquième [BG] à la deuxième comme la sixième [EH] à la quatrième :', s: '[AB] : [C] = [DE] : [F] , [BG] : [C] = [EH] : [F]', why: 'HYP' },
      { say: 'Par raison inverse :', s: '[C] : [BG] = [F] : [EH]', why: 'VD13' },
      { say: 'Par raison d’égalité :', s: '[AB] : [BG] = [DE] : [EH]', why: 'V.22' },
      { say: 'Par composition de raison :', s: '[AG] : [BG] = [DH] : [EH]', why: 'V.18' },
      { say: 'Par raison d’égalité encore, avec la seconde hypothèse :', s: '[AG] : [C] = [DH] : [?F:EH,C]', why: 'V.22' },
    ],
  }),
  // ----------------------------------------------------------------- V.25
  T(25, {
    line: { AB: [80, 120, [['A'], [80, 'r', 'G'], [40, 'k', 'B']]], CD: [80, 220, [['C'], [60, 'b', 'H'], [30, 'k', 'D']]] },
    one: { E: [80, 360, 80, 'r'], F: [80, 440, 60, 'b'] },
    comp: { AB: ['A', 'B', ['AG', 'GB'], 'r'], CD: ['C', 'D', ['CH', 'HD'], 'b'] },
    init: ['AB', 'CD', 'E', 'F'],
    steps: [
      { say: 'Quatre grandeurs proportionnelles ; AB est la plus grande, F la plus petite :', s: '[AB] : [CD] = [E] : [F]', why: 'HYP' },
      { say: 'Prends AG égale à E, et CH égale à F :', s: '[AG] = [E] , [CH] = [F]', why: 'I.3' },
      { s: '[AB] : [CD] = [AG] : [CH]', why: 'V.7' },
      { say: 'Le reste est au reste comme le tout au tout :', s: '[GB] : [HD] = [AB] : [CD]', why: 'V.19' },
      { say: 'Or AB surpasse CD :', s: '[GB] > [HD]', why: 'V.14' },
      { s: '[AG] + [F] = [CH] + [E]', why: 'NC2' },
      { say: 'Ajoutons GB d’un côté, HD de l’autre :', s: '[GB] + [AG] + [F] > [HD] + [CH] + [E]', why: 'INEGA' },
      { say: 'C’est-à-dire :', s: '[AB] + [F] > [CD] + [?E:AB]', why: 'PLUS' },
    ],
  }),
];
