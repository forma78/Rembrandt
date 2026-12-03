// F1 (the owner, 2026-12-01; F1/README.md): racing cars on a racing track. Its library, app/f1/, and the track's RACING MOVE.
//
// A card's `track` { wide, way }: the ribbon's middle line as the car drives, in picture mm (y up), its pieces
//   ['L', x0, y0, x1, y1]          a straight
//   ['A', cx, cy, r, a0, a1]       an arc round (cx, cy), from a0 to a1 degrees, anticlockwise when a1 > a0
// and `wide` the ribbon's width, mm, from dash line to dash line.
//
// RACING MOVE (the owner, 2026-12-01: "and besides, a run for DRAG over the paint without a break, some RACING MOVE"; his trick, c: "Emile
// races over the track, the brush as a car" through the asphalt he laid by hand, acrylic with pouring medium): the brush down from the start
// to the end, never lifted — no dip ("without a dip", his answer: it drags his wet paint alone). A snake of lanes ("a snake by the lanes", his
// answer): LANES lanes across the ribbon, evenly, the outer two on its edges, over the dashes (2026-12-01, the evening, IMG_3862: "shall we
// spread them wider? Yes, so that the brush runs over the blue ones too" — till then 5 mm apart, 5 mm in from either edge); the first along the
// car's left, the way the car drives, the next back, and so on; a lane's end turned into the next's by a half circle a lane apart across, its
// lanes half of that shorter at either end, so the turn stays on the ribbon. Every turn an arc, never a chain of short lines: the firmware queues 16 pieces of path and keeps the
// speed it can brake from by their end (firmware path.h) — 16 one-mm lines would brake it at 50 mm/s. All est.
import { spineOf, offsetRange, cumOf } from './aluplan.js';
import { fitPieces } from './band.js';
import { legOfWay } from './goghplan.js';
import { formatV } from './goghplan.js';
// F1's library: the track the owner draws (TRACK_ID, below); F1 · 1, the stroke test, off it since 2026-12-01's night ("the test can go"), its card kept
export const TRACK_ID = 'f1-track';
export const F1_LIB = [TRACK_ID];
export const RACE = { lanes: 7, margin: 0, speed: 50, min: 10, max: 150 };   // lanes, mm in from the edges, mm/s; on a 40 mm ribbon 6.7 mm apart, the 4 mm nib leaving a ridge of ≈ 2.7 between two (est.)

