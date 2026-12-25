// Livre II : l'« algèbre géométrique ». Les produits sont des rectangles,
// les carrés sont des carrés, et l'on démontre en découpant et en recollant.
// En plus des éléments du Livre I, deux éléments sans tracé propre :
//   Q(droite)        le carré de cette droite ;
//   Rc(d1, d2)       le rectangle compris sous deux droites.
import * as G from '../geom.js';
import { findParallelogram } from './levels2.js';

const S = (p, c, o = {}) => ({ t: 'seg', p: [...p], c, ...o });
const T = (p, c, o = {}) => ({ t: 'poly', p: Array.isArray(p) ? p : [...p], c, ...o });
const Q = (of, c) => ({ t: 'sq', of, c });
const Rc = (a, b, c) => ({ t: 'rect', of: [a, b], c });
const P = (x, y) => ({ x, y });

/** Complète les éléments sans tracé : leurs points sont ceux de leurs droites. */
function fin(fig) {
  for (const e of Object.values(fig.elems)) {
    if (e.t === 'sq') e.p = [...fig.elems[e.of].p];
    if (e.t === 'rect') e.p = [...fig.elems[e.of[0]].p, ...fig.elems[e.of[1]].p];
  }
  return fig;
}

// II.4 et II.7 partagent la même figure.
const F4 = {
  A: P(250, 140), C: P(490, 140), B: P(600, 140), E: P(600, 490), D: P(250, 490),
  G: P(490, 250), H: P(250, 250), K: P(600, 250), F: P(490, 490),
};
const E4 = {
  AC: S('AC', 'r'), CB: S('CB', 'b'), AB: S('AB', 'k', { parts: ['AC', 'CB'] }),
  AD: S('AD', 'k'), DE: S('DE', 'k'), EB: S('EB', 'k'), BD: S('BD', 'k', { dash: true }),
  CF: S('CF', 'k', { dash: true }), HK: S('HK', 'k', { dash: true }),
  CG: S('CG', 'b'), AH: S('AH', 'b'), BK: S('BK', 'b'),
  sqCK: T('CBKG', 'b'), sqHF: T('HGFD', 'r'), rAG: T('ACGH', 'y'), rGE: T('GKEF', 'y'),
  sqAB: T('ABED', 'k', { parts: ['rAG', 'sqCK', 'rGE', 'sqHF'] }), tCBG: T('CBG', 'b'),
};

