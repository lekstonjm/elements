// Géométrie plane élémentaire : vecteurs, droites, cercles, intersections.

export const V = (x, y) => ({ x, y });
export const add = (a, b) => V(a.x + b.x, a.y + b.y);
export const sub = (a, b) => V(a.x - b.x, a.y - b.y);
export const mul = (a, k) => V(a.x * k, a.y * k);
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const cross = (a, b) => a.x * b.y - a.y * b.x;
export const len = (a) => Math.hypot(a.x, a.y);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export const rot90 = (a) => V(-a.y, a.x);

export function norm(a) {
  const l = len(a);
  return l < 1e-12 ? null : V(a.x / l, a.y / l);
}

export function rotate(a, th) {
  const c = Math.cos(th), s = Math.sin(th);
  return V(a.x * c - a.y * s, a.x * s + a.y * c);
}

/** Angle non orienté en v, entre vp et vq, dans [0, π]. */
export function angleAt(p, v, q) {
  const a = sub(p, v), b = sub(q, v);
  return Math.atan2(Math.abs(cross(a, b)), dot(a, b));
}

/** Angle non orienté entre deux directions, dans [0, π]. */
export function angleBetween(u, w) {
  return Math.atan2(Math.abs(cross(u, w)), dot(u, w));
}

// Une « ligne » : { a, b, t0, t1 } ; points a + t (b - a), t ∈ [t0, t1].
export const linePoint = (L, t) => add(L.a, mul(sub(L.b, L.a), t));

export function projectT(L, p) {
  const d = sub(L.b, L.a);
  return dot(sub(p, L.a), d) / dot(d, d);
}

export function inRange(L, t, tol = 1e-9) {
  return t >= L.t0 - tol && t <= L.t1 + tol;
}

/** Distance d'un point à la portion tracée de la ligne. */
export function distToLine(L, p) {
  let t = projectT(L, p);
  t = Math.max(L.t0, Math.min(L.t1, t));
  return { d: dist(p, linePoint(L, t)), t };
}

export function intersectLL(L1, L2) {
  const d1 = sub(L1.b, L1.a), d2 = sub(L2.b, L2.a);
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-10 * len(d1) * len(d2)) return null;
  const w = sub(L2.a, L1.a);
  const t = cross(w, d2) / den;
  const u = cross(w, d1) / den;
  return { t, u, p: linePoint(L1, t) };
}

/** Paramètres t (croissants) des intersections de la droite infinie avec le cercle. */
export function intersectLC(L, C) {
  const d = sub(L.b, L.a), f = sub(L.a, C.c);
  const A = dot(d, d), B = 2 * dot(f, d), Cc = dot(f, f) - C.r * C.r;
  let disc = B * B - 4 * A * Cc;
  if (disc < 0) {
    if (disc > -1e-9 * (B * B + 1)) disc = 0;
    else return [];
  }
  const s = Math.sqrt(disc);
  return [(-B - s) / (2 * A), (-B + s) / (2 * A)];
}

/**
 * Intersections de deux cercles. Le point d'indice 0 est celui qui est
 * à gauche (produit vectoriel positif) de la droite c1 → c2.
 */
export function intersectCC(C1, C2) {
  const d = dist(C1.c, C2.c);
  if (d < 1e-9) return [];
  const tol = 1e-9 * (C1.r + C2.r);
  if (d > C1.r + C2.r + tol || d < Math.abs(C1.r - C2.r) - tol) return [];
  const a = (C1.r * C1.r - C2.r * C2.r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, C1.r * C1.r - a * a));
  const u = mul(sub(C2.c, C1.c), 1 / d);
  const base = add(C1.c, mul(u, a));
  const n = rot90(u);
  return [add(base, mul(n, h)), sub(base, mul(n, h))];
}

/** Découpe la ligne dans une boîte ; renvoie [p, q] ou null. */
export function clipLine(L, box) {
  const d = sub(L.b, L.a);
  let t0 = L.t0, t1 = L.t1;
  const clip = (p, q) => {
    if (Math.abs(p) < 1e-12) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  if (!clip(-d.x, L.a.x - box.x0) || !clip(d.x, box.x1 - L.a.x) ||
      !clip(-d.y, L.a.y - box.y0) || !clip(d.y, box.y1 - L.a.y)) return null;
  if (!isFinite(t0) || !isFinite(t1) || t0 > t1) return null;
  return [linePoint(L, t0), linePoint(L, t1)];
}
