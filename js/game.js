// Écran d'une proposition : planche à gauche, page à droite.
import { Board } from './board.js';
import { checkGoal, sceneFromGiven, makeQuery } from './scene.js';
import { TOOLS, BASE_TOOLS, TOOL_ORDER, ICONS } from './tools.js';
import { LEVELS, toolsFor } from './data/levels.js';
import { ROMAN, propText, reasonPool } from './data/reasons.js';
import { ProofPlayer } from './proof.js';
import { COLORS } from './render.js';
import { Balance } from './balance.js';

/** « Proposition XII » ou « Définition V ». */
export const levelName = (level) => (level.def ? `Définition ${ROMAN[level.def]}` : `Proposition ${ROMAN[level.n]}`);
const KIND = { problem: 'Problème', theorem: 'Théorème', balance: 'Expérience' };

const P = (x, y) => ({ x, y });

export function enunciationHTML(level) {
  const t = level.text || propText(level.book, level.n);
  return `<span class="dropcap">${t[0]}</span>${t.slice(1)}`;
}

export function starsHTML(n, max = 3) {
  return '<span class="stars">' + Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('') + '</span>';
}

export class LevelScreen {
  constructor(root, level, store) {
    this.level = level;
    this.store = store;
    this.labels = store.settings.labels;
    const kind = KIND[level.kind];
    root.innerHTML = `
      <div class="level">
        <header class="topbar">
          <a class="back" href="#/">← Sommaire</a>
          <h1><span class="bk">Livre ${ROMAN[level.book]}</span> ${levelName(level)}. <em>${kind}.</em>${level.title ? ` <span class="sub">${level.title}</span>` : ''}</h1>
          <div class="opts">
            <label class="toggle"><input type="checkbox" class="lbl-toggle" ${this.labels ? 'checked' : ''}> Lettres</label>
            ${level.kind === 'theorem' || level.proof ? `<label class="toggle hard-toggle" title="Désigner soi-même les morceaux sur la figure, sans liste de choix"><input type="checkbox" class="hard-box" ${store.settings.hard ? 'checked' : ''}> Difficile</label>` : ''}
            <button class="btn small ref-btn">Référence</button>
          </div>
        </header>
        ${store.settings.trial ? '<p class="trial-banner">Mode essai : cette partie ne sera pas enregistrée.</p>' : ''}
        <main>
          <section class="plate">
            <div class="toolbar"></div>
            <div class="board-wrap"></div>
            <div class="prompt"></div>
            <div class="grip" title="Glisse pour agrandir ou réduire la figure"><span></span></div>
          </section>
          <aside class="page">
            <p class="enunc">${enunciationHTML(level)}</p>
            <div class="work"></div>
          </aside>
        </main>
      </div>`;
    this.root = root;
    this.board = new Board(root.querySelector('.board-wrap'));
    this.board.labels = this.labels;
    this.toolbarEl = root.querySelector('.toolbar');
    this.promptEl = root.querySelector('.prompt');
    this.work = root.querySelector('.work');
    this.board.on('prompt', (t) => { this.promptEl.textContent = t; });
    this.levelEl = root.querySelector('.level');
    this.board.on('scene', (active) => {
      this.levelEl.classList.toggle('reading', !active && this.inProof);
      this.levelEl.style.removeProperty('--board-h');
    });
    this.initGrip(root.querySelector('.grip'));
    root.querySelector('.lbl-toggle').addEventListener('change', (e) => {
      this.labels = e.target.checked;
      store.settings.labels = this.labels;
      store.save();
      this.board.labels = this.labels;
      this.board.render();
      this.proof?.drawFig();
    });
    root.querySelector('.hard-box')?.addEventListener('change', (e) => {
      store.settings.hard = e.target.checked;
      store.save();
      if (this.proof && this.proof.phase === 'blank') { this.proof.sel = null; this.proof.hl = new Set(); this.proof.drawFig(); this.proof.renderCurrent(); }
    });
    root.querySelector('.ref-btn').addEventListener('click', () => window.dispatchEvent(new CustomEvent('show-reference')));
    if (level.kind === 'balance') this.startBalance();
    else if (level.kind === 'problem') this.startConstruction();
    else this.startProof(level.fig, level.fig.pts);
  }