export const BOOK2 = [
  // ------------------------------------------------------------------ II.1
  {
    id: 'II.1', book: 2, n: 1, kind: 'theorem',
    fig: fin({
      pts: { M: P(120, 120), N: P(280, 120), B: P(200, 470), D: P(370, 470), E: P(480, 470), C: P(700, 470),
        G: P(200, 310), K: P(370, 310), L: P(480, 310), H: P(700, 310) },
      elems: {
        a: S('MN', 'k'), BD: S('BD', 'r'), DE: S('DE', 'y'), EC: S('EC', 'b'), BC: S('BC', 'k', { parts: ['BD', 'DE', 'EC'] }),
        BG: S('BG', 'k'), GH: S('GH', 'k'), DK: S('DK', 'k', { dash: true }), EL: S('EL', 'k', { dash: true }), CH: S('CH', 'k', { dash: true }),
        rBK: T('BDKG', 'r'), rDL: T('DELK', 'y'), rEH: T('ECHL', 'b'), rBH: T('BCHG', 'k', { parts: ['rBK', 'rDL', 'rEH'] }),
      },
      init: ['a', 'BD', 'DE', 'EC'],
      steps: [
        { say: 'Soient la droite [a] et la droite [BC], coupée en parties. Élève à son extrémité une perpendiculaire égale à [a] :', show: ['BG'], s: '[BG] = [?a:BD,DE]', why: 'I.3' },
        { say: 'Par l’extrémité de [BG], mène la parallèle à [BC].', show: ['GH'], why: 'I.31' },
        { say: 'Par les points de section, mène les parallèles à [BG].', build: { tools: ['parallel'], need: ['DK', 'EL', 'CH'] }, why: 'I.31' },
        { say: 'Le grand rectangle est la somme de ses parties :', s: '[rBH] = [rBK] + [rDL] + [rEH]', why: 'TOUT' },
        { say: 'Les côtés opposés des parallélogrammes sont égaux :', s: '[DK] = [EL] = [CH] = [?a:BD,EC]', why: 'I.34' },
        { say: 'Ainsi [rBH] est compris sous [a] et [BC] ; [rBK] sous [a] et [BD] ; [rDL] sous [a] et [DE] ; [rEH] sous [a] et [EC].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.2
  {
    id: 'II.2', book: 2, n: 2, kind: 'theorem',
    fig: fin({
      pts: { A: P(230, 170), C: P(470, 170), B: P(570, 170), D: P(570, 510), E: P(230, 510), F: P(470, 510) },
      elems: {
        AC: S('AC', 'r'), CB: S('CB', 'b'), AB: S('AB', 'k', { parts: ['AC', 'CB'] }),
        BD: S('BD', 'k'), DE: S('DE', 'k'), EA: S('EA', 'k'), CF: S('CF', 'k', { dash: true }),
        rAF: T('ACFE', 'r'), rCD: T('CBDF', 'b'), sqAB: T('ABDE', 'k', { parts: ['rAF', 'rCD'] }),
      },
      init: ['AC', 'CB'],
      steps: [
        { say: 'Décris un carré sur [AB].', show: ['BD', 'DE', 'EA'], why: 'I.46' },
        { say: 'Par le point de section, mène la parallèle à [EA].', build: { tools: ['parallel'], need: ['CF'] }, why: 'I.31' },
        { say: 'Le carré est la somme de ses parties :', s: '[sqAB] = [rAF] + [rCD]', why: 'TOUT' },
        { say: 'Les côtés du carré sont égaux :', s: '[EA] = [?AB:AC,CB]', why: 'D22' },
        { say: 'Ainsi [rAF] est compris sous [AB] et [AC], [rCD] sous [AB] et [CB], et [sqAB] est le carré de [AB].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.3
  {
    id: 'II.3', book: 2, n: 3, kind: 'theorem',
    fig: fin({
      pts: { A: P(200, 250), C: P(480, 250), B: P(660, 250), D: P(660, 430), E: P(480, 430), F: P(200, 430) },
      elems: {
        AC: S('AC', 'r'), CB: S('CB', 'b'), AB: S('AB', 'k', { parts: ['AC', 'CB'] }),
        BD: S('BD', 'k'), DE: S('DE', 'k'), EC: S('EC', 'k'), EF: S('EF', 'k', { dash: true }), FA: S('FA', 'k', { dash: true }),
        rAE: T('ACEF', 'r'), sqCD: T('CBDE', 'b'), rAD: T('ABDF', 'k', { parts: ['rAE', 'sqCD'] }),
      },
      init: ['AC', 'CB'],
      steps: [
        { say: 'Décris un carré sur [CB].', show: ['BD', 'DE', 'EC'], why: 'I.46' },
        { say: 'Prolonge [DE].', build: { tools: ['produce'], need: ['EF'] }, why: 'P2' },
        { say: 'Par l’autre extrémité de [AB], mène la parallèle à [EC].', build: { tools: ['parallel'], need: ['FA'] }, why: 'I.31' },
        { say: 'Le grand rectangle est la somme de ses parties :', s: '[rAD] = [rAE] + [sqCD]', why: 'TOUT' },
        { say: 'Les côtés du carré sont égaux :', s: '[EC] = [?CB:AC,AB]', why: 'D22' },
        { say: 'Ainsi [rAD] est compris sous [AB] et [CB], [rAE] sous [AC] et [CB], et [sqCD] est le carré de [CB].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.4
  {
    id: 'II.4', book: 2, n: 4, kind: 'theorem',
    fig: fin({
      pts: F4, elems: E4,
      init: ['AC', 'CB'],
      steps: [
        { say: 'Décris un carré sur [AB].', show: ['AD', 'DE', 'EB'], why: 'I.46' },
        { say: 'Trace la diagonale.', build: { tools: ['segment'], need: ['BD'] }, why: 'P1' },
        { say: 'Par le point de section, mène la parallèle à [AD].', build: { tools: ['parallel'], need: ['CF'] }, why: 'I.31' },
        { say: 'Par le point où elle coupe la diagonale, mène la parallèle à [AB].', show: ['HK'], why: 'I.31' },
        { say: 'Dans [tCBG], les angles à la base sont des demi-droits (I.29, I.32), donc égaux :', s: '[CG] = [?CB:AC,AB]', why: 'I.6' },
        { say: '[sqCK] a ses côtés égaux et ses angles droits : c’est le carré de [CB]. De même, [sqHF] est le carré de [AC].', why: 'D22' },
        { say: 'Les compléments sont égaux :', s: '[rAG] = [?rGE:sqCK,sqHF]', why: 'I.43' },
        { s: '[sqAB] = [sqHF] + [sqCK] + 2 × [rAG]', why: 'TOUT' },
        { say: 'Et [rAG] est compris sous [AC] et [CB], car [AH] = [CG] = [CB].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.5
  {
    id: 'II.5', book: 2, n: 5, kind: 'theorem',
    fig: fin({
      pts: { A: P(150, 180), C: P(420, 180), D: P(530, 180), B: P(690, 180), E: P(420, 450), F: P(690, 450),
        H: P(530, 340), G: P(530, 450), L: P(420, 340), M: P(690, 340), K: P(150, 340) },
      elems: {
        AC: S('AC', 'r'), CD: S('CD', 'y'), DB: S('DB', 'b'),
        AD: S('AD', 'k', { parts: ['AC', 'CD'] }), CB: S('CB', 'k', { parts: ['CD', 'DB'] }),
        BF: S('BF', 'k'), FE: S('FE', 'k'), EC: S('EC', 'k'), BE: S('BE', 'k', { dash: true }), DG: S('DG', 'k', { dash: true }),
        KM: S('KM', 'k', { dash: true }), AK: S('AK', 'k', { dash: true }), DH: S('DH', 'b'),
        rAL: T('ACLK', 'r'), rCH: T('CDHL', 'y'), rDM: T('DBMH', 'b'), rHF: T('HMFG', 'k'), sqLG: T('LHGE', 'y'),
        sqCF: T('CBFE', 'k', { parts: ['rCH', 'rDM', 'rHF', 'sqLG'] }), rAH: T('ADHK', 'r', { parts: ['rAL', 'rCH'] }),
      },
      init: ['AC', 'CD', 'DB'],
      steps: [
        { say: '[AC] [CD] [DB] est coupée en deux parties égales en C, et en deux parties inégales en D :', s: '[AC] = [CB]', why: 'HYP' },
        { say: 'Décris un carré sur la moitié [CB].', show: ['BF', 'FE', 'EC'], why: 'I.46' },
        { say: 'Trace la diagonale.', build: { tools: ['segment'], need: ['BE'] }, why: 'P1' },
        { say: 'Par le point de section inégale, mène la parallèle à [EC].', build: { tools: ['parallel'], need: ['DG'] }, why: 'I.31' },
        { say: 'Par le point où elle coupe la diagonale, mène la parallèle à [AC], puis ferme par [AK].', show: ['KM', 'AK'], why: 'I.31' },
        { say: 'Les compléments sont égaux :', s: '[rCH] = [?rHF:rDM,sqLG]', why: 'I.43' },
        { say: 'Ajoutons [rDM] :', s: '[rCH] + [rDM] = [rHF] + [rDM]', why: 'NC2' },
        { say: 'Sur des bases égales ([AC] = [CB]) et entre les mêmes parallèles :', s: '[rAL] = [rCH] + [rDM]', why: 'I.36' },
        { say: 'Ajoutons [rCH] :', s: '[rAH] = [rCH] + [rDM] + [rHF]', why: 'NC2' },
        { say: 'Ajoutons [sqLG] :', s: '[rAH] + [sqLG] = [?sqCF:rAL,rDM]', why: 'NC2' },
        { say: 'Or [rAH] est compris sous [AD] et [DB] (car [DH] = [DB]), [sqLG] est le carré de [CD] et [sqCF] celui de [CB].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.6
  {
    id: 'II.6', book: 2, n: 6, kind: 'theorem',
    fig: fin({
      pts: { A: P(130, 180), C: P(330, 180), B: P(530, 180), D: P(650, 180), E: P(330, 500), F: P(650, 500),
        H: P(530, 300), G: P(530, 500), L: P(330, 300), M: P(650, 300), K: P(130, 300) },
      elems: {
        AC: S('AC', 'r'), CB: S('CB', 'y'), BD: S('BD', 'b'),
        CD: S('CD', 'k', { parts: ['CB', 'BD'] }), AD: S('AD', 'k', { parts: ['AC', 'CB', 'BD'] }),
        DF: S('DF', 'k'), FE: S('FE', 'k'), EC: S('EC', 'k'), DE: S('DE', 'k', { dash: true }), BG: S('BG', 'k', { dash: true }),
        KM: S('KM', 'k', { dash: true }), AK: S('AK', 'k', { dash: true }), DM: S('DM', 'b'),
        rAL: T('ACLK', 'r'), rCH: T('CBHL', 'b'), rBM: T('BDMH', 'k'), rHF: T('HMFG', 'b'), sqLG: T('LHGE', 'y'),
        sqCF: T('CDFE', 'k', { parts: ['rCH', 'rBM', 'rHF', 'sqLG'] }), rAM: T('ADMK', 'k', { parts: ['rAL', 'rCH', 'rBM'] }),
      },
      init: ['AC', 'CB', 'BD'],
      steps: [
        { say: '[AC] [CB] est coupée en deux parties égales, et on lui ajoute [BD] :', s: '[AC] = [CB]', why: 'HYP' },
        { say: 'Décris un carré sur [CD].', show: ['DF', 'FE', 'EC'], why: 'I.46' },
        { say: 'Trace la diagonale.', build: { tools: ['segment'], need: ['DE'] }, why: 'P1' },
        { say: 'Par le point B, mène la parallèle à [EC].', build: { tools: ['parallel'], need: ['BG'] }, why: 'I.31' },
        { say: 'Par le point où elle coupe la diagonale, mène la parallèle à [AD], puis ferme par [AK].', show: ['KM', 'AK'], why: 'I.31' },
        { say: 'Sur des bases égales et entre les mêmes parallèles :', s: '[rAL] = [?rCH:rBM,sqLG]', why: 'I.36' },
        { say: 'Les compléments sont égaux :', s: '[rCH] = [rHF]', why: 'I.43' },
        { s: '[rAL] = [rHF]', why: 'NC1' },
        { say: 'Ajoutons [rCH] et [rBM] :', s: '[rAM] = [rCH] + [rBM] + [rHF]', why: 'NC2' },
        { say: 'Ajoutons [sqLG] :', s: '[rAM] + [sqLG] = [?sqCF:rAL,rCH]', why: 'NC2' },
        { say: 'Or [rAM] est compris sous [AD] et [BD] (car [DM] = [BD]), [sqLG] est le carré de [CB] et [sqCF] celui de [CD].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.7
  {
    id: 'II.7', book: 2, n: 7, kind: 'theorem',
    fig: fin({
      pts: F4,
      elems: {
        ...E4,
        rAK: T('ABKH', 'k', { parts: ['rAG', 'sqCK'] }), rCE: T('CBEF', 'k', { parts: ['sqCK', 'rGE'] }),
      },
      init: ['AC', 'CB', 'AD', 'DE', 'EB', 'BD', 'CF', 'HK'],
      steps: [
        { say: 'Sur [AB], coupée comme on voudra, on a décrit le carré [sqAB], sa diagonale et les parallèles, comme en II.4.' },
        { say: 'Les compléments sont égaux :', s: '[rAG] = [?rGE:sqCK,sqHF]', why: 'I.43' },
        { say: 'Ajoutons [sqCK] :', s: '[rAK] = [rCE]', why: 'NC2' },
        { s: '[rAK] + [rCE] = [rAG] + [rGE] + 2 × [sqCK]', why: 'TOUT' },
        { say: 'Ajoutons [sqHF] :', s: '[rAK] + [rCE] + [sqHF] = [sqAB] + [sqCK]', why: 'NC2' },
        { s: '[sqAB] + [sqCK] = 2 × [rAK] + [?sqHF:rGE,sqCK]', why: 'NC1' },
        { say: 'Or [rAK] est compris sous [AB] et [CB] (car [BK] = [CB]), [sqCK] est le carré de [CB] et [sqHF] celui de [AC].', why: 'IID1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.8
  {
    id: 'II.8', book: 2, n: 8, kind: 'theorem',
    fig: fin({
      gs: 0.13,
      pts: { A: P(120, 320), C: P(400, 320), B: P(560, 320), D: P(720, 320) },
      elems: {
        AC: S('AC', 'r'), CB: S('CB', 'b'), BD: S('BD', 'y'),
        AB: S('AB', 'k', { parts: ['AC', 'CB'] }), AD: S('AD', 'k', { parts: ['AC', 'CB', 'BD'] }),
        qAD: Q('AD', 'k'), qAB: Q('AB', 'r'), qBD: Q('BD', 'y'), qCB: Q('CB', 'b'), qAC: Q('AC', 'r'),
        rABCB: Rc('AB', 'CB'),
      },
      init: ['AC', 'CB'],
      steps: [
        { say: '[AB] est coupée en C. Prolonge-la d’une droite égale à [CB] :', show: ['BD'], s: '[BD] = [?CB:AC,AB]', why: 'I.3' },
        { say: '[AD] est coupée en B, et [BD] = [CB] ; donc', s: '[qAD] = [qAB] + [qBD] + 2 × [rABCB]', why: 'II.4' },
        { say: 'Les carrés de droites égales sont égaux :', s: '[qBD] = [?qCB:qAC,qAB]', why: 'NC4' },
        { say: '[AB] est coupée en C :', s: '[qAB] + [qCB] = 2 × [rABCB] + [qAC]', why: 'II.7' },
        { s: '[qAD] = 4 × [rABCB] + [qAC]', why: 'NC1' },
      ],
    }),
  },
  // ------------------------------------------------------------------ II.9
  {
    id: 'II.9', book: 2, n: 9, kind: 'theorem',
    fig: fin({
      gs: 0.17,
      pts: { A: P(150, 450), C: P(450, 450), D: P(560, 450), B: P(750, 450), E: P(450, 150), F: P(560, 260), G: P(450, 260) },
      elems: {
        AC: S('AC', 'r'), CD: S('CD', 'y'), DB: S('DB', 'b'),
        AD: S('AD', 'k', { parts: ['AC', 'CD'] }), AB: S('AB', 'k', { parts: ['AC', 'CD', 'DB'] }),
        CE: S('CE', 'k'), AE: S('AE', 'k'), EF: S('EF', 'r'), FB: S('FB', 'k'), EB: S('EB', 'k', { parts: ['EF', 'FB'] }),
        DF: S('DF', 'b', { dash: true }), GF: S('GF', 'y', { dash: true }), EG: S('EG', 'y'), AF: S('AF', 'y', { dash: true }),
        qAC: Q('AC', 'r'), qCE: Q('CE', 'k'), qAE: Q('AE', 'k'), qCD: Q('CD', 'y'), qEF: Q('EF', 'r'),
        qAF: Q('AF', 'y'), qAD: Q('AD', 'r'), qDF: Q('DF', 'b'), qDB: Q('DB', 'b'),
      },
      init: ['AC', 'CD', 'DB'],
      steps: [
        { say: '[AB] est coupée en deux parties égales en C, et inégalement en D. Élève en C une perpendiculaire égale à [AC] :', show: ['CE'], s: '[CE] = [?AC:CD,DB]', why: 'I.3' },
        { say: 'Joins son extrémité aux extrémités de [AB].', show: ['AE', 'EF', 'FB'], why: 'P1' },
        { say: 'Par D, mène la parallèle à [CE] ; par le point où elle coupe [EB], la parallèle à [AB].', show: ['DF', 'GF'], why: 'I.31' },
        { say: 'Trace [AF].', build: { tools: ['segment'], need: ['AF'] }, why: 'P1' },
        { say: 'L’angle en C est droit :', s: '[qAE] = [qAC] + [qCE]', why: 'I.47' },
        { say: 'et [CE] = [AC], donc', s: '[qAE] = 2 × [?qAC:qCD,qDB]', why: 'NC1' },
        { say: 'Les angles du petit triangle en E et en F sont des demi-droits (I.5, I.32) :', s: '[EG] = [?GF:DF,EF]', why: 'I.6' },
        { s: '[GF] = [?CD:DB,AC]', why: 'I.34' },
        { say: 'L’angle en G est droit :', s: '[qEF] = 2 × [qCD]', why: 'I.47' },
        { say: 'L’angle en E est droit, fait de deux demi-droits :', s: '[qAF] = [qAE] + [qEF]', why: 'I.47' },
        { say: 'L’angle en D est droit :', s: '[qAF] = [qAD] + [?qDF:qDB,qCD]', why: 'I.47' },
        { say: 'Les angles en F et en B du triangle de droite sont des demi-droits :', s: '[DF] = [?DB:CD,AC]', why: 'I.6' },
        { s: '[qAD] + [qDB] = 2 × [qAC] + 2 × [qCD]', why: 'NC1' },
      ],
    }),
  },
  // ----------------------------------------------------------------- II.10
  {
    id: 'II.10', book: 2, n: 10, kind: 'theorem',
    fig: fin({
      gs: 0.14,
      pts: { A: P(120, 420), C: P(330, 420), B: P(540, 420), D: P(660, 420), E: P(330, 210), F: P(660, 210), G: P(660, 540) },
      elems: {
        AC: S('AC', 'r'), CB: S('CB', 'y'), BD: S('BD', 'b'),
        CD: S('CD', 'k', { parts: ['CB', 'BD'] }), AD: S('AD', 'k', { parts: ['AC', 'CB', 'BD'] }),
        AB: S('AB', 'k', { parts: ['AC', 'CB'] }),
        CE: S('CE', 'k'), AE: S('AE', 'k'), EB: S('EB', 'r'), EF: S('EF', 'k'), FD: S('FD', 'k'),
        BG: S('BG', 'r', { dash: true }), DG: S('DG', 'b', { dash: true }), AG: S('AG', 'y', { dash: true }),
        FG: S('FG', 'k', { parts: ['FD', 'DG'] }), EG: S('EG', 'r', { parts: ['EB', 'BG'] }),
        qAE: Q('AE', 'k'), qAC: Q('AC', 'r'), qEG: Q('EG', 'r'), qCD: Q('CD', 'y'),
        qAG: Q('AG', 'y'), qAD: Q('AD', 'r'), qDG: Q('DG', 'b'), qBD: Q('BD', 'b'),
      },
      init: ['AC', 'CB', 'BD'],
      steps: [
        { say: '[AB] est coupée en deux en C, et on lui ajoute [BD]. Élève en C une perpendiculaire égale à [AC] :', show: ['CE'], s: '[CE] = [?AC:BD,CD]', why: 'I.3' },
        { say: 'Joins son extrémité à A et à B.', show: ['AE', 'EB'], why: 'P1' },
        { say: 'Par E, mène la parallèle à [AD] ; par D, la parallèle à [CE].', show: ['EF', 'FD'], why: 'I.31' },
        { say: 'Prolonge [EB] et [FD] : elles se rencontrent, car les angles qu’elles font avec [EF] valent moins que deux droits.', build: { tools: ['produce'], need: ['BG', 'DG'] }, why: 'P5' },
        { say: 'Trace [AG].', build: { tools: ['segment'], need: ['AG'] }, why: 'P1' },
        { say: 'L’angle en C est droit, et [CE] = [AC] :', s: '[qAE] = 2 × [qAC]', why: 'I.47' },
        { say: 'Les angles en B et en G du petit triangle sont des demi-droits :', s: '[DG] = [?BD:CB,AC]', why: 'I.6' },
        { s: '[EF] = [?CD:AC,CE]', why: 'I.34' },
        { say: 'Les angles en E et en G du grand triangle sont des demi-droits :', s: '[FG] = [EF]', why: 'I.6' },
        { say: 'L’angle en F est droit :', s: '[qEG] = 2 × [qCD]', why: 'I.47' },
        { say: 'L’angle en E est droit :', s: '[qAG] = [qAE] + [qEG]', why: 'I.47' },
        { say: 'L’angle en D est droit :', s: '[qAG] = [qAD] + [?qDG:qCD,qAC]', why: 'I.47' },
        { s: '[qAD] + [qBD] = 2 × [qAC] + 2 × [qCD]', why: 'NC1' },
      ],
    }),
  },
  // ----------------------------------------------------------------- II.11
  {
    id: 'II.11', book: 2, n: 11, kind: 'problem',
    given: { pts: { A: [330, 250], B: [570, 250] }, lines: [{ p: 'A', q: 'B', c: 'r' }] },
    par: 6,
    goal(Qy) {
      const { A, B } = Qy.P, ab = G.dist(A, B);
      for (const p of Qy.pts) {
        if (Qy.near(p, A) || Qy.near(p, B)) continue;
        if (G.distToLine({ a: A, b: B, t0: 0, t1: 1 }, p).d > 1e-6) continue;
        const ap = G.dist(A, p), pb = G.dist(p, B);
        if (Math.abs(ap * ap - ab * pb) < 1e-3 * ab * ab) return { H: p };
      }
      return null;
    },
    hints: [
      'Décris un carré sur la droite donnée.',
      'Partage en deux le côté du carré issu de l’extrémité gauche (Milieu), et décris le cercle de ce milieu passant par l’autre extrémité de la droite donnée.',
      'Prolonge ce côté au-delà de la droite donnée jusqu’au cercle.',
      'Décris, du côté de la droite donnée, le carré de la droite ajoutée : son coin tombe sur le point cherché (II.6).',
    ],
  },
  // ----------------------------------------------------------------- II.12
  {
    id: 'II.12', book: 2, n: 12, kind: 'theorem',
    fig: fin({
      gs: 0.15,
      pts: { C: P(100, 450), A: P(450, 450), D: P(600, 450), B: P(600, 200) },
      elems: {
        CA: S('CA', 'r'), AB: S('AB', 'b'), CB: S('CB', 'y'), AD: S('AD', 'k', { dash: true }), DB: S('DB', 'k', { dash: true }),
        CD: S('CD', 'k', { parts: ['CA', 'AD'] }),
        qCB: Q('CB', 'y'), qCA: Q('CA', 'r'), qAB: Q('AB', 'b'), qCD: Q('CD', 'r'), qAD: Q('AD', 'k'), qDB: Q('DB', 'k'),
        rCAD: Rc('CA', 'AD'),
      },
      init: ['CA', 'AB', 'CB'],
      steps: [
        { say: 'Dans ce triangle, l’angle en A est obtus. Prolonge [CA] au-delà du sommet de l’angle obtus.', build: { tools: ['produce'], need: ['AD'] }, why: 'P2' },
        { say: 'Du sommet opposé, abaisse sur elle une perpendiculaire.', build: { tools: ['perp'], need: ['DB'] }, why: 'I.12' },
        { say: '[CD] est coupée en A :', s: '[qCD] = [qCA] + [qAD] + 2 × [rCAD]', why: 'II.4' },
        { say: 'Ajoutons [qDB] :', s: '[qCD] + [qDB] = [qCA] + [qAD] + [qDB] + 2 × [rCAD]', why: 'NC2' },
        { say: 'L’angle en D est droit :', s: '[qCB] = [?qCD:qCA,qAB] + [qDB]', why: 'I.47' },
        { s: '[qAB] = [?qAD:qCA,qCB] + [qDB]', why: 'I.47' },
        { s: '[qCB] = [qCA] + [qAB] + 2 × [rCAD]', why: 'NC1' },
        { say: 'Le carré de [CB] surpasse donc les carrés de [CA] et de [AB] de deux fois [rCAD].' },
      ],
    }),
  },
  // ----------------------------------------------------------------- II.13
  {
    id: 'II.13', book: 2, n: 13, kind: 'theorem',
    fig: fin({
      gs: 0.16,
      pts: { B: P(150, 450), D: P(350, 450), C: P(650, 450), A: P(350, 170) },
      elems: {
        BD: S('BD', 'r'), DC: S('DC', 'y'), BC: S('BC', 'k', { parts: ['BD', 'DC'] }),
        AB: S('AB', 'b'), AC: S('AC', 'k'), AD: S('AD', 'k', { dash: true }),
        qBC: Q('BC', 'r'), qBD: Q('BD', 'r'), qDC: Q('DC', 'y'), qAD: Q('AD', 'k'), qAB: Q('AB', 'b'), qAC: Q('AC', 'k'),
        rCBD: Rc('BC', 'BD'),
      },
      init: ['BD', 'DC', 'AB', 'AC'],
      steps: [
        { say: 'Dans ce triangle, l’angle en B est aigu. Du sommet opposé, abaisse une perpendiculaire sur [BC].', build: { tools: ['perp'], need: ['AD'] }, why: 'I.12' },
        { say: '[BC] est coupée en D :', s: '[qBC] + [qBD] = 2 × [rCBD] + [qDC]', why: 'II.7' },
        { say: 'Ajoutons [qAD] :', s: '[qBC] + [qBD] + [qAD] = 2 × [rCBD] + [qDC] + [qAD]', why: 'NC2' },
        { say: 'Les angles en D sont droits :', s: '[qAB] = [?qBD:qDC,qBC] + [qAD]', why: 'I.47' },
        { s: '[qAC] = [?qDC:qBD,qAB] + [qAD]', why: 'I.47' },
        { s: '[qBC] + [qAB] = 2 × [rCBD] + [qAC]', why: 'NC1' },
        { say: 'Le carré de [AC] est donc plus petit que les carrés de [BC] et de [AB], de deux fois [rCBD].' },
      ],
    }),
  },
  // ----------------------------------------------------------------- II.14
  {
    id: 'II.14', book: 2, n: 14, kind: 'problem',
    given: {
      pts: { T: [120, 150], U: [100, 330], V: [330, 330] },
      lines: [{ p: 'T', q: 'U', c: 'b' }, { p: 'T', q: 'V', c: 'b' }, { p: 'U', q: 'V', c: 'b' }],
    },
    par: 8,
    goal(Qy) {
      const { T: t, U: u, V: v } = Qy.P;
      const aire = Math.abs(G.cross(G.sub(u, t), G.sub(v, t))) / 2;
      return findParallelogram(Qy, { aire, theta: Math.PI / 2, square: true }) ? {} : null;
    },
    hints: [
      'Construis d’abord un rectangle égal au triangle : il te faut un angle droit (Perpendiculaire), puis l’outil Parallélogramme (I.42).',
      'Prolonge un côté du rectangle d’une droite égale au côté adjacent (Compas).',
      'Partage en deux la droite ainsi formée, et décris le cercle qui l’a pour diamètre.',
      'Prolonge le côté adjacent jusqu’au cercle : le carré de cette droite est égal au rectangle (II.5). Décris-le (Carré).',
    ],
  },
];
