// POST: a picture in two layers crossed — Layer 1 the nib's upright dabs, Layer 2 the same jars again in horizontal dabs, the angled brush's, painted left to
// right (the owner, 2026-12-02: "the same algorithm of generation as GEN-F1, only horizontal bricks"; the canvas never turns, the brush changes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { binsOf, labOfHex } from '../src/genfplan.js';
import { fitV, passesV, dabRunsOf, NIB_MM, legKey } from '../src/goghplan.js';
import { seqOf } from '../src/formgplan.js';
import { turnImage, cropImage, turnedBins, legOfTurned, crossSketch, threeOf, layerRange, layerOf, dabsIn, POST_TEST } from '../src/postplan.js';

// a picture W × R px, 1 px a mm: its top half red, its bottom half blue, a white strip down its left fifth (bare canvas)
function halves(W, R) {
  const rgba = new Uint8ClampedArray(W * R * 4), mask = new Uint8Array(W * R);
  for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, top = y < R / 2;
    if (x < W / 5) { mask[i] = 1; rgba.set([255, 255, 255, 255], 4 * i); continue; }
    rgba.set(top ? [200, 30, 40, 255] : [30, 60, 190, 255], 4 * i);
  }
  return { rgba, mask, W, R };
}
const f40 = { id: '40x40', w: 400, h: 400 };

test('turnImage: a quarter turn clockwise — the top row the right column, the left column the top row', () => {
  const W = 3, R = 2, rgba = new Uint8ClampedArray(W * R * 4), mask = new Uint8Array(W * R);
  for (let i = 0; i < W * R; i++) { rgba[4 * i] = i; mask[i] = i % 2; }
  const T = turnImage(rgba, mask, W, R);
  assert.equal(T.W, 2); assert.equal(T.R, 3);
  const at = (x, y) => T.rgba[4 * (y * T.W + x)];
  // the old (x, y) at (R − 1 − y, x)
  for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) { assert.equal(at(R - 1 - y, x), y * W + x); assert.equal(T.mask[x * T.W + (R - 1 - y)], (y * W + x) % 2); }
  const C = cropImage(T.rgba, T.mask, T.W, T.R, 1, 1);
  assert.equal(C.W, 1); assert.deepEqual([...Array(3)].map((_, y) => C.rgba[4 * y]), [0, 1, 2]);   // the old top row, left to right, down the new right column
});

test('legOfTurned: the turned canvas back on the picture, a leg along its row from its left end', () => {
  // on the turned canvas (h × w) a dab from v′ 300 down to 288 in its column at u′ 150: on the picture the row y = 150, from x = 400 − 300 = 100 to 112
  const l = legOfTurned([150, 300, 288], 400);
  assert.deepEqual(l, [106, 156, 144, 90]);
});

test('crossSketch: Layer 1 upright, Layer 2 horizontal in the same jars, each dab where its colour is', () => {
  const W = 200, R = 160, img = halves(W, R), fit = { N: W / NIB_MM, R, pitch: NIB_MM, left: 100, top: 120, field: { w: 400, h: 400 } };
  const B = binsOf(img.rgba, img.mask, fit.N, R, NIB_MM), X = crossSketch(B, fit, f40, 4, img, { side: 400 });
  const up = X.pic.jars.filter(j => !j.late), side = X.pic.jars.filter(j => j.late);
  assert.ok(up.length >= 2 && side.length === up.length, 'every jar in both layers');
  assert.deepEqual(side.map(j => j.of), up.map(j => j.id));
  assert.deepEqual(side.map(j => j.hex), up.map(j => j.hex));
  assert.ok(up.every(j => j.cells.every(c => c.legs.every(l => l.length === 3))), 'Layer 1 upright');
  assert.ok(side.every(j => j.cells.every(c => c.legs.every(l => l[3] === 90))), 'Layer 2 turned 90°, painted left to right');
  // the picture on the canvas: x 100 … 300, y 400 − 120 − 160 = 120 … 280; the red over y 200, the blue under; the bare strip x < 140 none
  const red = j => labOfHex(j.hex)[2] > 0;   // the red warm (b* over 0), the blue cold
  for (const j of side) for (const c of j.cells) for (const [x, a, b] of c.legs) {
    const y = (a + b) / 2, L = a - b;
    assert.ok(x - L / 2 >= 139 && x + L / 2 <= 301, `in the picture across: ${x} ± ${L / 2}`);
    assert.ok(y > 120 && y < 280, `in it along: ${y}`);
    assert.equal(red(j), y > 200, `its colour where it lies: ${j.hex} at y ${y}`);
  }
  for (const j of up) for (const c of j.cells) for (const [x, a, b] of c.legs) { assert.ok(x > 139 && x < 301); assert.equal(red(j), (a + b) / 2 > 200); }
  // the horizontal dabs cover the picture as the upright ones do: about the same number
  assert.ok(Math.abs(X.h.dabs - X.v.dabs) / X.v.dabs < 0.35, `${X.v.dabs} upright, ${X.h.dabs} across`);
  assert.equal(X.dabs, X.v.dabs + X.h.dabs);
  // no ½ layer of its own (POST: the horizontal bricks in its place)
  assert.equal(X.pic.jars.filter(j => j.late && !j.id.endsWith('-h')).length, 0);
});

