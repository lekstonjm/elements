// Dessin à la manière de Byrne : traits épais colorés, angles en secteurs
// pleins, et pictogrammes tirés de la figure elle-même.
import * as G from './geom.js';

export const COLORS = { r: '#c8342b', b: '#1f5499', y: '#e8ae17', k: '#1d1b18' };
export const W = 900, H = 640;
export const BOX = { x0: -40, y0: -40, x1: W + 40, y1: H + 40 };
const NS = 'http://www.w3.org/2000/svg';

export function h(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, v);
  if (parent) parent.appendChild(el);
  return el;
}

const fmt = (n) => Math.round(n * 100) / 100;

/** Chemin d'un secteur d'angle (le plus petit des deux). */
export function sectorPath(p, v, q, r) {
  const u1 = G.norm(G.sub(p, v)), u2 = G.norm(G.sub(q, v));
  if (!u1 || !u2) return '';
  const d = Math.atan2(G.cross(u1, u2), G.dot(u1, u2));
  const a = G.add(v, G.mul(u1, r)), b = G.add(v, G.mul(u2, r));
  return `M${fmt(v.x)},${fmt(v.y)} L${fmt(a.x)},${fmt(a.y)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${fmt(b.x)},${fmt(b.y)} Z`;
}

// --------------------------------------------------------------- scène --

/**
 * Dessine une construction.
 * opts.givenLines : 'full' (données dessinées) ou 'ext' (seuls les prolongements).
 */
export function drawScene(layer, scene, vals, opts = {}) {
  layer.replaceChildren();
  const hl = opts.hl || new Set();
  const ga = h('g', { class: 'sc-angles' }, layer);
  const gl = h('g', { class: 'sc-lines' }, layer);
  for (const o of scene.objs) {
    const v = vals.get(o.id);
    if (!v || o.type === 'point') continue;
    const col = COLORS[o.color] || COLORS.k;
    const cls = (hl.has(o.id) ? 'hl ' : '') + (o.given ? 'given' : 'user');
    if (o.type === 'circle') {
      h('circle', { cx: v.c.x, cy: v.c.y, r: v.r, fill: 'none', stroke: col, 'stroke-width': o.given ? 3 : 1.8, class: cls }, gl);
      continue;
    }
    if (o.given && opts.givenLines === 'ext') {
      // Seuls les prolongements des droites de la figure sont dessinés.
      for (const [t0, t1] of [[v.t0, 0], [1, v.t1]]) {
        if (t1 - t0 < 1e-9) continue;
        const c = G.clipLine({ ...v, t0, t1 }, opts.box || BOX);
        if (c) h('line', { x1: c[0].x, y1: c[0].y, x2: c[1].x, y2: c[1].y, stroke: COLORS.k, 'stroke-width': 2.4, 'stroke-dasharray': '7 6', class: cls }, gl);
      }
      continue;
    }
    const c = G.clipLine(v, opts.box || BOX);
    if (!c) continue;
    h('line', {
      x1: c[0].x, y1: c[0].y, x2: c[1].x, y2: c[1].y, stroke: col,
      'stroke-width': o.given ? 5 : 3.2, 'stroke-linecap': 'round', class: cls,
    }, gl);
  }
  if (opts.angles) {
    for (const [p, v, q, c, r] of opts.angles) {
      const P = vals.get('g' + p), Vv = vals.get('g' + v), Q = vals.get('g' + q);
      if (P && Vv && Q) h('path', { d: sectorPath(P, Vv, Q, r || 40), fill: COLORS[c], class: 'given-angle' }, ga);
    }
  }
  const gp = h('g', { class: 'sc-points' }, layer);
  for (const o of scene.objs) {
    if (o.type !== 'point' || o.hidden) continue;
    const v = vals.get(o.id);
    if (!v) continue;
    h('circle', { cx: v.x, cy: v.y, r: o.given ? 5.5 : 4.2, class: 'pt' + (o.given ? ' pt-given' : '') + (hl.has(o.id) ? ' hl' : '') }, gp);
    if (o.name && opts.labels) label(gp, v, o.name);
  }
}

function label(g, v, name) {
  const t = h('text', { x: v.x + 9, y: v.y - 9, class: 'lbl' }, g);
  t.textContent = name;
}

// -------------------------------------------------------------- figure --

