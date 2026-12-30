// Le déroulé d'une démonstration, étape par étape, en pictogrammes.
import * as G from './geom.js';
import { Scene, makeQuery } from './scene.js';
import { drawFigure, glyph, elementsAt } from './render.js';
import { REASONS, reasonPool } from './data/reasons.js';

const shuffle = (a) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/** Découpe un texte « [id] = [?id:x,y] » en jetons. */
export function parseTokens(str = '') {
  const out = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push({ text: str.slice(last, m.index) });
    const body = m[1];
    if (body[0] === '?') {
      const [ans, alts] = body.slice(1).split(':');
      out.push({ blank: ans, alts: alts ? alts.split(',') : [] });
    } else out.push({ el: body });
    last = re.lastIndex;
  }
  if (last < str.length) out.push({ text: str.slice(last) });
  return out;
}

export function tokenIds(str) {
  return parseTokens(str).flatMap((t) => (t.el ? [t.el] : t.blank ? [t.blank, ...t.alts] : []))
    .filter((id) => id !== 'R' && id !== '2R');
}

/** Construit la scène (points et droites visibles) d'une étape de construction. */
export function sceneFromFigure(fig, pts, visible) {
  const S = new Scene();
  const ensure = (k) => {
    if (!S.get('p' + k)) S.add({ id: 'p' + k, type: 'point', name: k, given: true, def: { k: 'fixed', x: pts[k].x, y: pts[k].y } });
    return 'p' + k;
  };
  for (const id of visible) {
    const e = fig.elems[id];
    if (!e || e.parts) continue;
    if (e.t === 'seg') {
      const p = ensure(e.p[0]), q = ensure(e.p[1]);
      S.add({ id: 'f' + id, type: 'line', given: true, color: e.c, def: { p, q, ext: [false, false] } });
    } else if (e.t === 'circ') {
      const c = ensure(e.p[0]), p = ensure(e.p[1]);
      S.add({ id: 'f' + id, type: 'circle', given: true, color: e.c, def: { k: 'cp', c, p } });
    }
  }
  return S;
}

/** Les éléments demandés sont-ils présents dans la construction ? */
export function buildDone(fig, pts, scene, need) {
  const Q = makeQuery(scene, scene.evaluate());
  return need.every((id) => {
    const e = fig.elems[id];
    const P = e.p.map((k) => pts[k]);
    if (e.t === 'seg') return Q.covers(P[0], P[1]);
    if (e.t === 'circ') return Q.circles.some((c) => Q.near(c.c, P[0]) && Q.eq(c.r, G.dist(P[0], P[1])));
    return true;
  });
}

export class ProofPlayer {
  /**
   * ui : { board, panel (élément), toolbar (fonction), level, labels() }
   * cb : { onDone(mistakes) }
   */
  constructor(ui, fig, pts, cb) {
    this.ui = ui;
    this.board = ui.board;
    this.fig = fig;
    this.pts = pts;
    this.cb = cb;
    this.visible = new Set(fig.init);
    this.fresh = new Set();
    this.hl = new Set();
    this.idx = 0;
    this.done = [];
    this.mistakes = 0;
    this.pool = ui.pool || reasonPool(ui.level.ord);
    this.panel = ui.panel;
    this.panel.innerHTML = '<ol class="steps"></ol><div class="current"></div>';
    this.stepsEl = this.panel.querySelector('.steps');
    this.curEl = this.panel.querySelector('.current');
    this.fit();
    this.board.on('figTap', (p) => this.figTap(p));
    this.board.on('figHover', (p) => this.figHover(p));
    this.panel.addEventListener('pointerover', (e) => this.hover(e));
    this.panel.addEventListener('pointerout', (e) => this.hover(e, true));
    this.startStep();
  }

