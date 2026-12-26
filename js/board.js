// La planche : le SVG de la figure, et l'interaction avec les outils.
import * as G from './geom.js';
import { TOOLS } from './tools.js';
import { resolvePoint, nearCurves, nearestPoint, intersections } from './scene.js';
import { h, drawScene, COLORS, W, H } from './render.js';

export class Board {
  constructor(container) {
    this.svg = h('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board', preserveAspectRatio: 'xMidYMid meet' }, container);
    this.figLayer = h('g', { class: 'layer-fig' }, this.svg);
    this.sceneLayer = h('g', { class: 'layer-scene' }, this.svg);
    this.animLayer = h('g', { class: 'layer-anim' }, this.svg);
    this.previewLayer = h('g', { class: 'layer-preview' }, this.svg);
    this.scene = null;
    this.labels = false;
    this.pen = 'k';
    this.picks = [];
    this.undoStack = [];
    this.moves = 0;
    this.listeners = {};
    this.down = null;
    this.home = { x: 0, y: 0, w: W, h: H };
    this.resetView();
    this.svg.addEventListener('pointermove', (e) => this.onMove(e));
    this.svg.addEventListener('pointerdown', (e) => this.onDown(e));
    this.svg.addEventListener('pointerup', (e) => this.onUp(e));
    this.svg.addEventListener('pointerleave', () => { this.hover = null; this.renderPreview(); });
    this.svg.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.recenter = document.createElement('button');
    this.recenter.className = 'btn small recenter';
    this.recenter.textContent = 'Recentrer';
    this.recenter.hidden = true;
    this.recenter.addEventListener('click', () => this.resetView());
    container.appendChild(this.recenter);
  }

  // ------------------------------------------------ zoom et déplacement --
  resetView() { this.setView({ ...this.home }); }

  /** Vue par défaut (celle du bouton Recentrer). */
  setHome(v = { x: 0, y: 0, w: W, h: H }) {
    this.home = v;
    this.resetView();
  }

  setView(v) {
    this.view = v;
    this.svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    const m = Math.max(v.w, v.h) * 0.1;
    this.box = { x0: v.x - m, y0: v.y - m, x1: v.x + v.w + m, y1: v.y + v.h + m };
    const o = this.home;
    if (this.recenter) this.recenter.hidden = Math.abs(v.x - o.x) + Math.abs(v.y - o.y) + Math.abs(v.w - o.w) < 1e-6;
    if (this.scene) this.render();
  }

  onWheel(e) {
    e.preventDefault();
    const p = this.pos(e), v = this.view;
    let k = Math.exp(e.deltaY * 0.0015);
    k = Math.min(Math.max(k, (W / 5) / v.w), (W * 4) / v.w);
    this.setView({ x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k, w: v.w * k, h: v.h * k });
  }

  onDown(e) {
    this.down = { x: e.clientX, y: e.clientY, view: { ...this.view }, scale: this.svg.getScreenCTM().a, pan: false };
    try { this.svg.setPointerCapture(e.pointerId); } catch { /* rien */ }
  }

  on(ev, fn) { this.listeners[ev] = fn; }
  emit(ev, ...a) { this.listeners[ev]?.(...a); }

  /** Installe une construction ; scene = null pour un tableau inerte. */
  setScene(scene, opts = {}) {
    this.scene = scene;
    this.opts = opts;
    this.tools = opts.tools || [];
    this.tool = this.tools.includes('segment') ? 'segment' : this.tools[0] || null;
    this.picks = [];
    this.undoStack = [];
    this.moves = 0;
    this.svg.classList.toggle('active', !!scene);
    this.render();
    this.emit('scene', !!scene);
    this.emit('prompt', this.prompt());
  }

  setTool(k) {
    this.tool = k;
    this.picks = [];
    this.render();
    this.emit('prompt', this.prompt());
  }

  prompt() {
    if (!this.scene || !this.tool) return '';
    const t = TOOLS[this.tool];
    return t.prompts[Math.min(this.picks.length, t.prompts.length - 1)];
  }

  pos(e) {
    const ctm = this.svg.getScreenCTM().inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm);
    return G.V(p.x, p.y);
  }

  tol(px) {
    const ctm = this.svg.getScreenCTM();
    return px / (ctm ? ctm.a : 1);
  }

  pushUndo() { this.undoStack.push({ s: this.scene.snapshot(), m: this.moves }); }

  undo() {
    if (!this.scene) return;
    if (this.picks.length) { this.picks = []; this.render(); this.emit('prompt', this.prompt()); return; }
    const u = this.undoStack.pop();
    if (!u) return;
    this.scene.restore(u.s);
    this.moves = u.m;
    this.render();
    this.emit('change');
  }

  // ------------------------------------------------------------- saisie --
  kind() { return this.tool ? TOOLS[this.tool].picks[this.picks.length] : null; }

  /** Ce que viserait un clic à cette position (sans rien créer). */
  snap(pos) {
    const vals = this.vals;
    const kind = this.kind();
    if (kind === 'line') {
      const c = nearCurves(this.scene, vals, pos, this.tol(14)).find((x) => this.scene.get(x.id).type === 'line');
      return c ? { line: c.id, t: G.distToLine(vals.get(c.id), pos).t, p: pos } : { p: pos };
    }
    if (kind === 'side') return { p: pos };
    if (kind === 'circle') {
      const c = nearCurves(this.scene, vals, pos, this.tol(14)).find((x) => this.scene.get(x.id).type === 'circle');
      return c ? { circle: c.id, p: pos } : { p: pos };
    }
    const pt = nearestPoint(this.scene, vals, pos, this.tol(16));
    if (pt) return { pt, p: vals.get(pt) };
    const near = nearCurves(this.scene, vals, pos, this.tol(12));
    let best = null, bd = this.tol(22);
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
      for (const c of intersections(vals.get(near[i].id), vals.get(near[j].id))) {
        if (G.dist(c.p, pos) < bd) { bd = G.dist(c.p, pos); best = c.p; }
      }
    }
    if (best) return { p: best, inter: true };
    if (near.length) {
      const g = vals.get(near[0].id);
      const p = g.kind === 'line' ? G.linePoint(g, G.distToLine(g, pos).t)
        : G.add(g.c, G.mul(G.norm(G.sub(pos, g.c)) || G.V(1, 0), g.r));
      return { p, on: near[0].id };
    }
    return { p: pos, free: true };
  }

  onMove(e) {
    const d = this.down;
    if (d && (d.pan || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8)) {
      d.pan = true;
      this.svg.classList.add('panning');
      this.setView({ ...d.view, x: d.view.x - (e.clientX - d.x) / d.scale, y: d.view.y - (e.clientY - d.y) / d.scale });
      return;
    }
    if (!this.scene) { if (e.pointerType === 'mouse') this.emit('figHover', this.pos(e)); return; }
    if (!this.tool) return;
    this.hover = this.snap(this.pos(e));
    this.renderPreview();
  }

  onUp(e) {
    const d = this.down;
    this.down = null;
    this.svg.classList.remove('panning');
    if (!d || d.pan) return;
    if (!this.scene) { this.emit('figTap', this.pos(e)); return; }
    if (!this.tool) return;
    const pos = this.pos(e);
    const kind = this.kind();
    const vals = this.scene.evaluate();
    if (kind === 'pt') {
      const before = this.scene.snapshot();
      const id = resolvePoint(this.scene, vals, pos, this.tol(16), this.tol(12));
      if (!id) return;
      if (this.scene.snapshot() !== before) this.undoStack.push({ s: before, m: this.moves });
      this.picks.push(id);
    } else if (kind === 'line') {
      const s = this.snap(pos);
      if (!s.line) return;
      this.picks.push({ id: s.line, t: s.t });
    } else if (kind === 'side') {
      this.picks.push(pos);
    } else if (kind === 'circle') {
      const s = this.snap(pos);
      if (!s.circle) return;
      this.picks.push({ id: s.circle });
    }
    const t = TOOLS[this.tool];
    if (this.picks.length === t.picks.length) {
      const before = { s: this.scene.snapshot(), m: this.moves };
      const ok = t.apply(this.scene, this.scene.evaluate(), this.picks, this.pen);
      this.picks = [];
      if (ok && this.tool !== 'point') {
        this.moves++;
        this.undoStack.push(before);
      }
      this.render();
      this.emit('change');
    } else {
      this.render();
    }
    this.emit('prompt', this.prompt());
  }

  // ------------------------------------------------------------- dessin --
  render() {
    if (!this.scene) { this.sceneLayer.replaceChildren(); this.previewLayer.replaceChildren(); return; }
    this.vals = this.scene.evaluate();
    const hl = new Set(this.picks.filter((p) => typeof p === 'string'));
    for (const p of this.picks) if (p && p.id) hl.add(p.id);
    drawScene(this.sceneLayer, this.scene, this.vals, {
      labels: this.labels, hl, givenLines: this.opts.givenLines || 'full', angles: this.opts.angles, box: this.box,
    });
    // Points à joindre (étape « Trace » d'une démonstration) : cerclés.
    for (const p of this.opts.targets || []) h('circle', { cx: p.x, cy: p.y, r: 22, class: 'target-ring' }, this.sceneLayer);
    this.renderPreview();
  }

  renderPreview() {
    const L = this.previewLayer;
    L.replaceChildren();
    if (!this.scene || !this.hover || !this.tool) return;
    const s = this.hover, vals = this.vals, t = this.tool, n = this.picks.length;
    const P = (i) => vals.get(this.picks[i]);
    const ghost = { class: 'ghost', stroke: COLORS[this.pen], fill: 'none' };
    const line = (a, b, ext = false) => {
      const c = G.clipLine({ a, b, t0: ext ? -Infinity : 0, t1: ext ? Infinity : 1 }, this.box);
      if (c) h('line', { ...ghost, x1: c[0].x, y1: c[0].y, x2: c[1].x, y2: c[1].y }, L);
    };
    const ray = (a, b) => {
      const c = G.clipLine({ a, b, t0: 0, t1: Infinity }, this.box);
      if (c) h('line', { ...ghost, x1: c[0].x, y1: c[0].y, x2: c[1].x, y2: c[1].y }, L);
    };
    const kind = this.kind();
    if (kind === 'pt' && (s.pt || s.inter || s.on || s.free)) {
      h('circle', { cx: s.p.x, cy: s.p.y, r: s.pt ? 9 : 6, class: 'snap' + (s.free ? ' free' : '') }, L);
    }
    if (kind === 'line' && s.line) {
      const g = vals.get(s.line);
      if (t === 'produce') {
        const k = s.t < 0.5;
        const o = this.scene.get(s.line);
        if (!o.def.ext[k ? 0 : 1]) (k ? ray(g.b, g.a) : ray(g.a, g.b));
      } else {
        const c = G.clipLine(g, this.box);
        if (c) h('line', { x1: c[0].x, y1: c[0].y, x2: c[1].x, y2: c[1].y, class: 'snap-line' }, L);
      }
    }
    if (kind === 'circle' && s.circle) {
      const g = vals.get(s.circle);
      h('circle', { cx: g.c.x, cy: g.c.y, r: g.r, fill: 'none', class: 'snap-line' }, L);
    }
    const p = s.p;
    if (t === 'segment' && n === 1) line(P(0), p);
    if (t === 'circle' && n === 1) h('circle', { ...ghost, cx: P(0).x, cy: P(0).y, r: G.dist(P(0), p) }, L);
    if (t === 'compass' && n === 2) h('circle', { ...ghost, cx: p.x, cy: p.y, r: G.dist(P(0), P(1)) }, L);
    if (t === 'compass' && n === 1) line(P(0), p);
    if ((t === 'perp' || t === 'parallel') && n === 1) {
      const g = vals.get(this.picks[0].id);
      const d = G.norm(G.sub(g.b, g.a));
      line(p, G.add(p, t === 'perp' ? G.rot90(d) : d), true);
    }
    if ((t === 'eqtri' || t === 'square') && n === 1) line(P(0), p);
    if ((t === 'eqtri' || t === 'square') && n === 2) {
      const a = P(0), b = P(1);
      const sd = G.cross(G.sub(b, a), G.sub(p, a)) >= 0 ? 1 : -1;
      const nn = G.mul(G.rot90(G.sub(b, a)), sd);
      const pts = t === 'eqtri'
        ? [a, b, G.add(G.lerp(a, b, 0.5), G.mul(nn, Math.sqrt(3) / 2))]
        : [a, b, G.add(b, nn), G.add(a, nn)];
      h('polygon', { ...ghost, points: pts.map((q) => `${q.x},${q.y}`).join(' ') }, L);
    }
    if (t === 'bisect' && n === 2) line(P(1), p);
    if (t === 'mid' && n === 1) line(P(0), p);
  }
}
