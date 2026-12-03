// POST's plan: a picture in two layers of dabs crossed, the nib's verticals and an angled brush's horizontals (the owner, 2026-12-02; POST/README.md).
//
// The owner, 2026-12-02: "we now want an experiment with two brushes. In GEN-F1 we already have vertical strokes 1, ½ and ¼. For GEN-POST, besides the vertical,
// we add horizontal ones … The canvas cannot be turned. So here is what I thought of — since the canvas cannot be turned, the brush can be changed! IMG_3889, an
// angled flat one, especially for strokes left to right"; "Layer 1 is the vertical strokes. First that pass, all of it. The paint dries. Then Layer 2 — I change
// the brush, we paint the horizontal strokes"; of the second layer: "it will repeat the photo fully, the same algorithm of generation as GEN-F1, only horizontal
// bricks"; "all this should make the car denser — I hope it will not be as thin as IMG_3844 in GOGH"; of the red GT's ½ on top: "there is no point now in a
// separate layer for them, the horizontal bricks take their place". The canvas never turns (README's canon, the same day).
//
// So a POST picture is GOGH's card (goghplan.js) with two layers: Layer 1 the picture's jars light to dark, every dab upright as GEN-F1 cuts it; Layer 2 the same
// jars again, `late`, `of` their Layer 1 line, every dab a turned leg [x, a, b, 90] (goghplan.js, turnPts) — painted from its left end to its right, along the
// machine's Y. Its dabs are GEN-F1's own on the picture turned a quarter clockwise: its rows the turned picture's columns, the same dynamic programme, the same
// jars (no k-means again, no canon), then turned back. Run by POST's RUN 1 · VERTICAL (Layer 1, the nib) and RUN 2 · HORIZONTAL (Layer 2, the angled brush).
import { sketchV, NIB_MM, passesV, dabRunsOf, ACROSS_V } from './goghplan.js';
import { binsOf, labOfHex, GEN } from './genfplan.js';
import { joinedCells, passesOf, fillRunsOf, FORMG } from './formgplan.js';

// The first test (the owner, 2026-12-02: "draw it three times on the 60 × 60 canvas. That will be our first test. First only vertical strokes (the first
// picture) — then only horizontal (the second). Then the car where the horizontal and the vertical cross"; "first run: the first car on the left and the third
// on the right. Second run: the second in the middle and the third on the right — this run finishes the right one. The jars change only twice"; the cars 30 cm,
// his "all right"): a 60 × 60, the car three times across Y, `step` mm between their middles, the left its Layer 1 alone, the middle its Layer 2 alone, the right
// both. A jar's line a layer holds both its cars, the left (or the middle) one first. est.
export const POST_TEST = { w: 600, h: 600, step: 150, slots: [{ k: 'v', say: 'vertical only' }, { k: 'h', say: 'horizontal only' }, { k: 'vh', say: 'crossed' }] };
export const POST_LIB = [];   // the library: POST's pictures in app/post/; this Mac's own (post/local.json, gitignored: f1.jpg a stock photo) in front of it
export const LAYER_SAY = { 0: 'Layer 0 · the stamp · its contour, then stripes', 1: 'Layer 1 · vertical · the nib', 2: 'Layer 2 · horizontal · the angled brush' };