test('the run: Layer 1 then Layer 2, every horizontal dab a run of its own along Y, left to right', () => {
  const W = 200, R = 160, img = halves(W, R), fit = { N: W / NIB_MM, R, pitch: NIB_MM, left: 100, top: 120, field: { w: 400, h: 400 } };
  const pic = { ...crossSketch(binsOf(img.rgba, img.mask, fit.N, R, NIB_MM), fit, f40, 4, img).pic, id: 't', w: 400, h: 400 };
  const P = passesV(pic), L1 = layerRange(P, 1), L2 = layerRange(P, 2);
  assert.deepEqual([L1.from, L2.to], [0, P.length]); assert.equal(L1.to, L2.from);
  const runs = dabRunsOf(P.slice(L2.from, L2.to));
  assert.ok(runs.length > 0 && runs.every(r => r.dip && Math.abs(r.pts[1][1] - r.pts[0][1]) < 1e-6 && r.pts[1][0] > r.pts[0][0]), 'along the row, from its left');
  // the brush 2 offset moves the way on the machine alone
  const S = passesV(pic, { shift: { x: 2, y: -1.5 } }), a = P[L2.from].byCell[0], b = S[L2.from].byCell[0];
  assert.deepEqual(b.legs[0].map(([x, y]) => [+(x - 2).toFixed(3), +(y + 1.5).toFixed(3)]), a.legs[0]);
  assert.deepEqual(b.own, a.own);
  assert.deepEqual(S[0].byCell[0].legs, P[0].byCell[0].legs, 'Layer 1 as it was');
  // one layer alone, its own list
  assert.equal(seqOf(layerOf(pic, 2)).every(j => j.layer === 1), true);
  assert.equal(dabsIn(layerOf(pic, 1)) + dabsIn(layerOf(pic, 2)), dabsIn(pic));
});

test('threeOf: the car three times on the 60 × 60 — vertical only, horizontal only, crossed; a jar a line a layer', () => {
  const W = 120, R = 160, img = halves(W, R), fit = { N: W / NIB_MM, R, pitch: NIB_MM, left: 140, top: 120, field: { w: 400, h: 400 } };
  const car = { ...crossSketch(binsOf(img.rgba, img.mask, fit.N, R, NIB_MM), fit, f40, 3, img).pic, id: 'car', w: 400, h: 400 };
  const T = threeOf(car), n = j => j.cells.reduce((a, c) => a + c.legs.length, 0);
  assert.equal(T.w, 600); assert.equal(T.h, 600); assert.equal(T.post.test, 'three');
  assert.equal(T.jars.length, car.jars.length, 'no line more: the jars change twice');
  for (const j of T.jars) assert.equal(n(j), 2 * n(car.jars.find(q => q.id === j.id)));
  const mid = i => 300 + (i - 1) * POST_TEST.step, xs = j => j.cells.flatMap(c => c.legs.map(l => l[0]));
  const near = (x, i) => Math.abs(x - mid(i)) < W / 2 + 10;
  for (const j of T.jars.filter(q => !q.late)) assert.ok(xs(j).every(x => near(x, 0) || near(x, 2)), 'Layer 1: left and right');
  for (const j of T.jars.filter(q => q.late)) assert.ok(xs(j).every(x => near(x, 1) || near(x, 2)), 'Layer 2: middle and right');
  for (const j of T.jars) j.cells.forEach((c, i) => assert.equal(c.n, i + 1));
  const hinted = threeOf({ ...car, jars: car.jars.map(j => j.late ? { ...j, code: '≈ Jar 99' } : { ...j, code: `≈ ${j.id}` }) });
  for (const j of hinted.jars.filter(q => q.late)) assert.equal(j.code, `≈ ${j.of}`, 'a Layer 2 line its jar\'s hint');
  const [x0, , x1] = T.box;
  assert.ok(x0 > 22 && x1 < 578, `within the nib's 556 across: ${x0} … ${x1}`);
  assert.equal(new Set(T.jars.flatMap(j => j.cells.flatMap(c => c.legs.map(legKey)))).size, T.jars.reduce((a, j) => a + n(j), 0), 'no dab twice');
});