  /** Cadre la vue sur la figure complète (utile sur téléphone). */
  fit() {
    const ps = Object.values(this.pts);
    // Un cercle déborde de ses points : on ajoute ses quatre extrêmes.
    for (const e of Object.values(this.fig.elems || {})) {
      if (e.t !== 'circ') continue;
      const c = this.pts[e.p[0]], q = this.pts[e.p[1]];
      if (!c || !q) continue;
      const r = Math.hypot(q.x - c.x, q.y - c.y);
      ps.push({ x: c.x - r, y: c.y - r }, { x: c.x + r, y: c.y + r });
    }
    const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = (x1 - x0) * 1.2 + 60, h = (y1 - y0) * 1.2 + 60;
    const r = 900 / 640;
    if (w / h < r) w = h * r; else h = w / r;
    this.board.setHome({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h });
  }

  hover(e, out = false) {
    const g = e.target.closest('[data-el]');
    if (!g) return;
    this.hl = out ? new Set() : new Set([g.dataset.el]);
    this.drawFig();
  }

  get step() { return this.fig.steps[this.idx]; }

  /** Mode difficile : le morceau manquant se désigne sur la figure. */
  get hardBlank() { return this.ui.hard() && this.phase === 'blank'; }

  focusIds() {
    const st = this.step;
    if (!st) return this.finalFocus || new Set();
    let ids = [...tokenIds(st.say), ...tokenIds(st.s)];
    if (this.hardBlank) {
      const hide = new Set([this.blank.blank, ...this.blank.alts]);
      ids = ids.filter((id) => !hide.has(id) || parseTokens(st.s).some((t) => t.el === id));
    }
    return new Set(ids.filter((id) => this.fig.elems[id]?.t !== 'seg'));
  }

  candidates(p) {
    const type = this.fig.elems[this.blank.blank].t;
    const tol = this.board.tol(16);
    return elementsAt(this.fig, this.pts, p, type, this.visible, tol);
  }

  figTap(p) {
    if (!this.hardBlank) return;
    const c = this.candidates(p);
    if (!c.length) { this.sel = null; }
    else {
      const i = c.indexOf(this.sel);
      this.sel = c[(i + 1) % c.length];
      this.selCount = c.length;
    }
    this.hl = this.sel ? new Set([this.sel]) : new Set();
    this.drawFig();
    this.renderCurrent();
  }

  figHover(p) {
    if (!this.hardBlank) return;
    const c = this.candidates(p);
    const h = c.includes(this.sel) ? this.sel : c[0];
    const ids = new Set([h, this.sel].filter(Boolean));
    if ([...ids].join() === [...this.hl].join()) return;
    this.hl = ids;
    this.drawFig();
  }

  validateSel(btn) {
    if (this.sel !== this.blank.blank) {
      this.wrong(btn);
      this.curEl.querySelector('.blank-sel')?.classList.add('wrong-sel');
      return;
    }
    this.sel = null;
    this.hl = new Set();
    this.filled = true;
    this.phase = this.step.why ? 'why' : 'next';
    if (this.phase === 'next') return this.complete();
    this.drawFig();
    this.renderCurrent();
  }

  drawFig() {
    drawFigure(this.board.figLayer, this.fig, this.pts, {
      visible: this.visible, focus: this.focusIds(), hl: this.hl, labels: this.ui.labels(), fresh: this.fresh,
    });
  }

  reveal(ids = []) {
    this.fresh = new Set(ids);
    ids.forEach((id) => this.visible.add(id));
  }

