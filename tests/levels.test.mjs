// Vérifie que chaque problème est soluble avec ses outils, et que chaque
// égalité affirmée dans les démonstrations est vraie sur la figure.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/geom.js';
import { Scene, checkGoal, resolvePoint, intersections, sceneFromGiven, makeQuery } from '../js/scene.js';
import { TOOLS, BASE_TOOLS, TOOL_ORDER } from '../js/tools.js';
import { LEVELS, LEVEL_BY_ID, toolsFor } from '../js/data/levels.js';
import { REASONS, reasonPool } from '../js/data/reasons.js';
import { balanceGoal, compare } from '../js/balance.js';
import { parseTokens, tokenIds, sceneFromFigure, buildDone } from '../js/proof.js';

// ------------------------------------------------------------ helpers --
function mk(id) {
  const level = LEVEL_BY_ID[id];
  const S = sceneFromGiven(level.given);
  const allowed = toolsFor(level, TOOLS, BASE_TOOLS, TOOL_ORDER);
  const used = [];
  const api = {
    S, level,
    id: (n) => S.byName(n).id,
    at: (n) => S.evaluate().get(S.byName(n).id),
    pt(p) {
      const id = resolvePoint(S, S.evaluate(), p, 2, 2);
      assert.ok(id, 'point introuvable ' + JSON.stringify(p));
      return id;
    },
    use(tool, picks) {
      assert.ok(allowed.includes(tool), `${id} : outil ${tool} indisponible`);
      used.push(tool);
      assert.ok(TOOLS[tool].apply(S, S.evaluate(), picks, 'k'), `${tool} a échoué`);
    },
    lastLine: () => [...S.objs].reverse().find((o) => o.type === 'line').id,
    lastCircle: () => [...S.objs].reverse().find((o) => o.type === 'circle').id,
    lastPoint: () => [...S.objs].reverse().find((o) => o.type === 'point' && !o.hidden).id,
    inter(a, b, pick = (ps) => ps[0]) {
      const v = S.evaluate();
      const ps = intersections(v.get(a), v.get(b)).map((x) => x.p);
      assert.ok(ps.length, 'pas d’intersection');
      return api.pt(pick(ps));
    },
    solved() { return checkGoal(S, level.goal, 6); },
    moves: () => used.filter((t) => t !== 'point').length,
  };
  return api;
}

