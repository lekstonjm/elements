// Sommaire, progression et navigation.
import { LEVELS, LEVEL_BY_ID } from './data/levels.js';
import { ROMAN, BOOKS, DEFINITIONS, POSTULATES, NOTIONS, REASONS } from './data/reasons.js';
import { LevelScreen, starsHTML } from './game.js';
import { COLORS } from './render.js';

const KEY = 'byrne-elements-v1';

const store = {
  solved: {}, settings: { labels: false, unlockAll: false },
  load() {
    try { Object.assign(this, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* rien */ }
  },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ solved: this.solved, hard: this.hard, settings: this.settings })); } catch { /* stockage indisponible */ }
  },
  hard: {},
  solve(id, stars, hard = false) {
    if (this.settings.trial) return; // mode essai : rien n'est enregistré
    this.solved[id] = Math.max(this.solved[id] || 0, stars);
    if (hard) this.hard[id] = true;
    this.save();
  },
  playable(level) {
    if (this.settings.unlockAll || this.settings.trial) return true;
    const i = LEVELS.indexOf(level);
    // Jouable si la précédente est résolue (ou si elle-même ou une suivante l'est déjà).
    return i === 0 || LEVELS.slice(i - 1).some((l) => this.solved[l.id]);
  },
};
store.load();

const app = document.getElementById('app');

const EMBLEM = `
<svg viewBox="0 0 200 200" class="emblem" aria-hidden="true">
  <circle cx="72" cy="112" r="56" fill="none" stroke="${COLORS.k}" stroke-width="1.5"/>
  <circle cx="128" cy="112" r="56" fill="none" stroke="${COLORS.k}" stroke-width="1.5"/>
  <path d="M100 63.5 L72 112 L128 112 Z" fill="${COLORS.y}"/>
  <line x1="72" y1="112" x2="128" y2="112" stroke="${COLORS.r}" stroke-width="5" stroke-linecap="round"/>
  <line x1="72" y1="112" x2="100" y2="63.5" stroke="${COLORS.b}" stroke-width="5" stroke-linecap="round"/>
  <line x1="128" y1="112" x2="100" y2="63.5" stroke="${COLORS.k}" stroke-width="5" stroke-linecap="round"/>
</svg>`;

