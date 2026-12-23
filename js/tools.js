// Les outils : les trois postulats, puis les propositions-outils
// débloquées au fil du livre (comme dans Euclide lui-même).
import * as G from './geom.js';

const side = (a, b, pos) => (G.cross(G.sub(b, a), G.sub(pos, a)) >= 0 ? 1 : -1);
const seg = (p, q, color, ext = [false, false], extra = {}) =>
  ({ type: 'line', def: { p, q, ext }, color, ...extra });

export const TOOLS = {
  point: {
    name: 'Point', ref: 'Prendre un point',
    picks: ['pt'],
    prompts: ['Clique pour placer un point (sur une ligne, à une intersection, ou au hasard).'],
    cost: 0,
    apply: () => true,
  },
  segment: {
    name: 'Droite', ref: 'Post. 1',
    picks: ['pt', 'pt'],
    prompts: ['Premier point de la droite.', 'Second point de la droite.'],
    apply(S, vals, [p, q], pen) {
      if (p === q) return false;
      S.add(seg(p, q, pen));
      return true;
    },
  },
  produce: {
    name: 'Prolonger', ref: 'Post. 2',
    picks: ['line'],
    prompts: ['Clique une droite près de l’extrémité à prolonger.'],
    apply(S, vals, [l]) {
      const o = S.get(l.id);
      const k = l.t < 0.5 ? 0 : 1;
      if (o.def.ext[k]) return false;
      o.def.ext = o.def.ext.slice();
      o.def.ext[k] = true;
      return true;
    },
  },
  circle: {
    name: 'Cercle', ref: 'Post. 3',
    picks: ['pt', 'pt'],
    prompts: ['Centre du cercle.', 'Un point de la circonférence.'],
    apply(S, vals, [c, p], pen) {
      if (c === p) return false;
      S.add({ type: 'circle', def: { k: 'cp', c, p }, color: pen });
      return true;
    },
  },
  eqtri: {
    name: 'Triangle équilatéral', ref: 'Prop. I.1', unlock: 'I.1',
    picks: ['pt', 'pt', 'side'],
    prompts: ['Première extrémité de la base.', 'Seconde extrémité de la base.', 'De quel côté ? Clique de ce côté.'],
    apply(S, vals, [a, b, pos], pen) {
      if (a === b) return false;
      const s = side(vals.get(a), vals.get(b), pos);
      const c = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'eqApex', args: [a, b], o: { s } } }, vals);
      S.add(seg(a, c, pen)); S.add(seg(b, c, pen));
      return true;
    },
  },
  compass: {
    name: 'Compas', ref: 'Prop. I.2–3', unlock: 'I.2',
    picks: ['pt', 'pt', 'pt'],
    prompts: ['Longueur à reporter : premier point.', 'Longueur à reporter : second point.', 'Centre du nouveau cercle.'],
    apply(S, vals, [r1, r2, c], pen) {
      if (r1 === r2) return false;
      S.add({ type: 'circle', def: { k: 'cr', c, r1, r2 }, color: pen });
      return true;
    },
  },
  bisect: {
    name: 'Bissectrice', ref: 'Prop. I.9', unlock: 'I.9',
    picks: ['pt', 'pt', 'pt'],
    prompts: ['Un point sur le premier côté de l’angle.', 'Le sommet de l’angle.', 'Un point sur le second côté.'],
    apply(S, vals, [b, a, c], pen) {
      if (new Set([a, b, c]).size < 3) return false;
      const h = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'bisDir', args: [b, a, c] } });
      S.add(seg(a, h, pen, [false, true]));
      return true;
    },
  },
  mid: {
    name: 'Milieu', ref: 'Prop. I.10', unlock: 'I.10',
    picks: ['pt', 'pt'],
    prompts: ['Première extrémité.', 'Seconde extrémité.'],
    apply(S, vals, [a, b]) {
      if (a === b) return false;
      S.addPoint({ type: 'point', def: { k: 'fn', fn: 'mid', args: [a, b] } }, vals);
      return true;
    },
  },
  perp: {
    name: 'Perpendiculaire', ref: 'Prop. I.11–12', unlock: 'I.12',
    picks: ['line', 'pt'],
    prompts: ['La droite de référence.', 'Le point par lequel passe la perpendiculaire.'],
    apply(S, vals, [l, p], pen) {
      const h = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'perpDir', args: [l.id, p] } });
      S.add(seg(p, h, pen, [true, true]));
      return true;
    },
  },
  angle: {
    name: 'Report d’angle', ref: 'Prop. I.23', unlock: 'I.23',
    picks: ['pt', 'pt', 'pt', 'pt', 'pt', 'side'],
    prompts: ['Angle à copier : un point du premier côté.', 'Angle à copier : le sommet.', 'Angle à copier : un point du second côté.',
      'Nouveau sommet.', 'Un point de la droite de départ.', 'De quel côté ? Clique de ce côté.'],
    apply(S, vals, [b, a, c, p, q, pos], pen) {
      if (new Set([a, b, c]).size < 3 || p === q) return false;
      const s = side(vals.get(p), vals.get(q), pos);
      const h = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'angDir', args: [b, a, c, p, q], o: { s } } });
      S.add(seg(p, h, pen, [false, true]));
      return true;
    },
  },
  parallel: {
    name: 'Parallèle', ref: 'Prop. I.31', unlock: 'I.31',
    picks: ['line', 'pt'],
    prompts: ['La droite de référence.', 'Le point par lequel passe la parallèle.'],
    apply(S, vals, [l, p], pen) {
      const h = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'parDir', args: [l.id, p] } });
      S.add(seg(p, h, pen, [true, true]));
      return true;
    },
  },
  p42: {
    name: 'Parallélogramme', ref: 'Prop. I.42', unlock: 'I.42',
    picks: ['pt', 'pt', 'pt', 'pt', 'pt', 'pt'],
    prompts: ['Triangle : le sommet.', 'Triangle : une extrémité de la base.', 'Triangle : l’autre extrémité de la base.',
      'Angle donné : un point du premier côté.', 'Angle donné : le sommet.', 'Angle donné : un point du second côté.'],
    apply(S, vals, [ap, b1, b2, s1, v, s2], pen) {
      if (new Set([ap, b1, b2]).size < 3 || new Set([s1, v, s2]).size < 3) return false;
      const args = [ap, b1, b2, s1, v, s2];
      const P = (at) => S.addPoint({ type: 'point', def: { k: 'fn', fn: 'p42', args, o: { at } } }, vals);
      const m = P('M'), f = P('F'), g = P('G');
      if (!m || !f || !g) return false;
      S.add(seg(m, b2, pen)); S.add(seg(m, f, pen)); S.add(seg(f, g, pen)); S.add(seg(g, b2, pen));
      return true;
    },
  },
  app44: {
    name: 'Application', ref: 'Prop. I.44', unlock: 'I.44',
    picks: ['pt', 'pt', 'pt', 'pt', 'pt', 'pt', 'pt', 'pt', 'side'],
    prompts: ['Droite donnée : première extrémité.', 'Droite donnée : seconde extrémité.',
      'Triangle : premier sommet.', 'Triangle : deuxième sommet.', 'Triangle : troisième sommet.',
      'Angle donné : un point du premier côté.', 'Angle donné : le sommet.', 'Angle donné : un point du second côté.',
      'De quel côté ? Clique de ce côté.'],
    apply(S, vals, [a, b, t1, t2, t3, s1, v, s2, pos], pen) {
      if (a === b || new Set([t1, t2, t3]).size < 3 || new Set([s1, v, s2]).size < 3) return false;
      const s = side(vals.get(a), vals.get(b), pos);
      const args = [a, b, t1, t2, t3, s1, v, s2];
      const sp = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'app44', args, o: { s, at: 'S' } } }, vals);
      const rp = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'app44', args, o: { s, at: 'R' } } }, vals);
      if (!sp || !rp) return false;
      S.add(seg(a, b, pen)); S.add(seg(b, rp, pen)); S.add(seg(rp, sp, pen)); S.add(seg(sp, a, pen));
      return true;
    },
  },
  square: {
    name: 'Carré', ref: 'Prop. I.46', unlock: 'I.46',
    picks: ['pt', 'pt', 'side'],
    prompts: ['Première extrémité du côté.', 'Seconde extrémité du côté.', 'De quel côté ? Clique de ce côté.'],
    apply(S, vals, [a, b, pos], pen) {
      if (a === b) return false;
      const s = side(vals.get(a), vals.get(b), pos);
      const c = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'sqCorner', args: [a, b], o: { s, at: 'b' } } }, vals);
      const d = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'sqCorner', args: [a, b], o: { s, at: 'a' } } }, vals);
      S.add(seg(b, c, pen)); S.add(seg(c, d, pen)); S.add(seg(d, a, pen));
      return true;
    },
  },
  center: {
    name: 'Centre', ref: 'Prop. III.1', unlock: 'III.1',
    picks: ['circle'],
    prompts: ['Le cercle dont tu cherches le centre.'],
    apply(S, vals, [c]) {
      return !!S.addPoint({ type: 'point', def: { k: 'fn', fn: 'centerOf', args: [c.id] } }, vals);
    },
  },
  tangent: {
    name: 'Tangente', ref: 'Prop. III.17', unlock: 'III.17',
    picks: ['pt', 'circle', 'side'],
    prompts: ['Le point d’où part la tangente.', 'Le cercle à toucher.', 'Laquelle des deux ? Clique de ce côté.'],
    apply(S, vals, [p, c, pos], pen) {
      const pv = vals.get(p), cv = vals.get(c.id);
      if (!pv || !cv) return false;
      const d = G.dist(pv, cv.c);
      if (Math.abs(d - cv.r) < 1e-6) {
        const h = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'tanDir', args: [p, c.id] } });
        S.add(seg(p, h, pen, [true, true]));
        return true;
      }
      if (d < cv.r) return false;
      const s = side(pv, cv.c, pos);
      const t = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'tangentPt', args: [p, c.id], o: { s } } }, vals);
      if (!t) return false;
      S.add(seg(p, t, pen, [false, true]));
      return true;
    },
  },
  incircle: {
    name: 'Cercle inscrit', ref: 'Prop. IV.4', unlock: 'IV.4',
    picks: ['pt', 'pt', 'pt'],
    prompts: ['Premier sommet du triangle.', 'Deuxième sommet.', 'Troisième sommet.'],
    apply(S, vals, [a, b, c], pen) {
      if (new Set([a, b, c]).size < 3) return false;
      const i = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'inC', args: [a, b, c] } }, vals);
      if (!i) return false;
      const f = S.add({ type: 'point', hidden: true, def: { k: 'fn', fn: 'inFoot', args: [a, b, c] } });
      S.add({ type: 'circle', def: { k: 'cp', c: i, p: f }, color: pen });
      return true;
    },
  },
  circum: {
    name: 'Cercle circonscrit', ref: 'Prop. IV.5', unlock: 'IV.5',
    picks: ['pt', 'pt', 'pt'],
    prompts: ['Premier sommet du triangle.', 'Deuxième sommet.', 'Troisième sommet.'],
    apply(S, vals, [a, b, c], pen) {
      if (new Set([a, b, c]).size < 3) return false;
      const o = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'circumC', args: [a, b, c] } }, vals);
      if (!o) return false;
      S.add({ type: 'circle', def: { k: 'cp', c: o, p: a }, color: pen });
      return true;
    },
  },
  pentagon: {
    name: 'Pentagone', ref: 'Prop. IV.11', unlock: 'IV.11',
    picks: ['circle', 'pt'],
    prompts: ['Le cercle dans lequel inscrire le pentagone.', 'Vers où placer le premier sommet ? Clique de ce côté.'],
    apply(S, vals, [c, p], pen) {
      const v = [];
      for (let k = 0; k < 5; k++) {
        const id = S.addPoint({ type: 'point', def: { k: 'fn', fn: 'polyV', args: [c.id, p], o: { n: 5, k } } }, vals);
        if (!id) return false;
        v.push(id);
      }
      for (let k = 0; k < 5; k++) S.add(seg(v[k], v[(k + 1) % 5], pen));
      return true;
    },
  },
};