const SOLUTIONS = {
  'I.1'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('circle', [A, B]); const c1 = t.lastCircle();
    t.use('circle', [B, A]); const c2 = t.lastCircle();
    const C = t.inter(c1, c2, (ps) => ps.find((p) => p.y < 400));
    t.use('segment', [A, C]); t.use('segment', [B, C]);
  },
  'I.2'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('segment', [A, B]);
    t.use('eqtri', [A, B, { x: 300, y: 250 }]);
    const D = t.lastPoint();
    const objs = t.S.objs.filter((o) => o.type === 'line').slice(-2);
    const [lAD, lBD] = objs.map((o) => o.id);
    t.use('produce', [{ id: lAD, t: 0 }]);
    t.use('produce', [{ id: lBD, t: 0 }]);
    t.use('circle', [B, C]);
    const cB = t.lastCircle();
    const v = t.S.evaluate();
    const pB = v.get(B), pD = v.get(D);
    const Gp = G.add(pB, G.mul(G.norm(G.sub(pB, pD)), G.dist(pB, v.get(C))));
    const Gid = t.pt(Gp);
    t.use('circle', [D, Gid]);
    const pA = v.get(A);
    const Lp = G.add(pD, G.mul(G.norm(G.sub(pA, pD)), G.dist(pD, Gp)));
    t.pt(Lp);
    void cB;
  },
  'I.3'(t) {
    t.use('compass', [t.id('C'), t.id('D'), t.id('A')]);
    const A = t.at('A'), B = t.at('B');
    t.pt(G.add(A, G.mul(G.norm(G.sub(B, A)), G.dist(t.at('C'), t.at('D')))));
  },
  'I.9'(t) {
    const A = t.id('A');
    const D = t.pt({ x: 420, y: 470 });
    t.use('circle', [A, D]);
    const pA = t.at('A'), pC = t.at('C');
    const E = t.pt(G.add(pA, G.mul(G.norm(G.sub(pC, pA)), 190)));
    const v = t.S.evaluate();
    const m = G.lerp(v.get(D), v.get(E), 0.5);
    t.use('eqtri', [D, E, G.add(m, G.sub(m, pA))]);
    t.use('segment', [A, t.lastPoint()]);
  },
  'I.10'(t) {
    t.use('eqtri', [t.id('A'), t.id('B'), { x: 450, y: 200 }]);
    t.use('bisect', [t.id('A'), t.lastPoint(), t.id('B')]);
    t.pt({ x: 450, y: 400 });
  },
  'I.11'(t) {
    const C = t.id('C'), c = t.at('C');
    const D = t.pt({ x: c.x - 130, y: 430 });
    t.use('circle', [C, D]);
    const E = t.pt({ x: c.x + 130, y: 430 });
    t.use('eqtri', [D, E, { x: c.x, y: 200 }]);
    t.use('segment', [t.lastPoint(), C]);
  },
  'I.12'(t) {
    const C = t.id('C');
    const D = t.pt({ x: 450, y: 600 });
    t.use('circle', [C, D]);
    const circ = t.lastCircle();
    const v = t.S.evaluate();
    const ps = intersections(v.get('gAB'), v.get(circ)).map((x) => x.p);
    const g1 = t.pt(ps[0]), g2 = t.pt(ps[1]);
    t.use('mid', [g1, g2]);
    t.use('segment', [C, t.lastPoint()]);
  },
  'I.22'(t) {
    const g = t.at('G'), hh = t.at('H');
    const a = G.dist(t.at('A'), t.at('B'));
    t.use('compass', [t.id('A'), t.id('B'), t.id('G')]);
    const F1 = t.pt(G.add(g, G.mul(G.norm(G.sub(hh, g)), a)));
    t.use('compass', [t.id('C'), t.id('D'), t.id('G')]); const c1 = t.lastCircle();
    t.use('compass', [t.id('E'), t.id('F'), F1]); const c2 = t.lastCircle();
    const K = t.inter(c1, c2, (ps) => ps.find((p) => p.y < 500));
    t.use('segment', [t.id('G'), K]); t.use('segment', [F1, K]);
  },
  'I.23'(t) {
    const A = t.id('A'), a = t.at('A'), b = t.at('B');
    t.use('compass', [t.id('D'), t.id('E'), A]);
    const Gid = t.pt(G.add(a, G.mul(G.norm(G.sub(b, a)), G.dist(t.at('D'), t.at('E')))));
    t.use('compass', [t.id('D'), t.id('F'), A]); const c1 = t.lastCircle();
    t.use('compass', [t.id('E'), t.id('F'), Gid]); const c2 = t.lastCircle();
    const K = t.inter(c1, c2, (ps) => ps.find((p) => p.y < 470));
    t.use('segment', [A, K]);
  },
  'I.31'(t) {
    const A = t.id('A');
    t.use('perp', [{ id: 'gBC', t: 0.5 }, A]);
    t.use('perp', [{ id: t.lastLine(), t: 0.5 }, A]);
  },
  'I.42'(t) {
    t.use('mid', [t.id('B'), t.id('C')]); const M = t.lastPoint();
    t.use('angle', [t.id('E'), t.id('D'), t.id('F'), M, t.id('C'), { x: 300, y: 200 }]); const ray = t.lastLine();
    t.use('parallel', [{ id: 'gBC', t: 0.5 }, t.id('A')]); const top = t.lastLine();
    t.use('parallel', [{ id: ray, t: 0.5 }, t.id('C')]); const side = t.lastLine();
    t.inter(ray, top); t.inter(top, side);
  },
  'I.44'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('produce', [{ id: 'gAB', t: 0.9 }]);
    t.use('mid', [t.id('U'), t.id('V')]); const M = t.lastPoint();
    t.use('compass', [M, t.id('V'), B]); const c1 = t.lastCircle();
    const E = t.inter(c1, 'gAB', (ps) => ps.find((p) => p.x > t.at('B').x));
    t.use('angle', [t.id('E'), t.id('D'), t.id('F'), B, E, { x: 520, y: 150 }]); const ray = t.lastLine();
    t.use('perp', [{ id: 'gUV', t: 0.5 }, t.id('T')]); const ph = t.lastLine();
    const H = t.inter(ph, 'gUV');
    t.use('perp', [{ id: 'gAB', t: 0.5 }, B]); const pb = t.lastLine();
    t.use('compass', [t.id('T'), H, B]); const c2 = t.lastCircle();
    const K = t.inter(c2, pb, (ps) => ps.find((p) => p.y < t.at('B').y));
    t.use('parallel', [{ id: 'gAB', t: 0.5 }, K]); const top = t.lastLine();
    const F = t.inter(top, ray);
    t.use('parallel', [{ id: ray, t: 0.5 }, E]); const re = t.lastLine();
    t.inter(top, re);
    t.use('parallel', [{ id: ray, t: 0.5 }, A]); const ra = t.lastLine();
    const Hh = t.inter(top, ra);
    t.use('segment', [Hh, B]); const diag = t.lastLine();
    t.use('produce', [{ id: diag, t: 0.9 }]);
    const Kk = t.inter(diag, re);
    t.use('parallel', [{ id: 'gAB', t: 0.5 }, Kk]); const bot = t.lastLine();
    t.inter(bot, ra);
    t.use('produce', [{ id: ray, t: 0.1 }]);
    t.inter(bot, ray);
    void F;
  },
  'I.45'(t) {
    const B = t.id('B'), D = t.id('D');
    t.use('p42', [t.id('A'), B, D, t.id('F'), t.id('E'), t.id('G')]);
    const S = t.S, v = S.evaluate();
    const G1 = [...S.objs].filter((o) => o.type === 'point' && !o.hidden).slice(-1)[0].id;
    const pb = v.get(B), pd = v.get(D);
    const beyond = G.add(pd, G.mul(G.norm(G.sub(pd, pb)), 60));
    t.use('app44', [D, G1, B, t.id('C'), D, t.id('F'), t.id('E'), t.id('G'), beyond]);
  },
  'II.11'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('square', [A, B, { x: 450, y: 400 }]); const side = t.lastLine();
    const C = t.pt({ x: 330, y: 490 });
    t.use('mid', [A, C]); const E = t.lastPoint();
    t.use('circle', [E, B]); const c = t.lastCircle();
    t.use('produce', [{ id: side, t: 0.9 }]);
    const F = t.inter(c, side, (ps) => ps.find((p) => p.y < 250));
    t.use('square', [F, A, { x: 450, y: 180 }]);
  },
  'II.14'(t) {
    const T = t.id('T'), U = t.id('U'), V = t.id('V');
    t.use('perp', [{ id: 'gUV', t: 0.5 }, U]);
    const Pp = t.pt(G.add(t.at('U'), { x: 0, y: -100 }));
    t.use('p42', [T, U, V, Pp, U, V]);
    const ls = t.S.objs.filter((o) => o.type === 'line').slice(-4);
    const MV = ls[0].id, GV = ls[3].id;
    const M = t.pt({ x: 215, y: 330 }), Gp = t.pt({ x: 330, y: 150 });
    t.use('produce', [{ id: MV, t: 0.9 }]);
    t.use('compass', [V, Gp, V]); const c1 = t.lastCircle();
    const E = t.inter(c1, MV, (ps) => ps.find((p) => p.x > 330));
    t.use('mid', [M, E]); const O = t.lastPoint();
    t.use('circle', [O, M]); const c2 = t.lastCircle();
    t.use('produce', [{ id: GV, t: 0.9 }]);
    const H = t.inter(c2, GV, (ps) => ps.find((p) => p.y > 330));
    t.use('square', [V, H, { x: 420, y: 400 }]);
  },
  'III.1'(t) {
    const p1 = t.pt({ x: 450 + 200 * Math.cos(2.5), y: 320 + 200 * Math.sin(2.5) });
    const p2 = t.pt({ x: 450 + 200 * Math.cos(0.4), y: 320 + 200 * Math.sin(0.4) });
    t.use('segment', [p1, p2]); const ch = t.lastLine();
    t.use('mid', [p1, p2]); const m = t.lastPoint();
    t.use('perp', [{ id: ch, t: 0.5 }, m]); const pl = t.lastLine();
    const v = t.S.evaluate();
    const ps = intersections(v.get(pl), v.get('gcO')).map((x) => x.p);
    const a = t.pt(ps[0]), b = t.pt(ps[1]);
    t.use('mid', [a, b]);
  },
  'III.17'(t) {
    const E = t.id('E'), A = t.id('A');
    t.use('segment', [A, E]); const ae = t.lastLine();
    const D = t.inter(ae, 'gcE');
    t.use('circle', [E, A]); const big = t.lastCircle();
    t.use('perp', [{ id: ae, t: 0.5 }, D]); const pl = t.lastLine();
    const F = t.inter(pl, big, (ps) => ps.sort((p, q) => p.y - q.y)[0]);
    t.use('segment', [E, F]); const ef = t.lastLine();
    const B = t.inter(ef, 'gcE');
    t.use('segment', [A, B]);
  },
  'III.25'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('segment', [A, B]); const l1 = t.lastLine();
    t.use('mid', [A, B]); const m1 = t.lastPoint();
    t.use('perp', [{ id: l1, t: 0.5 }, m1]); const p1 = t.lastLine();
    t.use('segment', [B, C]); const l2 = t.lastLine();
    t.use('mid', [B, C]); const m2 = t.lastPoint();
    t.use('perp', [{ id: l2, t: 0.5 }, m2]); const p2 = t.lastLine();
    const E = t.inter(p1, p2);
    t.use('circle', [E, A]);
  },
  'III.30'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('segment', [A, B]); const l = t.lastLine();
    t.use('mid', [A, B]); const m = t.lastPoint();
    t.use('perp', [{ id: l, t: 0.5 }, m]); const pl = t.lastLine();
    t.inter(pl, 'gcO', (ps) => ps.sort((p, q) => p.y - q.y)[0]);
  },
  'III.33'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('angle', [t.id('S1'), t.id('V'), t.id('S2'), A, B, { x: 400, y: 300 }]); const ray = t.lastLine();
    t.use('perp', [{ id: ray, t: 0.5 }, A]); const pl = t.lastLine();
    t.use('mid', [A, B]); const m = t.lastPoint();
    t.use('perp', [{ id: 'gAB', t: 0.5 }, m]); const pm = t.lastLine();
    const Gp = t.inter(pl, pm);
    t.use('circle', [Gp, A]);
  },
  'III.34'(t) {
    const O = t.id('O');
    const B = t.pt({ x: 360, y: 140 });
    t.use('segment', [O, B]); const rad = t.lastLine();
    t.use('perp', [{ id: rad, t: 0.5 }, B]);
    const q = t.pt({ x: 460, y: 140 });
    t.use('angle', [t.id('S1'), t.id('V'), t.id('S2'), B, q, { x: 420, y: 300 }]); const ray = t.lastLine();
    t.inter(ray, 'gcO', (ps) => ps.sort((p, u) => u.y - p.y)[0]);
  },
  'IV.1'(t) {
    const A = t.pt({ x: 400, y: 120 });
    t.use('compass', [t.id('D'), t.id('E'), A]);
    const E = t.inter(t.lastCircle(), 'gcO');
    t.use('segment', [A, E]);
  },
  'IV.2'(t) {
    const A = t.pt({ x: 300, y: 140 });
    t.use('tangent', [A, { id: 'gcO' }, { x: 300, y: 100 }]);
    const qr = t.pt({ x: 400, y: 140 }), ql = t.pt({ x: 200, y: 140 });
    t.use('angle', [t.id('D'), t.id('E'), t.id('F'), A, qr, { x: 400, y: 300 }]);
    const far = (ps) => ps.sort((p, q) => q.y - p.y)[0];
    const C = t.inter(t.lastLine(), 'gcO', far);
    t.use('angle', [t.id('D'), t.id('F'), t.id('E'), A, ql, { x: 200, y: 300 }]);
    const B = t.inter(t.lastLine(), 'gcO', far);
    t.use('segment', [B, C]);
  },
  'IV.3'(t) {
    const K = t.id('K'), A = t.pt({ x: 300, y: 450 });
    t.use('segment', [K, A]);
    t.use('angle', [t.id('D'), t.id('E'), t.id('G'), K, A, { x: 200, y: 330 }]);
    const B = t.inter(t.lastLine(), 'gcK');
    t.use('angle', [t.id('D'), t.id('F'), t.id('H'), K, A, { x: 400, y: 330 }]);
    const C = t.inter(t.lastLine(), 'gcK');
    for (const p of [A, B, C]) t.use('tangent', [p, { id: 'gcK' }, { x: 0, y: 0 }]);
  },
  'IV.4'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('bisect', [C, A, B]); const b1 = t.lastLine();
    t.use('bisect', [A, B, C]); const b2 = t.lastLine();
    const D = t.inter(b1, b2);
    t.use('perp', [{ id: 'gAB', t: 0.5 }, D]);
    const E = t.inter(t.lastLine(), 'gAB');
    t.use('circle', [D, E]);
  },
  'IV.5'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('mid', [A, B]); t.use('perp', [{ id: 'gAB', t: 0.5 }, t.lastPoint()]); const p1 = t.lastLine();
    t.use('mid', [C, A]); t.use('perp', [{ id: 'gCA', t: 0.5 }, t.lastPoint()]); const p2 = t.lastLine();
    t.use('circle', [t.inter(p1, p2), A]);
  },
  'IV.6'(t) {
    const O = t.id('O'), A = t.pt({ x: 450, y: 120 });
    t.use('segment', [A, O]);
    t.use('perp', [{ id: t.lastLine(), t: 0.5 }, O]);
    const B = t.inter(t.lastLine(), 'gcO', (ps) => ps.sort((p, q) => q.x - p.x)[0]);
    t.use('square', [A, B, { x: 450, y: 320 }]);
    t.use('segment', [A, B]);
  },
  'IV.7'(t) {
    const O = t.id('O'), A = t.pt({ x: 450, y: 140 });
    t.use('segment', [A, O]); const d1 = t.lastLine();
    t.use('produce', [{ id: d1, t: 1 }]);
    const C = t.inter(d1, 'gcO', (ps) => ps.sort((p, q) => q.y - p.y)[0]);
    t.use('perp', [{ id: d1, t: 0.5 }, O]); const d2 = t.lastLine();
    const B = t.inter(d2, 'gcO', (ps) => ps.sort((p, q) => q.x - p.x)[0]);
    const D = t.inter(d2, 'gcO', (ps) => ps.sort((p, q) => p.x - q.x)[0]);
    for (const p of [A, B, C, D]) t.use('tangent', [p, { id: 'gcO' }, { x: 0, y: 0 }]);
  },
  'IV.8'(t) {
    t.use('segment', [t.id('A'), t.id('C')]); const d1 = t.lastLine();
    t.use('segment', [t.id('B'), t.id('D')]); const d2 = t.lastLine();
    const F = t.inter(d1, d2);
    t.use('mid', [t.id('A'), t.id('B')]);
    t.use('circle', [F, t.lastPoint()]);
  },
  'IV.9'(t) {
    t.use('circum', [t.id('A'), t.id('B'), t.id('C')]);
  },
  'IV.10'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('mid', [A, B]); const M = t.lastPoint();
    t.use('perp', [{ id: 'gAB', t: 0.5 }, B]); const pl = t.lastLine();
    t.use('compass', [B, M, B]);
    const E = t.inter(pl, t.lastCircle(), (ps) => ps.sort((p, q) => p.y - q.y)[0]);
    t.use('segment', [A, E]); const ae = t.lastLine();
    t.use('circle', [E, B]);
    const F = t.inter(ae, t.lastCircle());
    t.use('circle', [A, B]); const big = t.lastCircle();
    t.use('compass', [A, F, B]);
    const D = t.inter(big, t.lastCircle(), (ps) => ps.sort((p, q) => p.y - q.y)[0]);
    t.use('segment', [B, D]); t.use('segment', [A, D]);
  },
  'IV.11'(t) {
    const O = t.id('O'), c = { x: 350, y: 330 };
    const V = (k) => ({ x: c.x + 200 * Math.sin((2 * Math.PI * k) / 5), y: c.y - 200 * Math.cos((2 * Math.PI * k) / 5) });
    const A = t.pt(V(0));
    t.use('segment', [O, A]);
    const g = [t.id('F'), t.id('G'), t.id('H')];
    const ray = (from, k) => { t.use('angle', [...g, O, from, V(k)]); return t.inter(t.lastLine(), 'gcO'); };
    const B = ray(A, 1), E = ray(A, 4), C = ray(B, 2), D = ray(E, 3);
    const P = [A, B, C, D, E];
    P.forEach((p, i) => t.use('segment', [p, P[(i + 1) % 5]]));
  },
  'IV.12'(t) {
    const c = { x: 450, y: 330 };
    const A = t.pt({ x: 450, y: 160 });
    t.use('pentagon', [{ id: 'gcO' }, A]);
    for (let k = 0; k < 5; k++) {
      const p = t.pt({ x: c.x + 170 * Math.sin((2 * Math.PI * k) / 5), y: c.y - 170 * Math.cos((2 * Math.PI * k) / 5) });
      t.use('tangent', [p, { id: 'gcO' }, { x: 0, y: 0 }]);
    }
  },
  'IV.13'(t) {
    const [A, B, C, , E] = 'ABCDE'.split('').map((k) => t.id(k));
    t.use('bisect', [E, A, B]); const b1 = t.lastLine();
    t.use('bisect', [A, B, C]); const b2 = t.lastLine();
    const F = t.inter(b1, b2);
    t.use('mid', [A, B]);
    t.use('circle', [F, t.lastPoint()]);
  },
  'IV.14'(t) {
    t.use('circum', [t.id('A'), t.id('C'), t.id('D')]);
  },
  'IV.15'(t) {
    const O = t.id('O'), c = { x: 450, y: 320 };
    const V = (k) => ({ x: c.x + 200 * Math.sin((Math.PI * k) / 3), y: c.y - 200 * Math.cos((Math.PI * k) / 3) });
    const close = (k) => (ps) => ps.sort((p, q) => G.dist(p, V(k)) - G.dist(q, V(k)))[0];
    const P = [t.pt(V(0))];
    t.use('circle', [P[0], O]); const c0 = t.lastCircle();
    P[1] = t.inter(c0, 'gcO', close(1)); P[5] = t.inter(c0, 'gcO', close(5));
    t.use('circle', [P[1], O]); P[2] = t.inter(t.lastCircle(), 'gcO', close(2));
    t.use('circle', [P[5], O]); P[4] = t.inter(t.lastCircle(), 'gcO', close(4));
    t.use('circle', [P[2], O]); P[3] = t.inter(t.lastCircle(), 'gcO', close(3));
    P.forEach((p, i) => t.use('segment', [p, P[(i + 1) % 6]]));
  },
  'IV.16'(t) {
    const O = t.id('O'), c = { x: 450, y: 320 };
    const at = (deg) => ({ x: c.x + 200 * Math.sin((deg * Math.PI) / 180), y: c.y - 200 * Math.cos((deg * Math.PI) / 180) });
    const close = (d) => (ps) => ps.sort((p, q) => G.dist(p, at(d)) - G.dist(q, at(d)))[0];
    const A = t.pt(at(0));
    t.use('pentagon', [{ id: 'gcO' }, A]);
    t.use('circle', [A, O]); const F = t.inter(t.lastCircle(), 'gcO', close(60));
    t.use('circle', [F, O]); const C = t.inter(t.lastCircle(), 'gcO', close(120));
    t.use('segment', [C, t.pt(at(144))]);
  },
  'VI.9'(t) {
    const A = t.id('A'), B = t.id('B');
    const Cp = t.pt({ x: 500, y: 200 });
    t.use('segment', [A, Cp]); const ac = t.lastLine();
    const D = t.pt({ x: 290, y: 354 });
    t.use('compass', [A, D, D]); const E = t.inter(t.lastCircle(), ac, (ps) => ps.find((p) => p.x > 300));
    t.use('compass', [A, D, E]); const F = t.inter(t.lastCircle(), ac, (ps) => ps.find((p) => p.x > 400));
    t.use('segment', [F, B]); const fb = t.lastLine();
    t.use('parallel', [{ id: fb, t: 0.5 }, D]);
    t.inter(t.lastLine(), 'gAB');
  },
  'VI.10'(t) {
    const B = t.id('B'), C = t.id('C');
    t.use('segment', [C, B]); const cb = t.lastLine();
    t.use('parallel', [{ id: cb, t: 0.5 }, t.id('D')]); t.inter(t.lastLine(), 'gAB');
    t.use('parallel', [{ id: cb, t: 0.5 }, t.id('E')]); t.inter(t.lastLine(), 'gAB');
  },
  'VI.11'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('produce', [{ id: 'gAB', t: 0.9 }]);
    t.use('produce', [{ id: 'gAC', t: 0.9 }]);
    t.use('compass', [A, C, B]); const D = t.inter(t.lastCircle(), 'gAB', (ps) => ps.find((p) => p.x > 450));
    t.use('segment', [B, C]); const bc = t.lastLine();
    t.use('parallel', [{ id: bc, t: 0.5 }, D]);
    t.inter(t.lastLine(), 'gAC');
  },
  'VI.12'(t) {
    const g = t.pt({ x: 400, y: 520 });
    t.use('segment', [g, t.pt({ x: 860, y: 520 })]); const l1 = t.lastLine();
    t.use('segment', [g, t.pt({ x: 800, y: 270 })]); const l2 = t.lastLine();
    t.use('compass', [t.id('A'), t.id('B'), g]); const h1 = t.inter(t.lastCircle(), l1);
    t.use('compass', [t.id('C'), t.id('D'), h1]); const h2 = t.inter(t.lastCircle(), l1, (ps) => ps.find((p) => p.x > 700));
    t.use('compass', [t.id('E'), t.id('F'), g]); const k1 = t.inter(t.lastCircle(), l2);
    t.use('segment', [h1, k1]);
    t.use('parallel', [{ id: t.lastLine(), t: 0.5 }, h2]);
    t.inter(t.lastLine(), l2);
  },
  'VI.13'(t) {
    const A = t.id('A'), B = t.id('B'), C = t.id('C');
    t.use('mid', [A, C]); const M = t.lastPoint();
    t.use('circle', [M, A]); const c = t.lastCircle();
    t.use('perp', [{ id: 'gAB', t: 0.5 }, B]);
    t.inter(t.lastLine(), c, (ps) => ps.find((p) => p.y < 400));
  },
  'VI.18'(t) {
    const [A, B, C, D, E, F] = 'ABCDEF'.split('').map((k) => t.id(k));
    const [a, b, c, d, e, f] = 'ABCDEF'.split('').map((k) => t.at(k));
    const k = G.dist(a, b) / G.dist(c, d);
    const th = Math.atan2(b.y - a.y, b.x - a.x) - Math.atan2(d.y - c.y, d.x - c.x);
    const map = (z) => G.add(a, G.mul(G.rotate(G.sub(z, c), th), k));
    const g = map(f), h = map(e);
    t.use('angle', [F, C, D, A, B, g]); const r1 = t.lastLine();
    t.use('angle', [C, D, F, B, A, g]); const r2 = t.lastLine();
    const Gp = t.inter(r1, r2);
    t.use('angle', [D, F, E, Gp, B, h]); const r3 = t.lastLine();
    t.use('angle', [F, D, E, B, Gp, h]); const r4 = t.lastLine();
    t.inter(r3, r4);
  },
  'VI.30'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('square', [A, B, { x: 450, y: 400 }]); const side = t.lastLine();
    const C = t.pt({ x: 300, y: 560 });
    t.use('mid', [A, C]); const E = t.lastPoint();
    t.use('circle', [E, B]); const c = t.lastCircle();
    t.use('produce', [{ id: side, t: 0.9 }]);
    const F = t.inter(c, side, (ps) => ps.find((p) => p.y < 260));
    t.use('square', [F, A, { x: 450, y: 180 }]);
  },
  'I.46'(t) {
    const A = t.id('A'), B = t.id('B');
    t.use('perp', [{ id: 'gAB', t: 0.5 }, A]); const l1 = t.lastLine();
    t.use('compass', [A, B, A]);
    const D = t.pt({ x: 330, y: 240 });
    t.use('parallel', [{ id: 'gAB', t: 0.5 }, D]);
    t.use('parallel', [{ id: l1, t: 0.5 }, B]);
    t.pt({ x: 570, y: 240 });
  },
};