function home() {
  const sections = [];
  for (const [b, B] of Object.entries(BOOKS)) {
    const book = +b;
    const tiles = [];
    for (const level of LEVELS.filter((l) => l.book === book && l.def)) {
      const ok = store.playable(level), st = store.solved[level.id];
      tiles.push(`
          <a class="tile balance ${ok ? '' : 'locked'} ${st ? 'solved' : ''}" ${ok ? `href="#/p/${level.id}"` : ''}>
            <span class="num">Déf. ${ROMAN[level.def]}</span>
            <span class="kind">Expérience</span>
            <span class="txt"><b>${level.title}.</b> ${level.text}</span>
            ${st ? starsHTML(st) : ok ? '<span class="play">Jouer</span>' : '<span class="lock">Verrouillée</span>'}
          </a>`);
    }
    for (let n = 1; n < B.props.length; n++) {
      const level = LEVELS.find((l) => l.book === book && l.n === n);
      if (level) {
        const ok = store.playable(level);
        const st = store.solved[level.id];
        tiles.push(`
          <a class="tile ${level.kind} ${ok ? '' : 'locked'} ${st ? 'solved' : ''}" ${ok ? `href="#/p/${level.id}"` : ''}>
            <span class="num">${ROMAN[n]}</span>
            <span class="kind">${level.kind === 'problem' ? 'Problème' : 'Théorème'}</span>
            <span class="txt">${B.props[n]}</span>
            ${store.hard[level.id] ? '<span class="hard-mark" title="Démontrée en mode difficile">difficile ✓</span>' : ''}
            ${st ? starsHTML(st) : ok ? '<span class="play">Jouer</span>' : '<span class="lock">Verrouillée</span>'}
          </a>`);
      } else {
        tiles.push(`
          <button class="tile admitted" data-admit="${book}.${n}">
            <span class="num">${ROMAN[n]}</span>
            <span class="kind">Admise</span>
            <span class="txt">${B.props[n]}</span>
          </button>`);
      }
    }
    const inBook = LEVELS.filter((l) => l.book === book);
    const doneB = inBook.filter((l) => store.solved[l.id]).length;
    sections.push(`
      <section class="toc" id="livre-${book}">
        <h2>Livre ${ROMAN[book]} <small>${B.title}</small></h2>
        <p class="book-progress">${doneB} / ${inBook.length}</p>
        <div class="tiles">${tiles.join('')}</div>
      </section>`);
  }
  const total = LEVELS.length, done = LEVELS.filter((l) => store.solved[l.id]).length;
  app.innerHTML = `
    <div class="home">
      <header class="title-page">
        ${EMBLEM}
        <p class="pre">Les six premiers livres des</p>
        <h1>Éléments d’Euclide</h1>
        <p class="sub">où l’on emploie des figures et des couleurs<br>au lieu de lettres, pour la plus grande facilité des apprenants.</p>
        <p class="after">Livres ${Object.keys(BOOKS).map((b) => ROMAN[b]).join(', ')} — d’après l’édition d’Oliver Byrne, Londres, 1847</p>
        <div class="rule"><i style="background:${COLORS.r}"></i><i style="background:${COLORS.y}"></i><i style="background:${COLORS.b}"></i></div>
        <p class="intro">Construis les figures avec la règle et le compas d’Euclide, puis démontre les théorèmes en assemblant, comme Byrne, des morceaux colorés de la figure. Chaque problème résolu te donne un nouvel instrument ; chaque théorème démontré devient une raison que tu pourras citer. Le premier livre mène au théorème de Pythagore (I.47) ; le second en tire une algèbre faite de rectangles et de carrés ; le troisième étudie le cercle, et le quatrième y inscrit les polygones réguliers, jusqu’au pentagone et au quindécagone ; le cinquième pèse les rapports sur la balance d’Eudoxe, et le sixième les applique aux figures semblables, jusqu’à un théorème de Pythagore pour toutes les figures (VI.31).</p>
        <p class="progress">${done} / ${total} propositions démontrées</p>
        <div class="actions">
          <a class="btn primary" href="#/p/${(LEVELS.find((l) => !store.solved[l.id] && store.playable(l)) || LEVELS[0]).id}">${done ? 'Continuer' : 'Commencer'}</a>
          <button class="btn ref-btn">Définitions, postulats, notions communes</button>
        </div>
        <nav class="book-nav">${Object.keys(BOOKS).map((b) => `<a href="#livre-${b}" data-book="${b}">Livre ${ROMAN[b]}</a>`).join('')}</nav>
        <label class="toggle teacher trial"><input type="checkbox" class="trial-box" ${store.settings.trial ? 'checked' : ''}> Mode essai : tout est ouvert, mais rien n’est enregistré — ta partie reste telle quelle</label>
      </header>
      <p class="legend"><span class="tile-mini problem"></span> problème à construire <span class="tile-mini theorem"></span> théorème à démontrer</p>
      ${sections.join('')}
      <label class="toggle teacher"><input type="checkbox" class="unlock-all" ${store.settings.unlockAll ? 'checked' : ''}> Mode enseignant : tout débloquer (les propositions résolues sont enregistrées)</label>
    </div>`;
  app.querySelector('.trial-box').addEventListener('change', (e) => {
    store.settings.trial = e.target.checked;
    store.save();
    home();
  });
  app.querySelector('.unlock-all').addEventListener('change', (e) => {
    store.settings.unlockAll = e.target.checked;
    store.save();
    home();
  });
  app.querySelectorAll('[data-admit]').forEach((b) => b.addEventListener('click', () => {
    const [bk, n] = b.dataset.admit.split('.').map(Number);
    modal(`<h2>Livre ${ROMAN[bk]}, proposition ${ROMAN[n]}.</h2><p class="enunc">${BOOKS[bk].props[n]}</p><p class="small">Cette proposition n’est pas jouée ici : elle est admise, et tu peux la citer comme raison (${ROMAN[bk]}.${n}) dans les démonstrations qui suivent.</p>`);
  }));
  app.querySelector('.ref-btn').addEventListener('click', reference);
  app.querySelectorAll('[data-book]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('livre-' + a.dataset.book)?.scrollIntoView();
  }));
}

function modal(html) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="modal-box">${html}<button class="btn close">Fermer</button></div>`;
  m.addEventListener('click', (e) => { if (e.target === m || e.target.classList.contains('close')) m.remove(); });
  document.body.appendChild(m);
}

function reference() {
  const list = (o) => Object.keys(o).map((k) => `<li><b>${REASONS[k].label}</b> ${o[k]}</li>`).join('');
  modal(`
    <h2>Définitions</h2><ul class="ref">${list(DEFINITIONS)}</ul>
    ${Object.entries(BOOKS).filter(([b]) => b > 1).map(([b, B]) => `<h2>Définitions du livre ${ROMAN[b]}</h2><ul class="ref">${list(B.defs)}</ul>`).join('')}
    <h2>Postulats</h2><p class="small">Qu’on nous accorde de :</p><ul class="ref">${list(POSTULATES)}</ul>
    <h2>Notions communes</h2><ul class="ref">${list(NOTIONS)}</ul>`);
}
window.addEventListener('show-reference', reference);

function route() {
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  const m = location.hash.match(/^#\/p\/([IVX]+\.D?\d+)$/);
  const level = m && LEVEL_BY_ID[m[1]];
  if (level && store.playable(level)) {
    new LevelScreen(app, level, store);
  } else {
    home();
    // « #livre-5 » : aller directement au livre.
    const b = location.hash.match(/^#livre-(\d+)$/);
    const sec = b && document.getElementById('livre-' + b[1]);
    if (sec) { sec.scrollIntoView(); return; }
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