// an image a quarter turn clockwise: W × R pixels (rgba, mask 1 = bare) → R × W; its top row its right column, its left column its top row
export function turnImage(rgba, mask, W, R) {
  const out = new Uint8ClampedArray(W * R * 4), m = new Uint8Array(W * R);
  for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, j = x * R + (R - 1 - y);
    out[4 * j] = rgba[4 * i]; out[4 * j + 1] = rgba[4 * i + 1]; out[4 * j + 2] = rgba[4 * i + 2]; out[4 * j + 3] = rgba[4 * i + 3]; m[j] = mask[i];
  }
  return { rgba: out, mask: m, W: R, R: W };
}
// columns c0 … c0 + w − 1 of a W × R image
export function cropImage(rgba, mask, W, R, c0, w) {
  const out = new Uint8ClampedArray(w * R * 4), m = new Uint8Array(w * R);
  for (let y = 0; y < R; y++) for (let x = 0; x < w; x++) { const i = y * W + c0 + x, j = y * w + x; for (let q = 0; q < 4; q++) out[4 * j + q] = rgba[4 * i + q]; m[j] = mask[i]; }
  return { rgba: out, mask: m, W: w, R };
}
// The turned picture's bins and fit, for GEN-F1's sketch of the same picture: img the W × R image the upright sketch was cut from (1 px a mm, W = fit.N · pitch),
// fit and f the upright's. Its columns are the picture's rows, `pitch` apart, as many as its height holds, the rest split above and below; R its width.
// A point of the turned canvas (f.h × f.w) (u', v') is the picture's (f.w − v', u')
export function turnedBins(img, fit, f) {
  const pitch = fit.pitch ?? NIB_MM, T = turnImage(img.rgba, img.mask, img.W, img.R), N = Math.max(1, Math.floor(T.W / pitch)), c0 = Math.floor((T.W - N * pitch) / 2);
  const C = cropImage(T.rgba, T.mask, T.W, T.R, c0, N * pitch);
  return { B: binsOf(C.rgba, C.mask, N, C.R, pitch), fit: { N, R: C.R, pitch, left: f.h - fit.top - img.R + c0, top: fit.left, field: fit.field }, f: { ...f, w: f.h, h: f.w } };
}
// a turned sketch's dab [x', top', bottom'] on the picture: a leg along its row, painted left to right — [x, a, b, 90], the upright [x, a, b] turned 90° about its middle
const r2 = v => Math.round(v * 100) / 100;
export const legOfTurned = ([x, t, b], W) => { const L = t - b, u = W - (t + b) / 2; return [r2(u), r2(x + L / 2), r2(x - L / 2), 90]; };

// The crossed sketch: the upright one (GEN-F1's, its jars by the canon, no ½ layer), then the turned one in the very same jars, its dabs turned back, Layer 2.
// B, fit, f, K, o as goghplan.js's sketchV; img the image the upright was cut from (turnedBins). → { pic, v, h, dabs, made, asked, out, kept, raw }
export function crossSketch(B, fit, f, K, img, o = {}) {
  const v = sketchV(B, fit, f, K, { ...o, halves: false });
  const J = v.pic.jars, T = turnedBins(img, fit, f);
  if (!J.length) return { ...v, v, h: null, dabs: v.dabs };
  const h = sketchV(T.B, T.fit, T.f, J.length, { ...o, pal: J.map(j => labOfHex(j.hex)), names: J.map(j => j.name), hexes: J.map(j => j.hex), canon: false, halves: false });
  const lines = h.pic.jars.map(j => { const k = +j.id.slice(1), up = J[k]; return { k, j: { id: `${up.id}-h`, of: up.id, late: true, name: up.name, code: up.code ?? '', hex: up.hex, coats: 1, cells: j.cells.map((c, n) => ({ n: n + 1, legs: c.legs.map(l => legOfTurned(l, f.w)) })) } }; }).sort((p, q) => p.k - q.k).map(q => q.j);
  const pic = { ...v.pic, jars: [...J, ...lines], layers: { 1: 'vertical', 2: 'horizontal' } };
  return { ...v, pic, v, h, dabs: v.dabs + h.dabs };
}
// a picture's one layer alone, as its own card: 0 its stamp, 1 its upright lines, 2 its turned ones (`late` off, so seqOf runs them as a first layer)
export function layerOf(pic, L) {
  return { ...pic, jars: pic.jars.filter(j => L === 0 ? j.postage : L === 2 ? j.late : !j.late && !j.postage).map(j => L === 2 ? { ...j, late: false } : j) };
}
export const dabsIn = pic => pic.jars.reduce((a, j) => a + j.cells.reduce((t, c) => t + c.legs.length, 0), 0);