for (const level of LEVELS.filter((l) => l.kind === 'problem')) {
  test(`${level.id} : soluble avec les outils disponibles, en ≤ par coups`, () => {
    const t = mk(level.id);
    assert.equal(t.solved(), null, 'déjà résolu au départ');
    SOLUTIONS[level.id](t);
    assert.ok(t.solved(), 'objectif non atteint');
    assert.ok(t.moves() <= level.par, `${t.moves()} coups > par ${level.par}`);
  });
}

for (const level of LEVELS.filter((l) => l.kind === 'balance')) {
  test(`${level.id} : la balance a une solution, mais pas dès la première pesée`, () => {
    assert.ok(!balanceGoal(level, [[1, 1]]));
    const all = [];
    for (let m = 1; m <= level.max; m++) for (let n = 1; n <= level.max; n++) all.push([m, n]);
    assert.ok(balanceGoal(level, all));
    if (level.mode === 'approx') {
      const [a, b] = level.rows[0];
      assert.ok(all.every(([m, n]) => compare(m * level.mags[a].len, n * level.mags[b].len) !== '='));
    }
    if (level.mode === 'same') {
      const [r0, r1] = level.rows, M = level.mags;
      assert.ok(all.every(([m, n]) => compare(m * M[r0[0]].len, n * M[r0[1]].len) === compare(m * M[r1[0]].len, n * M[r1[1]].len)));
    }
  });
}

