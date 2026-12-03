// FORM-G's plan: a finished picture's cells into OPM-N's DRAG SNAKE (the owner, 2026-11-06: "a library of ready paintings"; "the colour we already
// developed, we can take it from OPM-N"; the brush fixed at 5 mm). A picture, app/formg/<id>.json, made by FORM-G/generator, no photo on the page:
//   { id, title, sub, w, h, pitch, image, columns, box: [x0, y0, x1, y1], jars: [{ id, name, code, hex, coats, cells: [{ n, legs: [[x, from y, to y]], air?, cuts? }] }] }
// mm from the canvas's bottom left corner, x right, y up, every leg along y — the machine's X, the only way this brush paints (README, "How to lay a module").
//
// A jar a colour; a cell a run of its legs that follow one another. Every cell as LAB's + idle 6.0: its snake, then at once its idle run, no dip (the owner: "the two passes
// come anyway; I would not divide it into a first pass, then a second"). idleplan.js's rows and strokes.js's plotRun, the very commands of OPM-N: only the cells differ.
//
// The dial's legs (air, cuts): a leg alone, the brush down from the top, a dip at every cut, so the columns' dips lie in rows across the dial: the watch's bands (est., untested).
//
// Two layers (the owner, 2026-11-06: "we make the order of the paints such that somewhere on the second day of work the first layer dries and one can go a second time over it"; "those paints
// that go as the second layer, let them go second in the list"): one list, the run's: every jar once, light to dark, then those that need it, `coats: 2`, in the same order, over the dry first
// layer. A jar there is a line of the list like any other, Start from reaches it on another day. The second time its cell the other way round, so that its dips and its bulbs do not fall on the first's (est.).
//
// OPM-G (the owner, 2026-11-07: "start with g-wagon.JPG, on a 60 x 60 canvas, with the new data of LAB / real 2"): FORM-G's page with its own library, app/opmg/, and its run by
// the canon of a long leg (canon.js, README "How a long leg is laid"): a dip's run lands inside its first leg and goes back to its start; short end legs off a cell on their own;
// legs under 30 mm after a longer one, to 79 mm of plan. FORM-G's own run as it was. Both by the dose since 2026-11-09 (canon.js, real 3's): every run on a dip of its own.
import { IDLE, idleLine, idleRowsOf, idleRunsOf, runsOfCell } from './idleplan.js';
import { CANON, startOnLong, ridersOnLong, landInside, dosed, ELBOW_J3, elbowEndsOf } from './canon.js';

export const FORMG_LIB = ['porsche-targa', 'porsche-headlight-v2', 'porsche-headlight', 'porsche-race-k', 'porsche-red-k', 'porsche-red-v3', 'porsche-red-v4', 'porsche-white', 'watch'];   // the library: a name here, its json and jpg in app/formg/; the red classic 911 and the white in its form since 2026-11-08; the red racing 911's face on 60 × 60 in the green's place since 2026-11-10 (the owner: "we make the face right now, in place of the green"; porsche.json stays, the tests' and LAB's); each 911's v.2 alone since 2026-11-11 (the owner: "remove the cards Porsche GT, red — leave only v.2 in THE LIBRARY; the same with the classic's v.2"): their v.1, porsche-race.json and porsche-red.json, stay on the disk, the tests' and v.2's names'; the classic's v.3 after its v.2 since 2026-11-11, v.2's jars halved (the owner: "13 hours and 62 jar changes are physically hard for me … if it does not work, we can always go back to v.2"); its v.4 after it since 2026-11-13, v.3 to the leg and a shadow beside it in Black, the last line, over the old lines on his 70 × 100 (FORM-G/generator/redcarv4.py); the classic red 911's headlight on 60 × 80 first since 2026-11-16, GEN-F's first approved sketch made final (FORM-G/generator/headlight.py); the red Targa from above on 70 × 100 first since the same day, GEN-F's sketch made final by genfpic.py, 853 mm, pressed (PRESS_OK); the headlight's v.2 before its v.1, true to its sketch (genfpic.py; the owner: "Oh, let's! Only v.2")
export const OPMG_LIB = ['gwagon'];
// the pictures whose lowest legs' lift-outs may be pressed against the bottom wall, so many mm at most (formg.js, pressOk): the red classic at the owner's place
// for the 70 × 100, bottom edge −68 (2026-11-10: "Yes"), its v.2 … v.4 the same outline; the Targa, 853 mm long, GEN-F's (the owner, 2026-11-16, asked to make
// it 843 as the classic or press it: "keep 853 mm — it goes fine for us, there is 1 cm more in reserve"), its canvas's bottom edge −63 at most, ≈ 11.7 pressed
export const PRESS_OK = { 'porsche-red': 8, 'porsche-red-k': 8, 'porsche-red-v3': 8, 'porsche-red-v4': 8, 'porsche-targa': 12 };                  // OPM-G's: its json and jpg in app/opmg/
export const FORMG = { tip: IDLE.tip, over: IDLE.over, every: IDLE.every, lap: IDLE.lap, minLeg: 3, firstDip: 30, idle: 'back' };   // LAB's, est.; minLeg as idleplan.js's; firstDip: a dial's leg longer than this starts on a dip of its own (est.); idle: FORM-G's 'back' since 2026-11-17, noon, the second run back over the cell's legs (backLine), none that morning, 'legs' its idle run on its legs as 2026-11-16's (idleLegsOf)
// ---------- Drops first, then the snake: FORM-G's one way (README's canon, 2026-11-17) ----------
// The owner, 2026-11-17, of Mickey's beige (FORM-G/DROPS-FIRST.md, its photos): "we need the snake, not through the air … when the brush leaves the canvas a person
// blinks, the brain restarts and he scrolls to another reel"; "as in HOLO — first all the drops on the grooves of one colour, the brush does not drag them at first.
// The second round — the brush goes once in a snake over the whole zone of the fill. This is the one truth for FORM-G"; "not all colours go in zones. There are
// those that go in strokes: 1. the flat fills (in Mickey Colour 3, 4, 9) — drops first, then at once the run in a snake; 2. strokes (Colour 5, 6, 7, 8, 10) —
// painted at once, there is nowhere to come back to". Asked, the same morning: Mickey's Colour 1 (the face) and 15 (the black, ears and body) zones, 2, 11 … 14
// strokes; a drop at the start of its leg's way, the snake's legs taking turns down and up, so its drops top and bottom in turn (HOLO's lesson of 2026-11-15, one
// end starved); a leg over 80 mm "a dip again", so a drop every 80 mm of it at most, the snake through them all without a stop; the strokes no idle run.
// A jar's fill: its json's `fill`, 'zone' or 'strokes', else by its cells — a zone when `share` of its line lies in cells `wide` legs across or more and its legs
// are `mean` mm long on average; Mickey's split so (est.)
export const FILL = { wide: 3, share: 0.4, mean: 30 };
// a drop: HOLO's dab, a mark of `mark` mm along its leg, the way the snake will go, on a dip of its own; one every `every` mm of a leg at most (est.).
// 35 since 2026-11-17, noon (the owner, of Mickey's yellow on 60 × 60 measured by a ruler, FORM-G/photos/2026-11-17/IMG_3145.jpg, IMG_3146.jpg, his red crosses
// in the bald middle of 75 mm legs: "not enough drops, not enough paint, the canvas stays empty"; "I would put a drop every 35 mm (now probably 80 mm, a lot!)")
export const DROPS = { every: 35, mark: 8 };
export function fillOf(jar, o = FILL) {
  if (jar.fill === 'zone' || jar.fill === 'strokes') return jar.fill;
  const legs = jar.cells.filter(c => !c.under && !c.air).flatMap(c => c.legs.map(l => ({ L: Math.abs(l[2] - l[1]), wide: c.legs.length >= o.wide })));
  const all = legs.reduce((t, q) => t + q.L, 0), wide = legs.filter(q => q.wide).reduce((t, q) => t + q.L, 0);
  return legs.length && all && wide / all >= o.share && all / legs.length >= o.mean ? 'zone' : 'strokes';
}
// a leg's drops, [[x, a], [x, b]] its way: n = its length / `every` rounded up, evenly from its start, each a mark of `mark` mm along it (the leg's own length at most)
export function dropsOn(leg, every = DROPS.every, mark = DROPS.mark) {
  const [[x, a], [, b]] = leg, d = b >= a ? 1 : -1, L = Math.abs(b - a), n = Math.max(1, Math.ceil(L / every - 1e-9)), m = Math.min(mark, L), r = v => Math.round(v * 1000) / 1000;
  return Array.from({ length: n }, (_, k) => { const s = Math.min(k * L / n, L - m); return [[x, r(a + d * s)], [x, r(a + d * (s + m))]]; });
}
export const passOf = pitch => pitch * IDLE.pass / IDLE.step;   // the idle run's legs apart: LAB's 4.38 to its 5.83, on this grid (est.)
// The snake's turns square (the owner, 2026-11-17, FORM-G/Screenshot 2026-11-17 at 11.00.36 AM.png, ⊓ ⊓ drawn in red, and the machine camera's film of 10.56 AM:
// "the brush's diagonal skew: it moves over to the second row on the move, not having passed the first track fully … the brush is flat, so it is exceptionally
// important to pass the track fully and only then go over to the next"). Two legs side by side end where the cell's edge cuts them, seldom level; straight from one
// leg's end to the next one's start, the flat brush crossed on the slant. Now every leg to its very end, then straight across, along the machine's Y, at the level
// both legs reach: when the next is shorter there, back along this leg to its end's level first; when it is longer, on along it to its own start, then back up it.
// The cell's own legs alone, so no paint off them. Legs that do not overlap at all (a few in a picture, est.) as before, straight to the next one's start.
export function squareSnake(legs) {
  const out = [], add = p => { const q = out.at(-1); if (!q || Math.abs(q[0] - p[0]) > 1e-6 || Math.abs(q[1] - p[1]) > 1e-6) out.push(p); };
  legs.forEach(([a, b], i) => {
    add(a); add(b);
    const n = legs[i + 1];
    if (!n) return;
    const [na, nb] = n, lo = Math.max(Math.min(a[1], b[1]), Math.min(na[1], nb[1])), hi = Math.min(Math.max(a[1], b[1]), Math.max(na[1], nb[1]));
    if (lo > hi + 1e-6) return;
    const y = Math.min(hi, Math.max(lo, b[1] >= a[1] ? Math.min(b[1], na[1]) : Math.max(b[1], na[1])));
    add([b[0], y]); add([na[0], y]);
  });
  return out;
}
// The second run, no dip, back (the owner, 2026-11-17, noon, of a stroke's giant drop and its one run dry, FORM-G/photos/2026-11-17/IMG_3147.jpg, IMG_3148.jpg:
// "let us bring back the second run, so that it drives the clots apart. As it is now it cannot stay"): the cell's own legs again, the last first and each the other
// way, `over` mm past both ends to catch a bulb from behind, 0 at its very end (LAB's + idle 6.0), its turns square. Back from where the snake ended, so the brush
// goes on with no flight to the cell's start (README, "DRAG Snake before DRAG Air").
export function backLine(legs, over) {
  const n = legs.length;
  return squareSnake(legs.slice().reverse().map(([a, b], i) => { const d = b[1] >= a[1] ? 1 : -1; return [[b[0], b[1] + d * over], [a[0], a[1] - d * (i === n - 1 ? 0 : over)]]; }));
}