  startStep() {
    const st = this.step;
    if (!st) return this.finish();
    this.reveal(st.show);
    this.phase = st.build ? 'build' : 'blank';
    this.tokens = parseTokens(st.s);
    this.blank = this.tokens.find((t) => t.blank);
    this.blankChoices = this.blank ? shuffle([this.blank.blank, ...this.blank.alts]) : null;
    this.filled = false;
    this.sel = null;
    this.whySel = null;
    if (!this.blank && this.phase === 'blank') this.phase = st.why ? 'why' : 'next';
    if (st.why) {
      const others = shuffle(this.pool.filter((k) => k !== st.why));
      const props = others.filter((k) => REASONS[k].family === 'prop').slice(0, 2);
      const rest = others.filter((k) => REASONS[k].family !== 'prop').slice(0, 3 - props.length);
      this.whyChoices = shuffle([st.why, ...props, ...rest]);
    }
    if (this.phase === 'build') this.startBuild();
    else { this.board.setScene(null); this.ui.toolbar(null); }
    this.drawFig();
    this.renderCurrent();
    if (st.anim) this.animate(st.anim);
  }

  startBuild() {
    const st = this.step;
    const scene = sceneFromFigure(this.fig, this.pts, this.visible);
    // Les bouts des droites à tracer sont cerclés, s'ils sont déjà sur la figure :
    // on sait où construire, sans voir d'avance les points nouveaux.
    const present = new Set([...this.visible].flatMap((id) => this.fig.elems[id]?.p || []));
    const ends = [...new Set(st.build.need.flatMap((id) => this.fig.elems[id].p))].filter((k) => present.has(k));
    const targets = ends.map((k) => this.pts[k]);
    this.board.setScene(scene, { tools: st.build.tools, givenLines: 'ext', targets });
    this.board.labels = this.ui.labels();
    this.board.render();
    this.board.on('change', () => {
      if (this.phase !== 'build') return;
      if (buildDone(this.fig, this.pts, this.board.scene, st.build.need)) {
        this.board.setScene(null);
        this.ui.toolbar(null);
        this.reveal(st.build.need);
        this.phase = this.blank ? 'blank' : st.why ? 'why' : 'next';
        if (this.phase === 'next') return this.complete();
        this.drawFig();
        this.renderCurrent();
      }
    });
    this.ui.toolbar(st.build.tools);
  }

  // ---------------------------------------------------------- panneau --
  html(tokens, { blankFill = false } = {}) {
    return tokens.map((t) => {
      if (t.text) return `<span class="tx">${esc(t.text)}</span>`;
      if (t.el) return `<span class="g" data-el="${t.el}">${glyph(this.fig, this.pts, t.el)}</span>`;
      if (blankFill) return `<span class="g" data-el="${t.blank}">${glyph(this.fig, this.pts, t.blank)}</span>`;
      if (this.hardBlank && this.sel) return `<span class="g blank-sel" data-el="${this.sel}">${glyph(this.fig, this.pts, this.sel)}</span>`;
      return '<span class="blank">?</span>';
    }).join('');
  }