// The first test's card: the crossed car three times on POST_TEST's 60 × 60 (above). car: crossSketch's pic on its own canvas, its box the upright dabs'. Every
// line holds its layer's two cars, the left (or the middle) one first, their cells numbered on. → GOGH's card, `post.test`
export function threeOf(car, o = {}) {
  const T = { ...POST_TEST, ...o }, [x0, y0, x1, y1] = car.box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const at = i => ({ dx: r2(T.w / 2 + (i - 1) * T.step - cx), dy: r2(T.h / 2 - cy) });
  const moved = (c, { dx, dy }) => ({ ...c, legs: c.legs.map(([x, a, b, ...ang]) => [r2(x + dx), r2(a + dy), r2(b + dy), ...ang]) });
  const slotsOf = j => T.slots.map((s, i) => [s, i]).filter(([s]) => s.k.includes(j.late ? 'h' : 'v')).map(([, i]) => i);
  const code = Object.fromEntries(car.jars.filter(j => !j.late).map(j => [j.id, j.code ?? '']));   // a Layer 2 line its jar's hint, ≈ Jar N: one jar, one hint
  const jars = car.jars.map(j => { let n = 0; return { ...j, ...(j.of && j.of in code ? { code: code[j.of] } : {}), cells: slotsOf(j).flatMap(i => j.cells.map(c => ({ ...moved(c, at(i)), n: ++n }))) }; });
  const all = jars.flatMap(j => j.cells.flatMap(c => c.legs)), half = (car.pitch ?? NIB_MM) / 2;
  const box = [Math.min(...all.map(l => l[0] - (l[3] ? (l[1] - l[2]) / 2 : half))), Math.min(...all.map(l => l[3] ? l[1] - (l[1] - l[2]) / 2 - half : l[2])), Math.max(...all.map(l => l[0] + (l[3] ? (l[1] - l[2]) / 2 : half))), Math.max(...all.map(l => l[3] ? l[1] - (l[1] - l[2]) / 2 + half : l[1]))].map(r2);
  return { ...car, w: T.w, h: T.h, box, jars, post: { test: 'three', step: T.step, slots: T.slots.map((s, i) => ({ ...s, ...at(i) })), layers: { 1: 'vertical', 2: 'horizontal' } } };
}
// the list's lines of a layer, [from, to): RUN 1 · VERTICAL's and RUN 2 · HORIZONTAL's part of it (seqOf: Layer 1 first, then Layer 2)
export function layerRange(passes, L) {
  const i = passes.findIndex(q => q.layer === L);
  if (i < 0) return null;
  let e = i; while (e < passes.length && passes[e].layer === L) e++;
  return { from: i, to: e };
}

