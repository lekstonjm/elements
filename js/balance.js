// La balance d'Eudoxe (Livre V) : on met bout à bout des copies de deux
// grandeurs, et l'on regarde de quel côté penche la comparaison.
import { COLORS } from './render.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};

/** Verdict de la comparaison de deux longueurs. */
export const compare = (x, y) => (Math.abs(x - y) < 1e-9 * Math.max(x, y) ? '=' : x > y ? '>' : '<');

/** L'objectif est-il atteint, d'après les pesées faites ? */
export function balanceGoal(level, tried) {
  const M = level.mags;
  const v = (m, n, [a, b]) => compare(m * M[a].len, n * M[b].len);
  if (level.mode === 'approx') {
    const [a, b] = level.rows[0];
    return tried.some(([m, n]) => Math.abs(m * M[a].len - n * M[b].len) < level.tol * M[a].len);
  }
  if (level.mode === 'same') {
    // Au moins quatre pesées, et la balance a penché des deux côtés.
    const seen = new Set(tried.map(([m, n]) => v(m, n, level.rows[0])));
    return tried.length >= 4 && seen.has('>') && seen.has('<');
  }
  if (level.mode === 'greater') {
    return tried.some(([m, n]) => v(m, n, level.rows[0]) === '>' && v(m, n, level.rows[1]) !== '>');
  }
  return false;
}

/** Une petite barre de couleur, pour le texte. */
export const barHTML = (c, w = 30) => `<span class="bar-chip" style="--c:${COLORS[c]};width:${w}px"></span>`;

export class Balance {
  constructor(host, panel, level, { onDone }) {
    this.level = level;
    this.onDone = onDone;
    this.m = 1; this.n = 1;
    this.tried = [];
    this.done = false;
    host.innerHTML = '';
    this.svg = el('svg', { class: 'board balance', viewBox: '0 0 900 640', preserveAspectRatio: 'xMidYMid meet' }, host);
    this.panel = document.createElement('div');
    this.panel.className = 'proof balance-panel';
    panel.appendChild(this.panel);
    const M = level.mags;
    this.panel.innerHTML = `
      <p class="say">${level.intro}</p>
      <p class="ask"><span class="num">1</span> ${level.goalText}</p>
      <div class="steppers">
        <div class="stepper"><span class="who">${level.rows.map((r) => barHTML(M[r[0]].c)).join(' ')}</span>
          <button class="btn small" data-d="m-1" aria-label="moins">−</button><b class="mval"></b><button class="btn small" data-d="m+1" aria-label="plus">+</button></div>
        <div class="stepper"><span class="who">${level.rows.map((r) => barHTML(M[r[1]].c, 42)).join(' ')}</span>
          <button class="btn small" data-d="n-1" aria-label="moins">−</button><b class="nval"></b><button class="btn small" data-d="n+1" aria-label="plus">+</button></div>
      </div>
      <p class="verdicts"></p>
      <details class="tried-box"><summary>Pesées faites (<span class="ntried">0</span>)</summary><p class="tried"></p></details>
      <div class="outcome"></div>`;
    this.panel.querySelectorAll('[data-d]').forEach((btn) => btn.addEventListener('click', () => {
      const [k, d] = [btn.dataset.d[0], Number(btn.dataset.d.slice(1))];
      this[k] = Math.min(level.max, Math.max(1, this[k] + d));
      this.weigh();
    }));
    this.weigh();
  }

  verdict(r) {
    const M = this.level.mags, [a, b] = r;
    return compare(this.m * M[a].len, this.n * M[b].len);
  }

  weigh() {
    const L = this.level;
    if (!this.tried.some(([m, n]) => m === this.m && n === this.n)) this.tried.push([this.m, this.n]);
    this.panel.querySelector('.mval').textContent = this.m;
    this.panel.querySelector('.nval').textContent = this.n;
    const M = L.mags;
    this.panel.querySelector('.verdicts').innerHTML = L.rows.map((r) =>
      `<span class="verdict">${this.m} × ${barHTML(M[r[0]].c)} <b>${this.verdict(r)}</b> ${this.n} × ${barHTML(M[r[1]].c, 42)}</span>`).join('');
    this.panel.querySelector('.ntried').textContent = this.tried.length;
    this.panel.querySelector('.tried').innerHTML = this.tried.map(([m, n]) =>
      `<span>${m}, ${n} : ${L.rows.map((r) => compare(m * M[r[0]].len, n * M[r[1]].len)).join(' ')}</span>`).join(' · ');
    this.draw();
    if (!this.done && balanceGoal(L, this.tried)) {
      this.done = true;
      this.panel.querySelector('.outcome').innerHTML = `<p class="say done-note">${L.done}</p>`;
      this.onDone();
    }
  }

  draw() {
    const L = this.level, M = L.mags, svg = this.svg;
    svg.replaceChildren();
    const W = 760, X0 = 70;
    const total = Math.max(...L.rows.flatMap(([a, b]) => [this.m * M[a].len, this.n * M[b].len]));
    const k = Math.min(3, W / total);
    const rowH = L.rows.length === 1 ? 0 : 250;
    L.rows.forEach((r, i) => {
      const y0 = (L.rows.length === 1 ? 260 : 150) + i * rowH;
      const strip = (mag, count, y) => {
        const len = M[mag].len * k;
        for (let j = 0; j < count; j++) {
          el('rect', { x: X0 + j * len + 1, y, width: Math.max(len - 2, 1), height: 26, fill: COLORS[M[mag].c] }, svg);
        }
        return X0 + count * len;
      };
      const e1 = strip(r[0], this.m, y0), e2 = strip(r[1], this.n, y0 + 46);
      // Le bout le plus court : un trait pointillé jusqu'à l'autre rangée.
      const x = Math.min(e1, e2);
      el('line', { x1: x, y1: y0 - 10, x2: x, y2: y0 + 82, stroke: COLORS.k, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, svg);
      const v = this.verdict(r);
      const t = el('text', { x: 40, y: y0 + 46, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'verdict-big' }, svg);
      t.textContent = v === '>' ? '∨' : v === '<' ? '∧' : '=';
      const lab = (txt, y) => { const q = el('text', { x: X0, y, class: 'bar-label' }, svg); q.textContent = txt; };
      lab(`${this.m} ×`, y0 - 8);
      lab(`${this.n} ×`, y0 + 100);
    });
  }
}