  /** Poignée (téléphone) : glisser pour redimensionner, toucher pour réduire/agrandir. */
  initGrip(grip) {
    const wrap = this.root.querySelector('.board-wrap');
    let start = null;
    grip.addEventListener('pointerdown', (e) => {
      start = { y: e.clientY, h: wrap.getBoundingClientRect().height, moved: false };
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dy = e.clientY - start.y;
      if (Math.abs(dy) > 4) start.moved = true;
      if (!start.moved) return;
      const h = Math.min(Math.max(start.h + dy, 90), window.innerHeight * 0.8);
      this.levelEl.style.setProperty('--board-h', h + 'px');
    });
    grip.addEventListener('pointerup', () => {
      if (start && !start.moved) {
        const small = wrap.getBoundingClientRect().height < window.innerHeight * 0.2;
        this.levelEl.style.setProperty('--board-h', small ? '45vh' : '16vh');
      }
      start = null;
    });
  }

  // --------------------------------------------------------- outils --
  toolbar(tools, extras = true) {
    const el = this.toolbarEl;
    if (!tools) { el.innerHTML = ''; el.classList.add('empty'); return; }
    el.classList.remove('empty');
    el.innerHTML = tools.map((k) => `
      <button class="tool ${this.board.tool === k ? 'on' : ''}" data-tool="${k}" title="${TOOLS[k].name} — ${TOOLS[k].ref}">
        <svg viewBox="0 0 24 24" width="26" height="26">${ICONS[k]}</svg><span>${TOOLS[k].name}</span>
      </button>`).join('') +
      '<span class="sep"></span>' +
      Object.entries(COLORS).map(([c, v]) => `<button class="pen ${this.board.pen === c ? 'on' : ''}" data-pen="${c}" style="--c:${v}" title="Couleur du trait"></button>`).join('') +
      (extras ? '<span class="sep"></span><button class="tool" data-act="undo" title="Annuler"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M9 7 L4 12 L9 17 M4 12 H15 A5 5 0 0 1 15 22" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><span>Annuler</span></button>' : '');
    el.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
      this.board.setTool(b.dataset.tool);
      el.querySelectorAll('[data-tool]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    el.querySelectorAll('[data-pen]').forEach((b) => b.addEventListener('click', () => {
      this.board.pen = b.dataset.pen;
      el.querySelectorAll('[data-pen]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    el.querySelector('[data-act="undo"]')?.addEventListener('click', () => this.board.undo());
  }

  // ---------------------------------------------------- expérience --
  startBalance() {
    this.toolbar(null);
    this.balance = new Balance(this.root.querySelector('.board-wrap'), this.work, this.level, {
      onDone: () => this.finish(3),
    });
  }

  // --------------------------------------------------- construction --
  startConstruction() {
    const level = this.level;
    const tools = toolsFor(level, TOOLS, BASE_TOOLS, TOOL_ORDER);
    this.board.setScene(sceneFromGiven(level.given), { tools, givenLines: 'full', angles: level.given.angles });
    this.toolbar(tools);
    this.hintIdx = 0;
    this.work.innerHTML = `
      <div class="status"><span class="moves"></span></div>
      <p class="near" hidden></p>
      <div class="hints"></div>
      <div class="actions">
        <button class="btn hint-btn">Indice</button>
        <button class="btn reset-btn">Recommencer</button>
      </div>
      <p class="note">Les données sont en couleur. Les seuls instruments sont ceux des postulats, et ceux que les propositions précédentes t’ont donnés.</p>`;
    this.movesEl = this.work.querySelector('.moves');
    this.work.querySelector('.hint-btn').addEventListener('click', () => this.hint());
    this.work.querySelector('.reset-btn').addEventListener('click', () => this.startConstruction());
    this.board.on('change', () => this.afterMove());
    this.updateMoves();
  }

  updateMoves() {
    this.movesEl.innerHTML = `Coups : <b>${this.board.moves}</b> <span class="par">· Euclide : ${this.level.par}</span>`;
  }

  hint() {
    const hs = this.level.hints;
    if (this.hintIdx >= hs.length) return;
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = hs[this.hintIdx++];
    if (!this.labels) this.root.querySelector('.lbl-toggle').click();
    this.work.querySelector('.hints').appendChild(p);
    if (this.hintIdx >= hs.length) this.work.querySelector('.hint-btn').disabled = true;
  }

  afterMove() {
    this.updateMoves();
    const bind = checkGoal(this.board.scene, this.level.goal);
    if (!bind) {
      // Une tentative presque juste : dire ce qui cloche, sans donner la solution.
      const near = this.work.querySelector('.near'), sc = this.board.scene;
      const msg = this.level.near ? this.level.near(makeQuery(sc, sc.evaluate())) : null;
      if (near) { near.hidden = !msg; near.textContent = msg || ''; }
      return;
    }
    const moves = this.board.moves, par = this.level.par;
    this.buildStars = moves <= par ? 3 : moves <= par + 2 ? 2 : 1;
    this.board.setScene(this.board.scene, { tools: [], givenLines: 'full', angles: this.level.given.angles });
    this.board.moves = moves;
    this.toolbar(null);
    this.promptEl.textContent = '';
    const proof = this.level.proof;
    this.work.innerHTML = `
      <div class="success">
        <p class="big">C’est construit !</p>
        <p>${moves} coup${moves > 1 ? 's' : ''} ; Euclide en fait ${par}.</p>
        ${proof ? '<p>Reste à démontrer que la figure convient.</p><button class="btn primary go-proof">Démontrer →</button>' : ''}
      </div>`;
    if (proof) {
      this.work.querySelector('.go-proof').addEventListener('click', () => {
        const g = Object.fromEntries(Object.entries(this.level.given.pts).map(([k, [x, y]]) => [k, P(x, y)]));
        const pts = proof.pts(g, bind);
        this.board.setScene(null);
        this.startProof(proof, pts);
      });
    } else {
      this.finish(this.buildStars);
    }
  }

  // ---------------------------------------------------- démonstration --
  startProof(fig, pts, { pool = null, onDone = null } = {}) {
    this.inProof = true;
    this.levelEl.classList.add('reading');
    this.toolbar(null);
    const panel = document.createElement('div');
    panel.className = 'proof';
    this.work.innerHTML = '';
    const help = document.createElement('details');
    help.className = 'how';
    help.open = !this.store.settings.proofHelpSeen;
    help.innerHTML = `<summary>Comment se joue une démonstration ?</summary>
      <p>Comme chez Byrne, la démonstration s’écrit avec des <b>morceaux de la figure</b> au lieu de lettres : une ligne comme
      « trait jaune = trait rouge » se lit « ce côté-ci est égal à ce côté-là ». Touche un morceau pour le voir s’allumer sur la figure.</p>
      <p>À chaque étape :</p>
      <ol><li><b>Complète</b> l’égalité : choisis le morceau qui remplace le « ? ».</li>
      <li><b>Justifie</b>-la : choisis la raison qui la rend vraie, une définition, un postulat, une notion commune ou une proposition déjà démontrée.</li></ol>
      <p class="small"><b>Lire les raisons.</b> <b>I.10</b> : Livre I, proposition 10 (le chiffre romain est le livre) ; <b>Déf. 2</b> : définition 2 du Livre I (<b>Déf. III.11</b> : définition 11 du Livre III) ; <b>Post. 1</b> : postulat 1 ; <b>N.C. 2</b> : notion commune 2 ; <b>Hyp.</b> : ce qui est donné ou supposé. Le chiffre dans le rond rouge numérote seulement la tâche de l’étape.</p>
      <p>En mode <b>Difficile</b> (case en haut), il n’y a plus de liste : on touche soi-même le morceau sur la figure, et l’on cite la raison parmi toutes celles du livre.</p>
      <p>Certaines étapes demandent plutôt de <b>construire</b> sur la figure. Chaque erreur coûte une étoile ; la démonstration avance quand la réponse est juste.</p>`;
    help.addEventListener('toggle', () => {
      if (!help.open) { this.store.settings.proofHelpSeen = true; this.store.save(); }
    });
    this.work.appendChild(help);
    this.work.appendChild(panel);
    this.proof = new ProofPlayer({
      board: this.board, panel, level: this.level,
      labels: () => this.labels,
      hard: () => !!this.store.settings.hard,
      toolbar: (tools) => this.toolbar(tools),
      pool,
    }, fig, pts, {
      onDone: onDone || ((mistakes) => {
        this.hardDone = !!this.store.settings.hard;
        const s = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        this.finish(this.buildStars ? Math.min(s, this.buildStars) : s, mistakes);
      }),
    });
  }

  /** Prolongement (au-delà d'Euclide) : une seconde démonstration, facultative. */
  startExtension() {
    const ext = this.level.ext;
    this.startProof(ext.fig, ext.fig.pts, {
      pool: [...reasonPool(this.level.ord), ...(ext.reasons || [])],
      onDone: () => {
        const box = document.createElement('div');
        box.className = 'qed ext-done';
        box.innerHTML = `<p class="qed-text">${ext.done}</p>
          <div class="actions"><a class="btn" href="#/">Sommaire</a>${this.nextLink()}</div>`;
        this.work.appendChild(box);
        box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
    });
    this.work.querySelector('.how')?.removeAttribute('open');
    const head = document.createElement('p');
    head.className = 'ext-head';
    head.innerHTML = `<b>Prolongement.</b> ${ext.intro}`;
    this.work.insertBefore(head, this.work.firstChild);
  }

  finish(stars, mistakes = null) {
    this.store.solve(this.level.id, stars, this.hardDone);
    const qed = { problem: 'Ce qu’il fallait faire.', theorem: 'Ce qu’il fallait démontrer.', balance: 'Ce qu’il fallait voir.' }[this.level.kind];
    const box = document.createElement('div');
    box.className = 'qed';
    box.innerHTML = `
      <p class="qed-text">${qed}</p>
      ${starsHTML(stars)}
      ${this.hardDone ? '<p class="hard-badge">Démontrée en mode difficile</p>' : ''}
      ${this.store.settings.trial ? '<p class="small">Mode essai : rien n’a été enregistré.</p>' : ''}
      ${mistakes !== null ? `<p class="small">${mistakes === 0 ? 'Sans une seule erreur.' : mistakes + ' erreur' + (mistakes > 1 ? 's' : '') + '.'}</p>` : ''}
      <div class="actions">
        <a class="btn" href="#/">Sommaire</a>
        ${this.nextLink()}
      </div>
      ${this.unlockNote()}
      ${this.level.ext ? `<div class="ext-offer"><p><b>Prolongement</b> — ${this.level.ext.offer}</p><button class="btn ext-go">Démontrer le prolongement</button></div>` : ''}`;
    this.work.appendChild(box);
    box.querySelector('.ext-go')?.addEventListener('click', () => this.startExtension());
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  nextLink() {
    const next = LEVELS[LEVELS.indexOf(this.level) + 1];
    if (!next) return '';
    return `<a class="btn primary" href="#/p/${next.id}">${next.book !== this.level.book ? 'Livre ' + ROMAN[next.book] + ', ' + levelName(next).toLowerCase() : levelName(next)} →</a>`;
  }

  unlockNote() {
    const t = Object.entries(TOOLS).find(([, x]) => x.unlock === this.level.id);
    if (!t) return '';
    return `<p class="unlock"><svg viewBox="0 0 24 24" width="22" height="22">${ICONS[t[0]]}</svg><span>Nouvel instrument : <b>${t[1].name}</b>. Tu pourras désormais t’en servir directement.</span></p>`;
  }
}