/** Arc [centre, début, fin], parcouru dans le sens direct (contraire des aiguilles). */
export function arcInfo(P) {
  const [c, a, b] = P;
  const ang = (p) => Math.atan2(-(p.y - c.y), p.x - c.x);
  const a0 = ang(a);
  let sweep = ang(b) - a0;
  while (sweep <= 0) sweep += 2 * Math.PI;
  return { c, r: G.dist(c, a), a0, sweep, at: (th) => G.V(c.x + G.dist(c, a) * Math.cos(th), c.y - G.dist(c, a) * Math.sin(th)), ang };
}

function arcPoints(P, n = 32) {
  const A = arcInfo(P);
  return Array.from({ length: n + 1 }, (_, k) => A.at(A.a0 + (A.sweep * k) / n));
}

export function elemPoints(fig, pts, id) {
  const e = fig.elems[id];
  return e.p.map((k) => pts[k]);
}

/** Identifiants « simples » (les parties) qui composent un élément. */
export function leaves(fig, id) {
  const e = fig.elems[id];
  if (!e) return [];
  return e.parts ? e.parts.flatMap((p) => leaves(fig, p)) : [id];
}

/**
 * Dessine la figure d'une démonstration.
 * visible : éléments révélés ; focus : éléments de l'étape en cours ;
 * hl : éléments survolés (mis en valeur).
 */
export function drawFigure(layer, fig, pts, st) {
  layer.replaceChildren();
  // Un carré ou un rectangle « sous » des droites met ces droites en valeur.
  const under = (id) => { const e = fig.elems[id]; return e && (e.t === 'sq' || e.t === 'rect') ? [].concat(e.of) : [id]; };
  const hl = new Set([...st.hl].flatMap(under).flatMap((id) => leaves(fig, id)));
  const focus = new Set([...st.focus].flatMap((id) => leaves(fig, id)));
  const shown = (id, e) => (e.t === 'seg' || e.t === 'circ' || e.t === 'arc') ? st.visible.has(id) : (focus.has(id) || hl.has(id));
  const items = Object.entries(fig.elems).filter(([id, e]) => !e.parts && e.t !== 'sq' && e.t !== 'rect' && shown(id, e));
  const order = { poly: 0, circ: 1, arc: 1.5, ang: 2, seg: 3 };
  items.sort((a, b) => order[a[1].t] - order[b[1].t] || (b[1].r || 0) - (a[1].r || 0));
  for (const [id, e] of items) {
    const P = elemPoints(fig, pts, id);
    const cls = 'fig-' + e.t + (hl.has(id) ? ' hl' : '') + (st.fresh?.has(id) ? ' fresh' : '');
    const col = COLORS[e.c];
    if (e.t === 'seg' && fig.bars) {
      // Livre V : une barre épaisse, un peu raccourcie pour que les copies se distinguent.
      const u = G.norm(G.sub(P[1], P[0])), q0 = G.add(P[0], G.mul(u, 1.5)), q1 = G.sub(P[1], G.mul(u, 1.5));
      // Les pointillés tiennent la place des copies qu'on ne dessine pas.
      if (e.dash) h('line', { x1: q0.x + 10, y1: q0.y, x2: q1.x - 8, y2: q1.y, stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '0 16', class: cls, 'data-el': id }, layer);
      else h('line', { x1: q0.x, y1: q0.y, x2: q1.x, y2: q1.y, stroke: col, 'stroke-width': 14, 'stroke-linecap': 'butt', class: cls, 'data-el': id }, layer);
    } else if (e.t === 'seg') {
      h('line', {
        x1: P[0].x, y1: P[0].y, x2: P[1].x, y2: P[1].y, stroke: col, 'stroke-width': e.dash ? 3 : 5.5,
        'stroke-dasharray': e.dash ? '9 7' : null, 'stroke-linecap': e.dash ? 'butt' : 'round', class: cls, 'data-el': id,
      }, layer);
    } else if (e.t === 'circ') {
      h('circle', { cx: P[0].x, cy: P[0].y, r: G.dist(P[0], P[1]), fill: 'none', stroke: col, 'stroke-width': 1.6, class: cls }, layer);
    } else if (e.t === 'arc') {
      h('polyline', { points: arcPoints(P, 64).map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' '), fill: 'none', stroke: col,
        'stroke-width': e.dash ? 3 : 5.5, 'stroke-dasharray': e.dash ? '9 7' : null, 'stroke-linecap': 'round', class: cls, 'data-el': id }, layer);
    } else if (e.t === 'ang') {
      h('path', { d: sectorPath(P[0], P[1], P[2], e.r), fill: col, class: cls, 'data-el': id }, layer);
    } else if (e.t === 'poly') {
      h('polygon', { points: P.map((p) => `${p.x},${p.y}`).join(' '), fill: col, class: cls, 'data-el': id }, layer);
    }
  }
  // Livre V : repères « 1ʳᵉ », « 2ᵉ »… sous les grandeurs dont l'énoncé parle par leur rang.
  for (const [id, txt] of Object.entries(fig.tags || {})) {
    if (!leaves(fig, id).some((k) => st.visible.has(k))) continue;
    const [p0, p1] = elemPoints(fig, pts, id);
    const t = h('text', { x: (p0.x + p1.x) / 2, y: Math.max(p0.y, p1.y) + 30, class: 'ordtag', 'text-anchor': 'middle' }, layer);
    t.textContent = txt;
  }
  if (st.labels) {
    const used = new Set();
    for (const [id, e] of Object.entries(fig.elems)) {
      if (!e.parts && (e.t === 'seg' || e.t === 'circ' || e.t === 'arc') && st.visible.has(id)) e.p.forEach((k) => used.add(k));
    }
    for (const k of used) if (k[0] !== '_') label(layer, pts[k], k);
  }
}

