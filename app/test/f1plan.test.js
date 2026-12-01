import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { F1_LIB, RACE, raceOf, lanesOf, ptsOf, partsOf, endsOf, lenOf, pieceOf, offsetPiece } from '../src/f1plan.js';

// F1 (the owner, 2026-12-01): its library, and RACING MOVE — the brush down along the track, no dip, a snake of lanes (his answers: "without a dip",
// "a snake by the lanes")
const CARD = JSON.parse(fs.readFileSync(new URL('../f1/f1-stroke-40.json', import.meta.url), 'utf8'));
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

test('F1\'s library: F1 · 1 with its track, the ribbon\'s middle line in straights and arcs, 40 mm wide', () => {
  assert.deepEqual(F1_LIB, ['f1-stroke-40']);
  assert.equal(CARD.image, 'f1/f1-stroke-40.jpg');
  assert.equal(CARD.track.wide, 40);
  const W = CARD.track.way.map(pieceOf);
  assert.deepEqual(W.map(g => g.t), ['L', 'A', 'L', 'A', 'L']);
  for (let i = 1; i < W.length; i++) assert.ok(dist(endsOf(W[i - 1])[1], endsOf(W[i])[0]) < 1e-9, 'one line, no gap');
  assert.ok(Math.abs(W.reduce((t, g) => t + lenOf(g), 0) - 851.3) < 0.1, 'as long as its edges, ≈ 851 mm (the dashes\' edges the same)');
});

test('a piece moved to its right: a straight across, an arc out when it turns anticlockwise, in when clockwise', () => {
  assert.deepEqual(offsetPiece({ t: 'L', a: [0, 0], b: [0, 10] }, 5), { t: 'L', a: [5, 0], b: [5, 10] }, 'up the picture: its right +x');
  assert.equal(offsetPiece({ t: 'A', c: [0, 0], r: 40, a0: 180, a1: 0 }, 15).r, 25, 'the ∩ clockwise: its right inside');
  assert.equal(offsetPiece({ t: 'A', c: [0, 0], r: 40, a0: 180, a1: 360 }, 15).r, 55, 'the ∪ anticlockwise: its right outside');
});

test('RACING MOVE on F1 · 1: 7 lanes 5 mm apart, ±15 from the middle, one smooth way on the asphalt, the turns half circles inside the ribbon\'s ends', () => {
  assert.deepEqual(lanesOf(40), [-15, -10, -5, 0, 5, 10, 15]);
  const R = raceOf(CARD.track);
  assert.equal(R.lanes, 7); assert.equal(R.pitch, RACE.pitch);
  assert.ok(Math.abs(R.mm - 5971.4) < 0.5, `${R.mm}`);
  for (let i = 1; i < R.way.length; i++) assert.ok(dist(endsOf(R.way[i - 1])[1], endsOf(R.way[i])[0]) < 1e-9, `joint ${i}: no gap`);
  const P = ptsOf(R.way, 0.25);
  assert.deepEqual(P[0], [105, 62.5], 'it starts on the car\'s left, at the start, the turn\'s half off the end');
  assert.deepEqual(P.at(-1).map(v => Math.round(v * 1000) / 1000), [295, 337.5], 'it ends on the car\'s right, at the end: 7 lanes, odd');
  const mid = ptsOf(CARD.track.way.map(pieceOf), 0.25), seg = (p, a, b) => { const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L2)) : 0; return dist(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); };
  const far = p => Math.min(...mid.slice(1).map((q, i) => seg(p, mid[i], q)));
  assert.ok(P.every(p => far(p) <= 15 + 0.05), 'every point ≤ 15 mm from the middle: 5 from the dashes\' line');
  assert.ok(P.every(p => p[1] >= 60 - 1e-9 && p[1] <= 340 + 1e-9), 'within the ribbon\'s ends');
  // smooth: the way's direction at every joint the same on both sides — the firmware keeps its speed through a joint under 10° (path.h)
  const dirAt = (g, end) => { const Q = ptsOf([g], 0.01), [a, b] = end ? [Q.at(-2), Q.at(-1)] : [Q[0], Q[1]], L = dist(a, b); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  for (let i = 1; i < R.way.length; i++) { const u = dirAt(R.way[i - 1], true), v = dirAt(R.way[i], false); assert.ok(u[0] * v[0] + u[1] * v[1] > Math.cos(Math.PI / 180), `joint ${i} smooth`); }
});

test('on the machine: arcs of 90° at most, the brush down once and up once, no dip, as long as the way', async () => {
  const { plotRun, DEFAULTS, ELBOW_HOVER, sweepOf } = await import('../src/strokes.js'), { reach } = await import('../src/machine.js'), { machinePiece } = await import('../src/inkaplan.js');
  const R = raceOf(CARD.track), parts = partsOf(R.way);
  assert.ok(parts.filter(g => g.t === 'A').every(g => { const a0 = Math.atan2(g.a[1] - g.c[1], g.a[0] - g.c[0]), a1 = Math.atan2(g.b[1] - g.c[1], g.b[0] - g.c[0]); let d = Math.abs(a1 - a0); if (d > Math.PI) d = 2 * Math.PI - d; return d <= Math.PI / 2 + 1e-9; }));
  const o = { cw: CARD.w, ch: CARD.h }, row = parts.map(g => ({ ...machinePiece(g, o), tilt: 0, row: 1 }));
  const L = row.reduce((t, g) => t + (g.t === 'L' ? Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) : g.r * sweepOf(g)), 0);
  assert.ok(Math.abs(L - R.mm) < 0.01, `the machine's way as long: ${L} vs ${R.mm}`);
  const W = reach(), here = { x: (W.x.min + W.x.max) / 2, y: (W.y.min + W.y.max) / 2 };
  const r = plotRun({ ...DEFAULTS, speed: RACE.speed, travel: 100, tail: 3, lift: true, ink: false, snake: false, pause: false, press: 0, hover: ELBOW_HOVER, here, rows: 1 }, [{ key: 'RACE', ps: [row], why: null }]);
  assert.equal(r.fault, ''); assert.equal(r.dips, 0); assert.equal(r.lifts, 0);
  assert.ok(!r.blocks.some(b => b.dip), 'no dip');
  const moves = r.blocks.filter(b => b.kind === 'move' && b.paintMM > 0);
  assert.equal(moves.length, 1, 'one move, the brush down all of it');
  assert.ok(Math.abs(r.length - R.mm) < 0.5, `painted ${r.length}`);
  assert.ok(r.seconds > R.mm / RACE.speed && r.seconds < R.mm / RACE.speed + 60, `${r.seconds} s (est.)`);
});