const rad = d => d * Math.PI / 180, r3 = v => Math.round(v * 1000) / 1000;
const onArc = (g, a) => [g.c[0] + g.r * Math.cos(rad(a)), g.c[1] + g.r * Math.sin(rad(a))];
// a piece: { t: 'L', a: [x, y], b: [x, y] } or { t: 'A', c: [x, y], r, a0, a1 } (degrees)
export const pieceOf = q => q[0] === 'L' ? { t: 'L', a: [q[1], q[2]], b: [q[3], q[4]] } : { t: 'A', c: [q[1], q[2]], r: q[3], a0: q[4], a1: q[5] };
export const endsOf = g => g.t === 'L' ? [g.a, g.b] : [onArc(g, g.a0), onArc(g, g.a1)];
export const lenOf = g => g.t === 'L' ? Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) : g.r * Math.abs(rad(g.a1 - g.a0));
const dirOf = (g, end) => {                                                   // the unit way at the piece's start (end false) or its end
  if (g.t === 'L') { const L = lenOf(g) || 1; return [(g.b[0] - g.a[0]) / L, (g.b[1] - g.a[1]) / L]; }
  const a = rad(end ? g.a1 : g.a0), s = Math.sign(g.a1 - g.a0) || 1;
  return [-Math.sin(a) * s, Math.cos(a) * s];
};
// the piece d mm to its right as it runs (minus: its left): a straight moved across, an arc's radius out or in
export function offsetPiece(g, d) {
  if (g.t === 'L') { const [ux, uy] = dirOf(g); return { t: 'L', a: [g.a[0] + uy * d, g.a[1] - ux * d], b: [g.b[0] + uy * d, g.b[1] - ux * d] }; }
  return { ...g, r: g.r + (g.a1 > g.a0 ? d : -d) };                          // anticlockwise: the centre on its left, its right outward
}
// the piece with `s` mm cut off its start (from true) or its end
function cutPiece(g, s, from) {
  if (g.t === 'L') { const [ux, uy] = dirOf(g); return from ? { ...g, a: [g.a[0] + ux * s, g.a[1] + uy * s] } : { ...g, b: [g.b[0] - ux * s, g.b[1] - uy * s] }; }
  const da = s / g.r * 180 / Math.PI * Math.sign(g.a1 - g.a0);
  return from ? { ...g, a0: g.a0 + da } : { ...g, a1: g.a1 - da };
}
export const reverseOf = P => P.slice().reverse().map(g => g.t === 'L' ? { t: 'L', a: g.b, b: g.a } : { ...g, a0: g.a1, a1: g.a0 });
// a half circle from p to q, bulging the way u points
function uTurn(p, q, u) {
  const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], r = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, a0 = Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI;
  const mid = rad(a0 + 90), ccw = Math.cos(mid) * u[0] + Math.sin(mid) * u[1] > 0;
  return { t: 'A', c, r, a0, a1: a0 + (ccw ? 180 : -180) };
}
// the lanes' offsets from the middle line, mm, left to right as the car drives
export const lanesOf = (wide, o = {}) => {
  const n = Math.max(1, Math.round(o.lanes ?? RACE.lanes)), half = Math.max(0, wide / 2 - (o.margin ?? RACE.margin));
  return Array.from({ length: n }, (_, k) => n > 1 ? r3(-half + 2 * half * k / (n - 1)) : 0);
};
// the RACING MOVE's way: pieces, one after another, every joint smooth
export function raceOf(track, o = {}) {
  const way = (track?.way ?? []).map(pieceOf);
  if (!way.length || !(track.wide > 0)) return null;
  const offsets = lanesOf(track.wide, o), pitch = offsets.length > 1 ? offsets[1] - offsets[0] : 0, cut = pitch / 2, out = [];
  offsets.forEach((d, k) => {
    let L = way.map(g => offsetPiece(g, d));
    if (cut) { L[0] = cutPiece(L[0], cut, true); L[L.length - 1] = cutPiece(L.at(-1), cut, false); }
    if (k % 2) L = reverseOf(L);
    if (out.length) out.push(uTurn(endsOf(out.at(-1))[1], endsOf(L[0])[0], dirOf(out.at(-1), true)));
    out.push(...L);
  });
  return { way: out, lanes: offsets.length, offsets, pitch, mm: out.reduce((t, g) => t + lenOf(g), 0) };
}
// a way as points every `step` mm or so, for the screen
export function ptsOf(P, step = 1) {
  const out = [];
  for (const g of P) {
    if (g.t === 'L') { if (!out.length) out.push(g.a); out.push(g.b); continue; }
    const n = Math.max(2, Math.ceil(lenOf(g) / step));
    for (let i = out.length ? 1 : 0; i <= n; i++) out.push(onArc(g, g.a0 + (g.a1 - g.a0) * i / n));
  }
  return out;
}
// a way as the board takes it: an arc in parts of 90° at most — machinePiece tells an arc's way round by its ends, which a half circle's leaves open
export function partsOf(P) {
  const out = [];
  for (const g of P) {
    if (g.t === 'L') { out.push({ t: 'L', a: g.a, b: g.b }); continue; }
    const n = Math.max(1, Math.ceil(Math.abs(g.a1 - g.a0) / 90 - 1e-9));
    for (let i = 0; i < n; i++) out.push({ t: 'A', a: onArc(g, g.a0 + (g.a1 - g.a0) * i / n), b: onArc(g, g.a0 + (g.a1 - g.a0) * (i + 1) / n), c: g.c, r: g.r });
  }
  return out;
}

