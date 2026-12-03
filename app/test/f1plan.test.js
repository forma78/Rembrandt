import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { F1_LIB, RACE, raceOf, lanesOf, ptsOf, partsOf, endsOf, lenOf, pieceOf, offsetPiece, TRACK_ID, laneOffsets, trackW, trackLines, dashesOf, dropsOf, drawnRaceOf, racePiecesOf, trackCard, trackSvg, trackRev, legOfWayBack, stagesOf, stageOf, dropLanesOf } from '../src/f1plan.js';
import { offsetRange } from '../src/aluplan.js';
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const offLine = (T, k) => offsetRange(T.sp, 0, T.sp.L, T.offs[k]);
const at2 = (T, k, p) => { const P = offLine(T, k); let s = 0; for (let i = 1; i < P.length; i++) { if (segD(p, P[i - 1], P[i]) < 0.05) return s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); } return NaN; };

// F1 (the owner, 2026-12-01): its library, and RACING MOVE — the brush down along the track, no dip, a snake of lanes (his answers: "without a dip",
// "a snake by the lanes")
const CARD = JSON.parse(fs.readFileSync(new URL('../f1/f1-stroke-40.json', import.meta.url), 'utf8'));
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

test('F1 · 1\'s card, the test, off F1\'s library (2026-12-01, the night): its track, the ribbon\'s middle line in straights and arcs, 40 mm wide', () => {
  assert.deepEqual(F1_LIB, [TRACK_ID], 'the track he draws alone');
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

test('RACING MOVE on F1 · 1: 7 lanes edge to edge, the outer two over the dashes, one smooth way, the turns half circles inside the ribbon\'s ends', () => {
  assert.deepEqual(lanesOf(40), [-20, -13.333, -6.667, 0, 6.667, 13.333, 20], 'spread wider, over the blue dashes too (2026-12-01, the evening)');
  assert.deepEqual(lanesOf(40, { lanes: 7, margin: 5 }), [-15, -10, -5, 0, 5, 10, 15], 'as they were: 5 mm in, 5 apart');
  const R = raceOf(CARD.track);
  assert.equal(R.lanes, RACE.lanes); assert.ok(Math.abs(R.pitch - 20 / 3) < 0.001);
  assert.ok(Math.abs(R.mm - 5975.5) < 0.5, `${R.mm}`);
  for (let i = 1; i < R.way.length; i++) assert.ok(dist(endsOf(R.way[i - 1])[1], endsOf(R.way[i])[0]) < 1e-9, `joint ${i}: no gap`);
  const P = ptsOf(R.way, 0.25);
  const near = (p, q) => dist(p, q) < 0.002;
  assert.ok(near(P[0], [100, 60 + 10 / 3]), 'it starts on the car\'s left edge, at the start, the turn\'s half off the end');
  assert.ok(near(P.at(-1), [300, 340 - 10 / 3]), 'it ends on the car\'s right edge, at the end: 7 lanes, odd');
  const mid = ptsOf(CARD.track.way.map(pieceOf), 0.25), seg = (p, a, b) => { const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L2)) : 0; return dist(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); };
  const far = p => Math.min(...mid.slice(1).map((q, i) => seg(p, mid[i], q)));
  assert.ok(P.every(p => far(p) <= 20 + 0.05), 'every point on the ribbon: ≤ 20 mm from the middle, its dashes\' line');
  assert.ok(P.some(p => far(p) > 20 - 0.05), 'the outer lanes on the dashes\' line');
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

// the track he draws (2026-12-01, the night: "a curved line in the middle, and on its sides passes grow, + 4 mm each side … easily 80 mm wide")
const DRAWN = { pts: [[100, 80], [100, 250], [200, 320], [300, 250], [300, 80]], w: 80, format: '40x40' };
test('a drawn track: a lane every 4 mm edge to edge, 21 on 80 mm; the width by 8 mm, 16 … 112', () => {
  assert.equal(laneOffsets(80).length, 21); assert.deepEqual(laneOffsets(16), [-8, -4, 0, 4, 8]);
  assert.ok(laneOffsets(80).slice(1).every((d, i) => Math.abs(d - laneOffsets(80)[i] - 4) < 1e-9));
  assert.deepEqual([trackW(81), trackW(3), trackW(500), trackW(undefined)], [80, 16, 112, 80]);
  const T = trackLines(DRAWN);
  assert.equal(T.lanes.length, 21); assert.equal(T.tight, 0, 'its corners rounder than 40 mm');
  assert.equal(trackLines({ ...DRAWN, pts: [[1, 1]] }), null, 'one point: no track');
});
test('a drawn track\'s drops: 10 mm with 20 empty along every lane or 1 of 2 or 3 (1 of 3 at first), the next half a step on, every one down the picture, its card F1 · 1\'s dab, RUN 16', () => {
  const c = trackCard(DRAWN), legs = c.jars[0].cells.map(q => q.legs[0]);
  assert.equal(c.id, TRACK_ID); assert.deepEqual([c.w, c.h, c.pitch, c.nib, c.preset.run, c.look.wide], [400, 400, 4, true, 2, 5.3]);
  assert.ok(legs.length > 20);
  assert.ok(legs.every(l => l[1] - l[2] > 8 - 0.06 && l[1] - l[2] < 10 + 0.06), 'every drop 10 mm, at a lane\'s end no shorter than 8');
  assert.ok(legs.filter(l => Math.abs(l[1] - l[2] - 10) < 0.06).length > legs.length * 0.9, 'nearly all 10 mm');
  assert.ok(legs.every(l => (l[3] ?? 0) > -90 - 1e-9 && (l[3] ?? 0) <= 90 + 1e-9), 'every one down the picture (or across)');
  for (const l of legs) { const [p, q] = legOfWayBack(l); assert.ok(p[1] >= q[1] - 1e-6, 'its top first'); }
  const T = trackLines(DRAWN), D = dropsOf(T), D3 = dropsOf(T, 3), D2 = dropsOf(T, 2);
  assert.equal(c.track.every, 3, '1 of 3 at first, the owner\'s'); assert.equal(legs.length, D3.flat().length);
  assert.deepEqual([D.length, D2.length, D3.length], [21, 11, 9], 'every lane edge to edge; 1 of 2 with both edges; 1 of 3 about the middle one, and both edges');
  const all = D.flat(); let least = Infinity;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const [a, b] = all[i], [e, f] = all[j]; least = Math.min(least, segD(a, e, f), segD(b, e, f), segD(e, a, b), segD(f, a, b)); }
  assert.ok(least > 6 - 1e-6, `no two drops nearer than 6 mm, round the turns too (${least.toFixed(2)})`);
  const on3 = W => T.offs.findIndex((d, k) => W.length && W.every(([p, q]) => near(p, offLine(T, k)) && near(q, offLine(T, k))));
  const near = (p, P) => P.some((q, i) => i && segD(p, P[i - 1], q) < 0.05);
  assert.deepEqual(D3.map(on3), [0, 1, 4, 7, 10, 13, 16, 19, 20], '1 of 3: lanes 2, 5 … 20, the middle one among them, and both edges');
  const ph = W => { const k = on3(W), P = offLine(T, k), [p, q] = W.reduce((m, w) => (at2(T, k, w[0]) + at2(T, k, w[1]) < at2(T, k, m[0]) + at2(T, k, m[1]) ? w : m)); return Math.min(at2(T, k, p), at2(T, k, q)); };
  assert.deepEqual(D3.map(ph).map(v => Math.round(v)), [0, 15, 0, 15, 0, 15, 0, 15, 0], 'by turns half a step on, the edges\' too: lane 1 and 2 a checkerboard 4 mm across');
  const all3 = D3.flat(); let least3 = Infinity;
  for (let i = 0; i < all3.length; i++) for (let j = i + 1; j < all3.length; j++) { const [a, b] = all3[i], [e, f] = all3[j]; least3 = Math.min(least3, segD(a, e, f), segD(b, e, f), segD(e, a, b), segD(f, a, b)); }
  assert.ok(least3 > 6 - 1e-6, `1 of 3 too, no two nearer than 6 mm (${least3.toFixed(2)})`);
  D.forEach((W, k) => { assert.ok(W.length > 5 && W.every(([p, q]) => near(p, offLine(T, k)) && near(q, offLine(T, k))), `lane ${k + 1} on its line`); });
  const first = k => { const [p, q] = k % 2 ? D[k].at(-1) : D[k][0]; return Math.min(at2(T, k, p), at2(T, k, q)); };
  assert.ok(first(0) < 0.05 && Math.abs(first(1) - 15) < 0.05 && first(2) < 0.05, 'lane 1 from its start, lane 2 half a step (15 mm) on, lane 3 as lane 1');
  assert.ok(Math.hypot(D[1][0][0][0] - D[0].at(-1)[0][0], D[1][0][0][1] - D[0].at(-1)[0][1]) < 30, 'lane 2 begins where lane 1 ends');
  assert.equal(trackCard({ ...DRAWN, pts: [] }).jars[0].cells.length, 0);
  assert.notEqual(trackRev(DRAWN), trackRev({ ...DRAWN, w: 72 })); assert.notEqual(trackRev(DRAWN), trackRev({ ...DRAWN, every: 1 })); assert.equal(trackRev(DRAWN), trackRev({ ...DRAWN, every: 3 })); assert.equal(trackRev(DRAWN), trackRev(JSON.parse(JSON.stringify(DRAWN))));
  assert.match(trackSvg(c), /^data:image\/svg\+xml/);
  assert.deepEqual(dashesOf([[0, 0], [0, 100]]).map(([p, q]) => [p[1], q[1]]), [[10, 0], [40, 30], [70, 60], [100, 90]], 'up a line: each turned round, down');
  assert.deepEqual(dashesOf([[0, 0], [0, 100]], { phase: 15 }).map(([p, q]) => [+p[1].toFixed(6), +q[1].toFixed(6)]), [[25, 15], [55, 45], [85, 75]], 'half a step on; 5 mm left at the end, too short');
  assert.deepEqual(dashesOf([[0, 0], [0, 100]], { dash: 15, gap: 15 }).map(([p, q]) => [p[1], q[1]]), [[15, 0], [45, 30], [75, 60]], 'F1 · 1\'s 15 / 15 still');
});
test('a drawn track\'s RACING MOVE: the lanes in a snake, one way, no gap; on the machine lines and arcs, one row, no dip', async () => {
  const R = drawnRaceOf(DRAWN), T = trackLines(DRAWN);
  assert.equal(R.lanes, 21); assert.equal(R.pitch, 4);
  for (let i = 1; i < R.pts.length; i++) assert.ok(Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]) < 1.5, `no gap at ${i}`);
  assert.ok(Math.abs(R.mm - (T.lanes.reduce((t, l) => t + l.slice(1).reduce((u, q, i) => u + Math.hypot(q[0] - l[i][0], q[1] - l[i][1]), 0), 0) + 20 * Math.PI * 2)) < 2, 'its lanes and 20 half circles');
  const P = racePiecesOf(R.pts, 400, 400);
  assert.ok(P.length < R.pts.length / 10 && P.some(g => g.t === 'A'), `${P.length} pieces`);
  const { plotRun, DEFAULTS, ELBOW_HOVER } = await import('../src/strokes.js'), { reach } = await import('../src/machine.js');
  const W = reach(), here = { x: (W.x.min + W.x.max) / 2, y: (W.y.min + W.y.max) / 2 };
  const r = plotRun({ ...DEFAULTS, speed: 50, travel: 100, tail: 3, lift: true, ink: false, snake: false, pause: false, press: 0, hover: ELBOW_HOVER, here, rows: 1 }, [{ key: 'RACE', ps: [P.map(g => ({ ...g, tilt: 0, row: 1 }))], why: null }]);
  assert.equal(r.fault, ''); assert.equal(r.dips, 0);
  assert.equal(r.blocks.filter(b => b.kind === 'move' && b.paintMM > 0).length, 1, 'the brush down once');
  assert.ok(Math.abs(r.length - R.mm) < R.mm * 0.01, `${r.length} of ${R.mm}`);
});

