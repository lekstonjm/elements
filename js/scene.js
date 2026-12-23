// Modèle d'une construction : objets définis par leurs dépendances,
// recalculés à la demande (ce qui permet de vérifier une construction
// en déplaçant légèrement les données).
import * as G from './geom.js';

export const LEN = 100; // longueur des points directeurs cachés

/** Fonctions des outils « composés » (débloqués par les propositions). */
export const FNS = {
  eqApex([a, b], o) {
    const m = G.lerp(a, b, 0.5);
    return G.add(m, G.mul(G.rot90(G.sub(b, a)), (o.s * Math.sqrt(3)) / 2));
  },
  mid([a, b]) { return G.lerp(a, b, 0.5); },
  bisDir([b, a, c]) {
    const u = G.norm(G.sub(b, a)), w = G.norm(G.sub(c, a));
    if (!u || !w) return null;
    const n = G.norm(G.add(u, w));
    return n && G.add(a, G.mul(n, LEN));
  },
  perpDir([L, p]) {
    const d = G.norm(G.sub(L.b, L.a));
    return d && G.add(p, G.mul(G.rot90(d), LEN));
  },
  parDir([L, p]) {
    const d = G.norm(G.sub(L.b, L.a));
    return d && G.add(p, G.mul(d, LEN));
  },
  sqCorner([a, b], o) {
    const n = G.mul(G.rot90(G.sub(b, a)), o.s);
    return o.at === 'b' ? G.add(b, n) : G.add(a, n);
  },
  /** I.42 : parallélogramme égal au triangle (sommet, base) dans l'angle donné. */
  p42([ap, b1, b2, s1, v, s2], o) {
    const th = G.angleAt(s1, v, s2), u = G.norm(G.sub(b2, b1));
    if (!u || th < 1e-6 || th > Math.PI - 1e-6) return null;
    const cr = G.cross(u, G.sub(ap, b1)), h = Math.abs(cr);
    if (h < 1e-6) return null;
    const m = G.lerp(b1, b2, 0.5);
    if (o.at === 'M') return m;
    const f = G.add(m, G.mul(G.rotate(u, Math.sign(cr) * th), h / Math.sin(th)));
    return o.at === 'F' ? f : G.add(b2, G.sub(f, m));
  },
  /** I.44 : parallélogramme appliqué sur ab, égal au triangle, dans l'angle donné. */
  app44([a, b, t1, t2, t3, s1, v, s2], o) {
    const th = G.angleAt(s1, v, s2), u = G.norm(G.sub(b, a));
    if (!u || th < 1e-6 || th > Math.PI - 1e-6) return null;
    const area = Math.abs(G.cross(G.sub(t2, t1), G.sub(t3, t1))) / 2;
    const L = area / (G.dist(a, b) * Math.sin(th));
    const w = G.mul(G.rotate(u, o.s * th), L);
    return G.add(o.at === 'S' ? a : b, w);
  },
  /** III.1 : centre d'un cercle. */
  centerOf([C]) { return C.kind === 'circle' ? C.c : null; },
  /** III.17 : point de contact de la tangente menée de p (hors du cercle). */
  tangentPt([p, C], o) {
    const d = G.dist(p, C.c);
    if (C.kind !== 'circle' || d <= C.r + 1e-9) return null;
    const u = G.norm(G.sub(p, C.c));
    return G.add(C.c, G.mul(G.rotate(u, o.s * Math.acos(C.r / d)), C.r));
  },
  /** Direction de la tangente en un point du cercle. */
  tanDir([p, C]) {
    if (C.kind !== 'circle') return null;
    const u = G.norm(G.sub(p, C.c));
    return u && G.add(p, G.mul(G.rot90(u), LEN));
  },
  /** IV.4 : centre du cercle inscrit dans le triangle abc. */
  inC([a, b, c]) {
    const la = G.dist(b, c), lb = G.dist(a, c), lc = G.dist(a, b), s = la + lb + lc;
    if (Math.abs(G.cross(G.sub(b, a), G.sub(c, a))) < 1e-6) return null;
    return G.V((la * a.x + lb * b.x + lc * c.x) / s, (la * a.y + lb * b.y + lc * c.y) / s);
  },
  /** Pied de la perpendiculaire menée du centre inscrit sur ab. */
  inFoot([a, b, c]) {
    const i = FNS.inC([a, b, c]);
    if (!i) return null;
    const L = { a, b };
    return G.linePoint(L, G.projectT(L, i));
  },
  /** IV.5 : centre du cercle circonscrit au triangle abc. */
  circumC([a, b, c]) {
    const d = 2 * G.cross(G.sub(b, a), G.sub(c, a));
    if (Math.abs(d) < 1e-6) return null;
    const B = G.sub(b, a), C = G.sub(c, a), b2 = G.dot(B, B), c2 = G.dot(C, C);
    return G.add(a, G.V((C.y * b2 - B.y * c2) / d, (B.x * c2 - C.x * b2) / d));
  },
  /** IV.11 : k-ième sommet du polygone régulier à n côtés inscrit, le premier vers p. */
  polyV([C, p], o) {
    if (C.kind !== 'circle') return null;
    const u = G.norm(G.sub(p, C.c));
    return u && G.add(C.c, G.mul(G.rotate(u, (2 * Math.PI * o.k) / o.n), C.r));
  },
  angDir([b, a, c, p, q], o) {
    const th = G.angleAt(b, a, c);
    const u = G.norm(G.sub(q, p));
    if (!u || th < 1e-9) return null;
    return G.add(p, G.mul(G.rotate(u, o.s * th), LEN));
  },
};