// ---------- the track he draws (2026-12-01, the night) ----------
// The owner: "now we need to make a real track, the test can go … I repainted the canvas, now I want to draw the track myself. The buttons stay, 4 mm
// distance, but the brush 5 mm, right? The width I would set myself by a slider. Just a curved line is drawn in the middle, and on its sides passes grow,
// + 4 mm each side. I think it can easily be 80 mm wide." So: his points, `pts` (picture mm, y up), the middle line through them, its corners rounded by
// arcs as round as its legs allow (ALU's spine, aluplan.js spineOf; round 1: a corner takes half of either leg, the first and the last the whole);
// `w`, the width, by its slider; a lane every PITCH mm across it from edge to edge, the outer two on the edges; the drops along every lane (below), every
// one down the picture (the canon of F1 · 1, IMG_3852); RACING MOVE the lanes in a snake, a half circle from one into the next. A corner
// rounder than half the width ("tight") pinches the inner lanes and edge into a point (ALU's offsetRange). The machine's way fitted back into lines and
// arcs (band.js fitPieces), the firmware's queue of 16 pieces kept full. All est.
// The drops (2026-12-01, the late night, F1/IMG_3867: the race ploughing through the edges' drops, the owner: "it comes out wonderfully exactly when it
// crushes the drops. A drop crasher / droplet destroyer. Let us try these drops all over the canvas, in every row … only 15 mm is too often, better a 10 mm
// drop, then an empty run of 20 mm, then a drop again, not 15 + 15 as now"): along every lane, edge to edge, `drop` mm with `gap` mm after each; the next
// lane's half a step (15 mm) on, so no drop lies beside another, 4 mm across (the brush 5 mm, a drop ≈ 6 mm wide on IMG_3867) — a brick's pattern. The
// steps counted along the middle line, so the bricks stay across the track round its turns too (counted along each lane, the outer lanes longer, they
// slid into diagonal bars after the first turn); a lane's drop a chord of `drop` mm along it from there, one nearer than DROP_SEP to a drop already laid
// left out — inside a turn, where the lanes crowd (on a straight the nearest two 6.4 mm apart: 5 along, 4 across). The lanes one way, then back, as RACING
// MOVE runs them
// `every`: the drops on every lane, or on 1 of 2, or 1 of 3, about the middle one, the race's lanes between them (the owner, seeing all 739 on the screen,
// his track of 21:08: "here it is all solid" — and before: "a checkerboard, not solid drops, else we will be laying them for days"); of the three on the
// screen 1 of 3 his ("this one I like": 246 drops, ≈ 28 min, est.), at first since; and the two edges always ("you forgot the outer lines and the inner
// ones. They must be taken too, so that on every pass drops come under the brush": 1 of 3 left them out on 80 mm, its outermost lanes 4 mm in)
export const TRACK = { pitch: 4, drop: 10, gap: 20, w: [16, 112, 8], wide: 80, round: 1, format: '40x40', hex: '#6E6E6E', every: [1, 2, 3], every0: 3 };
const DROP_MIN = 0.8;   // a drop at a lane's end shorter than this share of it left out (est.): 8 of 10 mm, F1 · 1's 12 of 15
const DROP_SEP = 6;    // mm, the least between two drops, so they stay drops where a turn crowds them (est., the brush 5 mm, a drop ≈ 6 mm wide)
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const crs3 = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const meet = ([a, b], [c, d]) => crs3(a, b, c) * crs3(a, b, d) < 0 && crs3(c, d, a) * crs3(c, d, b) < 0;
const dropD = (u, v) => meet(u, v) ? 0 : Math.min(segD(u[0], ...v), segD(u[1], ...v), segD(v[0], ...u), segD(v[1], ...u));
export const trackNew = () => ({ pts: [], w: TRACK.wide, format: TRACK.format, every: TRACK.every0 });
export const trackEvery = v => TRACK.every.includes(+v) ? +v : TRACK.every0;
export const trackW = v => { const [lo, hi, st] = TRACK.w; return Math.min(hi, Math.max(lo, Math.round((+v || TRACK.wide) / st) * st)); };
// the lanes' offsets, mm from the middle line, edge to edge, as near PITCH apart as the width lets (80 mm: 21 lanes, 4 apart)
export const laneOffsets = (w, pitch = TRACK.pitch) => { const n = Math.max(2, Math.round(w / pitch) + 1); return Array.from({ length: n }, (_, k) => r3(-w / 2 + w * k / (n - 1))); };
export const trackSpine = t => (t?.pts?.length ?? 0) >= 2 ? spineOf({ pts: t.pts, w: t.w, round: TRACK.round, rad: 0 }) : null;
const lerp2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
function atOf(P) {
  const cum = cumOf(P);
  return { L: cum.at(-1), at: s => { if (s <= 0) return P[0]; let lo = 0, hi = P.length - 1; if (s >= cum[hi]) return P[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } return lerp2(P[lo], P[hi], (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1)); } };
}
// a drop along a line from s mm on: a straight chord `dash` mm long, or to the line's end, its end e; down the picture → [[top, bottom], e], or null
// when shorter than DROP_MIN of it
function dropAt(at, L, s, dash) {
  const p = at(s); let e = s + dash;
  while (Math.hypot(at(e)[0] - p[0], at(e)[1] - p[1]) < dash - 1e-3 && e < L) e = Math.min(L, e + 0.05);
  const q = at(e);
  return Math.hypot(q[0] - p[0], q[1] - p[1]) >= DROP_MIN * dash - 1e-9 ? [q[1] > p[1] + 1e-9 ? [q, p] : [p, q], e] : null;
}
// drops along a line: `dash` mm chords, `gap` mm along it after each, the first `phase` mm in; every one down the picture
export function dashesOf(P, o = {}) {
  const dash = o.dash ?? TRACK.drop, gap = o.gap ?? TRACK.gap, { L, at } = atOf(P), out = [];
  for (let s = o.phase ?? 0; s + DROP_MIN * dash <= L + 1e-9;) { const r = dropAt(at, L, s, dash); if (r) out.push(r[0]); s = (r ? r[1] : s + dash) + gap; }
  return out;
}
// a lane at offset d as offsetRange draws it, every point with its middle line's s, so a length along the middle line finds its place on the lane
function laneOf(sp, d) {
  const P = [], S = [];
  sp.P.forEach((m, i) => { const q = [m[0] + sp.N[i][0] * d, m[1] + sp.N[i][1] * d]; if (P.length && (q[0] - P.at(-1)[0]) * sp.T[i][0] + (q[1] - P.at(-1)[1]) * sp.T[i][1] <= 0.05) return; P.push(q); S.push(sp.s[i]); });
  const U = cumOf(P), uAt = s => { if (s <= S[0]) return 0; const i = S.findIndex(v => v > s); if (i < 0) return U.at(-1); return U[i - 1] + (U[i] - U[i - 1]) * (s - S[i - 1]) / ((S[i] - S[i - 1]) || 1); };
  return { P, uAt };
}
// the track's lines: its spine, the lanes (each from end to end, PITCH / 2 short at either end for the turns), its two edges
export function trackLines(t) {
  const sp = trackSpine(t);
  if (!sp) return null;
  const offs = laneOffsets(t.w), pitch = offs[1] - offs[0], cut = Math.min(pitch / 2, sp.L / 4);
  return { sp, offs, pitch, tight: sp.tight, mid: sp.P, lanes: offs.map(d => offsetRange(sp, cut, sp.L - cut, d)), edges: [offsetRange(sp, 0, sp.L, -t.w / 2), offsetRange(sp, 0, sp.L, t.w / 2)] };
}
// the lanes `ks` of a track's lines in a snake: every lane its own way in the whole race (the even ones from the start, the odd ones back), a half circle from one
// lane's end into the next's start, bulging the way it ran → points
function snakePts(lanes, ks) {
  const pts = [];
  for (const k of ks) {
    const l = lanes[k], L = k % 2 ? l.slice().reverse() : l;
    if (pts.length && L.length) {
      const e = pts.at(-1), b = pts.at(-2) ?? e, s = L[0], u = [e[0] - b[0], e[1] - b[1]], ul = Math.hypot(...u) || 1;
      const c = lerp2(e, s, 0.5), r = Math.hypot(s[0] - e[0], s[1] - e[1]) / 2, a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
      const ccw = Math.cos(a0 + Math.PI / 2) * u[0] / ul + Math.sin(a0 + Math.PI / 2) * u[1] / ul > 0, n = Math.max(4, Math.ceil(Math.PI * r / 0.5));
      for (let i = 1; i < n; i++) { const a = a0 + (ccw ? 1 : -1) * Math.PI * i / n; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
    }
    for (const q of L) if (!pts.length || Math.hypot(q[0] - pts.at(-1)[0], q[1] - pts.at(-1)[1]) > 1e-6) pts.push(q);
  }
  return pts;
}
// RACING MOVE on it: the lanes in a snake, edge to edge, a half circle from one lane's end into the next's start, bulging the way it ran
export function drawnRaceOf(t) {
  const T = trackLines(t);
  if (!T) return null;
  const pts = snakePts(T.lanes, T.lanes.map((_, k) => k));
  return { pts, lanes: T.lanes.length, pitch: T.pitch, tight: T.tight, mm: cumOf(pts).at(-1) };
}
// ---------- THE STAGES (2026-12-02) ----------
// The owner, 2026-12-02, the night, of his track 40 mm wide, the drops 1 of 2 laid in 24 min and the race after them: "we need to split the track somehow, so the
// paint does not dry … I do not make such long films on Instagram … 15–20 seconds is enough for me"; of a stage a lane, a lap of the whole track (≈ 1 m, ≈ 21 s
// at 50 mm/s): "fine, only let there be a choice: at least one lane one way, from the start to the finish. And the second option — start, finish, start".
// A stage: `per` lanes of the race in turn (1: start → finish; 2: start → finish → start, the half circle between them), its drops first — every drop of its lanes,
// a dip a drop, along them the way the race will go, so each waits about as long — then at once its race over them, no dip; then the next stage. The whole race's
// lanes, their ways and its half circles as RACING MOVE's; between two stages none: the next one lands at its first lane's start, a lane across. All est.
export const STAGE = { per: [1, 2], per0: 1 };   // lanes a stage, → or ⇄: RACE IN STAGES's own key; RACING MOVE the whole snake, no dip, as ever
export const stageOf = v => STAGE.per.includes(+v) ? +v : STAGE.per0;
// → { stages: [{ ks: the lanes, drops: [[top, bottom], …] in the order laid, pts: the race's way, mm }], lanes, pitch, tight, drops, mm }, or null
export function stagesOf(t, per = STAGE.per0) {
  const T = trackLines(t);
  if (!T) return null;
  const n = T.lanes.length, by = new Map(dropLanesOf(T, trackEvery(t.every)).map(q => [q.k, q.W])), step = Math.max(1, stageOf(per) || n), stages = [];
  for (let k0 = 0; k0 < n; k0 += step) {
    const ks = Array.from({ length: Math.min(step, n - k0) }, (_, i) => k0 + i);
    const drops = ks.flatMap(k => { const W = by.get(k) ?? []; return k % 2 ? W.slice().reverse() : W; });
    const pts = snakePts(T.lanes, ks);
    stages.push({ ks, drops, pts, mm: cumOf(pts).at(-1) });
  }
  return { stages, lanes: n, pitch: T.pitch, tight: T.tight, drops: stages.reduce((a, s) => a + s.drops.length, 0), mm: stages.reduce((a, s) => a + s.mm, 0) };
}
// the race's way as the board takes it, lines and arcs, from the picture's mm (y up) on a canvas cw × ch
export const racePiecesOf = (pts, cw, ch) => fitPieces(pts.map(([x, y]) => [x - cw / 2, ch / 2 - y]));
// a small hash of the track, so a plan made of it is made again when it changes
export const trackRev = t => { let h = 2166136261; for (const c of JSON.stringify([t.pts, t.w, t.format, trackEvery(t.every)])) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
// the drops of every lane (or 1 of `every`, the middle one among them, and both edges), the steps along the middle line, every second of them half a step on; lane
// by lane, every second one back, so the brush goes on from where it ended → [[drop, …] a lane with drops, …]
export const dropsOf = (T, every = 1) => dropLanesOf(T, every).map(({ j, W }) => j % 2 ? W.slice().reverse() : W);
// the same, lane by lane, every lane's from the track's start → [{ k: the lane, j: its place among the lanes with drops, W: its drops }]
export function dropLanesOf(T, every = 1) {
  const step = TRACK.drop + TRACK.gap, laid = [], n = T.offs.length, mid = (n - 1) / 2, on = T.offs.map((d, k) => k === 0 || k === n - 1 || Math.abs(k - mid) % every === 0).map((v, k, A) => v ? A.slice(0, k).filter(Boolean).length : -1);
  return T.offs.flatMap((d, k) => {
    const j = on[k]; if (j < 0) return [];
    const ln = laneOf(T.sp, d), { L, at } = atOf(ln.P), W = [];
    for (let s = j % 2 ? step / 2 : 0; s < T.sp.L - 1e-9; s += step) {
      const u = ln.uAt(s); if (u + DROP_MIN * TRACK.drop > L + 1e-9) continue;
      const r = dropAt(at, L, u, TRACK.drop); if (!r) continue;
      const w = r[0], x0 = Math.min(w[0][0], w[1][0]) - DROP_SEP, x1 = Math.max(w[0][0], w[1][0]) + DROP_SEP, y0 = w[1][1] - DROP_SEP, y1 = w[0][1] + DROP_SEP;
      if (laid.some(v => Math.max(v[0][0], v[1][0]) >= x0 && Math.min(v[0][0], v[1][0]) <= x1 && v[0][1] >= y0 && v[1][1] <= y1 && dropD(w, v) < DROP_SEP - 1e-6)) continue;
      W.push(w); laid.push(w);
    }
    return [{ k, j, W }];
  });
}
// the card GOGH's page runs, of the track: its drops a jar's cells, as F1 · 1's dashes, its dab the nib's (RUN 16, the owner's), on screen 5.3 wide, the 5 mm brush
export function trackCard(t, o = {}) {
  const f = formatV(t.format), T = trackLines(t), ways = T ? dropsOf(T, trackEvery(t.every)).flat() : [], ev = trackEvery(t.every);
  const cells = ways.map(([p, q], i) => ({ n: i + 1, legs: [legOfWay(p, q)] }));
  const all = T ? [...T.edges[0], ...T.edges[1]] : [], xs = all.map(q => q[0]), ys = all.map(q => q[1]);
  const box = all.length ? [Math.max(0, Math.floor(Math.min(...xs) - 3)), Math.max(0, Math.floor(Math.min(...ys) - 3)), Math.min(f.w, Math.ceil(Math.max(...xs) + 3)), Math.min(f.h, Math.ceil(Math.max(...ys) + 3))] : [0, 0, f.w, f.h];
  return { id: TRACK_ID, rev: trackRev(t), title: 'F1 · the track', sub: T ? `${f.w / 10} × ${f.h / 10}, the track ${t.w} mm wide, ${Math.round(T.sp.L)} mm along its middle; ${T.lanes.length} lanes ${r3(T.pitch)} mm apart; ${ways.length} drops ${TRACK.drop} / ${TRACK.gap} along ${ev === 1 ? 'every lane' : `1 lane of ${ev} and both edges`}, all down the picture${T.tight ? `; ${T.tight} corner${T.tight > 1 ? 's' : ''} tighter than half the width` : ''} (est.)` : `${f.w / 10} × ${f.h / 10}: no track yet — P draws its middle line`,
    w: f.w, h: f.h, pitch: 4, columns: f.w / 4, kind: 'dabs', dab: { aim: 12, min: 6, max: 15, brush: 4, seed: 7.5, seedJ3: 2 }, nib: true, preset: { run: 2 }, box,
    image: o.image ?? '', look: { gap: 0.2, wide: 5.3 }, track: { pts: t.pts, w: t.w, every: ev }, jars: [{ id: 'f1', name: 'Colour 1', code: '', hex: TRACK.hex, coats: 1, cells }] };
}
// its picture for the library: the asphalt, the dashes; an svg as a data url
export function trackSvg(card) {
  const W = card.w, H = card.h, k = 240 / Math.max(W, H), T = trackLines(card.track), X = x => (x * k).toFixed(1), Y = y => ((H - y) * k).toFixed(1);
  const path = P => P.map((q, i) => `${i ? 'L' : 'M'}${X(q[0])} ${Y(q[1])}`).join('');
  const legs = card.jars[0].cells.map(c => legOfWayBack(c.legs[0])).map(([p, q]) => `<path d="M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(W * k).toFixed(0)}" height="${(H * k).toFixed(0)}"><rect width="100%" height="100%" fill="#FBFAF7"/>${T ? `<path d="${path(T.mid)}" fill="none" stroke="#AEACA8" stroke-width="${(card.track.w * k).toFixed(1)}" stroke-linejoin="round"/>` : ''}<g stroke="#6E6E6E" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round">${legs}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
// a turned leg's way back: [x, a, b, ang] → its two ends, top first (goghplan.js's legOfWay undone)
export function legOfWayBack(l) {
  const [x, a, b, ang = 0] = l, c = (a + b) / 2, h = (a - b) / 2, t = ang * Math.PI / 180, ux = Math.sin(t), uy = -Math.cos(t);
  return [[x - ux * h, c - uy * h], [x + ux * h, c + uy * h]];
}