test('un point placé « à l’œil » ne suffit pas (I.10)', () => {
  const t = mk('I.10');
  t.S.add({ type: 'point', def: { k: 'fixed', x: 450, y: 400 } });
  assert.equal(t.solved(), null);
});

test('I.1 : un triangle tracé à main levée est refusé', () => {
  const t = mk('I.1');
  const C = t.pt({ x: 450, y: 400 - 180 * Math.sqrt(3) / 2 });
  t.use('segment', [t.id('A'), C]); t.use('segment', [t.id('B'), C]);
  assert.equal(t.solved(), null);
});

// --------------------------------------------------- démonstrations --
const area = (P) => Math.abs(P.reduce((s, p, i) => s + G.cross(p, P[(i + 1) % P.length]), 0)) / 2;

function measure(fig, pts, id) {
  if (id === 'R') return Math.PI / 2;
  if (id === '2R') return Math.PI;
  const e = fig.elems[id];
  const P = e.p.map((k) => pts[k]);
  if (e.t === 'seg') return G.dist(P[0], P[1]);
  if (e.t === 'ang') return G.angleAt(P[0], P[1], P[2]);
  if (e.t === 'poly') return area(P);
  const L = (sid) => { const q = fig.elems[sid].p.map((k) => pts[k]); return G.dist(q[0], q[1]); };
  if (e.t === 'sq') return L(e.of) ** 2;
  if (e.t === 'arc') {
    if (e.parts) return e.parts.reduce((s2, k) => s2 + measure(fig, pts, k), 0);
    const [c, a, b] = P, ang = (p) => Math.atan2(-(p.y - c.y), p.x - c.x);
    let sw = ang(b) - ang(a);
    while (sw <= 0) sw += 2 * Math.PI;
    return sw * G.dist(c, a);
  }
  if (e.t === 'rect') return L(e.of[0]) * L(e.of[1]);
  return NaN;
}