  renderCurrent() {
    const st = this.step;
    const c = this.curEl;
    let h = '';
    if (st.say) h += `<p class="say">${this.html(parseTokens(st.say))}</p>`;
    if (st.s) h += `<p class="stmt">${this.html(this.tokens, { blankFill: this.filled })}</p>`;
    if (this.phase === 'build') {
      const only = st.build.tools.length === 1 && st.build.tools[0] === 'segment';
      h += `<p class="ask">À toi de construire : ${only ? 'joins les points cerclés sur la figure (outil Droite).' : 'utilise les outils au-dessus de la figure ; les points cerclés montrent d’où partir.'}</p>`;
    } else if (this.hardBlank) {
      const kind = {
        seg: 'touche sur la figure la droite qui remplace le « ? »', ang: 'touche sur la figure l’angle qui remplace le « ? »',
        poly: 'touche sur la figure la figure qui remplace le « ? »', sq: 'touche sur la figure la droite dont le carré remplace le « ? »',
        rect: 'touche sur la figure une des droites qui comprennent le rectangle', arc: 'touche sur la figure l’arc qui remplace le « ? »',
      }[this.fig.elems[this.blank.blank].t];
      h += `<p class="ask"><span class="num">1</span> Complète : ${kind}.</p>` +
        `<p class="small">${this.sel ? (this.selCount > 1 ? 'Plusieurs morceaux se superposent ici : touche encore au même endroit pour passer au suivant.' : 'Vérifie le morceau choisi, puis valide.') : 'Rien n’est choisi pour l’instant.'}</p>` +
        `<div class="choices"><button class="btn primary validate" ${this.sel ? '' : 'disabled'}>Valider</button></div>`;
    } else if (this.phase === 'blank') {
      h += '<p class="ask"><span class="num">1</span> Complète : quel morceau de la figure remplace le « ? » ?</p><div class="choices">' +
        this.blankChoices.map((id) => `<button class="choice g" data-el="${id}" data-pick="${id}">${glyph(this.fig, this.pts, id)}</button>`).join('') +
        '</div>';
    } else if (this.phase === 'why' && this.ui.hard()) {
      h += `<p class="ask"><span class="num">${this.blank ? 2 : 1}</span> Justifie : cite la raison, sans aide.</p>` + this.citeHTML();
    } else if (this.phase === 'why') {
      h += `<p class="ask"><span class="num">${this.blank ? 2 : 1}</span> Justifie : pourquoi est-ce vrai ?</p><div class="reasons">` +
        this.whyChoices.map((k) => `<button class="reason fam-${REASONS[k].family}" data-why="${k}"><b>${REASONS[k].label}</b><span>${esc(REASONS[k].text)}</span></button>`).join('') +
        '</div>';
    } else {
      h += '<div class="choices"><button class="btn next">Continuer</button></div>';
    }
    c.innerHTML = h;
    c.classList.toggle('absurd', !!st.absurd);
    c.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => this.pickBlank(b)));
    c.querySelectorAll('[data-why]').forEach((b) => b.addEventListener('click', () => this.pickWhy(b)));
    c.querySelector('.next')?.addEventListener('click', () => this.complete());
    c.querySelector('.validate')?.addEventListener('click', (e) => this.validateSel(e.currentTarget));
    c.querySelectorAll('[data-cite]').forEach((b) => b.addEventListener('click', () => {
      this.whySel = b.dataset.cite;
      this.renderCurrent();
    }));
    c.querySelector('.cite-ok')?.addEventListener('click', (e) => {
      if (this.whySel !== this.step.why) return this.wrong(e.currentTarget);
      this.complete();
    });
    c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /** Mode difficile : toutes les raisons disponibles, par familles, en abrégé. */
  citeHTML() {
    const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
    const groups = [];
    const add = (name, f, ks) => { if (ks.length) groups.push([name, f, ks]); };
    const of = (f, b) => this.pool.filter((k) => REASONS[k].family === f && (b === undefined || REASONS[k].book === b));
    const books = [...new Set(this.pool.map((k) => REASONS[k].book).filter(Boolean))].sort((a, b) => a - b);
    const many = books.length > 1;
    add('Hypothèse', 'hyp', of('hyp'));
    for (const b of books) add('Définitions' + (many ? ' ' + R[b] : ''), 'def', of('def', b));
    add('Postulats', 'post', of('post'));
    add('Notions communes', 'nc', of('nc'));
    for (const b of books) add('Propositions' + (many ? ' ' + R[b] : ''), 'prop', of('prop', b));
    add('Au-delà d’Euclide', 'ext', of('ext'));
    const short = (k) => {
      const r = REASONS[k];
      if (r.family === 'prop') return String(r.n);
      if (r.family === 'hyp') return 'Hyp.';
      return { TOUT: 'le tout', DBL: 'doubles', MOIT: 'moitiés', REC: 'récurrence', INEGA: 'inégaux +', INEGR: 'inégaux −', PLUS: 'à plus forte raison' }[k] || r.label.replace(/^.*?(\d+)$/, '$1');
    };
    let h = '<div class="cite">';
    for (const [name, f, ks] of groups) {
      h += `<div class="cite-fam fam-${f}"><span class="cite-name">${name}</span><span class="cite-keys">` +
        ks.map((k) => `<button class="cite-key ${k === this.whySel ? 'on' : ''}" data-cite="${k}" title="${esc(REASONS[k].label)}">${esc(short(k))}</button>`).join('') +
        '</span></div>';
    }
    const r = this.whySel && REASONS[this.whySel];
    h += `<p class="cite-text">${r ? `<b>${esc(r.label)}</b> ${esc(r.text)}` : 'Touche une raison pour la lire.'}</p>`;
    h += `<div class="choices"><button class="btn primary cite-ok" ${r ? '' : 'disabled'}>Citer</button></div></div>`;
    return h;
  }

  wrong(btn) {
    this.mistakes++;
    btn.classList.remove('shake');
    void btn.offsetWidth;
    btn.classList.add('shake', 'wrong');
  }

  pickBlank(btn) {
    if (btn.dataset.pick !== this.blank.blank) return this.wrong(btn);
    this.filled = true;
    this.phase = this.step.why ? 'why' : 'next';
    if (this.phase === 'next') return this.complete();
    this.renderCurrent();
  }

  pickWhy(btn) {
    if (btn.dataset.why !== this.step.why) return this.wrong(btn);
    this.complete();
  }

  complete() {
    const st = this.step;
    this.reveal(st.add);
    const li = document.createElement('li');
    let h = '';
    if (st.say) h += `<span class="say">${this.html(parseTokens(st.say))}</span> `;
    if (st.s) h += `<span class="stmt">${this.html(this.tokens, { blankFill: true })}</span>`;
    if (st.why) h += ` <span class="why" title="${esc(REASONS[st.why].text)}">${REASONS[st.why].label}</span>`;
    li.innerHTML = h;
    if (st.absurd) li.classList.add('absurd');
    this.stepsEl.appendChild(li);
    this.idx++;
    this.startStep();
  }

  finish() {
    const last = this.fig.steps[this.fig.steps.length - 1];
    this.finalFocus = new Set([...tokenIds(last.say), ...tokenIds(last.s)].filter((id) => this.fig.elems[id]?.t !== 'seg'));
    this.board.setScene(null);
    this.hl = new Set();
    this.fresh = new Set();
    this.drawFig();
    this.curEl.innerHTML = '';
    this.cb.onDone(this.mistakes);
  }

  // ------------------------------------------------ superposition (I.4) --
  animate(anim) {
    const [[a, d], [b, e]] = anim.map;
    const A = this.pts[a], D = this.pts[d], B = this.pts[b], E = this.pts[e];
    const th0 = Math.atan2(B.y - A.y, B.x - A.x), th1 = Math.atan2(E.y - D.y, E.x - D.x);
    let dth = th1 - th0;
    while (dth > Math.PI) dth -= 2 * Math.PI;
    while (dth < -Math.PI) dth += 2 * Math.PI;
    const sub = { elems: Object.fromEntries(anim.move.map((id) => [id, this.fig.elems[id]])) };
    const ids = new Set(anim.move);
    const t0 = performance.now(), dur = 1800;
    const layer = this.board.animLayer;
    layer.classList.add('ghost-anim');
    const frame = (now) => {
      const u0 = Math.min(1, (now - t0) / dur);
      const u = u0 < 0.5 ? 2 * u0 * u0 : 1 - Math.pow(-2 * u0 + 2, 2) / 2;
      const moved = {};
      for (const [k, p] of Object.entries(this.pts)) {
        moved[k] = G.add(G.lerp(A, D, u), G.rotate(G.sub(p, A), u * dth));
      }
      drawFigure(layer, sub, moved, { visible: ids, focus: ids, hl: new Set(), labels: false });
      if (u0 < 1) requestAnimationFrame(frame);
      else setTimeout(() => { layer.replaceChildren(); layer.classList.remove('ghost-anim'); }, 900);
    };
    requestAnimationFrame(frame);
  }
}