test('turnedBins: the same picture turned — its fit puts the rows back on the picture', () => {
  const W = 120, R = 162, img = halves(W, R), fit = { N: W / NIB_MM, R, pitch: NIB_MM, left: 140, top: 119, field: { w: 400, h: 400 } };
  const T = turnedBins(img, fit, f40);
  assert.equal(T.fit.N, Math.floor(R / NIB_MM)); assert.equal(T.fit.R, W); assert.deepEqual([T.f.w, T.f.h], [400, 400]);
  // the turned columns' middles on the picture's rows: within its height, y = f.h − top − R … f.h − top
  const ys = Array.from({ length: T.fit.N }, (_, c) => T.fit.left + NIB_MM * (c + 0.5));
  assert.ok(ys[0] > 400 - 119 - R && ys.at(-1) < 400 - 119, `${ys[0]} … ${ys.at(-1)}`);
});

// ---------- the stamp (2026-12-02, the night: "templates for 40 × 40, 60 × 60 and 70 × 100 … not enlarging the ears, simply adding them"; 2026-12-03: "the
// perforation must be arcs — exactly the contour … a little bigger"; "three lines from the top down, one shade of cream — down, up, down again. Not in rows") ----------
import { stripeOf, stripeWidths, stampOf, bitesOf, contourOf, contourDrops, stampLegs, stampCells, stampJars, creamsOf, fitWindow, stampCard, postPasses, postRunsOf, STAMP } from '../src/postplan.js';

test('stampOf: the same teeth on every canvas, as many as the canvas and the reach let in', () => {
  const S = [[400, 400, 7, 7], [600, 600, 12, 12], [700, 1000, 12, 19]].map(([w, h, nx, ny]) => ({ st: stampOf({ w, h }), nx, ny, w, h }));
  for (const { st, nx, ny, w, h } of S) {
    assert.deepEqual([st.nx, st.ny], [nx, ny], `${w} × ${h}`);
    assert.ok(st.w <= 556 && st.h <= 855, 'within the nib\'s reach');
    assert.ok(st.x0 >= STAMP.edge && st.y0 >= STAMP.edge && st.x1 <= w - STAMP.edge && st.y1 <= h - STAMP.edge, 'off the canvas\'s edge');
    assert.equal((st.win.x0 - st.x0) % STAMP.col, 0, 'the window on the nib\'s columns');
  }
  const st = stampOf({ w: 600, h: 600 });
  assert.deepEqual([st.w, st.x0, st.pitch, st.r, st.win.w], [524, 38, 42, 14, 436]);   // 12 a side, the svg's, + 10 mm a corner: 524 (the owner, 2026-12-03)
  const [bx] = bitesOf(st)[0]; assert.equal(bx - st.x0, 21 + 10, 'the first arc a corner\'s 10 mm further in');
  assert.equal(bitesOf(st).length, 4 * 12);
});