function figuresOf() {
  const out = [];
  for (const l of LEVELS) {
    if (l.fig) out.push({ level: l, fig: l.fig, pts: l.fig.pts });
    if (l.ext) out.push({ level: { ...l, id: l.id + ' (prolongement)', extReasons: l.ext.reasons || [] }, fig: l.ext.fig, pts: l.ext.fig.pts });
    if (l.proof) {
      const t = mk(l.id);
      SOLUTIONS[l.id](t);
      const bind = t.solved();
      const g = Object.fromEntries(Object.entries(l.given.pts).map(([k, [x, y]]) => [k, { x, y }]));
      out.push({ level: l, fig: l.proof, pts: l.proof.pts(g, bind) });
    }
  }
  return out;
}

for (const { level, fig, pts } of figuresOf()) {
  test(`${level.id} : données de la démonstration cohérentes`, () => {
    for (const [id, e] of Object.entries(fig.elems)) {
      for (const k of e.p) assert.ok(pts[k], `${id} : point ${k} inconnu`);
      for (const sid of [].concat(e.of || [])) assert.equal(fig.elems[sid]?.t, 'seg', `${id} : droite ${sid} inconnue`);
      if (e.parts) {
        for (const p of e.parts) assert.ok(fig.elems[p], `${id} : partie ${p} inconnue`);
        const sum = e.parts.reduce((s, p) => s + measure(fig, pts, p), 0);
        assert.ok(Math.abs(sum - measure(fig, pts, id)) < 1e-3, `${id} ≠ somme de ses parties`);
      }
    }
    for (const id of fig.init) assert.ok(fig.elems[id], `init : ${id}`);
    const pool = new Set([...reasonPool(level.ord), ...(level.extReasons || [])]);
    for (const [i, st] of fig.steps.entries()) {
      const where = `${level.id} étape ${i + 1}`;
      for (const id of [...tokenIds(st.say), ...tokenIds(st.s), ...(st.show || []), ...(st.add || []), ...(st.build?.need || [])]) {
        assert.ok(fig.elems[id], `${where} : élément ${id} inconnu`);
      }
      if (st.why) {
        assert.ok(REASONS[st.why], `${where} : raison ${st.why} inconnue`);
        assert.ok(pool.has(st.why), `${where} : ${st.why} n’est pas encore démontrée`);
      }
      const blanks = parseTokens(st.s).filter((t) => t.blank);
      assert.ok(blanks.length <= 1, `${where} : une seule case`);
    }
  });

  test(`${level.id} : chaque égalité affirmée est vraie sur la figure`, () => {
    for (const [i, st] of fig.steps.entries()) {
      if (!st.s) continue;
      if (st.absurd) continue; // sous une supposition réfutée : faux par construction
      const toks = parseTokens(st.s);
      const txt = toks.filter((t) => t.text).map((t) => t.text).join('');
      if (/[^=<>+×0-9,:\s]/.test(txt)) continue; // énoncé en mots
      // Découpe en égalités séparées par des virgules.
      const groups = [[]];
      for (const t of toks) {
        if (t.text && t.text.includes(',')) { groups.push([]); continue; }
        groups[groups.length - 1].push(t);
      }
      for (const g of groups) {
        // Un côté « X : Y » vaut le rapport X / Y.
        const sides = [[]], dens = [[]], rel = [], blankSide = [false];
        let coef = 1, den = false;
        for (const t of g) {
          if (t.text) {
            for (const ch of t.text) {
              if ('=<>'.includes(ch)) { sides.push([]); dens.push([]); rel.push(ch); blankSide.push(false); den = false; }
              if (ch === ':') den = true;
              if (/[0-9]/.test(ch)) coef = Number(ch);
            }
            continue;
          }
          const id = t.el || t.blank;
          if (t.blank) blankSide[sides.length - 1] = true;
          (den ? dens : sides)[sides.length - 1].push(coef * measure(fig, pts, id));
          coef = 1;
        }
        const sum = (s) => s.reduce((a, b) => a + b, 0);
        const vals = sides.map((s, k) => (dens[k].length ? sum(s) / sum(dens[k]) : sum(s)));
        if (rel[0] === '>' || rel[0] === '<') {
          const [a, b] = rel[0] === '>' ? vals : [vals[1], vals[0]];
          assert.ok(a > b + 1e-3 * Math.max(1, b), `${level.id} étape ${i + 1} : ${st.s} → ${vals.map((x) => x.toFixed(4)).join(rel[0])}`);
          // Les leurres doivent rendre l'inégalité fausse.
          const bi = sides.findIndex((sd, k) => blankSide[k]);
          for (const t of g.filter((x) => x.blank)) {
            for (const alt of t.alts) {
              const v2 = vals.slice();
              v2[bi] += measure(fig, pts, alt) - measure(fig, pts, t.blank);
              const [c, d] = rel[0] === '>' ? v2 : [v2[1], v2[0]];
              assert.ok(!(c > d + 1e-3 * Math.max(1, d)), `${level.id} étape ${i + 1} : le leurre ${alt} est aussi juste`);
            }
          }
          continue;
        }
        for (const v of vals) {
          assert.ok(Math.abs(v - vals[0]) < 1e-3 * Math.max(1, vals[0]),
            `${level.id} étape ${i + 1} : ${st.s} → ${vals.map((x) => x.toFixed(4)).join(' ≠ ')}`);
        }
        // Les leurres doivent être faux.
        for (const t of g.filter((x) => x.blank)) {
          for (const alt of t.alts) {
            const other = measure(fig, pts, alt);
            if (sides.every((s) => s.length === 1)) {
              assert.ok(Math.abs(other - measure(fig, pts, t.blank)) > 1e-3, `${level.id} étape ${i + 1} : le leurre ${alt} est aussi juste`);
            }
          }
        }
      }
    }
  });

  test(`${level.id} : les notions communes d’égalité ne justifient pas d’inégalité`, () => {
    const EQ = ['NC1', 'NC2', 'NC3', 'NC4', 'TOUT', 'DBL', 'MOIT'], NE = ['INEGA', 'INEGR', 'PLUS'];
    for (const [i, st] of fig.steps.entries()) {
      if (!st.s) continue;
      const ineq = /[<>]/.test(st.s);
      assert.ok(!(ineq && EQ.includes(st.why)), `${level.id} étape ${i + 1} : inégalité justifiée par ${st.why}`);
      assert.ok(!(!ineq && NE.includes(st.why)), `${level.id} étape ${i + 1} : égalité justifiée par ${st.why}`);
    }
  });

  test(`${level.id} : en mode difficile, chaque case se désigne sur la figure`, () => {
    const visible = new Set(fig.init);
    const leaves = (id) => (fig.elems[id].parts ? fig.elems[id].parts.flatMap(leaves) : [id]);
    const seen = (id) => leaves(id).every((x) => visible.has(x));
    for (const [i, st] of fig.steps.entries()) {
      (st.show || []).forEach((x) => visible.add(x));
      (st.build?.need || []).forEach((x) => visible.add(x));
      const b = parseTokens(st.s).find((t) => t.blank);
      if (b) {
        const e = fig.elems[b.blank];
        const ok = e.t === 'seg' || e.t === 'arc' ? seen(b.blank)
          : e.t === 'sq' ? seen(e.of) : e.t === 'rect' ? e.of.some(seen) : true;
        assert.ok(ok, `${level.id} étape ${i + 1} : ${b.blank} n’est pas tracé sur la figure`);
      }
      (st.add || []).forEach((x) => visible.add(x));
    }
  });

  test(`${level.id} : étapes de construction réalisables`, () => {
    const visible = new Set(fig.init);
    for (const st of fig.steps) {
      (st.show || []).forEach((x) => visible.add(x));
      if (st.build) {
        const S = sceneFromFigure(fig, pts, visible);
        assert.equal(buildDone(fig, pts, S, st.build.need), false, 'déjà construit');
        for (const id of st.build.need) {
          const e = fig.elems[id];
          assert.equal(e.t, 'seg');
          const v = S.evaluate();
          const p = resolvePoint(S, v, pts[e.p[0]], 1e-6, 1e-6);
          const q = resolvePoint(S, S.evaluate(), pts[e.p[1]], 1e-6, 1e-6);
          S.add({ type: 'line', def: { p, q, ext: [false, false] } });
        }
        assert.ok(buildDone(fig, pts, S, st.build.need));
        st.build.need.forEach((x) => visible.add(x));
      }
      (st.add || []).forEach((x) => visible.add(x));
    }
  });
}