const lengthOf = pts => pts.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
// the run's list: every jar, then the jars of the second layer again
// A jar `late` (the canon, README "The orange, Jar 6, first in Layer 2"; the owner, 2026-11-11: "Jar 6, the orange, is sensitive to the grey next to it … I propose to take the
// orange to the very start of Layer 2"): out of the first layer, the first of the second, on the dry first layer — its own coat, `coat` 1, its cells as the first layer's run them
// A jar `last` (the red classic's v.4, its shadow; the owner, 2026-11-13: "just draw me the shadow, about 10 cm to the side"): after every other line, its second coat
// at once after its first, so Start from its first line runs it alone on a picture already painted
// A jar `under` (GEN-F's motion blur, its layer under the picture; the owner, 2026-11-16, sending mickey 2 with blur 110 · 90 % to FORM-G): before all of them,
// light to dark, one coat, layer 0; then, on the dry layer under, the picture as before. GOGH's background too (`ground`, its wide brush, 2026-11-25)
export const seqOf = pic => {
  // a jar's second coat its picture's cells alone, not the motion blur's stripes laid with it (`under` cells, genfpic.py, 2026-11-16): those one coat
  const two = js => js.filter(j => j.coats === 2).map(j => ({ ...j, id: `${j.id}:2`, jar: j.id, name: `${j.name} · layer 2`, layer: 2, coat: 2, cells: j.cells.filter(c => !c.under) })).filter(j => j.cells.length);
  const lum = h => 0.2126 * parseInt(h.slice(1, 3), 16) + 0.7152 * parseInt(h.slice(3, 5), 16) + 0.0722 * parseInt(h.slice(5, 7), 16);
  // POST's stamp (postplan.js) in its own order, the grey first — its contour the first thing on the canvas (the owner, 2026-12-03) — then its three creams
  const under = [...pic.jars.filter(j => j.under && !j.ground), ...pic.jars.filter(j => j.postage), ...pic.jars.filter(j => j.ground && !j.postage).sort((p, q) => lum(q.hex) - lum(p.hex))], main = pic.jars.filter(j => !j.under);
  const first = main.filter(j => !j.last), now = first.filter(j => !j.late), late = first.filter(j => j.late), last = main.filter(j => j.last);
  return [...under.map(j => ({ ...j, name: `${j.name} · ${j.postage ? 'stamp' : j.ground ? 'background' : 'under'}`, layer: 0, coat: 1 })), ...now.map(j => ({ ...j, layer: 1, coat: 1 })), ...late.map(j => ({ ...j, layer: 2, coat: 1 })), ...two(first), ...last.flatMap(j => [{ ...j, layer: 2, coat: 1 }, ...two([j])])];
};
// ---------- THE JARS: a picture's colours in the owner's own numbered jars (2026-11-17) ----------
// The owner, 2026-11-17: "I am adding colours little by little. Into the palette: Colour 1 = Jar 49 (yes, the new one, white-yellow now), Colour 3 = Jar 51,
// Colour 4 = Jar 52, Colour 10 to be replaced by the graphite grey Jar 28. Generally the palette THE JARS must be modifiable: Colour 5, for instance, I do not want
// to start a jar for, Jar 3 or Jar 8 can go there. But I need an option with a button 🔄 — replace (a double click is taken)." His jars are COLORS' (the owner:
// "they are here: colors.html"): the numbers of the red classic's plans, every version the same paint under the same number (README, "Jar numbers are physical"),
// and the jars mixed after it, `mine` in app/formg/jars.json, the page's 🔄. A swap: a picture's colour, its jar id, painted by one of them — its name and hex
// that jar's, its place in the list, its cells, its fill and coats its own. The picture's json is never touched: { swaps: { pic: { jarId: { name, hex } } }, mine: { name: hex } }.
// A jar already in the list never takes the colour's cells: two colours to one jar, two lines, each at its own place (the canon, README "A colour swapped keeps its own
// line"; the owner, 2026-11-18, the Targa painted to line 9, C11 → Jar 7 merged into line 5, C6's, painted already: "the 10th colour must simply be Jar 7 again,
// without merging with the colours already worked"). Till then (2026-11-17) the two were one line at the first one's place.
export const JAR_NAME = /^(Jar \d+|Black)$/;
export const CLASSIC = ['porsche-red', 'porsche-red-k', 'porsche-red-v3', 'porsche-red-v4', 'porsche-headlight'];
const jarNo = name => name === 'Black' ? 1e9 : +name.slice(4);
// the owner's jars, { name, hex, mine } by number, Black last: the classic's first (their numbers), then the ones he mixed since
export function myJarsOf(plans, mine = {}) {
  const by = new Map();
  for (const p of plans) for (const j of p?.jars ?? []) if (JAR_NAME.test(j.name) && !by.has(j.name)) by.set(j.name, { name: j.name, hex: j.hex.toUpperCase(), mine: false });
  for (const [name, hex] of Object.entries(mine)) if (JAR_NAME.test(name) && /^#[0-9A-Fa-f]{6}$/.test(hex) && !by.has(name)) by.set(name, { name, hex: hex.toUpperCase(), mine: true });
  return [...by.values()].sort((a, b) => jarNo(a.name) - jarNo(b.name));
}
// a picture with its swaps; `jarsKey` the swaps', so the page's plans and runs are its own
export function withJars(pic, swaps = {}) {
  const key = Object.keys(swaps).length ? JSON.stringify(swaps) : '';
  if (!key) return pic;
  return { ...pic, jars: pic.jars.map(j => { const q = swaps[j.id] ?? swaps[j.of]; return q ? { ...j, name: q.name, hex: q.hex, was: { name: j.name, hex: j.hex } } : j; }), jarsKey: key };   // `of`: a GEN-V picture's Layer 2 line, its jar's swap its own (2026-11-25)
}

// POINTS (the owner, 2026-11-16, `FORM-G/mickey-1.png`, green crosses at the figure's outermost points: "this is Jar 0, the white … so I do not soil the canvas.
// It is like TEST, only not the corners but the outermost points … not a whole contour, just a few outermost points, so I can check with a ruler"): the
// corners of a band stretched round the picture — the convex hull of its legs' ends, the brush's own path, the layer under left out — every corner whose
// dropping moves the band less than `tol` mm dropped, so the few that hold it remain; clockwise from the top. → [[x, y]] mm on the canvas, x across, y up
export const POINTS = { tol: 12 };   // est.
export function pointsOf(pic, tol = POINTS.tol) {
  const P = [];
  for (const j of pic.jars) if (!j.under) for (const c of j.cells) for (const [x, a, b] of c.legs) P.push([x, a], [x, b]);
  const pts = [...new Map(P.map(p => [p.join(','), p])).values()].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lower = [], upper = [];
  for (const p of pts) { while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop(); lower.push(p); }
  for (const p of pts.slice().reverse()) { while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop(); upper.push(p); }
  const H = [...lower.slice(0, -1), ...upper.slice(0, -1)], off = (p, a, b) => Math.abs(cross(a, b, p)) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
  while (H.length > 3) {
    let k = -1, best = Infinity;
    H.forEach((p, i) => { const d = off(p, H[(i - 1 + H.length) % H.length], H[(i + 1) % H.length]); if (d < best) { best = d; k = i; } });
    if (best >= tol) break;
    H.splice(k, 1);
  }
  const cx = H.reduce((a, p) => a + p[0], 0) / H.length, cy = H.reduce((a, p) => a + p[1], 0) / H.length, ang = p => (Math.atan2(p[0] - cx, p[1] - cy) + 2 * Math.PI) % (2 * Math.PI);
  return H.sort((p, q) => ang(p) - ang(q));   // from the top, clockwise
}
// a leg's points: half the tip in from both ends of its span, as idleCellOf; too short for that, the shortest it can land on, in the middle of its span
function legOf(x, a, b, tip) {
  const d = b >= a ? 1 : -1, L = Math.abs(b - a), m = FORMG.minLeg;
  if (L < m) { const c = (a + b) / 2; return [[x, c - d * m / 2], [x, c + d * m / 2]]; }
  const t = Math.min(tip / 2, (L - m) / 2);
  return [[x, a + d * t], [x, b - d * t]];
}
// the idle run's legs. `on` (FORM-G's, FORMG.idle, since 2026-11-16, the evening): the paint legs themselves — n legs, n tracks, each on its own leg, its way and
// its length, idleLine's +over at its ends (the owner, of Mickey's first jar on canvas, FORM-G/Screenshot 2026-11-16 at 7.34.43 PM.png, a diagonal run marked in
// green: "I think we must cancel n+1 for FORM-G; something silly comes out when there are 6 drops and 7 runs. It must go back: 6 drops, so 6 runs"). The n + 1
// of the same afternoon gone (a picture's `idle: 'n+1'`, read no more). Otherwise idleCellOf's, LAB's and OPM-G's: evenly over the cell's width, the pass apart,
// each as long as the column it lies nearest, back and forth.
export function idleLegsOf(legs, pass, on = false) {
  if (on || legs.length < 2) return legs;
  const xa = legs[0][0][0], xb = legs.at(-1)[0][0], gaps = Math.max(1, Math.round(Math.abs(xb - xa) / pass)), up = legs[0][1][1] >= legs[0][0][1], out = [];
  for (let j = 0; j <= gaps; j++) {
    const x = xa + (xb - xa) * j / gaps, near = legs.reduce((p, q) => Math.abs(q[0][0] - x) < Math.abs(p[0][0] - x) ? q : p), lo = Math.min(near[0][1], near[1][1]), hi = Math.max(near[0][1], near[1][1]);
    out.push((j % 2 === 0) === up ? [[x, lo], [x, hi]] : [[x, hi], [x, lo]]);
  }
  return out;
}
// a dial's leg in its runs: to every cut, a dip there and on from the lap back (README, "the brush lands and lifts on the move"), the last with its lift beyond
export function airRuns(leg, cuts, lap, firstDip = FORMG.firstDip) {
  const x = leg[0][0], a = leg[0][1], b = leg[1][1], d = b >= a ? 1 : -1, on = cuts.filter(c => (c - a) * d > 0 && (b - c) * d > 0).sort((p, q) => (p - q) * d), out = [];
  let from = a;
  on.forEach((c, i) => { out.push({ pts: [[x, from], [x, c]], dip: i > 0 || Math.abs(c - a) > firstDip, beyond: false }); from = (c - a) * d > lap ? c - d * lap : a; });
  out.push({ pts: [[x, from], [x, b]], dip: on.length > 0 || Math.abs(b - a) > firstDip, beyond: true });
  return out;
}
// a cell as idleplan.js's byCell has them; the second layer's its legs from the last to the first, each the other way
export function cellOf(c, pic, n, o = {}, layer = 1) {
  const tip = o.tip ?? FORMG.tip, over = o.over ?? FORMG.over, lap = o.lap ?? FORMG.lap;
  const legs = (layer === 2 ? c.legs.slice().reverse().map(([x, a, b]) => [x, b, a]) : c.legs).map(([x, a, b]) => legOf(x, a, b, tip));
  const back = o.idle === 'back', line = o.idle === 'none' ? [] : back ? backLine(legs, over) : idleLine(idleLegsOf(legs, passOf(pic.pitch), o.idle === 'legs'), over, 0), xs = legs.map(l => l[0][0]);
  const first = lengthOf(back ? squareSnake(legs) : legs.flat());
  return { num: n, k: legs.length, W: Math.max(...xs) - Math.min(...xs), C: first / legs.length, legs, line, over, end: 0, mm: first + lengthOf(line), ...(c.air ? { runs: airRuns(legs[0], c.cuts, lap) } : {}) };
}
// a jar's cells by the canon (OPM-G): the second layer's every cell the other way round first, then a short end leg it cannot start on off on its own; every cell cut for its
// dips by `every`, on from `lap` back; the short ones after the long ones with room for them. Numbered in the run's order, as BACK ONE CELL and the LCD count them.
export function canonCellsOf(pic, jar, o = {}, layer = 1) {
  const every = o.every ?? FORMG.every, lap = o.lap ?? FORMG.lap, ride = o.ride ?? CANON.ride;
  const raw = layer === 2 ? jar.cells.map(c => c.air ? c : { ...c, legs: c.legs.slice().reverse().map(([x, a, b]) => [x, b, a]) }) : jar.cells;
  const cells = raw.flatMap(c => c.air ? [c] : startOnLong(c)).map((c, i) => cellOf(c, pic, i + 1, o));
  const cut = cells.map(c => c.runs ? c : { ...c, runs: idleRunsOf([{ byCell: [c] }], every, lap, o.slack).filter(r => !r.idle).map((r, j) => ({ pts: r.pts, dip: j > 0, beyond: r.beyond })) });
  return ridersOnLong(cut, ride).map((c, i) => ({ ...c, num: i + 1 }));
}
// ---------- A zone's cells that touch, one area (the owner, 2026-11-17, the evening) ----------
// The owner, of the Targa's Colour 6 (≈ Jar 7, a zone, 4.6 m) on canvas, FORM-G/Screenshot 2026-11-17 at 9.11.51 PM.png (two places circled), 9.12.46 PM.png
// (a cell of three legs in orange), IMG_3172.HEIC and Screenshot 9.18.16 PM.png (the screen beside the canvas): "the brush breaks the groups into small areas and
// paints them one by one"; "the picture breaks because of the several runs … look on the left, all is beautiful"; "where we can easily put the drops and then drive
// over … we use acrylic with medium, we timed that 20 minutes it holds easily … where there is a big mass of one colour. In Mickey it is done well."
// The generator's cells are its snakes, 1 … 3 legs mostly; a zone's cells whose legs touch — side by side, a column apart, their spans meeting — are one area:
// its drops first, all of them, leg after leg; then its snakes one after another, each a chain of legs a column apart (a column with two legs of the area two
// chains), and back over it. An area's drops `drops` at most, so its first drop is still open when the snake comes (≈ 10.7 s a drop, the Targa's journal of the
// same evening: 80 ≈ 14 min, under his 20, est.); a bigger one in parts, a chain at a time. With `all` (asked, his "yes": "we need the algorithm … there are
// few such areas, but it is good content for the social networks: the brush goes without a lift, the brain is hooked") a strokes jar's areas too, of `line` mm of
// legs or more across `wide` columns at least (his "when more than 1 metre, paint it all at once"; the Targa's: C13's bonnet 2.5 m, C16, C17, C22, C24), the rest strokes.
export const JOIN = { drops: 80, wide: 3, line: 1000 };
const spanOf = l => [Math.min(l[1], l[2]), Math.max(l[1], l[2])];
const touch = (p, q, pitch) => Math.abs(p[0] - q[0]) <= pitch * 1.02 && Math.abs(p[0] - q[0]) > 1e-6 && Math.min(spanOf(p)[1], spanOf(q)[1]) >= Math.max(spanOf(p)[0], spanOf(q)[0]);
const dropsOf = l => Math.max(1, Math.ceil(Math.abs(l[2] - l[1]) / DROPS.every - 1e-9));
// json cells [{ n, legs: [[x, a, b]] }] → areas, each [cell index …] in the cells' order, by the legs that touch
export function areasOf(cells, pitch) {
  const up = cells.map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const legs = cells.flatMap((c, i) => c.legs.map(l => ({ l, i })));
  for (let p = 0; p < legs.length; p++) for (let q = p + 1; q < legs.length; q++) if (legs[p].i !== legs[q].i && touch(legs[p].l, legs[q].l, pitch)) up[find(legs[p].i)] = find(legs[q].i);
  const by = new Map();
  cells.forEach((_, i) => { const r = find(i); if (!by.has(r)) by.set(r, []); by.get(r).push(i); });
  return [...by.values()];
}
// an area's legs into chains: from the leftmost leg on, to the leg of the next column that overlaps it most, its way the other of the last one's
export function chainsOf(legs, pitch) {
  const left = legs.map(l => [...l]).sort((p, q) => p[0] - q[0] || spanOf(p)[0] - spanOf(q)[0]), used = new Set(), out = [];
  const lap = (p, q) => Math.min(spanOf(p)[1], spanOf(q)[1]) - Math.max(spanOf(p)[0], spanOf(q)[0]);
  for (let s = 0; s < left.length; s++) {
    if (used.has(s)) continue;
    used.add(s);
    const chain = [left[s]];
    for (;;) {
      const at = chain.at(-1);
      let best = -1;
      left.forEach((q, k) => { if (!used.has(k) && Math.abs(q[0] - at[0] - pitch) <= pitch * 0.02 && lap(at, q) >= 0 && (best < 0 || lap(at, q) > lap(at, left[best]))) best = k; });
      if (best < 0) break;
      used.add(best); chain.push(left[best]);
    }
    const d0 = chain[0][2] >= chain[0][1];
    out.push(chain.map(([x, a, b], k) => { const [lo, hi] = [Math.min(a, b), Math.max(a, b)]; return ((k % 2 === 0) === d0) ? [x, lo, hi] : [x, hi, lo]; }));
  }
  return out;
}
// a jar's json cells with its zone's touching cells one area: → cells [{ n, legs, area, joined }], an area's chains in a row, the nearest next, cut at `drops`;
// the cells left out (strokes, a motion blur's, a dial's) as they were, in their place
export function joinedCells(jar, fill, pitch, o = JOIN, all = false) {
  const zoneOf = c => !c.under && !c.air && ((c.fill ?? fill) === 'zone' || (all && (c.fill ?? fill) === 'strokes'));
  const idx = jar.cells.map((c, i) => zoneOf(c) ? i : -1).filter(i => i >= 0), cells = idx.map(i => jar.cells[i]);
  if (!cells.length) return jar.cells;
  const areas = areasOf(cells, pitch), first = new Map(), out = [];
  areas.forEach(A => first.set(idx[A[0]], A));
  let area = 0;
  jar.cells.forEach((c, i) => {
    if (!zoneOf(c)) { out.push(c); return; }
    const A = first.get(i);
    if (!A) return;
    const legs = A.flatMap(k => cells[k].legs), line = legs.reduce((t, l) => t + Math.abs(l[2] - l[1]), 0);
    const strokesHere = A.every(k => (cells[k].fill ?? fill) === 'strokes');
    if (strokesHere && (new Set(legs.map(l => l[0])).size < o.wide || line < o.line)) { A.forEach(k => out.push(cells[k])); return; }   // a strokes jar's: big areas alone
    const fillHere = strokesHere ? { fill: 'zone' } : {};
    const pool = chainsOf(legs, pitch), parts = [], sum = ch => ch.reduce((t, l) => t + dropsOf(l), 0);
    let part = [], n = 0, last = null;
    while (pool.length) {                                                                // the chains a part at a time, the nearest next
      if (last) pool.sort((p, q) => Math.hypot(p[0][0] - last[0], p[0][1] - last[2]) - Math.hypot(q[0][0] - last[0], q[0][1] - last[2]));
      let ch = pool.shift();
      // a chain that fits a part of its own goes whole into the next one; one too long for any part is cut anyway, so it fills this one first
      if (sum(ch) > o.drops - n && part.length && (sum(ch) <= o.drops || dropsOf(ch[0]) > o.drops - n)) { parts.push(part); part = []; n = 0; }
      if (sum(ch) > o.drops - n) {                                                       // too long for what is left: cut between its legs, the rest next
        let k = 0, m = 0;
        while (k < ch.length && n + m + dropsOf(ch[k]) <= o.drops) m += dropsOf(ch[k++]);
        k = Math.max(1, k);
        if (k < ch.length) pool.unshift(ch.slice(k));
        ch = ch.slice(0, k);
      }
      part.push(ch); n += sum(ch); last = ch.at(-1);
      if (n >= o.drops) { parts.push(part); part = []; n = 0; }
    }
    if (part.length) parts.push(part);
    parts.forEach(P => { area++; P.forEach(ch => out.push({ n: 0, legs: ch, area, joined: true, ...fillHere })); });
  });
  return out.map((c, i) => ({ ...c, n: i + 1 }));
}
// the run's colours, the list's lines in their order; o.canon: OPM-G's; o.join: FORM-G's areas (joinedCells), 'all' a strokes jar's big ones too; o.strokeDrops: a long
// stroke's drops first (STROKE_DROPS)
export function passesOf(pic, o = {}) {
  return seqOf(pic).map(j => {
    const own = pic.jars.find(q => q.id === (j.jar ?? j.id)) ?? j, cells = !o.canon && o.join ? joinedCells(j, fillOf(own), pic.pitch, JOIN, o.join === 'all') : j.cells;
    const byCell = o.canon ? canonCellsOf(pic, j, o, j.coat ?? j.layer) : cells.map((c, i) => ({ ...cellOf(c, pic, i + 1, { idle: FORMG.idle, ...o }, j.coat ?? j.layer), ...(c.under ? { under: true } : {}), ...(c.fill ? { fill: c.fill } : {}), ...(c.area ? { area: c.area } : {}) }));   // a cell the other way round on its second coat, not on a late jar's one; FORM-G's no idle run since 2026-11-17, OPM-G's the canon's
    // FORM-G's fill, its jar's (a second coat's its first's): zone or strokes; OPM-G none, the canon's run
    const fill0 = o.canon ? null : fillOf(pic.jars.find(q => q.id === (j.jar ?? j.id)) ?? j), fills = new Set(byCell.map(c => c.fill ?? fill0)), fill = fills.size > 1 ? 'mixed' : o.canon ? null : [...fills][0] ?? fill0;   // 'mixed': a jar painting a zone and strokes (withJars), each cell its own
    // a stroke cell's metres (FORM-G's): its legs, each with its second run the same way, no turns between them
    if (!o.canon && FORMG.idle === 'back' && (o.idle ?? 'back') === 'back') byCell.forEach((c, i) => { if (strokeOf(c, fill)) { const L = (c.runs ? [c.legs[0]] : c.legs).reduce((t, l) => t + lengthOf(l) + lengthOf(againOf(l, c.over)) + (longStroke(c, l, o.strokeDrops) ? lengthOf(l) + dropsOn(l, o.strokeDrops).reduce((a, d) => a + lengthOf(d), 0) : 0), 0); byCell[i] = { ...c, mm: L }; } });
    return { pencil: j.id, layer: j.layer, fill, ...(!o.canon && o.strokeDrops ? { strokeDrops: o.strokeDrops } : {}), cells: byCell.length, byCell, tracks: byCell.reduce((a, q) => a + q.k, 0), rows: 0, rays: 0, rubs: 1, idle: true, strokes: [], mm: byCell.reduce((a, q) => a + q.mm, 0) };
  });
}
// F, the frame (the owner, 2026-11-08: "back to the Porsche: test a 20 × 20 cm piece, how many paints mix"; "in OPM-W's Tools, frame [ F ] cuts a piece out, it can be carried
// into FORM-G"): a rectangle on the picture, mm from the canvas's bottom left corner as the legs, and only what lies in it is run, at its place from home — the small canvas laid there.
// A column in it when its whole track is (the edges on the pitch fall between columns); a leg cut at the frame's top and bottom, what is left under minLeg there not painted;
// a cell broken where a leg falls out, so no step crosses the gap; a jar with nothing in it out of the list. Its coats as they were: the second layer's jars still last.
export const cleanFrame = (f, pitch = 5) => f && [f.x0, f.y0, f.x1, f.y1].every(Number.isFinite) && f.x1 - f.x0 >= pitch && f.y1 - f.y0 >= pitch ? { x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1 } : null;
export function framedPic(pic, F) {
  F = cleanFrame(F, pic.pitch);
  if (!F) return pic;
  const half = pic.pitch / 2, e = 1e-6, inX = x => x - half >= F.x0 - e && x + half <= F.x1 + e;
  const clip = ([x, a, b]) => {
    const lo = Math.max(Math.min(a, b), F.y0), hi = Math.min(Math.max(a, b), F.y1), cut = lo > Math.min(a, b) + e || hi < Math.max(a, b) - e;
    if (!inX(x) || hi <= lo || (cut && hi - lo < FORMG.minLeg)) return null;
    return b >= a ? [x, lo, hi] : [x, hi, lo];
  };
  const jars = pic.jars.map(j => {
    const cells = [];
    for (const c of j.cells) {
      let run = [];
      const flush = () => { if (run.length) cells.push({ ...c, legs: run, ...(c.cuts ? { cuts: c.cuts.filter(y => y > F.y0 && y < F.y1) } : {}) }); run = []; };
      for (const l of c.legs) { const k = clip(l); if (k) run.push(k); else flush(); }
      flush();
    }
    return { ...j, cells: cells.map((c, i) => ({ ...c, n: i + 1 })) };
  }).filter(j => j.cells.length);
  return { ...pic, jars, frame: F };
}
// OPM-G's runs: what the brush holds counted to the canon's 79 mm (the cells' own dips already in their runs), every run after a dip landing inside
export const canonRuns = (passes, lap = FORMG.lap, ride = CANON.ride) => idleRunsOf(passes, ride, lap).map(r => r.idle || !r.dip ? r : { ...r, pts: landInside(r.pts, true) });
// the brush's runs as the page sends them, both FORM-G's and OPM-G's by the dose (canon.js, the owner, 2026-11-09): every run on a dip of its own, a short leg after 60 mm
// of line a dip at its start; OPM-G's after a dip landing inside, FORM-G's, not on the canon, at its start as its other dips
// slack: how much longer than `every` a long leg's last run may go on one dip (idleplan.js's runsOfCell; FORM-G's none since real 3, R3)
// FORM-G's since 2026-11-17: fillRunsOf, its zones drops first then the snake, its strokes a dip a leg, no idle run; no dose, its runs are a leg's or a zone's
export const brushRuns = (passes, every = FORMG.every, lap = FORMG.lap, canon = false, slack = 0.25) => canon ? dosed(canonRuns(passes, lap)) : fillRunsOf(passes, every, lap, slack);
// FORM-G's runs (README's canon "Drops first, then the snake", 2026-11-17) → idleRunsOf's [{ pass, num, pts, say, dip, idle, beyond }], a drop's `dab: true`, a
// zone's snake `snake: true`. A zone's cell: its drops first, leg after leg in the snake's order, each on a dip of its own at its leg's start and every DROPS.every
// mm of it; then at once its snake, every leg from its start to its very end, the turns square (squareSnake), the brush down, no dip, and on at once, the brush
// still down, the second run back over the same legs (c.line, backLine; since 2026-11-17, noon): one run, the J3 on its two ends alone.
// A cell of a stroke jar, a motion blur's stripe (`under`) in any jar, and a dial's leg (its own runs): a dip a leg as 2026-11-16's (legRunsOf), and since
// 2026-11-17, noon, at once after every leg its second run, no dip, THE SAME WAY (againOf): the brush up at the leg's end, through the air to its start, and down it
// again to its end, so the drop the dip left at its start is driven on into the bald end. The owner: "in the strokes through the air and again. There is nothing
// 'back' there; you would only strengthen the imbalance of the bald patch and the fat drop. It must be driven down, not from the bottom up — there is nothing to
// smear there." A cell's own `fill` before its jar's (a jar painting two colours of a picture, the owner's 🔄 on the page)
export const strokeOf = (c, fill) => (c.fill ?? fill) !== 'zone' || !!c.under || !!c.runs;
// A long stroke (the owner, 2026-11-17, the evening, of the Targa's strokes measured by a ruler, FORM-G/IMG_3173.jpg, IMG_3175.jpg: a leg of 75 … 90 mm on one dip,
// fat for 5 … 6 cm, then bald, a ring of paint round the bare canvas — "the plan does not work when a leg is over 35 mm?"; asked of 35 or 45: "every 45, then"):
// a stroke leg longer than `strokeDrops` mm its drops first, as a zone's, one every `strokeDrops` mm at most, evenly from its start, each on a dip of its own; then
// the leg once its own way, no dip, through them; then again the same way (againOf) as every stroke. Shorter ones and a dial's legs as before. est.
export const STROKE_DROPS = 45;
const longStroke = (c, l, every) => !!every && !c.runs && Math.abs(l[1][1] - l[0][1]) > every;
// a stroke leg's second run: from `over` mm before its start (the bulb caught from behind) to its very end, 0 past it (LAB's + idle 6.0)
export const againOf = (leg, over = FORMG.over) => { const [a, b] = leg, d = b[1] >= a[1] ? 1 : -1; return [[a[0], a[1] - d * over], [b[0], b[1]]]; };
export function fillRunsOf(passes, every = FORMG.every, lap = FORMG.lap, slack = 0.25, o = DROPS) {
  const out = [], done = new Set();
  // an area (joinedCells): all its cells' drops first, then each one's snake and back, one after another
  const area = (P, k, c) => {
    const all = P.byCell.filter(q => q.area === c.area && !strokeOf(q, P.fill));
    all.forEach((q, qi) => q.legs.forEach((l, li) => { const D = dropsOn(l, o.every, o.mark); D.forEach((pts, d) => out.push({ pass: k, num: q.num, pts, say: `area ${c.area} · chain ${qi + 1}/${all.length} · leg ${li + 1}/${q.legs.length} · a drop${D.length > 1 ? ` ${d + 1}/${D.length}` : ''}`, dip: true, idle: false, beyond: true, dab: true })); }));
    all.forEach((q, qi) => { const back = q.line?.length > 1, n = q.legs.length, snake = squareSnake(q.legs); out.push({ pass: k, num: q.num, pts: back ? [...snake, ...q.line] : snake, say: `area ${c.area} · chain ${qi + 1}/${all.length} · ${n > 1 ? `the snake, ${n} legs` : 'the drag'}${back ? ' and back' : ''}, no dip`, dip: false, idle: false, beyond: true, snake: true }); });
  };
  passes.forEach((P, k) => P.byCell.forEach(c => {
    if (c.area && !strokeOf(c, P.fill)) { if (!done.has(`${k}|${c.area}`)) { done.add(`${k}|${c.area}`); area(P, k, c); } return; }
    if (strokeOf(c, P.fill)) {
      const legs = c.runs ? [c.legs[0]] : c.legs, over = c.over ?? FORMG.over;
      legs.forEach((l, li) => {
        const n = legs.length > 1 ? ` ${li + 1}/${legs.length}` : '';
        if (longStroke(c, l, P.strokeDrops)) {                                           // a long stroke: its drops, then the drag, no dip
          const D = dropsOn(l, P.strokeDrops, o.mark);
          D.forEach((pts, d) => out.push({ pass: k, num: c.num, pts, say: `stroke${n} · a drop ${d + 1}/${D.length}`, dip: true, idle: false, beyond: true, dab: true }));
          out.push({ pass: k, num: c.num, pts: l, say: `stroke${n}, the drag over its drops, no dip`, dip: false, idle: false, beyond: true });
        } else {
          const runs = c.runs ?? runsOfCell([l], every, lap, slack);
          runs.forEach((r, j) => out.push({ pass: k, num: c.num, pts: r.pts, say: `stroke${n}${runs.length > 1 ? `, run ${j + 1}/${runs.length}` : ''}`, dip: true, idle: false, beyond: r.beyond }));
        }
        if (c.line?.length > 1) out.push({ pass: k, num: c.num, pts: againOf(l, over), say: `stroke${n}, again the same way, no dip`, dip: false, idle: true, beyond: true });
      });
      return;
    }
    const back = c.line?.length > 1;
    c.legs.forEach((l, li) => { const D = dropsOn(l, o.every, o.mark); D.forEach((pts, d) => out.push({ pass: k, num: c.num, pts, say: `leg ${li + 1}/${c.legs.length} · a drop${D.length > 1 ? ` ${d + 1}/${D.length}` : ''}`, dip: true, idle: false, beyond: true, dab: true })); });
    const snake = squareSnake(c.legs), pts = back ? [...snake, ...c.line] : snake, n = c.legs.length;
    out.push({ pass: k, num: c.num, pts, say: `${n > 1 ? `the snake, ${n} legs` : 'the drag'}${back ? ' and back' : ''}, no dip`, dip: false, idle: false, beyond: true, snake: true });
  }));
  return out;
}
// A dip a leg, FORM-G's (the owner, 2026-11-16, the evening, of Mickey's first jar on canvas — the machine camera's film of 7.32 PM, the paint's big drop at every
// turn of the snake and the next leg nearly dry, and FORM-G/Screenshot 2026-11-16 at 7.43.50 PM.png, circled in green: "after the turn onto a new track the brush
// loses all its paint"; "every new track — the brush dips into the jar. The lines themselves will be neater"; "it should go only to the edge, then dip at the
// start of the track"): no snake in the first run, no turn with the brush down — every leg its own run, a dip at its start, to its end and its lift beyond; the
// next leg its own dip at its own start. A leg longer than `every` still cut for its dips, on from the lap back (real 3: one dip holds ≈ 78 mm); the dial's legs
// their own runs, every one on a dip. The idle run as it was: at once after the cell, no dip, the brush down at its turns.
export const legRunsOf = (passes, every = FORMG.every, lap = FORMG.lap, slack = 0.25) => passes.map(P => ({ ...P, byCell: P.byCell.map(c => ({ ...c, runs: (c.runs ?? c.legs.flatMap(l => runsOfCell([l], every, lap, slack))).map(r => ({ ...r, dip: true })) })) }));
// FORM-G's run as LAB's real 3 (the owner, 2026-11-10, before the red 911 on 70 × 100: "take the latest changes of LAB / real 3 into account"; "3 + 3, yes"): a dip every
// 79 mm of line at most, the canon's, what one dip holds (real 3, Jar 27's 154 mm leg gave out at ≈ 78 mm), no run longer, no slack; and the J3 compensation, every paint
// run on the machine 3 mm earlier and 3 mm later (canon.js, ELBOW_J3). The screen, ▶ Play and the idle runs as they were. est.
export const R3 = { every: CANON.ride, slack: 0, j3: ELBOW_J3 };
// the paint runs' ways on the machine, the J3's ends on them; `floor`, `ceil`: y, mm, a way's end no farther (the walls), else as far as J3 says
export const j3Runs = (runs, j3 = ELBOW_J3, o = {}) => runs.map(r => {
  if (r.idle || !j3) return r;
  const lo = o.floor ?? -Infinity, hi = o.ceil ?? Infinity;
  return { ...r, pts: elbowEndsOf(r.pts, r.j3 ?? j3).map(([x, y]) => [x, Math.min(hi, Math.max(lo, y))]) };   // a run's own J3 first (GOGH's RUN below 6, goghplan.js's dabJ3)
});
// o: { slack, j3, floor, ceil } — FORM-G's R3 and its picture's legs' reach; none, as before (OPM-G); o.marks: marksOf's strips, every line's marks before its cells;
// o.brush: passes → the brush's runs, another tab's in brushRuns' place (GOGH's dabs, goghplan.js's dabRunsOf, 2026-11-22)
export const rowsOf = (pic, passes, every = FORMG.every, lap = FORMG.lap, canon = false, o = {}) => {
  const runs = withMarks(o.brush ? o.brush(passes) : brushRuns(passes, every, lap, canon, o.slack ?? 0.25), passes, seqOf(pic), o.marks);
  return idleRowsOf(passes, seqOf(pic), { cw: pic.w, ch: pic.h }, every, lap, o.j3 ? j3Runs(runs, o.j3, o) : runs);
};

// ---------- MARKS, the printer's marks at the middles of the canvas's edges ----------
// The owner, 2026-11-11 (FORM-G/IMG_2683 … IMG_2687, paper strips taped over the canvas, a grid drawn on each): "typographic marks along the canvas's edges: every colour,
// when we change the jar, the machine dips once, then makes a mark on four sides — as our TEST, but this time in paint, in the middle of the edges: left, right, top and
// bottom". Four strips, his numbers: 1 the left, 2 the top, 3 the right, 4 the bottom, the marks in that order. Every jar its cell in every strip, by its place in the list
// (its first line), the first at the top of a side strip and at the left of a top or a bottom one; a jar's first coat in the row nearer the canvas's edge, its second coat
// in the row inside it, next to it (asked whether a second coat marks too: "yes, a second row"). A mark is a leg along X, the only way the brush paints; one dip for all
// of a line's marks, then its first cell on a dip of its own. A strip lies where the brush reaches, `wall` in from a wall, `edge` in from the canvas's edge at least,
// `clear` off the picture: as near the edge as that lets it, about the edge's middle, or as near it as the reach lets it. Where there is no room it is not laid and the page says so — the classic 911 on 70 × 100 at the owner's place
// (left −60, bottom −68): the car takes 843 of the reach's 865 mm along X, 11 mm left above its nose and under its tail (asked, the owner: "only left and right").
// mm, est.: leg the mark; along its cells' pitch along X (a side strip) and its two rows apart there (a top or bottom one), the leg and its bulbs; across, the same across
// X, the trail ≈ 8 mm wide (LAB's real 3); wall: from a wall across X, and along X as the elbow sweeps the carriage past a leg's end, more at the bottom
export const MARKS = { leg: 8, along: 14, across: 12, edge: 15, clear: 12, trail: 8, wall: 8, wallBottom: 25, wallTop: 8 };
export const MARK_SIDES = [{ no: 1, side: 'left' }, { no: 2, side: 'top' }, { no: 3, side: 'right' }, { no: 4, side: 'bottom' }];
// a jar's cell: its place among the list's first lines; a second coat, its jar's. A jar `last` none (v.4's shadow, 2026-11-13: the strips as v.3 laid them, its Black there)
export function markCellsOf(seq) {
  const k = new Map();
  for (const j of seq) if (j.coat !== 2 && !j.last && !k.has(j.id)) k.set(j.id, k.size);
  return seq.map(j => ({ id: j.id, k: k.get(j.coat === 2 ? j.jar : j.id), row: j.coat === 2 ? 1 : 0 }));
}
// pic: its w, h and box (its legs' bounds); reach: the canvas's part the brush reaches, { x0, x1, y0, y1 }, mm on the canvas as the legs; n: the cells a strip (the jars)
// → { strips: [{ no, side, shift, cell(k, row) → [x, y], box: [x0, y0, x1, y1] }], missing: [{ no, side, why }] }, a mark's middle at cell(k, row); shift: mm off the
// edge's middle, where the reach is off the canvas's
export function stripsOf(pic, reach, n, o = MARKS) {
  const [bx0, by0, bx1, by1] = pic.box, half = o.trail / 2, strips = [], missing = [];
  const lo = (a, b) => Math.max(a, b), hi = (a, b) => Math.min(a, b);
  const middle = (m, a, b) => a > b + 1e-9 ? null : Math.min(b, Math.max(a, m));   // the edge's middle, or as near it as the reach lets the strip lie; null: longer than the reach
  for (const { no, side } of MARK_SIDES) {
    const upright = side === 'left' || side === 'right';
    // across the strip: the outer row (the first coats) as near the canvas's edge as it may lie, the inner one a row in from it; along it, its n cells about the edge's middle
    let outer, inner, room, why;
    if (upright) {
      const len = (n - 1) * o.along + o.leg;
      if (side === 'left') { outer = lo(o.edge, reach.x0 + o.wall) + half; inner = outer + o.across; room = bx0 - half - o.clear - (inner + half); }
      else { outer = hi(pic.w - o.edge, reach.x1 - o.wall) - half; inner = outer - o.across; room = (inner - half) - (bx1 + half + o.clear); }
      why = `${Math.round(Math.max(0, side === 'left' ? bx0 - half - lo(o.edge, reach.x0 + o.wall) : hi(pic.w - o.edge, reach.x1 - o.wall) - bx1 - half))} mm between the picture and where the brush may mark, ${Math.round(o.trail + o.across + o.clear)} needed`;
      if (room < 0) { missing.push({ no, side, why }); continue; }
      const mid = middle(pic.h / 2, reach.y0 + o.wallBottom + len / 2, reach.y1 - o.wallTop - len / 2);
      if (mid === null) { missing.push({ no, side, why: `${n} cells, ${Math.round(len)} mm, are longer than the reach along X there` }); continue; }
      const y0 = mid + (n - 1) * o.along / 2;                           // the first at the top
      strips.push({ no, side, shift: mid - pic.h / 2, cell: (k, row) => [row ? inner : outer, y0 - k * o.along], box: [Math.min(outer, inner) - half, y0 - (n - 1) * o.along - o.leg / 2, Math.max(outer, inner) + half, y0 + o.leg / 2] });
    } else {
      const len = (n - 1) * o.across + o.trail;
      if (side === 'top') { outer = hi(pic.h - o.edge, reach.y1 - o.wallTop) - o.leg / 2; inner = outer - o.along; room = (inner - o.leg / 2) - (by1 + o.clear); }
      else { outer = lo(o.edge, reach.y0 + o.wallBottom) + o.leg / 2; inner = outer + o.along; room = by0 - o.clear - (inner + o.leg / 2); }
      why = `${Math.round(Math.max(0, side === 'top' ? hi(pic.h - o.edge, reach.y1 - o.wallTop) - by1 : by0 - lo(o.edge, reach.y0 + o.wallBottom)))} mm between the picture and where the brush may mark, ${Math.round(o.leg + o.along + o.clear)} needed`;
      if (room < 0) { missing.push({ no, side, why }); continue; }
      const mid = middle(pic.w / 2, reach.x0 + o.wall + len / 2, reach.x1 - o.wall - len / 2);
      if (mid === null) { missing.push({ no, side, why: `${n} cells, ${Math.round(len)} mm, are wider than the reach across X there` }); continue; }
      const x0 = mid - (n - 1) * o.across / 2;                           // the first at the left
      strips.push({ no, side, shift: mid - pic.w / 2, cell: (k, row) => [x0 + k * o.across, row ? inner : outer], box: [x0 - half, Math.min(outer, inner) - o.leg / 2, x0 + (n - 1) * o.across + half, Math.max(outer, inner) + o.leg / 2] });
    }
  }
  return { strips, missing };
}
// every line's marks: for the list (seq, the passes' jars in order) on the strips → [{ pass, k, row, marks: [{ no, side, pts }] }], a mark from its bottom up; null a jar `last`'s
export function marksOf(seq, S, o = MARKS) {
  if (!S?.strips.length) return [];
  return markCellsOf(seq).map(({ k, row }, pass) => k === undefined ? null : ({ pass, k, row, marks: S.strips.map(s => { const [x, y] = s.cell(k, row); return { no: s.no, side: s.side, pts: [[x, y - o.leg / 2], [x, y + o.leg / 2]] }; }) }));
}
// the brush's runs with every line's marks before its first: one dip for them all, its first cell on a dip of its own as it was
export function withMarks(runs, passes, seq, M) {
  if (!M?.length) return runs;
  const out = [];
  let was = -1;
  for (const r of runs) {
    if (r.pass !== was) {
      was = r.pass;
      const m = M[passes[r.pass] ? seq.findIndex(j => j.id === passes[r.pass].pencil) : -1];
      if (m) m.marks.forEach((q, i) => out.push({ pass: r.pass, num: 0, pts: q.pts, say: `mark ${q.no}, ${q.side}${m.row ? ', 2nd coat' : ''}`, dip: i === 0, idle: false, beyond: true, mark: q.no }));
    }
    out.push(r);
  }
  return out;
}
// where the canvas may lie, its left and bottom edges from home, mm, so that the carriage keeps within the walls: from plotRun's own carriage, run with no Here (the elbow's sweep takes
// the carriage past a leg's end, about 20 mm at the bottom, less than none at the top; the walls press a path silently, so this is what counts)
export function placeRange(pic, carriage, walls) {
  const c = carriage, m = 0.2;
  return { left: [-(pic.w / 2 + c.y0) + m, walls.y.max - walls.y.min - pic.w / 2 - c.y1 - m], bottom: [-(pic.h / 2 + c.x0) + m, walls.x.max - walls.x.min - pic.h / 2 - c.x1 - m] };
}

// ---------- DRAW BW, the pen ----------
// The owner, 2026-11-10, before the red 911 on 70 × 100: "before working with the paints, a DRAW BW key as in OPM-N: I just put a pen in the brush's place and first trace
// on paper, the contour, to centre the canvas and study all the details". Every border the brush leaves between two colours, and between a colour and the bare canvas,
// every one once: a column's colours one over another in the list's order, light to dark, the later on top (the light runs under its darker neighbour, paintrun.py's UNDER);
// where a column's colour changes, a line across it, the column's width; where two columns side by side differ, a line between them, along. So the steps of the 5 mm
// columns, as the brush lays them. The lines joined end to end as far as they go without a lift, each next the nearest. → { lines: [[[x, y], …]], mm, pieces } in the
// picture's mm, x right, y up, as the legs. o.outline: the outline alone, every border between a colour and the bare canvas, none inside (the owner, the same evening,
// the whole contour ≈ 1 h: "a long time; to centre it the Porsche's contour without the lines inside is enough; four crosses as TEST's are not").
// o.key(jar, k): its colour, where two lines of a list are one paint (HOLO's jar in both runs, 2026-11-14); a jar's place in the list by default
export function contourOf(pic, o = {}) {
  const p = pic.pitch, half = p / 2, E = 1e-6, r2 = v => Math.round(v * 100) / 100;
  const cols = new Map();                                              // a column's index → { x, iv: [[lo, hi, k]] }, what shows of every jar, bottom up
  pic.jars.forEach((j, n) => { const k = o.key ? o.key(j, n) : n; j.cells.forEach(c => c.legs.forEach(([x, a, b]) => {
    const i = Math.round((x - half) / p), lo = Math.min(a, b), hi = Math.max(a, b);
    if (hi - lo < E) return;
    const col = cols.get(i) ?? cols.set(i, { x, iv: [] }).get(i), out = [];
    for (const q of col.iv) {                                          // the new one over what is there
      if (q[1] <= lo + E || q[0] >= hi - E) { out.push(q); continue; }
      if (q[0] < lo - E) out.push([q[0], lo, q[2]]);
      if (q[1] > hi + E) out.push([hi, q[1], q[2]]);
    }
    out.push([lo, hi, k]); out.sort((u, v) => u[0] - v[0]); col.iv = out;
  })); });
  for (const col of cols.values()) col.iv = col.iv.reduce((m, q) => { const l = m.at(-1); if (l && l[2] === q[2] && Math.abs(l[1] - q[0]) < E) l[1] = q[1]; else m.push([...q]); return m; }, []);
  const jarAt = (col, y) => { if (!col) return -1; for (const q of col.iv) if (y > q[0] && y < q[1]) return q[2]; return -1; };
  const border = (u, v) => u !== v && (!o.outline || u === -1 || v === -1);
  const ends = col => col ? col.iv.flatMap(q => [q[0], q[1]]) : [];
  const segs = [];
  for (const [i, col] of cols) {                                       // across a column, where its colour changes
    for (const y of [...new Set(ends(col).map(r2))]) if (border(jarAt(col, y - 1e-3), jarAt(col, y + 1e-3))) segs.push([[r2(col.x - half), y], [r2(col.x + half), y]]);
    for (const j of [i - 1, i]) {                                      // along, between it and its neighbour on either side; every pair once
      const L = cols.get(j), R = cols.get(j + 1);
      if (j === i - 1 && L) continue;                                  // that pair is its left neighbour's
      const xb = r2((L ?? R) === L ? L.x + half : R.x - half), ys = [...new Set([...ends(L), ...ends(R)].map(r2))].sort((u, v) => u - v);
      for (let m = 1; m < ys.length; m++) { const y = (ys[m - 1] + ys[m]) / 2; if (border(jarAt(L, y), jarAt(R, y))) segs.push([[xb, ys[m - 1]], [xb, ys[m]]]); }
    }
  }
  // the graph of their ends: walked edge after edge, straight on where it can, from an end where an odd number meet first, so as few lines as it takes
  const id = q => `${q[0]},${q[1]}`, at = new Map(), used = new Array(segs.length).fill(false);
  segs.forEach((s, e) => s.forEach(q => { const k = id(q); (at.get(k) ?? at.set(k, []).get(k)).push(e); }));
  const free = k => at.get(k).filter(e => !used[e]), other = (e, q) => id(segs[e][0]) === id(q) ? segs[e][1] : segs[e][0];
  const walk = q0 => {
    const pts = [q0]; let q = q0, dir = null;
    for (;;) {
      const f = free(id(q));
      if (!f.length) return pts;
      const d = e => { const o = other(e, q); return [Math.sign(r2(o[0] - q[0])), Math.sign(r2(o[1] - q[1]))]; };
      const e = (dir && f.find(e => { const v = d(e); return v[0] === dir[0] && v[1] === dir[1]; })) ?? f[0];
      used[e] = true; dir = d(e); q = other(e, q);
      if (pts.length > 1) { const a = pts.at(-2), b = pts.at(-1); if ((a[0] === b[0] && b[0] === q[0]) || (a[1] === b[1] && b[1] === q[1])) pts.pop(); }
      pts.push(q);
    }
  };
  const lines = [];
  for (const odd of [true, false]) for (const [k, es] of at) {
    if (odd && es.length % 2 === 0) continue;
    while (free(k).length) lines.push(walk(segs[free(k)[0]][id(segs[free(k)[0]][0]) === k ? 0 : 1]));
  }
  // in their order, each next the nearest end of what is left, from the picture's bottom left, the nearer end first; one that starts where the last ended goes on in it, no lift
  const left = lines.slice(), order = [];
  let here = [0, 0];
  while (left.length) {
    let best = 0, flip = false, bd = Infinity;
    left.forEach((l, n) => { for (const [q, f] of [[l[0], false], [l.at(-1), true]]) { const dd = Math.hypot(q[0] - here[0], q[1] - here[1]); if (dd < bd) { bd = dd; best = n; flip = f; } } });
    const l = left.splice(best, 1)[0], o = flip ? l.slice().reverse() : l;
    if (order.length && bd < 1e-6) order.at(-1).push(...o.slice(1)); else order.push(o);
    here = o.at(-1);
  }
  return { lines: order, mm: order.reduce((t, l) => t + lengthOf(l), 0), pieces: segs.length };
}
// the pen in the brush's holder, DRAW BW's (est.): it goes in at the brush's pose + `in`, its tip on the paper, and draws at the brush's pose, ELBOW LIVE · brush, so it
// goes where the brush will — the carriage on the line, as the brush pressed; it waits over a line's start `air` above that, as OPM-P's pencil (PEN_AIR), and between
// lines it is up; `speed`, mm/s along its lines
export const PEN = { in: 1.4, air: 3, speed: 40 };