test('contourOf: the perforated edge in lines and arcs, every bite an arc round its middle, closed and on past its start', () => {
  const st = stampOf({ w: 600, h: 600 }), C = contourOf(st), R = st.r + st.inset;
  const arcs = C.pieces.filter(g => g.t === 'A');
  assert.equal(arcs.length, 2 * 48, 'two halves a bite');
  for (const g of arcs) {
    assert.ok(Math.abs(Math.hypot(g.a[0] - g.c[0], g.a[1] - g.c[1]) - R) < 1e-2 && Math.abs(Math.hypot(g.b[0] - g.c[0], g.b[1] - g.c[1]) - R) < 1e-2, 'on its circle');
    const s = Math.atan2(g.b[1] - g.c[1], g.b[0] - g.c[0]) - Math.atan2(g.a[1] - g.c[1], g.a[0] - g.c[0]), t = Math.abs(((s + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    assert.ok(t < Math.PI / 2 + 0.01, 'under a quarter turn: the machine takes the short way');
    const mid = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
    assert.ok(mid[0] > st.x0 - 1e-6 && mid[0] < st.x1 + 1e-6 && mid[1] > st.y0 - 1e-6 && mid[1] < st.y1 + 1e-6, 'its bulge into the stamp');
  }
  for (let i = 1; i < C.pieces.length; i++) assert.deepEqual(C.pieces[i].a, C.pieces[i - 1].b, 'one line, no gap');
  assert.deepEqual(C.pieces[0].a, [st.x0 + st.inset, st.y1 - st.inset]);
  const last = C.pieces.at(-1), lap = Math.hypot(last.b[0] - last.a[0], last.b[1] - last.a[1]);
  assert.ok(lap > 3 && last.a[0] === C.pieces[0].a[0], 'on past its start');
  const D = contourDrops(C);
  assert.ok(D.length >= C.len / STAMP.drops - 1e-9 && D.length < C.len / STAMP.drops + 1);
});

test('stampLegs: every column one leg top to bottom, the grey inside the contour, the cream in the window round the picture', () => {
  const st = stampOf({ w: 600, h: 600 }), L = stampLegs(st), R = st.r + st.inset;
  const inBite = (x, y) => bitesOf(st).some(([cx, cy]) => Math.hypot(x - cx, y - cy) < R - 0.3);
  for (const [, [x, a, b]] of L.grey) {
    assert.ok(a > b && x > st.x0 && x < st.x1 && b >= st.y0 + st.inset - 1e-6 && a <= st.y1 - st.inset + 1e-6);
    for (let y = b + 0.2; y < a; y += 1) assert.ok(!inBite(x, y), `grey in a bite at ${x}, ${y}`);
  }
  // a column of the side band, clear of the bites: one leg the stamp's height
  const full = L.grey.filter(([, [x]]) => Math.abs(x - (st.x0 + 42)) < 1e-6);   // the side frame's, clear of its bites: one leg, its ends under the top's and the bottom's arcs
  assert.equal(full.length, 1); assert.ok(full[0][1][1] - full[0][1][2] > st.h - 30);
  // the window: a leg a column, its whole height, 108 columns
  assert.equal(L.cream.length, 109);
  assert.ok(L.cream.every(([, [, a, b]]) => a === st.win.y1 && b === st.win.y0));
  // with a picture in it: the cream round it, tucked 2 mm under its edge
  const car = [[304, 400, 200]], C = stampLegs(st, car).cream.filter(([, [x]]) => Math.abs(x - 304) < 1);   // a column of the stamp's: 40 + 4 · 66
  assert.ok(C.some(([, [, , b]]) => Math.abs(b - 398) < 1e-6) && C.some(([, [, a]]) => Math.abs(a - 202) < 1e-6), 'round it, 2 mm under');
});

test('stampJars: the grey first, its contour with it; three creams in stripes, three legs down, up, down; 80 drops an area at most', () => {
  const st = stampOf({ w: 600, h: 600 }), J = stampJars(st);
  assert.deepEqual(J.map(j => j.id), ['s-grey', 's-cream-1', 's-cream-2', 's-cream-3']);
  assert.ok(J[0].contour?.pieces.length && J[0].contour.drops.length);
  for (const j of J) {
    assert.ok(j.under && j.ground && j.postage && !j.stamp && j.fill === 'zone');
    const byArea = new Map(); for (const c of j.cells) byArea.set(c.area, (byArea.get(c.area) ?? 0) + c.legs.reduce((t, l) => t + Math.max(1, Math.ceil(Math.abs(l[1] - l[2]) / 35 - 1e-9)), 0));
    assert.ok([...byArea.values()].every(n => n <= 80), 'an area 80 drops at most');
    for (const c of j.cells) assert.ok(c.legs[0][1] > c.legs[0][2], 'its first leg down');
  }
  for (const j of J.slice(1)) for (const c of j.cells) {
    assert.ok(c.legs.length === 3 || c.legs.length === 2, 'a stripe three legs, the end ones two');
    assert.deepEqual(c.legs.map(l => l[1] > l[2]), [true, false, true].slice(0, c.legs.length), 'down, up, down');
  }
  const xs = J.slice(1).flatMap(j => j.cells.map(c => c.legs[0][0])).sort((a, b) => a - b);
  assert.equal(xs.length, 37);
  // the creams in turn, 1 2 3 1 2 3 … left to right (the owner, 2026-12-03: "🔴🟠🟤🔴🟠🟤 — no?")
  assert.deepEqual(creamsOf(7), [0, 1, 2, 0, 1, 2, 0]);
  const byX = J.slice(1).flatMap((j, c) => j.cells.map(q => [q.legs[0][0], c])).sort((p, q) => p[0] - q[0]).map(q => q[1]);
  assert.deepEqual(byX, Array.from({ length: 37 }, (_, i) => i % 3));
  // the stripes even about the middle: 109 columns 2 + 35 × 3 + 2; 131 4 + 41 × 3 + 4
  const width = n => { const m = new Map(); for (let i = 0; i < n; i++) m.set(stripeOf(i, n), (m.get(stripeOf(i, n)) ?? 0) + 1); return [...m.values()]; };
  assert.deepEqual([width(109)[0], width(109).at(-1), width(109).length], [2, 2, 37]);
  assert.deepEqual([width(131)[0], width(131).at(-1), width(131).length], [4, 4, 43]);
  assert.deepEqual(width(108), Array(36).fill(3));
  assert.equal(new Set(creamsOf(37)).size, 3);
  // the panel's choices (2026-12-03: "strictly in turn / random … two stripes of one colour or three"; "both switches")
  assert.deepEqual(creamsOf(9, 3, { run: 2 }), [0, 0, 1, 1, 2, 2, 0, 0, 1]);
  assert.deepEqual(creamsOf(7, 3, { run: 3 }), [0, 0, 0, 1, 1, 1, 2]);
  const R = creamsOf(40, 3, { order: 'random', run: 2 });
  for (let i = 0; i < 40; i += 2) { assert.equal(R[i], R[i + 1] ?? R[i]); if (i) assert.notEqual(R[i], R[i - 1], 'no two runs side by side alike'); }
  assert.deepEqual(stripeWidths(109, 2).reduce((a, w) => a + w, 0), 109);
  assert.ok(stripeWidths(109, 2).every(w => w >= 1 && w <= 3));
  const two = stampJars(stampOf({ w: 600, h: 600 }, { stripe: 2 }));
  assert.ok(two.slice(1).every(j => j.cells.every(c => c.legs.length <= 3)) && two.slice(1).some(j => j.cells.some(c => c.legs.length === 2)), 'two lines a stripe: down, up');
});

test('fitWindow and stampCard: the list Layer 0 (the grey, then the creams), 1, 2; the contour its drops, then its drag in arcs, then the zones', () => {
  const st = stampOf({ w: 600, h: 600 }), f = { id: '60x60', w: 600, h: 600 }, F = fitWindow(st, f, 181, 481, 4, 50);
  assert.equal((F.left - st.x0) % 4, 0); assert.ok(F.R <= 436 - 100 && 600 - F.top <= st.win.y1 && 600 - F.top - F.R >= st.win.y0);
  const car = { id: 'c', w: 600, h: 600, pitch: 4, kind: 'dabs', nib: true, dab: { seed: 7.5, seedJ3: 2 }, jars: [{ id: 'c1', name: 'C1', hex: '#C0C0C0', coats: 1, cells: [{ n: 1, legs: [[302, 400, 388], [306, 400, 388]] }] }, { id: 'c1-h', of: 'c1', late: true, name: 'C1', hex: '#C0C0C0', coats: 1, cells: [{ n: 1, legs: [[300, 380, 368, 90]] }] }] };
  const P = stampCard(car, st), passes = postPasses(P);
  assert.deepEqual(passes.map(q => q.layer), [0, 0, 0, 0, 1, 2]);
  assert.deepEqual(passes.map(q => q.pencil), ['s-grey', 's-cream-1', 's-cream-2', 's-cream-3', 'c1', 'c1-h']);
  const runs = postRunsOf(passes), g = runs.filter(r => r.pass === 0), drag = g.findIndex(r => r.contour);
  assert.ok(drag > 0 && g.slice(0, drag).every(r => r.dab && r.dip), 'the contour\'s drops first, a dip each');
  assert.ok(g[drag].pieces.some(q => q.t === 'A') && !g[drag].dip && g[drag].noSweep, 'then its drag in arcs, no dip');
  assert.ok(g.slice(drag + 1).some(r => r.snake), 'then the fill\'s zones');
  assert.ok(runs.filter(r => r.pass === 4).every(r => r.dip), 'the picture: a dab a dip');
  assert.equal(P.post.stamp.nx, 12);
});