// Les constructions des démonstrations se font vraiment avec les outils proposés.
test('I.47 : les carrés, la parallèle et les droites se construisent avec les outils', () => {
  const fig = LEVEL_BY_ID['I.47'].fig, pts = fig.pts;
  const steps = fig.steps.filter((s) => s.build);
  const visible = new Set(fig.init);
  // Carrés
  let S = sceneFromFigure(fig, pts, visible);
  const P = (k) => 'p' + k;
  const side = (a, b, away) => G.add(G.lerp(pts[a], pts[b], 0.5), G.sub(G.lerp(pts[a], pts[b], 0.5), pts[away]));
  TOOLS.square.apply(S, S.evaluate(), [P('B'), P('C'), side('B', 'C', 'A')], 'k');
  TOOLS.square.apply(S, S.evaluate(), [P('A'), P('B'), side('A', 'B', 'C')], 'k');
  TOOLS.square.apply(S, S.evaluate(), [P('A'), P('C'), side('A', 'C', 'B')], 'k');
  assert.ok(buildDone(fig, pts, S, steps[0].build.need));
  steps[0].build.need.forEach((x) => visible.add(x));
  // Parallèle
  S = sceneFromFigure(fig, pts, visible);
  TOOLS.parallel.apply(S, S.evaluate(), [{ id: 'fBD', t: 0.5 }, P('A')], 'k');
  assert.ok(buildDone(fig, pts, S, steps[1].build.need));
});