// ---------- The stamp: a postage stamp's grey frame, its perforation, the cream window (the owner, 2026-12-02, the night) ----------
// The owner: "a set of templates prepared in advance, for 40 × 40, for 60 × 60 and for 70 × 100 cm. You calculated the arcs and the ears, mathematically, with
// Emile's limit … I would not enlarge the ears, the perforation, but simply add them, as if postage stamps of different sizes. One can start with 60 × 60";
// "the stamp is a grey frame and inside it the cream … everything in one pass, from the top down, the way of FORM-G"; asked: "drops, then the snake", "the 4 mm nib".
// 2026-12-03, the night (POST/Screenshot 2026-12-03 at 2.24.18 AM.png, his green arcs on the top edge; 2.32.52 AM.png, a wave down the left edge and a straight line
// beside it): "the perforation must be arcs — exactly the contour. Emile can drive so. And the arcs a little bigger, I drew which for 60 × 60"; "it is clear there will
// be the frame with smooth movements, the first contour. But then the strokes go otherwise … the filling as in FORM-G, from the top down … three lines from the top
// down, one shade of cream — down, up, down again. Not in rows, as now"; "three different creams".
// Then (Screenshot 2026-12-03 at 2.50.49 AM.png, post-stamp-abstract.svg laid over it, its top edge's bites counted 1 … 12): "would you not make 12, as mine? I took
// the svg as the model"; "I simply have more air at the edges"; "the stamp itself elegant and a little smaller than yours"; then, of its corners, the side frames'
// first arcs run onto the top's and the bottom's, "unnatural four tips … the sides can be moved apart without changing the distance between the arcs, as in the svg";
// "the stamp 504 mm … it can probably be made 524, + 10 mm at every corner". So: the teeth one size on every canvas, `pitch` apart, a bite of radius `r` between
// two, the svg's — its bite twice its bridge (est.); `corner` mm more from a corner to its first arc than half a tooth, a solid corner; `band` the frame (the svg's
// 45); as many teeth as the canvas, `edge` mm in, and Emile's reach let in (the nib's 556 across Y, GEN.along along X): 40 × 40 7 × 7, 60 × 60 12 × 12 (524 mm,
// 38 of air), 70 × 100 12 × 19; a corner a mm more where it puts the stamp off the nib's 4 mm columns. The grey first: its contour, the perforated edge `inset` mm in, lines and true arcs, its drops then one drag round it, no dip; then its fill.
// Then the three creams. Every fill in stripes of `stripe` columns of the nib, every column one leg from its top to its bottom — a stripe down, up, down, FORM-G's
// zone (its drops first, then the snake and back) — the stripes left to right, the window's in the three creams in turn, 1 2 3 1 2 3 ….
export const STAMP = { pitch: 42, r: 14, corner: 10, band: 44, edge: 38, col: NIB_MM, inset: 2, stripe: 3, grey: '#A6AAAD', creams: ['#F3ECDD', '#EBDFC6', '#E2D2B2'], tuck: 2, slit: 3, minLeg: 3, drops: 45, mark: 8, lap: 20, order: 'turn', run: 1, seed: 5164 };
export const STAMP_FORMATS = ['40x40', '60x60', '70x100'];
export function stampOf(f, o = {}) {
  const S = { ...STAMP, ...o }, across = o.across ?? ACROSS_V[NIB_MM] ?? GEN.across, along = o.along ?? GEN.along;
  const count = L => Math.floor((L - 2 * S.corner) / S.pitch), nx = count(Math.min(f.w - 2 * S.edge, across)), ny = count(Math.min(f.h - 2 * S.edge, along));
  const cornerOf = n => { let c = S.corner; while ((n * S.pitch + 2 * c) % S.col) c += 0.5; return c; }, cx = cornerOf(nx), cy = cornerOf(ny);   // on the nib's columns
  const w = nx * S.pitch + 2 * cx, h = ny * S.pitch + 2 * cy, x0 = (f.w - w) / 2, y0 = (f.h - h) / 2, x1 = x0 + w, y1 = y0 + h;
  return { ...S, nx, ny, w, h, x0, y0, x1, y1, fx: S.pitch / 2 + cx, fy: S.pitch / 2 + cy, win: { x0: x0 + S.band, y0: y0 + S.band, x1: x1 - S.band, y1: y1 - S.band, w: w - 2 * S.band, h: h - 2 * S.band } };
}
// its bites: [cx, cy] on its four edges, the first `fx` (`fy`) in from a corner — half a tooth and the corner's more — then `pitch` apart
export function bitesOf(st) {
  const out = [];
  for (let k = 0; k < st.nx; k++) { const x = st.x0 + st.fx + st.pitch * k; out.push([x, st.y1], [x, st.y0]); }
  for (let k = 0; k < st.ny; k++) { const y = st.y0 + st.fy + st.pitch * k; out.push([st.x0, y], [st.x1, y]); }
  return out;
}
// The contour: the perforated edge `inset` mm in, so the brush's paint lies on the stamp's own edge — clockwise from the top left corner, straight between the bites,
// every bite an arc of radius r + inset round its middle (two halves, each under 90°, so the machine never takes the long way round), and on `lap` mm past its start
// (README, "the brush lands and lifts on the move"). → { pieces: [{ t: 'L', a, b } | { t: 'A', a, b, c, r }], pts, len } in the canvas's mm, [x, y]
export function contourOf(st) {
  const R = st.r + st.inset, d = Math.sqrt(R * R - st.inset * st.inset), r3 = v => Math.round(v * 1000) / 1000, P = q => [r3(q[0]), r3(q[1])], out = [];
  const X0 = st.x0 + st.inset, X1 = st.x1 - st.inset, Y0 = st.y0 + st.inset, Y1 = st.y1 - st.inset;
  // an edge from corner a to corner b, its bites' middles along it on the stamp's edge; u the way along it, n the way in
  const edge = (a, b, mids, u, n, e) => {
    let at = a;
    for (const m of mids) {
      const sIn = P([m[0] - u[0] * d + n[0] * e, m[1] - u[1] * d + n[1] * e]), mid = P([m[0] + n[0] * R, m[1] + n[1] * R]), tIn = P([m[0] + u[0] * d + n[0] * e, m[1] + u[1] * d + n[1] * e]);
      out.push({ t: 'L', a: at, b: sIn }, { t: 'A', a: sIn, b: mid, c: P(m), r: R }, { t: 'A', a: mid, b: tIn, c: P(m), r: R });
      at = tIn;
    }
    out.push({ t: 'L', a: at, b });
  };
  const top = Array.from({ length: st.nx }, (_, k) => [st.x0 + st.fx + st.pitch * k, st.y1]), bot = top.map(([x]) => [x, st.y0]).reverse();
  const left = Array.from({ length: st.ny }, (_, k) => [st.x0, st.y0 + st.fy + st.pitch * k]), right = left.map(([, y]) => [st.x1, y]).reverse();
  edge([X0, Y1], [X1, Y1], top, [1, 0], [0, -1], st.inset);
  edge([X1, Y1], [X1, Y0], right, [0, -1], [-1, 0], st.inset);
  edge([X1, Y0], [X0, Y0], bot, [-1, 0], [0, 1], st.inset);
  edge([X0, Y0], [X0, Y1], left, [0, 1], [1, 0], st.inset);
  // on past the start, `lap` mm along the top edge's first straight
  const first = out[0], L0 = Math.hypot(first.b[0] - first.a[0], first.b[1] - first.a[1]), lap = Math.min(st.lap, L0);
  const pieces = [...out, ...(lap > 0 ? [{ t: 'L', a: first.a, b: P([first.a[0] + (first.b[0] - first.a[0]) * lap / L0, first.a[1] + (first.b[1] - first.a[1]) * lap / L0]) }] : [])];
  const pts = pathPoints(pieces, 1);
  return { pieces, pts, len: pieceLength(pieces) };
}
const pieceLen = g => g.t === 'L' ? Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) : g.r * Math.abs(arcSweep(g));
const pieceLength = ps => ps.reduce((t, g) => t + pieceLen(g), 0);
function arcSweep(g) {                                                                // its turn, the short way, radians (every arc here under 90°)
  const a0 = Math.atan2(g.a[1] - g.c[1], g.a[0] - g.c[0]), a1 = Math.atan2(g.b[1] - g.c[1], g.b[0] - g.c[0]);
  let s = a1 - a0; while (s > Math.PI) s -= 2 * Math.PI; while (s < -Math.PI) s += 2 * Math.PI; return s;
}
function pointOn(g, f) {                                                              // a piece's point a share f along it
  if (g.t === 'L') return [g.a[0] + (g.b[0] - g.a[0]) * f, g.a[1] + (g.b[1] - g.a[1]) * f];
  const a0 = Math.atan2(g.a[1] - g.c[1], g.a[0] - g.c[0]), t = a0 + arcSweep(g) * f;
  return [g.c[0] + g.r * Math.cos(t), g.c[1] + g.r * Math.sin(t)];
}
// the path's points every `step` mm (a drawing's and ▶ Play's, the length's); at(s) its point s mm along it
function pathPoints(ps, step) {
  const out = [ps[0].a.slice()];
  for (const g of ps) { const n = Math.max(1, Math.ceil(pieceLen(g) / step)); for (let k = 1; k <= n; k++) out.push(pointOn(g, k / n).map(v => Math.round(v * 1000) / 1000)); }
  return out;
}
function pathAt(ps, s) {
  for (const g of ps) { const L = pieceLen(g); if (s <= L + 1e-9) return pointOn(g, L ? s / L : 0); s -= L; }
  return ps.at(-1).b;
}
// the contour's drops: one every `every` mm of it at most, evenly from its start, each a mark of `mark` mm along it on a dip of its own — FORM-G's long stroke
// (formgplan.js, STROKE_DROPS), so the drag round it after them has paint all the way
export function contourDrops(C, every = STAMP.drops, mark = STAMP.mark) {
  const L = C.len, n = Math.max(1, Math.ceil(L / every - 1e-9));
  return Array.from({ length: n }, (_, k) => { const s = k * L / n; return [pathAt(C.pieces, s), pathAt(C.pieces, Math.min(L, s + mark))].map(q => q.map(v => Math.round(v * 1000) / 1000)); });
}
// a span [lo, hi] less the intervals `cut` → what is left, in order
function less([lo, hi], cut) {
  let out = [[lo, hi]];
  for (const [a, b] of cut) out = out.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [...(a > p ? [[p, a]] : []), ...(b < q ? [[b, q]] : [])]);
  return out;
}
// where a picture's dabs cover the column at x: its upright dabs in it, its turned ones across it, `half` the nib's half width (NIB.wide 4.3)
function coverOf(legs, x, col, half = 2.15) {
  const out = [];
  for (const [u, a, b, ang] of legs) {
    if (!ang) { if (Math.abs(u - x) < col * 0.6) out.push([Math.min(a, b), Math.max(a, b)]); continue; }
    const L = Math.abs(a - b) / 2, y = (a + b) / 2;
    if (x >= u - L - col / 2 && x <= u + L + col / 2) out.push([y - half, y + half]);
  }
  return out.sort((p, q) => p[0] - q[0]);
}
// The stamp's fill legs, the nib's columns `col` apart, every column one leg top to bottom where it may paint: { grey, cream }, each [[stripe, [x, top, bottom]]].
// The grey in the frame, inside its contour (`inset` in, the bites r + inset round); the cream in the window where the picture (pic's legs, the canvas's mm)
// leaves it bare — `tuck` mm under the picture's edge, so no white shows there, a slit under `slit` left (GOGH's background, goghplan.js's GROUND); a stripe the
// column's place among the stamp's (grey) or the window's (cream) columns over `stripe`; a leg under `minLeg` none
export function stampLegs(st, figure = []) {
  const B = bitesOf(st), out = { grey: [], cream: [] }, col = st.col, R = st.r + st.inset, e = 1e-6, n = Math.round(st.w / col), w0 = Math.round((st.win.x0 - st.x0) / col), nw = Math.round(st.win.w / col);
  for (let i = 0; i < n; i++) {
    const x = st.x0 + col * (i + 0.5), inWin = x > st.win.x0 && x < st.win.x1;
    const bites = B.map(([cx, cy]) => { const d = Math.abs(cx - x); return d < R ? [cy - Math.sqrt(R * R - d * d), cy + Math.sqrt(R * R - d * d)] : null; }).filter(Boolean);
    const lo = st.y0 + st.inset, hi = st.y1 - st.inset, s = stripeOf(i, n, st.stripe);
    const grey = inWin ? [[st.win.y1, hi], [lo, st.win.y0]] : [[lo, hi]];
    for (const g of grey) for (const [a, b] of less(g, bites)) if (b - a >= st.minLeg) out.grey.push([s, [x, +b.toFixed(2), +a.toFixed(2)]]);
    if (!inWin) continue;
    const w = [st.win.y0, st.win.y1], k = stripeOf(i - w0, nw, st.stripe);
    for (const [a, b] of less(w, coverOf(figure, x, col))) {
      if (b - a < st.slit) continue;
      const a2 = a > w[0] + e ? a - st.tuck : a, b2 = b < w[1] - e ? b + st.tuck : b;
      if (b2 - a2 >= st.minLeg) out.cream.push([k, [x, +b2.toFixed(2), +a2.toFixed(2)]]);
    }
  }
  return out;
}
// a column's stripe among n: `size` columns a stripe, what is over or short shared at both ends, so the stripes lie even about the middle — 109 columns in threes
// 2 … 3 … 2, 131 4 … 3 … 4; in twos 109 2 … 2 … 3. The stripes' widths, then the column's place among them
export function stripeWidths(n, size = STAMP.stripe) {
  const m0 = Math.max(1, Math.floor(n / size)), cands = [m0, m0 + 1].map(m => ({ m, d: n - m * size })).filter(q => q.m >= 1 && q.m * size + q.d > 0);
  const { m, d } = cands.filter(q => q.d % 2 === 0).sort((p, q) => Math.abs(p.d) - Math.abs(q.d))[0] ?? cands.sort((p, q) => Math.abs(p.d) - Math.abs(q.d))[0];
  const w = Array(m).fill(size), a = Math.trunc(d / 2);
  if (m === 1) w[0] = n; else { w[0] += a; w[m - 1] += d - a; }
  return w;
}
export function stripeOf(i, n, size = STAMP.stripe) {
  const w = stripeWidths(n, size);
  for (let k = 0, s = 0; k < w.length; s += w[k++]) if (i < s + w[k]) return k;
  return w.length - 1;
}
// a jar's legs, a stripe at a time, into FORM-G's areas: a stripe's touching legs one area (formgplan.js, joinedCells) — its chain a snake, the first leg down, so
// three legs down, up, down; 80 drops an area at most. The stripes left to right; in a stripe of more than one area (the frame's top and bottom, a window's stripe
// above the picture and under it) top first, the next stripe bottom first — no flight back across the stamp. → cells [{ n, legs, area, joined }]
export function stampCells(legs, col = STAMP.col) {
  const by = new Map();
  for (const [k, l] of legs) { if (!by.has(k)) by.set(k, []); by.get(k).push(l); }
  const out = [];
  let area = 0, flip = false;
  for (const k of [...by.keys()].sort((p, q) => p - q)) {
    const cells = joinedCells({ cells: by.get(k).sort((p, q) => p[0] - q[0] || q[1] - p[1]).map(l => ({ legs: [l] })) }, 'zone', col);
    const groups = new Map(); for (const c of cells) { if (!groups.has(c.area)) groups.set(c.area, []); groups.get(c.area).push(c); }
    const order = [...groups.values()].sort((p, q) => Math.max(...q[0].legs.map(l => Math.max(l[1], l[2]))) - Math.max(...p[0].legs.map(l => Math.max(l[1], l[2]))));
    if (order.length > 1) { if (flip) order.reverse(); flip = !flip; }
    for (const g of order) { area++; for (const c of g) out.push({ ...c, area }); }
  }
  return out.map((c, i) => ({ ...c, n: i + 1 }));
}
// the window's stripes in the three creams (the owner, 2026-12-03: "they could be set by choice: strictly in turn / random; and a choice too, two stripes of one colour
// or three"; asked, "both switches"): `order` 'turn' — 1 2 3 1 2 3 … left to right ("I thought they would go in turn 🔴🟠🟤🔴🟠🟤") — or 'random', a seeded deal,
// no two side by side alike; `run` stripes of one colour in a row, 1, 2 or 3 (🔴🔴🟠🟠🟤🟤 …); the lines of a stripe STAMP's `stripe`, 2 or 3
export const STRIPES_UI = { order: ['turn', 'random'], lines: [2, 3], run: [1, 2, 3] };
export function creamsOf(n, k = STAMP.creams.length, o = {}) {
  const run = Math.max(1, o.run ?? 1), blocks = Math.ceil(n / run), col = [];
  let s = (o.seed ?? STAMP.seed) >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let b = 0; b < blocks; b++) {
    if (o.order !== 'random') { col.push(b % k); continue; }
    let c; do c = Math.floor(rnd() * k); while (b && c === col[b - 1] && k > 1); col.push(c);
  }
  return Array.from({ length: n }, (_, i) => col[Math.floor(i / run)]);
}
// The stamp's jars, Layer 0, in their order: the grey first — its contour (drops, then the drag round it) and its fill — then the three creams; each `under`,
// `ground` (the picture over them, dry), `postage` (not GOGH's `stamp`, a dab with no lift beyond), a zone
export function stampJars(st, figure = []) {
  const L = stampLegs(st, figure), C = contourOf(st), nS = Math.max(0, ...L.cream.map(([k]) => k)) + 1, deal = creamsOf(nS, st.creams.length, { order: st.order, run: st.run, seed: st.seed });
  const grey = { id: 's-grey', name: 'Stamp · grey', code: '', hex: st.grey, coats: 1, under: true, ground: true, postage: true, fill: 'zone', contour: { pieces: C.pieces, len: Math.round(C.len), drops: contourDrops(C, st.drops, st.mark) }, cells: stampCells(L.grey, st.col) };
  const creams = st.creams.map((hex, c) => ({ id: `s-cream-${c + 1}`, name: `Stamp · cream ${c + 1}`, code: '', hex, coats: 1, under: true, ground: true, postage: true, fill: 'zone', cells: stampCells(L.cream.filter(([k]) => deal[k] === c), st.col) }));
  return [grey, ...creams].filter(j => j.cells.length || j.contour);
}
// The picture's field in the stamp's window, as goghplan.js's fitV in a canvas: the window `margin` mm in on every side, the picture as large as it lets it, its
// columns on the stamp's own (the window's left edge a whole number of columns in), in the window's middle. → { N, R, pitch, left, top, field }
export function fitWindow(st, f, iw, ih, pitch = st.col, margin = 0) {
  const F = { w: st.win.w - 2 * margin, h: st.win.h - 2 * margin }, N = Math.max(1, Math.floor(Math.min(F.w, F.h * iw / ih) / pitch)), R = Math.max(1, Math.min(F.h, Math.round(N * pitch * ih / iw)));
  return { N, R, pitch, left: st.win.x0 + pitch * Math.floor((st.win.w - N * pitch) / (2 * pitch)), top: Math.round(f.h - st.win.y1 + (st.win.h - R) / 2), field: F };
}
// a POST picture: the crossed picture (crossSketch's pic, on the canvas f) in its stamp — Layer 0 the stamp, round the picture; `post.stamp` its numbers
export function stampCard(pic, st) {
  const figure = pic.jars.flatMap(j => j.cells.flatMap(c => c.legs));
  return { ...pic, jars: [...stampJars(st, figure), ...pic.jars], box: [st.x0, st.y0, st.x1, st.y1], post: { ...(pic.post ?? {}), stamp: { nx: st.nx, ny: st.ny, pitch: st.pitch, r: st.r, band: st.band, x0: st.x0, y0: st.y0, w: st.w, h: st.h, stripes: { order: st.order, lines: st.stripe, run: st.run } }, layers: { 0: 'stamp', 1: 'vertical', 2: 'horizontal' } } };
}
// a stamp jar's contour as a path in mm (a Path2D or a canvas context's: moveTo, lineTo, arc), the screen's
export function contourPath(path, C, X = v => v, Y = v => v, K = 1) {
  const ps = C.pieces;
  path.moveTo(X(ps[0].a[0]), Y(ps[0].a[1]));
  for (const g of ps) {
    if (g.t === 'L') { path.lineTo(X(g.b[0]), Y(g.b[1])); continue; }
    const a0 = Math.atan2(g.a[1] - g.c[1], g.a[0] - g.c[0]), sw = arcSweep(g);
    if (K < 0) path.arc(X(g.c[0]), Y(g.c[1]), g.r * -K, -a0, -(a0 + sw), sw > 0);       // y down on the screen: the angles mirrored
    else path.arc(X(g.c[0]), Y(g.c[1]), g.r * K, a0, a0 + sw, sw < 0);
  }
}