/** Intersections valides de deux courbes évaluées : [{ i, p }]. */
export function intersections(a, b) {
  if (a.kind === 'line' && b.kind === 'line') {
    const r = G.intersectLL(a, b);
    if (!r || !G.inRange(a, r.t) || !G.inRange(b, r.u)) return [];
    return [{ i: 0, p: r.p }];
  }
  if (a.kind === 'line' && b.kind === 'circle') {
    return G.intersectLC(a, b)
      .map((t, i) => ({ i, t }))
      .filter((x) => G.inRange(a, x.t))
      .map((x) => ({ i: x.i, p: G.linePoint(a, x.t) }));
  }
  if (a.kind === 'circle' && b.kind === 'line') return intersections(b, a);
  return G.intersectCC(a, b).map((p, i) => ({ i, p }));
}

function evalObj(o, vals, off) {
  const d = o.def;
  if (o.type === 'point') {
    switch (d.k) {
      case 'fixed': {
        const p = G.V(d.x, d.y);
        return off && off[o.id] ? G.add(p, off[o.id]) : p;
      }
      case 'on': {
        const g = vals.get(d.of);
        if (!g) return null;
        if (g.kind === 'line') return G.linePoint(g, d.t);
        return G.add(g.c, G.V(g.r * Math.cos(d.t), g.r * Math.sin(d.t)));
      }
      case 'inter': {
        const a = vals.get(d.a), b = vals.get(d.b);
        if (!a || !b) return null;
        const c = intersections(a, b).find((x) => x.i === d.i);
        return c ? c.p : null;
      }
      case 'fn': {
        const args = d.args.map((id) => vals.get(id));
        if (args.some((x) => !x)) return null;
        return FNS[d.fn](args, d.o || {});
      }
    }
    return null;
  }
  if (o.type === 'line') {
    const a = vals.get(d.p), b = vals.get(d.q);
    if (!a || !b || G.dist(a, b) < 1e-9) return null;
    return { kind: 'line', a, b, t0: d.ext[0] ? -Infinity : 0, t1: d.ext[1] ? Infinity : 1 };
  }
  if (o.type === 'circle') {
    const c = vals.get(d.c);
    if (!c) return null;
    let r;
    if (d.k === 'cp') {
      const p = vals.get(d.p);
      if (!p) return null;
      r = G.dist(c, p);
    } else {
      const p1 = vals.get(d.r1), p2 = vals.get(d.r2);
      if (!p1 || !p2) return null;
      r = G.dist(p1, p2);
    }
    if (r < 1e-9) return null;
    return { kind: 'circle', c, r };
  }
  return null;
}