test('I.32 : prolongement et parallèle avec les outils', () => {
  const fig = LEVEL_BY_ID['I.32'].fig, pts = fig.pts;
  const visible = new Set(fig.init);
  let S = sceneFromFigure(fig, pts, visible);
  TOOLS.produce.apply(S, S.evaluate(), [{ id: 'fBC', t: 0.9 }], 'k');
  assert.ok(buildDone(fig, pts, S, ['CD']));
  visible.add('CD');
  S = sceneFromFigure(fig, pts, visible);
  TOOLS.parallel.apply(S, S.evaluate(), [{ id: 'fAB', t: 0.5 }, 'pC'], 'k');
  assert.ok(buildDone(fig, pts, S, ['CE']));
});

test('I.5 : les prolongements avec l’outil Prolonger', () => {
  const fig = LEVEL_BY_ID['I.5'].fig, pts = fig.pts;
  const S = sceneFromFigure(fig, pts, new Set(fig.init));
  TOOLS.produce.apply(S, S.evaluate(), [{ id: 'fAB', t: 0.9 }], 'k');
  TOOLS.produce.apply(S, S.evaluate(), [{ id: 'fAC', t: 0.9 }], 'k');
  assert.ok(buildDone(fig, pts, S, ['BD', 'CE']));
});