// ---------------------------------------------------------- pictogrammes --

/** Pictogramme SVG (chaîne) d'un élément de figure, à la manière de Byrne. */
export function glyph(fig, pts, id) {
  const g = glyphRaw(fig, pts, id);
  return fig.bars ? g.replace('class="glyph"', 'class="glyph glyph-bar"') : g;
}

function glyphRaw(fig, pts, id) {
  if (id === 'R' || id === '2R') return rightGlyph(id === '2R' ? 2 : 1);
  const e = fig.elems[id];
  if (!e) return `<span class="glyph-missing">${id}</span>`;
  const scale = fig.gs || 0.25;
  const parts = leaves(fig, id);
  const shapes = [];
  let pp = [];
  if (e.t === 'ang') {
    const R = 18, ARM = 32;
    const v = pts[e.p[1]];
    for (const pid of parts) {
      const q = fig.elems[pid];
      const [a, , c] = q.p.map((k) => pts[k]);
      const u1 = G.norm(G.sub(a, v)), u2 = G.norm(G.sub(c, v));
      shapes.push({ k: 'sector', u1, u2, r: R, c: q.c });
    }
    const arms = new Map();
    for (const pid of [id, ...parts]) {
      const q = fig.elems[pid];
      for (const k of [q.p[0], q.p[2]]) arms.set(k, G.norm(G.sub(pts[k], v)));
    }
    pp = [G.V(0, 0)];
    for (const u of arms.values()) { pp.push(G.mul(u, ARM)); shapes.push({ k: 'arm', u, l: ARM }); }
    for (const s of shapes) if (s.k === 'sector') for (let a = 0; a <= 8; a++) {
      const th = Math.atan2(s.u1.y, s.u1.x) + (a / 8) * Math.atan2(G.cross(s.u1, s.u2), G.dot(s.u1, s.u2));
      pp.push(G.V(Math.cos(th) * R, Math.sin(th) * R));
    }
    const ordered = [...shapes.filter((x) => x.k === 'sector'), ...shapes.filter((x) => x.k === 'arm')];
    return wrap(pp, (tr) => ordered.map((s) => {
      const o = tr(G.V(0, 0));
      if (s.k === 'arm') {
        const b = tr(G.mul(s.u, s.l));
        return `<line x1="${fmt(o.x)}" y1="${fmt(o.y)}" x2="${fmt(b.x)}" y2="${fmt(b.y)}" stroke="${COLORS.k}" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      return `<path d="${sectorPath(G.add(o, s.u1), o, G.add(o, s.u2), s.r)}" fill="${COLORS[s.c]}"/>`;
    }).join(''));
  }
  if (e.t === 'sq' || e.t === 'rect') return squareGlyph(fig, pts, e, scale);
  if (e.t === 'arc') {
    const all = parts.map((pid) => ({ q: fig.elems[pid], P: arcPoints(elemPoints(fig, pts, pid), 24) }));
    const pp2 = all.flatMap((x) => x.P);
    const bb = bbox(pp2);
    let sa = scale;
    if (Math.max(bb.w, bb.h) * sa > 96) sa = 96 / Math.max(bb.w, bb.h);
    if (Math.max(bb.w, bb.h) * sa < 26) sa = 26 / Math.max(bb.w, bb.h, 1);
    return wrap(pp2.map((p) => G.mul(p, sa)), (tr) => all.map(({ q, P: A }) =>
      `<polyline points="${A.map((p) => tr(G.mul(p, sa))).map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ')}" fill="none" stroke="${COLORS[q.c]}" stroke-width="5" stroke-linecap="round"/>`).join(''));
  }
  // Segments et polygones : la forme réelle, à l'échelle.
  const all = parts.map((pid) => ({ e: fig.elems[pid], P: elemPoints(fig, pts, pid) }));
  pp = all.flatMap((x) => x.P);
  let s = scale;
  const bb = bbox(pp);
  const maxW = e.t === 'seg' ? 110 : 96;
  if (Math.max(bb.w, bb.h) * s > maxW) s = maxW / Math.max(bb.w, bb.h);
  if (Math.max(bb.w, bb.h) * s < 22) s = 22 / Math.max(bb.w, bb.h, 1);
  const scaled = pp.map((p) => G.mul(p, s));
  return wrap(scaled, (tr) => all.map(({ e: q, P }) => {
    const Q = P.map((p) => tr(G.mul(p, s)));
    if (q.t === 'seg' && fig.bars) {
      const u = G.norm(G.sub(Q[1], Q[0])), a0 = G.add(Q[0], G.mul(u, 0.8)), a1 = G.sub(Q[1], G.mul(u, 0.8));
      if (q.dash) return `<line x1="${fmt(a0.x + 3)}" y1="${fmt(a0.y)}" x2="${fmt(a1.x)}" y2="${fmt(a1.y)}" stroke="${COLORS[q.c]}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="0 6"/>`;
      return `<line x1="${fmt(a0.x)}" y1="${fmt(a0.y)}" x2="${fmt(a1.x)}" y2="${fmt(a1.y)}" stroke="${COLORS[q.c]}" stroke-width="8"/>`;
    }
    if (q.t === 'seg') {
      return `<line x1="${fmt(Q[0].x)}" y1="${fmt(Q[0].y)}" x2="${fmt(Q[1].x)}" y2="${fmt(Q[1].y)}" stroke="${COLORS[q.c]}"${q.dash ? ' stroke-width="3.5" stroke-linecap="butt" stroke-dasharray="7 6"' : ' stroke-width="5" stroke-linecap="round"'}/>`;
    }
    return `<polygon points="${Q.map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ')}" fill="${COLORS[q.c]}" stroke="${COLORS.k}" stroke-width="1" stroke-linejoin="round"/>`;
  }).join(''));
}

const segLen = (fig, pts, id) => { const [a, b] = fig.elems[id].p.map((k) => pts[k]); return G.dist(a, b); };
const segColor = (fig, id) => { const e = fig.elems[id]; return e.parts ? segColor(fig, leaves(fig, id)[0]) : e.c; };

/** Carré d'une droite, ou rectangle compris sous deux droites (Livre II). */
function squareGlyph(fig, pts, e, scale) {
  const [s1, s2] = e.t === 'sq' ? [e.of, e.of] : e.of;
  let w = segLen(fig, pts, s1) * scale, hh = segLen(fig, pts, s2) * scale;
  const k = Math.min(1, 80 / Math.max(w, hh));
  w *= k; hh *= k;
  const c1 = COLORS[e.c || segColor(fig, s1)], c2 = COLORS[segColor(fig, s2)];
  const pad = 4, W = w + 2 * pad, H = hh + 2 * pad;
  let inner = `<rect x="${pad}" y="${pad}" width="${fmt(w)}" height="${fmt(hh)}" fill="${c1}" stroke="${COLORS.k}" stroke-width="1"/>`;
  if (e.t === 'rect') {
    inner += `<line x1="${pad}" y1="${fmt(pad + hh)}" x2="${fmt(pad + w)}" y2="${fmt(pad + hh)}" stroke="${COLORS[segColor(fig, s1)]}" stroke-width="4"/>` +
      `<line x1="${fmt(pad + w)}" y1="${pad}" x2="${fmt(pad + w)}" y2="${fmt(pad + hh)}" stroke="${c2}" stroke-width="4"/>`;
    if (c1 === c2) inner = inner.replace(`fill="${c1}"`, `fill="${c1}" fill-opacity=".55"`);
  }
  return `<svg class="glyph" width="${fmt(W)}" height="${fmt(H)}" viewBox="0 0 ${fmt(W)} ${fmt(H)}">${inner}</svg>`;
}

function bbox(pp) {
  const xs = pp.map((p) => p.x), ys = pp.map((p) => p.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { x0, y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 };
}

function wrap(pp, draw) {
  const pad = 4;
  const bb = bbox(pp);
  const w = Math.max(bb.w + 2 * pad, 10), hh = Math.max(bb.h + 2 * pad, 10);
  const ox = (w - bb.w) / 2 - bb.x0, oy = (hh - bb.h) / 2 - bb.y0;
  const tr = (p) => G.V(p.x + ox, p.y + oy);
  return `<svg class="glyph" width="${fmt(w)}" height="${fmt(hh)}" viewBox="0 0 ${fmt(w)} ${fmt(hh)}">${draw(tr)}</svg>`;
}

function rightGlyph(n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = 4 + i * 26;
    s += `<path d="M${x} 4 L${x} 24 L${x + 20} 24" fill="none" stroke="${COLORS.k}" stroke-width="1.8"/>` +
      `<path d="M${x} 24 L${x} 13 A11 11 0 0 1 ${x + 11} 24 Z" fill="${COLORS.k}" opacity=".85"/>`;
  }
  return `<svg class="glyph glyph-right" width="${n * 26 + 4}" height="28" viewBox="0 0 ${n * 26 + 4} 28">${s}</svg>`;
}

// ------------------------------------------------- désigner sur la figure --

const polyArea = (P) => Math.abs(P.reduce((s, p, i) => s + G.cross(p, P[(i + 1) % P.length]), 0)) / 2;

function inPoly(p, P) {
  let inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if ((P[i].y > p.y) !== (P[j].y > p.y) &&
        p.x < ((P[j].x - P[i].x) * (p.y - P[i].y)) / (P[j].y - P[i].y) + P[i].x) inside = !inside;
  }
  return inside;
}

