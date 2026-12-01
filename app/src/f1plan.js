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
// answer): the ribbon's width less MARGIN at either edge, a lane every PITCH mm across it, the first along the car's left, the way the car
// drives, the next back, and so on; a lane's end turned into the next's by a half circle PITCH across, its lanes PITCH / 2 shorter at either
// end, so the turn stays on the asphalt. Every turn an arc, never a chain of short lines: the firmware queues 16 pieces of path and keeps the
// speed it can brake from by their end (firmware path.h) — 16 one-mm lines would brake it at 50 mm/s. All est.
export const F1_LIB = ['f1-stroke-40'];
export const RACE = { pitch: 5, margin: 5, speed: 50, min: 10, max: 150 };   // mm, mm, mm/s; the 4 mm nib leaves a 1 mm ridge between two lanes (est.)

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
export const lanesOf = (wide, o = {}) => {
  const pitch = o.pitch ?? RACE.pitch, half = wide / 2 - (o.margin ?? RACE.margin), n = Math.max(1, Math.floor(2 * half / pitch + 1e-9) + 1);
  return Array.from({ length: n }, (_, k) => r3(-(n - 1) * pitch / 2 + k * pitch));
};
// the RACING MOVE's way: pieces, one after another, every joint smooth
export function raceOf(track, o = {}) {
  const way = (track?.way ?? []).map(pieceOf), pitch = o.pitch ?? RACE.pitch;
  if (!way.length || !(track.wide > 0)) return null;
  const offsets = lanesOf(track.wide, o), cut = offsets.length > 1 ? pitch / 2 : 0, out = [];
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