// THE STAGES (the owner, 2026-12-02: "split the track somehow, so the paint does not dry … 15–20 seconds"; "at least one lane one way, from the start to the
// finish. And the second option — start, finish, start")
test('the stages: → a lane, ⇄ two; a stage\'s drops its lanes\' own, the way the race goes, then its race; every drop once, every lane once, as the whole race', () => {
  assert.deepEqual([stageOf(1), stageOf(2), stageOf(0), stageOf('2'), stageOf(7), stageOf(undefined)], [1, 2, 1, 2, 1, 1], '→ or ⇄ alone: RACING MOVE the whole race, its own key');
  const T = trackLines(DRAWN), whole = drawnRaceOf(DRAWN), D = dropsOf(T, 3).flat();
  assert.deepEqual(dropLanesOf(T, 3).map(q => q.j % 2 ? q.W.slice().reverse() : q.W), dropsOf(T, 3), 'dropsOf as it was');
  const key = ([p, q]) => `${p[0].toFixed(3)},${p[1].toFixed(3)},${q[0].toFixed(3)},${q[1].toFixed(3)}`;
  for (const per of [1, 2]) {
    const W = stagesOf({ ...DRAWN, every: 3 }, per);
    assert.equal(W.lanes, 21); assert.equal(W.stages.length, Math.ceil(21 / per));
    assert.deepEqual(W.stages.flatMap(s => s.ks), [...Array(21).keys()], 'every lane once, in the race\'s order');
    assert.ok(W.stages.slice(0, -1).every(s => s.ks.length === per), `${per} lane${per > 1 ? 's' : ''} a stage`);
    assert.equal(W.drops, D.length); assert.deepEqual(new Set(W.stages.flatMap(s => s.drops).map(key)), new Set(D.map(key)), 'every drop once');
    for (const s of W.stages) {
      for (let i = 1; i < s.pts.length; i++) assert.ok(Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]) < 1.5, 'one way, no gap');
      const lanes = s.ks.map(k => k % 2 ? T.lanes[k].slice().reverse() : T.lanes[k]);
      assert.ok(Math.hypot(s.pts[0][0] - lanes[0][0][0], s.pts[0][1] - lanes[0][0][1]) < 1e-6 && Math.hypot(s.pts.at(-1)[0] - lanes.at(-1).at(-1)[0], s.pts.at(-1)[1] - lanes.at(-1).at(-1)[1]) < 1e-6, 'from its first lane\'s start to its last lane\'s end, each its own way');
      const mine = new Set(dropLanesOf(T, 3).filter(q => s.ks.includes(q.k)).flatMap(q => q.W).map(key));
      assert.deepEqual(new Set(s.drops.map(key)), mine, 'its drops its own lanes\'');
    }
    const s0 = W.stages.find(s => s.drops.length > 3 && s.ks.some(k => k % 2)), k1 = s0.ks.find(k => k % 2), own = new Set(dropLanesOf(T, 3).find(q => q.k === k1).W.map(key));
    const back = s0.drops.filter(d => own.has(key(d))), start = (k1 % 2 ? T.lanes[k1].at(-1) : T.lanes[k1][0]);
    const dist = d => Math.min(Math.hypot(d[0][0] - start[0], d[0][1] - start[1]), Math.hypot(d[1][0] - start[0], d[1][1] - start[1]));
    assert.ok(back.length > 3 && dist(back[0]) < dist(back.at(-1)), 'a lane run back: its drops laid from where its race starts, too');
    assert.ok(Math.abs(W.mm + (W.stages.length - 1) * 2 * Math.PI - whole.mm) < 2, 'the whole race but the half circles between stages');
  }
  const W1 = stagesOf({ ...DRAWN, every: 3 }, 1), W2 = stagesOf({ ...DRAWN, every: 3 }, 2);
  assert.ok(Math.abs(W2.stages[0].mm - (W1.stages[0].mm + W1.stages[1].mm + 2 * Math.PI)) < 0.5, '⇄: start, finish, a half circle, start');
  assert.equal(stagesOf({ ...DRAWN, pts: [] }, 1), null);
});