/**
 * Éléments d'un type donné sous la position, du plus petit au plus grand.
 * tol : tolérance en unités de la figure.
 */
export function elementsAt(fig, pts, pos, type, visible, tol) {
  const out = [];
  for (const [id, e] of Object.entries(fig.elems)) {
    if (e.t !== type) continue;
    const P = e.p.map((k) => pts[k]);
    if (type === 'arc') {
      if (!leaves(fig, id).every((x) => visible.has(x))) continue;
      const A = arcInfo(P);
      let d = A.ang(pos) - A.a0;
      while (d < 0) d += 2 * Math.PI;
      if (Math.abs(G.dist(pos, A.c) - A.r) < tol && d <= A.sweep) out.push({ id, size: A.sweep * A.r });
    } else if (type === 'sq' || type === 'rect') {
      // On désigne le carré ou le rectangle par la droite (une des droites) qui le porte.
      const segs = [].concat(e.of);
      const hit = segs.some((sid) => leaves(fig, sid).every((x) => visible.has(x)) &&
        G.distToLine({ a: pts[fig.elems[sid].p[0]], b: pts[fig.elems[sid].p[1]], t0: 0, t1: 1 }, pos).d < tol);
      if (hit) out.push({ id, size: segs.reduce((m, sid) => m * segLen(fig, pts, sid), e.t === 'sq' ? segLen(fig, pts, segs[0]) : 1) });
    } else if (type === 'seg') {
      if (!leaves(fig, id).every((x) => visible.has(x))) continue;
      const d = G.distToLine({ a: P[0], b: P[1], t0: 0, t1: 1 }, pos).d;
      if (d < tol) out.push({ id, size: G.dist(P[0], P[1]) });
    } else if (type === 'ang') {
      const [a, v, c] = P;
      const r = G.dist(pos, v);
      if (r < 2 || r > Math.max(tol * 6, (e.r || 30) * 2.4)) continue;
      const th = G.angleAt(a, v, c);
      if (Math.abs(G.angleAt(a, v, pos) + G.angleAt(pos, v, c) - th) < 1e-6) out.push({ id, size: th });
    } else if (type === 'poly') {
      if (inPoly(pos, P)) out.push({ id, size: polyArea(P) });
    }
  }
  return out.sort((x, y) => x.size - y.size).map((x) => x.id);
}