test('I.13 : la perpendiculaire avec l’outil', () => {
  const fig = LEVEL_BY_ID['I.13'].fig, pts = fig.pts;
  const S = sceneFromFigure(fig, pts, new Set(fig.init));
  TOOLS.perp.apply(S, S.evaluate(), [{ id: 'fCD', t: 0.5 }, 'pB'], 'k');
  assert.ok(buildDone(fig, pts, S, ['BE']));
});

// Le déploiement doit publier tout ce dont la page a besoin (manifeste, icônes, service worker).
import { readFileSync as rf, existsSync } from 'node:fs';
test('le déploiement copie les fichiers de l’application installable', () => {
  const wf = rf(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8');
  const cp = wf.match(/cp -r ([^\n]+) _site\//)[1].split(/\s+/);
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'css', 'js']) assert.ok(cp.includes(f), `${f} n’est pas déployé`);
  const m = JSON.parse(rf(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  for (const i of m.icons) assert.ok(existsSync(new URL('../' + i.src, import.meta.url)), i.src);
});

test('I.23 : une construction aux rayons intervertis est refusée, avec un message', () => {
  const t = mk('I.23'), a = t.at('A'), b = t.at('B');
  t.use('compass', [t.id('D'), t.id('E'), t.id('A')]); const c1 = t.lastCircle();
  const Gid = t.pt(G.add(a, G.mul(G.norm(G.sub(b, a)), G.dist(t.at('D'), t.at('E')))));
  t.use('compass', [t.id('D'), t.id('F'), Gid]); const c2 = t.lastCircle();
  const K = t.inter(c1, c2, (ps) => ps.find((p) => p.y < 470));
  t.use('segment', [t.id('A'), K]);
  assert.equal(t.solved(), null);
  const lv = LEVELS.find((l) => l.id === 'I.23');
  assert.ok(lv.near(makeQuery(t.S, t.S.evaluate())));
});

// Pas de cas particulier trompeur : deux droites données sont égales, ou nettement différentes.
test('constructions : pas de droites données presque égales', () => {
  for (const l of LEVELS.filter((l) => l.kind === 'problem')) {
    const P = l.given.pts, len = (s) => Math.hypot(P[s.p][0] - P[s.q][0], P[s.p][1] - P[s.q][1]);
    const hid = new Set(l.given.hidden || []);
    // Une demi-droite (prolongée, ou dont un bout est caché) n'a pas de longueur à comparer.
    const ls = (l.given.lines || []).filter((s) => !s.ext && !hid.has(s.p) && !hid.has(s.q)).map((s) => [s.p + s.q, len(s)]);
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      const r = Math.max(ls[i][1], ls[j][1]) / Math.min(ls[i][1], ls[j][1]);
      assert.ok(r < 1.001 || r > 1.06, `${l.id} : ${ls[i][0]} et ${ls[j][0]} presque égales (${ls[i][1].toFixed(0)}, ${ls[j][1].toFixed(0)})`);
    }
  }
});