export class Scene {
  constructor(objs = []) {
    this.objs = objs;
    this.next = 1 + objs.length;
  }
  snapshot() { return JSON.stringify({ objs: this.objs, next: this.next }); }
  restore(s) { const o = JSON.parse(s); this.objs = o.objs; this.next = o.next; }
  get(id) { return this.objs.find((o) => o.id === id); }
  add(o) {
    if (!o.id) o.id = 'o' + this.next++;
    this.objs.push(o);
    return o.id;
  }
  byName(name) { return this.objs.find((o) => o.name === name); }
  evaluate(off = null) {
    const vals = new Map();
    for (const o of this.objs) vals.set(o.id, evalObj(o, vals, off));
    return vals;
  }
  /** Valeur qu'aurait un nouvel objet, sans l'ajouter. */
  peek(o, vals) { return evalObj(o, vals, null); }

  /** Ajoute un point, ou renvoie un point visible déjà au même endroit. */
  addPoint(o, vals) {
    const v = evalObj(o, vals, null);
    if (!v) return null;
    for (const q of this.objs) {
      if (q.type !== 'point' || q.hidden) continue;
      const w = vals.get(q.id);
      if (w && G.dist(v, w) < 1e-6) return q.id;
    }
    const id = this.add(o);
    vals.set(id, v);
    return id;
  }
}

export const TOL = 1e-4;

export function onLine(L, p, tol = TOL) {
  const t = G.projectT(L, p);
  return G.dist(p, G.linePoint(L, t)) < tol && G.inRange(L, t, tol / G.dist(L.a, L.b));
}

/** La droite pq est-elle entièrement tracée, éventuellement en plusieurs morceaux alignés ? */
export function coversChain(lines, p, q) {
  const d = G.sub(q, p), L2 = G.dot(d, d);
  if (L2 < 1e-9) return false;
  const iv = [];
  for (const L of lines) {
    const u = G.sub(L.b, L.a);
    const off = (x) => Math.abs(G.cross(u, G.sub(x, L.a))) / G.len(u);
    if (off(p) > TOL || off(q) > TOL) continue;
    const al = G.dot(G.sub(L.a, p), d) / L2, be = G.dot(u, d) / L2;
    const s0 = be > 0 ? al + be * L.t0 : al + be * L.t1, s1 = be > 0 ? al + be * L.t1 : al + be * L.t0;
    iv.push([s0, s1]);
  }
  iv.sort((x, y) => x[0] - y[0]);
  let reach = 0;
  const eps = TOL / Math.sqrt(L2);
  for (const [a, b] of iv) {
    if (a > reach + eps) break;
    reach = Math.max(reach, b);
    if (reach >= 1 - eps) return true;
  }
  return false;
}

/** Objet de requête offert aux fonctions de vérification des objectifs. */
export function makeQuery(scene, vals) {
  const pts = [], lines = [], circles = [], P = {};
  for (const o of scene.objs) {
    const v = vals.get(o.id);
    if (!v) continue;
    if (o.type === 'point') {
      if (o.name) P[o.name] = v;
      if (!o.hidden) pts.push({ id: o.id, x: v.x, y: v.y });
    } else if (o.type === 'line') lines.push(v);
    else circles.push(v);
  }
  return {
    P, pts, lines, circles,
    eq: (a, b) => Math.abs(a - b) < 1e-3,
    near: (a, b) => G.dist(a, b) < 1e-3,
    covers: (p, q) => lines.some((L) => onLine(L, p) && onLine(L, q)),
    coversChain: (p, q) => coversChain(lines, p, q),
    linesThrough: (p) => lines.filter((L) => onLine(L, p)),
    findPoint: (p) => pts.find((q) => G.dist(p, q) < 1e-3),
  };
}

/**
 * Vérifie l'objectif sur la figure, puis sur des figures où les données
 * ont été légèrement déplacées : une construction « à l'œil » échoue.
 */