// ---------- POST's run: the stamp's lines FORM-G's, the picture's GOGH's ----------
// The list (seqOf's order): a stamp line FORM-G's pass (formgplan.js, passesOf: its areas, its drops, its snake and back), its contour with it; every other GOGH's
// (passesV: a dab a run)
export function postPasses(pic, o = {}) {
  const V = passesV(pic, o);
  if (!pic.jars.some(j => j.postage)) return V;
  const S = pic.jars.filter(j => j.postage), Z = passesOf({ ...pic, jars: S }, { idle: FORMG.idle }), by = new Map(Z.map(p => [p.pencil, p]));
  return V.map(p => { const z = by.get(p.pencil), j = S.find(q => q.id === p.pencil); return z ? { ...z, ...(j?.contour ? { contour: j.contour, mm: z.mm + j.contour.len * 2 } : {}) } : p; });
}
// the brush's runs of such a list: a GOGH pass's dabs; a FORM-G pass's contour first — its drops, a dip each, then one drag round it, no dip, its lines and arcs
// as they are (`pieces`: the machine's own arcs, onTheMove, no sweep) — then its areas, drops first, then the snake and back (fillRunsOf); every run its pass's index
export const postRunsOf = passes => passes.flatMap((P, k) => {
  const runs = P.fill === 'dabs' ? dabRunsOf([P]) : fillRunsOf([P]);
  const C = P.contour, edge = C ? [
    ...C.drops.map((pts, d) => ({ pass: 0, num: 0, pts, say: `the contour · a drop ${d + 1}/${C.drops.length}`, dip: true, idle: false, beyond: true, dab: true })),
    { pass: 0, num: 0, pts: pathPoints(C.pieces, 2), pieces: C.pieces, noSweep: true, say: `the contour, its arcs, the drag over its drops, no dip`, dip: false, idle: false, beyond: true, contour: true },
  ] : [];
  return [...edge, ...runs].map(r => ({ ...r, pass: k }));
});