export const BASE_TOOLS = ['point', 'segment', 'produce', 'circle'];
export const TOOL_ORDER = ['point', 'segment', 'produce', 'circle', 'eqtri', 'compass', 'bisect', 'mid', 'perp', 'angle', 'parallel', 'p42', 'app44', 'square', 'center', 'tangent', 'incircle', 'circum', 'pentagon'];

/** Icônes (contenu SVG dans une boîte 24×24). */
export const ICONS = {
  point: '<circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
  segment: '<line x1="4" y1="19" x2="20" y2="5" stroke="currentColor" stroke-width="2.5"/><circle cx="4" cy="19" r="2.2"/><circle cx="20" cy="5" r="2.2"/>',
  produce: '<line x1="3" y1="20" x2="13" y2="11" stroke="currentColor" stroke-width="2.5"/><line x1="13" y1="11" x2="21" y2="4" stroke="currentColor" stroke-width="2" stroke-dasharray="2.5 2"/><circle cx="13" cy="11" r="2.2"/>',
  circle: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2"/>',
  eqtri: '<path d="M4 19 L20 19 L12 5 Z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  compass: '<path d="M12 3 L6 21 M12 3 L18 21" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="4" r="2"/>',
  bisect: '<path d="M3 20 L21 20 M3 20 L18 6" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M3 20 L21 13" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/>',
  mid: '<line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="2.2"/><line x1="12" y1="7" x2="12" y2="17" stroke="currentColor" stroke-width="2"/>',
  perp: '<line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" stroke-width="2.2"/><line x1="12" y1="3" x2="12" y2="18" stroke="currentColor" stroke-width="2"/><path d="M12 14 h4 v4" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  angle: '<path d="M3 19 L21 19 M3 19 L16 6" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M10 19 A7 7 0 0 0 8 14" stroke="currentColor" stroke-width="2" fill="none"/>',
  parallel: '<line x1="3" y1="8" x2="21" y2="8" stroke="currentColor" stroke-width="2.2"/><line x1="3" y1="16" x2="21" y2="16" stroke="currentColor" stroke-width="2.2"/>',
  p42: '<path d="M7 6 H21 L17 18 H3 Z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  app44: '<path d="M3 18 H13" stroke="currentColor" stroke-width="3"/><path d="M3 18 L8 7 H18 L13 18" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  center: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8 V16 M8 12 H16" stroke="currentColor" stroke-width="2.2"/>',
  tangent: '<circle cx="11" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="2" y1="6" x2="22" y2="6" stroke="currentColor" stroke-width="2.4"/>',
  incircle: '<path d="M3 20 L21 20 L12 4 Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="14.6" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  circum: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 16.7 L20 16.7 L12 2.5 Z" fill="none" stroke="currentColor" stroke-width="2"/>',
  pentagon: '<path d="M12 3 L20.6 9.2 L17.3 19.3 L6.7 19.3 L3.4 9.2 Z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  square: '<rect x="5" y="5" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"/>',
};