export function checkGoal(scene, goal, trials = 4, rnd = Math.random) {
  const res = goal(makeQuery(scene, scene.evaluate()));
  if (!res) return null;
  let ok = 0;
  for (let k = 0; k < trials; k++) {
    const off = {};
    for (const o of scene.objs) {
      if (o.given && !o.still && o.type === 'point' && o.def.k === 'fixed') {
        off[o.id] = G.V((rnd() - 0.5) * 24, (rnd() - 0.5) * 24);
      }
    }
    if (goal(makeQuery(scene, scene.evaluate(off)))) ok++;
  }
  return ok >= trials - 1 ? res : null;
}

/**
 * Résout un clic en un point : point existant, intersection, point sur
 * une courbe, ou point libre. Renvoie l'identifiant (ou null si interdit).
 */
export function resolvePoint(scene, vals, pos, tolPt, tolCurve, allowFree = true) {
  let best = null, bd = tolPt;
  for (const o of scene.objs) {
    if (o.type !== 'point' || o.hidden) continue;
    const v = vals.get(o.id);
    if (v && G.dist(v, pos) < bd) { bd = G.dist(v, pos); best = o.id; }
  }
  if (best) return best;
  const near = nearCurves(scene, vals, pos, tolCurve);
  let ib = null, ibd = tolPt * 1.4;
  for (let i = 0; i < near.length; i++) {
    for (let j = i + 1; j < near.length; j++) {
      const a = near[i], b = near[j];
      for (const c of intersections(vals.get(a.id), vals.get(b.id))) {
        const d = G.dist(c.p, pos);
        if (d < ibd) { ibd = d; ib = { a: a.id, b: b.id, i: c.i }; }
      }
    }
  }
  if (ib) return scene.addPoint({ type: 'point', def: { k: 'inter', ...ib } }, vals);
  if (near.length) {
    const c = near[0], g = vals.get(c.id);
    const t = g.kind === 'line' ? G.distToLine(g, pos).t : Math.atan2(pos.y - g.c.y, pos.x - g.c.x);
    return scene.addPoint({ type: 'point', def: { k: 'on', of: c.id, t } }, vals);
  }
  if (!allowFree) return null;
  return scene.addPoint({ type: 'point', def: { k: 'fixed', x: pos.x, y: pos.y } }, vals);
}

/** Courbes proches d'une position, triées par distance. */
export function nearCurves(scene, vals, pos, tol) {
  const out = [];
  for (const o of scene.objs) {
    if (o.type === 'point') continue;
    const g = vals.get(o.id);
    if (!g) continue;
    const d = g.kind === 'line' ? G.distToLine(g, pos).d : Math.abs(G.dist(pos, g.c) - g.r);
    if (d < tol) out.push({ id: o.id, d });
  }
  return out.sort((a, b) => a.d - b.d);
}

/** Point visible le plus proche (sans en créer). */
export function nearestPoint(scene, vals, pos, tol) {
  let best = null, bd = tol;
  for (const o of scene.objs) {
    if (o.type !== 'point' || o.hidden) continue;
    const v = vals.get(o.id);
    if (v && G.dist(v, pos) < bd) { bd = G.dist(v, pos); best = o.id; }
  }
  return best;
}

/** Scène initiale d'un problème, d'après ses données. */
export function sceneFromGiven(given) {
  const S = new Scene();
  for (const [name, [x, y]] of Object.entries(given.pts)) {
    S.add({ id: 'g' + name, type: 'point', name, given: true, def: { k: 'fixed', x, y } });
  }
  for (const L of given.lines || []) {
    S.add({ id: 'g' + L.p + L.q, type: 'line', given: true, color: L.c, def: { p: 'g' + L.p, q: 'g' + L.q, ext: L.ext || [false, false] } });
  }
  for (const Cc of given.circles || []) {
    S.add({ id: 'gc' + Cc.c, type: 'circle', given: true, color: Cc.color || 'k', def: { k: 'cp', c: 'g' + Cc.c, p: 'g' + Cc.p } });
  }
  for (const name of given.hidden || []) S.get('g' + name).hidden = true;
  // Données qui ne bougent pas pendant la vérification (une figure régulière, par exemple).
  for (const name of given.still || []) S.get('g' + name).still = true;
  for (const [name, [l, t]] of Object.entries(given.on || {})) {
    S.add({ id: 'g' + name, type: 'point', name, given: true, def: { k: 'on', of: 'g' + l, t } });
  }
  return S;
}

