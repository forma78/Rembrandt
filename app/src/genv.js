// GEN-V's page: a picture in, its sketch in GOGH's dabs, APPROVE (goghplan.js's sketchV). The owner, 2026-11-22: "we will also need a new picture generator as
// GEN-F, with the same functionality … let us call it GEN-V (as Vincent :)". GEN-F's page (genf.js) as it is — the format, the colours, three screens side by
// side, the ground, APPROVE — its sketch GOGH's: every column cut into dabs of ≈ 20 mm, one jar each, upright, as bricks. No motion blur: a dab is a dab.
// Moves nothing on the machine: GOGH's plotRun only counts the run's time, the cup at hand, the canvas in the middle of the reach (est.).
import { GEN, bareMask, boxOf, binsOf } from './genfplan.js';
import { NIB, NIB_MM, paintsOf, tileOf, DAB_UI, GENV_FORMATS, formatV as formatOf, fieldV, wholeV, reachV, acrossV, marginOf, MARGIN_UI, MARGIN_F1, dabOf, cardOfSketch, idOfSketch, sketchV, passesV, dabRunsOf, dabLine, fitV, dabOnScreen, dabGapOf, dabWideOf, brushOf } from './goghplan.js';
import { rowsOf, R3, FORMG } from './formgplan.js';
import { crossSketch, layerOf, dabsIn, LAYER_SAY, stampOf, fitWindow, stampCard, postPasses, postRunsOf, contourPath, STRIPES_UI } from './postplan.js';
import { myJarsOf, CLASSIC } from './formgplan.js';
import { turnLeg } from './goghplan.js';
import { plotRun, DEFAULTS, ELBOW_HOVER } from './strokes.js';
import { reach } from './machine.js';
import { cupOf } from './ink.js';
import { lampSwitch, themeColor } from './lamp.js';
import './ui.js';

// GEN-F1 (the owner, 2026-12-02; F1/README.md): this page with data-tab="genf1", F1's cars — "the pictures for GEN-V are big … the cars not on the whole canvas
// 70 × 100 … one format 40 × 40 that shrinks to 20 × 20" by MARGINS · ZOOM ("only now a bigger sweep, the image area 20 × 20 up to 40 × 40"); "10 to 30 colours
// are enough for me, so in GEN-F1 only two comparison pictures"; the nib alone; the canon of the jars by the car's own field, not the canvas it will lie on (his
// "yes, all right"); 🐾 APPROVE into LIB-F1 (rembrandt.py's /genf1/approve, "yes, add it") and F1's library, dragged from there onto the track's canvas
// GEN-POST (the owner, 2026-12-02; postplan.js): GEN-F1's page with data-tab="genpost", a car in two layers crossed — GEN-F1's upright dabs, Layer 1, the nib; then
// "the same algorithm of generation as GEN-F1, only horizontal bricks", Layer 2, the angled brush, in the very same jars; no ½ layer of its own ("the horizontal
// bricks take their place"). Since the same night its stamp round it, Layer 0 (the owner: "templates for 40 × 40, 60 × 60 and 70 × 100 … one can start with 60 × 60";
// "drops, then the snake", the nib): the 40 × 40 and the 60 × 60, the car in the stamp's window; 🐾 APPROVE into LIB-POST and POST (rembrandt.py's /genpost/approve)
const GF1 = document.body.dataset.tab === 'genf1', GP = document.body.dataset.tab === 'genpost', CAR = GF1 || GP, TOOL = GF1 ? 'GEN-F1' : GP ? 'GEN-POST' : 'GEN-V', MUI = CAR ? MARGIN_F1 : MARGIN_UI, KR = CAR ? [10, 30] : GEN.colours;
const $ = s => document.querySelector(s), KEEP = GF1 ? 'rembrandt.genf1.v01' : GP ? 'rembrandt.genpost.v01' : 'rembrandt.genv.v01';
const fmt = (v, d = 1) => Number(v).toFixed(d), esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const hm = t => { const m = Math.round((t || 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const SLOTS = CAR ? [10, 20] : [12, 20, 30];   // fewer than GEN-F's: a dab is a whole dip of one jar, the eye mixes them (est.); GEN-F1's two screens
const NS = SLOTS.length, SI = SLOTS.map((_, i) => i);
// GEN-POST's 60 × 60 too (the owner, 2026-12-02, the night: "the car in GEN-POST is 40 × 40, and our canvas is 60 × 60 … let us add 60 × 60 to GEN-POST"), each its stamp
const FORMATS = GP ? GENV_FORMATS.filter(f => f.id === '40x40' || f.id === '60x60') : CAR ? GENV_FORMATS.filter(f => f.id === '40x40') : GENV_FORMATS, BRUSHES = CAR ? [NIB_MM] : DAB_UI.brush;   // GEN-F1: the 40 × 40 field alone, the nib alone
const S = { format: '40x40', slots: SLOTS, focus: 1, view: 'sketch', ground: 'white', brush: NIB_MM, gaps: {}, wide: {}, margins: {} };   // the brush, mm; the gap and the width on the screen, a brush's own; the margins, a format's own
const BG = { white: '#FBFAF7', black: '#161514' };   // OPM-N's ground, GEN-F's: the bare canvas on the screen, not painted
try { Object.assign(S, JSON.parse(localStorage.getItem(KEEP) || 'null') ?? {}); } catch { }
if (!FORMATS.some(f => f.id === S.format)) S.format = '40x40';
if (!BG[S.ground]) S.ground = 'white';
const kOf = v => Math.min(KR[1], Math.max(KR[0], Math.round(+v) || 20));
S.slots = SI.map(i => kOf(Array.isArray(S.slots) ? S.slots[i] : SLOTS[i]));
S.focus = SI.includes(S.focus) ? S.focus : 1;
S.brush = CAR ? NIB_MM : brushOf(S.brush); S.wide = S.wide && typeof S.wide === 'object' ? S.wide : {};
// the gap a brush's own since 2026-11-22, the evening (the 2 mm's −0.2, the owner's): one gap before it, kept for the 3 and the 5 it was set on
S.gaps = S.gaps && typeof S.gaps === 'object' ? S.gaps : {};
if (typeof S.gap === 'number') { S.gaps = { 3: S.gap, 5: S.gap, ...S.gaps }; delete S.gap; }
S.margins = S.margins && typeof S.margins === 'object' ? S.margins : {};
const wideNow = () => dabWideOf(S.wide[S.brush], S.brush), gapNow = () => dabGapOf(S.gaps[S.brush], S.brush), marginNow = () => marginOf(S.margins[S.format], MUI);
const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(S)); } catch { } };

// ---------- the picture, kept in this browser so a reload keeps it (GEN-F's its own) ----------
const idb = () => new Promise((ok, no) => { const r = indexedDB.open(GF1 ? 'rembrandt.genf1' : GP ? 'rembrandt.genpost' : 'rembrandt.genv', 1); r.onupgradeneeded = () => r.result.createObjectStore('pic'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function keepPic(blob, name) { try { (await idb()).transaction('pic', 'readwrite').objectStore('pic').put({ blob, name }, 'last'); } catch { } }
async function lastPic() { try { const db = await idb(); return await new Promise(ok => { const r = db.transaction('pic').objectStore('pic').get('last'); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => ok(null); }); } catch { return null; } }
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

let SRC = null, BASE = null, SL = SI.map(() => null), pick = null, only = null, THUMB = null;
const cur = () => SL[S.focus];
async function openPic(blob, name) {
  let img;
  try { img = await createImageBitmap(blob); } catch { $('#srcRead').innerHTML = `<span class="warn">${esc(name)}: this browser cannot read it. JPG or PNG, please (a HEIC: export it as JPG first).</span>`; return; }
  const sc = Math.min(1, 900 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * sc)), h = Math.max(1, Math.round(img.height * sc));
  const g = canvasOf(w, h).getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const { mask, ground } = bareMask(g.getImageData(0, 0, w, h).data, w, h), wb = boxOf(mask, w, h);
  SRC = { img, name, w: img.width, h: img.height, work: { mask, w, h }, wb, box: { x: wb.x / sc, y: wb.y / sc, w: wb.w / sc, h: wb.h / sc }, ground };
  if (THUMB) URL.revokeObjectURL(THUMB);
  THUMB = URL.createObjectURL(blob);
  $('#dropText').innerHTML = `<img src="${THUMB}" alt="">`;
  $('#srcRead').innerHTML = `${esc(name)}<br>${img.width} × ${img.height} px<br>`
    + (ground ? `ground <span style="display:inline-block;width:9px;height:9px;border-radius:2px;vertical-align:-1px;background:${ground};box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)"></span> ${ground}: bare canvas, the picture ${Math.round(SRC.box.w)} × ${Math.round(SRC.box.h)} px in it`
      : 'no plain ground: all of it painted');
  V.fit = true; pick = null;
  build();
}

// ---------- the sketches ----------
function build() {
  if (!SRC) { BASE = null; SL = SI.map(() => null); panel(); draw(); return; }
  const f = formatOf(S.format), st = GP ? stampOf(f, stripesNow()) : null, fit = st ? fitWindow(st, f, SRC.box.w, SRC.box.h, S.brush, marginNow()) : fitV(f, SRC.box.w, SRC.box.h, S.brush, marginNow(), MUI), W = fit.N * S.brush, R = fit.R;   // GEN-POST: the car in its stamp's window
  const g = canvasOf(W, R).getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(SRC.img, SRC.box.x, SRC.box.y, SRC.box.w, SRC.box.h, 0, 0, W, R);
  const img = g.getImageData(0, 0, W, R), rgba = img.data, mask = new Uint8Array(W * R), wk = SRC.work, wb = SRC.wb;
  for (let y = 0; y < R; y++) for (let x = 0; x < W; x++) {
    const wx = Math.min(wk.w - 1, Math.floor(wb.x + (x + 0.5) * wb.w / W)), wy = Math.min(wk.h - 1, Math.floor(wb.y + (y + 0.5) * wb.h / R)), i = y * W + x;
    mask[i] = wk.mask[wy * wk.w + wx] || rgba[4 * i + 3] < 128 ? 1 : 0;
  }
  BASE = { f, fit, st, W, R, B: binsOf(rgba, mask, fit.N, R, S.brush), title: SRC.name.replace(/\.[^.]+$/, ''), ...(GP ? { img: { rgba: rgba.slice(), mask, W, R } } : {}) };   // GEN-POST: the image again, turned, for Layer 2
  for (let i = 0; i < W * R; i++) if (mask[i]) rgba[4 * i + 3] = 0;
  BASE.photo = canvasOf(W, R); BASE.photo.getContext('2d').putImageData(img, 0, 0);
  only = null;
  SL = SI.map(slotOf);
  panel(); draw();
  estimateAll();
}
function slotOf(i) {
  const k = S.slots[i], o = { id: GF1 ? 'gen-f1' : GP ? 'gen-post' : 'gen-v', title: BASE.title, ...(CAR ? { side: Math.max(BASE.fit.field.w, BASE.fit.field.h) } : {}) };   // GEN-F1, GEN-POST: the canon by the car's field
  const sk = { ...BASE, k, ...(GP ? crossSketch(BASE.B, BASE.fit, BASE.f, k, BASE.img, o) : sketchV(BASE.B, BASE.fit, BASE.f, k, o)), est: null };
  if (GP) { sk.cross = sk.pic; sk.pic0 = stampCard(sk.cross, BASE.st); sk.pic = swapped(sk.pic0); }   // its stamp round it, Layer 0; THE JARS' 🔄 on it
  sk.lines = Object.fromEntries(sk.pic.jars.map(j => [j.id, dabLine(j)]));
  sk.cells = sk.pic.jars.reduce((a, j) => a + j.cells.length, 0);
  return sk;
}
function buildSlot(i) {
  if (!BASE) return;
  SL[i] = slotOf(i); only = null;
  panel(); draw();
  estimateAll();
}
// GOGH's run of it, counted: its list, a dab a run on a dip of its own, the J3, plotRun — the time, the dips (est.); nothing sent
const DIP_S = 5.5;   // a dip from the cup at hand, s (GEN-F's, est.): a new frame's canvas has no Here, its dips added
function runOf(pic, frame = formatOf(S.format).frame) {
  try {
    const P = GP ? postPasses(pic, { gap: gapNow() }) : passesV(pic, { gap: gapNow() }), R = rowsOf(pic, P, R3.every, FORMG.lap, false, { slack: R3.slack, j3: R3.j3, brush: GP ? postRunsOf : dabRunsOf }), W = reach();   // GEN-POST's stamp FORM-G's
    const here = { x: (W.x.min + W.x.max) / 2, y: (W.y.min + W.y.max) / 2 };
    const r = plotRun({ ...DEFAULTS, speed: 25, travel: 100, tail: 3, lift: true, ink: true, snake: true, pause: false, cup: cupOf({ hand: { on: true } }), hover: ELBOW_HOVER, press: 0, noDipUnder: 0, rows: R.ps.length, ...(frame ? {} : { here }) },
      R.groups.map((g, k) => ({ key: 'DRAG', ps: g.map(i => R.ps[i]), why: k ? 'the next jar' : null })));
    const dips = frame ? R.ps.length : r.dips;
    return { seconds: r.seconds + (frame ? dips * DIP_S : 0), dips, lines: P.length, mm: P.reduce((a, q) => a + q.mm, 0) };
  } catch (e) { return { fail: String(e?.message || e) }; }
}
let ESTQ = 0;
function estimateAll() {
  const q = ++ESTQ, order = [S.focus, ...SI.filter(i => i !== S.focus)];
  const next = n => {
    if (q !== ESTQ || n >= order.length) return;
    const sk = SL[order[n]];
    if (sk && !sk.est) {
      if (GP) { const z = runOf(layerOf(sk.pic, 0)), a = runOf(layerOf(sk.pic, 1)), b = runOf(layerOf(sk.pic, 2)), all = [z, a, b], fail = all.find(q => q.fail)?.fail; sk.est = fail ? { fail } : { seconds: z.seconds + a.seconds + b.seconds, dips: z.dips + a.dips + b.dips, lines: z.lines + a.lines + b.lines, mm: z.mm + a.mm + b.mm, L0: z, L1: a, L2: b }; }
      else sk.est = runOf(sk.pic);
      panel(); draw();
    }
    setTimeout(() => next(n + 1), 10);
  };
  setTimeout(() => next(0), 20);
}

// ---------- the panel ----------
function panel() {
  const f = formatOf(S.format), F = fieldV(f, S.brush, marginNow(), MUI), Rf = reachV(f, S.brush), m = marginNow(), SK = cur();
  $('#formats').innerHTML = FORMATS.map(q => `<button class="btn${q.id === S.format ? ' on' : ''}${q.frame ? ' frame' : ''}" data-f="${q.id}" title="A canvas ${q.w / 10} × ${q.h / 10} cm: ${q.w / 10} across Y, ${q.h / 10} along X, as GOGH lays it${q.frame ? ` — for a new frame: today the brush reaches ${GEN.across} × ${GEN.along} mm; a sketch to look at, nothing to run` : ''}${q.test ? ' — for tests, LAB\'s canvas' : ''}">${q.w / 10} × ${q.h / 10}${q.frame ? '<i>new frame</i>' : q.test ? '<i>tests</i>' : ''}</button>`).join('');
  const mSay = m ? `, ${m} mm in from it on every side: <b>${F.w} × ${F.h} mm</b>` : '';
  const ST = GP ? stampOf(f) : null;
  $('#fieldRead').innerHTML = GP ? `The stamp on the ${f.w / 10} × ${f.h / 10}: <b>${ST.nx} × ${ST.ny} teeth</b>, ${ST.pitch} mm apart, bites r ${ST.r}, <b>${ST.w} × ${ST.h} mm</b>, ${ST.x0} mm in from the canvas's sides (the nib's reach ${acrossV(NIB_MM)} across); its frame ${ST.band} mm, the window <b>${ST.win.w} × ${ST.win.h} mm</b>, cream. The car in the window, Margins · zoom ${m} mm in from it on every side: <b>${ST.win.w - 2 * m} × ${ST.win.h - 2 * m} mm</b>; the canon of the jars by its long side, Layer 2 in the same jars. Layer 0, the stamp: FORM-G's zones — a row of the stamp at a time, top down, its drops first, then the snake and back (est.)`
    + (SK ? `; the car <b>${SK.W} × ${SK.R} mm</b>, ${SK.fit.N} columns ${SK.fit.pitch} mm apart, on the stamp's own (est.).` : '.')
    : GF1 ? `The car's field in the 40 × 40: <b>${F.w} × ${F.h} mm</b>, Margins · zoom ${m} mm in from every side (0 … ${MUI[1]}: the car 40 … 20 cm); the canon of the jars by its long side. On F1 it lies as it is, dragged from the library onto the track — never scaled there`
    + (SK ? `; the car <b>${SK.W} × ${SK.R} mm</b>, ${SK.fit.N} columns ${SK.fit.pitch} mm apart, in the middle.` : '.') : (f.frame ? `<span class="warn">For a new frame:</span> today the brush reaches ${GEN.across} × ${GEN.along} mm; the field here the canvas itself, 30 mm in, ${Rf.w} × ${Rf.h} mm (est.)${mSay}`
    : wholeV(f, S.brush) ? `The whole canvas, ${Rf.w} × ${Rf.h} mm${m ? '' : ', edge to edge'}: within the reach, ${acrossV(S.brush)} × ${GEN.along} for the ${S.brush} mm brush${mSay}`
    : `The field the brush reaches on it: ${Rf.w} × ${Rf.h} mm, ${acrossV(S.brush)} across for the ${S.brush} mm brush (est.)${mSay}`)
    + (SK ? `; the picture <b>${SK.W} × ${SK.R} mm</b>, ${SK.fit.N} columns ${SK.fit.pitch} mm apart, in the middle.` : '.');
  $('#brushes').innerHTML = BRUSHES.map(b => `<button class="btn${b === S.brush ? ' on' : ''}" data-b="${b}" title="The brush ${b} mm: the picture's columns ${b} mm apart, every dab ${b} mm wide, ${dabOf(b).min} … ${dabOf(b).max} mm long, ≈ ${dabOf(b).aim} — ${b === NIB_MM ? 'the metal nib, the one on the machine: 1 and ½, every dab a stamp, the ½ of the lightest and the darkest on top, Layer 2 (GOGH/IMG_3611)' : b === 5 ? 'FORM-G\'s soft brush' : 'a soft brush, finer, more dabs and more time'}">${b} mm</button>`).join('');
  for (const [k, v, say] of [['margin', m, x => `${x} mm`], ['gap', gapNow(), x => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fmt(Math.abs(x), 1)} mm`], ['wide', wideNow(), x => `${fmt(x, 1)} mm`]]) { const sl = $(`#${k}Sl`); if (document.activeElement !== sl) sl.value = v; $(`#${k}Now`).textContent = say(v); }
  $('#kNow').textContent = S.slots[S.focus]; $('#kSl').value = S.slots[S.focus];
  $('#kSay').textContent = `screen ${S.focus + 1}${SK ? ` → ${paintsOf(GP ? { jars: SK.pic.jars.filter(j => !j.postage) } : SK.pic)} jars` : ''}`;
  const lo = KR[0], hi = KR[1];
  $('#kMarks').innerHTML = S.slots.map((k, i) => `<b data-slot="${i}" class="${i === S.focus ? 'on' : ''}${i === pick ? ' pick' : ''}" style="left:calc(9px + (100% - 18px) * ${(k - lo) / (hi - lo)})" title="Screen ${i + 1}: ${k} colours${SL[i] ? ` → ${paintsOf(SL[i].pic)} jars` : ''} — a click selects it">${i + 1}</b>`).join('');
  [...$('#views').children].forEach(b => b.classList.toggle('on', b.dataset.view === S.view));
  document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('on', b.dataset.bg === S.ground));
  const ok = pick !== null && !!SL[pick];
  $('#btnApprove').disabled = !ok;
  $('#btnApprove').textContent = ok ? `🐾 APPROVE ${pick + 1} · ${SL[pick].k} colours` : '🐾 APPROVE';
  if (BASE && !ok && !/Approved/.test($('#approveRead').textContent)) $('#approveRead').innerHTML = `Choose a screen: ${NS > 2 ? '1, 2 or 3' : '1 or 2'}.`;
  if (!SK) { $('#sketchRead').innerHTML = 'Open a picture on the left.'; $('#jarList').innerHTML = ''; $('#jarsHint').textContent = ''; $('#stats').textContent = `${f.w / 10} × ${f.h / 10} cm`; return; }
  const long = CAR ? Math.max(SK.fit.field.w, SK.fit.field.h) : Math.max(f.w, f.h), e = SK.est, n = paintsOf(GP ? { jars: SK.pic.jars.filter(j => !j.postage) } : SK.pic), nL = SK.pic.jars.filter(j => j.late).length;   // GEN-POST: the car's jars, the stamp's two apart
  $('#sketchRead').innerHTML = `<b>Screen ${S.focus + 1}:</b> <b>${SK.asked}</b> colours asked, ${SK.made} paint a dab; <b>${n} jars</b> by the canon of the jars (a jar with less line than ${CAR ? 'the car\'s field\'s' : 'the canvas\'s'} long side, ${long / 10} cm, into its nearest; ΔE 25 at most)`
    + `${SK.kept.length ? `, ${SK.kept.length} short kept, nothing near` : ''}. <b>${SK.dabs} dabs</b> of the ${SK.fit.pitch} mm brush${GP ? ` — ${SK.v.dabs} upright, Layer 1, and ${SK.h?.dabs ?? 0} across, Layer 2 —` : ''}, ${dabOf(SK.fit.pitch).min} … ${dabOf(SK.fit.pitch).max} mm, ≈ ${dabOf(SK.fit.pitch).aim}, a dip each; `
    + (e ? (e.fail ? `<span class="warn">the time not counted: ${esc(e.fail)}</span>` : `${fmt(e.mm / 1000, 1)} m of brush, ${e.lines} lines of the list, ${e.dips} dips, <b>≈ ${hm(e.seconds)}</b> on the machine${GP && e.L1 ? ` — STAMP ≈ ${hm(e.L0.seconds)}, ${e.L0.dips} dips; VERTICAL ≈ ${hm(e.L1.seconds)}; HORIZONTAL ≈ ${hm(e.L2.seconds)}` : ''}, the jars' changes by hand apart.`) : 'counting the time …')
    + ' A sketch: every dab flat in its jar\'s colour, no brush model (est.).';
  $('#jarsHint').textContent = `${GP ? `the stamp's ${SK.pic.jars.filter(j => j.postage).length} · ` : ''}${n}, light to dark${nL ? ` · ${nL} again, Layer 2` : ''}`;
  const by = Object.fromEntries(SK.pic.jars.flatMap(j => [[j.of ?? j.id, j], [j.id, j]])), dabs = j => j.cells.reduce((a, c) => a + c.legs.length, 0);
  $('#jarList').innerHTML = SK.pic.jars.map((j, i) => `${j.late && !SK.pic.jars[i - 1]?.late ? `<li class="sep">${GP ? `${LAYER_SAY[2]}, on the dry first` : 'Layer 2 · the ½ on the dry first'}</li>` : ''}${GP && j.postage && !i ? `<li class="sep">${LAYER_SAY[0]}</li>` : ''}${GP && !j.postage && !j.late && (!i || SK.pic.jars[i - 1].postage) ? `<li class="sep">${LAYER_SAY[1]}, on the dry stamp</li>` : ''}<li data-id="${j.id}"${j.id === only ? ' class="only"' : ''} title="${esc(j.name)} ${j.hex}: ${dabs(j)} dabs, ${j.cells.length} stacks, ${fmt(SK.lines[j.id] / 1000, 2)} m">`
    + `<span class="no">${i + 1}</span><span class="sw" style="background:${j.hex}"></span><span class="nm">${esc(j.name)} <em>${j.hex}</em></span><span class="tg">${dabs(j)} · ${fmt(SK.lines[j.id] / 1000, 1)} m</span>${GP ? `<button class="swap" data-swap="${esc(j.was?.hex ?? j.hex)}" title="🔄 Replace: paint ${esc(j.was?.name ?? j.name)} with one of your jars — both its lines, Layer 1 and 2" aria-label="Replace ${esc(j.name)}">🔄</button>` : ''}</li>${GP && j.postage && !SK.pic.jars[i + 1]?.postage ? stripesRow() : ''}`).join('')
    + (SK.out.length ? `<li class="sep">Into another jar, the canon · ${SK.out.length}</li>` + SK.out.map(q => `<li class="gone" title="${q.hex}: ${fmt(q.line / 1000, 2)} m, under ${long / 10} cm — its dabs to ${esc(by[q.into]?.name)}, ΔE ${fmt(q.de, 1)}">`
      + `<span class="no"></span><span class="sw" style="background:${q.hex}"></span><span class="nm">→ ${esc(by[q.into]?.name)} <em>ΔE ${fmt(q.de, 0)}</em></span><span class="tg">${fmt(q.line / 1000, 2)} m</span></li>`).join('') : '');
  $('#stats').textContent = `${f.w / 10} × ${f.h / 10} cm · screen ${S.focus + 1}${pick !== null ? `, ${pick + 1} chosen` : ''} · ${n} jars · ${SK.dabs} dabs`;
}

// ---------- the stage ----------
const V = { s: 1, x: 0, y: 0, fit: true }, HEAD = 22;
const cellsOf = rc => { const n = BASE && S.view !== 'picture' ? NS : 1, w = rc.width / n; return Array.from({ length: n }, (_, i) => ({ i, x: i * w, w, h: rc.height })); };
// a dab as GOGH draws it, flat: a stone of the nib, as wide as Width, its corners round, a hair of the canvas between two in a column (goghplan.js, tileOf; est.)
// — capsules till 2026-11-25 (the owner: "bring the strokes in GOGH to what I see in GEN-V"): the two screens one shape
function stonesPath(g, j, X, Y, w) {
  g.beginPath();
  if (j.postage) { const c = NIB_MM / 2; for (const cl of j.cells) for (const [x, a, b] of cl.legs) g.rect(X(x - c), Y(Math.max(a, b)), X(x + c) - X(x - c), Y(Math.min(a, b)) - Y(Math.max(a, b))); return; }   // GEN-POST's stamp, a zone: smeared flat
  for (const c of j.cells) for (const l of c.legs) turnLeg(l, tileOf(l[0], l[1], l[2], { gap: gapNow(), wide: w })).forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)));   // GEN-POST's Layer 2 turned
}
function dabsPath(g, j, X, Y, w) {
  g.beginPath();
  for (const c of j.cells) for (const l of c.legs) { const [a, b] = dabOnScreen(l[1], l[2], gapNow(), w), [p, q] = turnLeg(l, [[l[0], a], [l[0], b]]); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(q[0]), Y(q[1])); }
}
function draw() {
  const cv = $('#cv'), dpr = devicePixelRatio || 1, rc = cv.getBoundingClientRect();
  if (!rc.width || !rc.height) return;
  cv.width = Math.round(rc.width * dpr); cv.height = Math.round(rc.height * dpr);
  const g = cv.getContext('2d'), f = formatOf(S.format), cells = cellsOf(rc), dark = S.ground === 'black', F = reachV(f, S.brush);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = themeColor('--table', '#D9D4CA'); g.fillRect(0, 0, rc.width, rc.height);
  if (V.fit) { const pad = 18, c = cells[0]; V.s = Math.min((c.w - 2 * pad) / f.w, (c.h - 2 * pad - HEAD) / f.h); V.x = (c.w - f.w * V.s) / 2; V.y = HEAD + (c.h - HEAD - f.h * V.s) / 2; }
  for (const c of cells) {
    const sk = cells.length === NS ? SL[c.i] : cur(), X = x => c.x + V.x + x * V.s, Y = y => V.y + (f.h - y) * V.s;
    g.save(); g.beginPath(); g.rect(c.x, 0, c.w, c.h); g.clip();
    g.save(); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 14; g.shadowOffsetY = 3; g.fillStyle = BG[S.ground]; g.fillRect(X(0), Y(f.h), f.w * V.s, f.h * V.s); g.restore();
    if (!wholeV(f, S.brush)) {                                       // the reach's contour where it cuts the canvas: 60 × 60 and up (the margins none: the picture shows them)
      g.save(); g.setLineDash([5, 4]); g.strokeStyle = dark ? 'rgba(236,232,225,.35)' : 'rgba(125,119,109,.55)'; g.lineWidth = 1;
      g.strokeRect(X((f.w - F.w) / 2), Y((f.h + F.h) / 2), F.w * V.s, F.h * V.s); g.restore();
    }
    if (!BASE) {
      g.fillStyle = dark ? 'rgba(236,232,225,.6)' : themeColor('--mute', '#7D776D'); g.font = '13px "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center';
      g.fillText(`${f.w / 10} × ${f.h / 10} cm — open a picture on the left`, X(f.w / 2), Y(f.h / 2)); g.restore(); continue;
    }
    if (S.view === 'picture') { g.imageSmoothingEnabled = true; g.drawImage(BASE.photo, X(BASE.fit.left), Y(f.h - BASE.fit.top), BASE.W * V.s, BASE.R * V.s); g.restore(); continue; }
    if (sk) {
      const here = c.i === S.focus, o = here ? only : null, wm = wideNow(), J = sk.pic.jars.filter(j => j.postage || (S.view === 'v' ? !j.late : S.view === 'h' ? j.late : true));   // GEN-POST's 1 · vertical, 2 · horizontal
      g.lineCap = 'round';
      if (S.view === 'drag') {                                     // the dabs thin, in their order: the brush's way through a jar's stacks, the air between them dotted
        for (const j of J) { g.globalAlpha = 0.16; g.fillStyle = j.hex; stonesPath(g, j, X, Y, wm); g.fill(); if (j.contour) { g.globalAlpha = 1; g.strokeStyle = j.hex; g.lineWidth = Math.max(1, 0.5 * V.s); g.beginPath(); contourPath(g, j.contour, X, Y, -V.s); g.stroke(); } }
        for (const j of J) {
          if (o && j.id !== o) continue;
          g.globalAlpha = 1; g.strokeStyle = j.hex; g.lineWidth = Math.max(1, 0.5 * V.s); g.setLineDash([]); dabsPath(g, j, X, Y, 0); g.stroke();
          g.globalAlpha = 0.5; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath();
          j.cells.forEach((q, i) => { const l = q.legs[0], p = j.cells[i - 1]?.legs.at(-1); if (p) { const e = turnLeg(p, [[p[0], p[2]]])[0], s0 = turnLeg(l, [[l[0], l[1]]])[0]; g.moveTo(X(e[0]), Y(e[1])); g.lineTo(X(s0[0]), Y(s0[1])); } });
          g.stroke(); g.setLineDash([]);
        }
      } else for (const j of J) {
        g.globalAlpha = o && j.id !== o && j.of !== o ? 0.16 : 1; g.fillStyle = j.hex; stonesPath(g, j, X, Y, wm); g.fill();
        if (j.contour) { g.strokeStyle = j.hex; g.lineWidth = NIB_MM * V.s; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); contourPath(g, j.contour, X, Y, -V.s); g.stroke(); }   // the stamp's contour, its arcs
      }
      g.globalAlpha = 1;
    }
    g.restore();
    if (cells.length < NS || cells.length < 2) continue;
    const chosen = c.i === pick, e = sk?.est, t = e && !e.fail ? ` · ≈ ${hm(e.seconds)}` : '';
    g.font = `${c.i === S.focus ? 600 : 400} 12px "SF Mono", ui-monospace, Menlo, monospace`; g.textAlign = 'left';
    g.fillStyle = chosen ? '#EB7A25' : c.i === S.focus ? themeColor('--ink', '#24221F') : themeColor('--mute', '#7D776D');
    g.fillText(`${c.i + 1} · ${S.slots[c.i]} colours${sk ? ` → ${paintsOf(GP ? { jars: sk.pic.jars.filter(j => !j.postage) } : sk.pic)} jars · ${sk.dabs} dabs${t}` : ''}${chosen ? ' · chosen' : ''}`, c.x + 12, 16);
    if (chosen) { g.save(); g.strokeStyle = '#EB7A25'; g.lineWidth = 2.5; g.strokeRect(c.x + 3, 3, c.w - 6, c.h - 6); g.restore(); }
    else if (c.i === S.focus) { g.save(); g.strokeStyle = 'rgba(125,119,109,.5)'; g.lineWidth = 1; g.setLineDash([4, 4]); g.strokeRect(c.x + 3.5, 3.5, c.w - 7, c.h - 7); g.restore(); }
  }
}
let raf = 0;
const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
addEventListener('resize', kick);
addEventListener('rembrandt-night', kick);
const cv = $('#cv');
cv.addEventListener('wheel', e => {
  e.preventDefault();
  const r = cv.getBoundingClientRect(), cw = r.width / cellsOf(r).length, mx = (e.clientX - r.left) % cw, my = e.clientY - r.top, k = Math.exp(-e.deltaY * 0.0015);
  V.fit = false; V.x = mx - (mx - V.x) * k; V.y = my - (my - V.y) * k; V.s *= k; kick();
}, { passive: false });
let pan = null;
cv.addEventListener('pointerdown', e => { pan = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y }; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => { if (!pan || Math.hypot(e.clientX - pan.x, e.clientY - pan.y) < 4) return; V.fit = false; V.x = pan.vx + e.clientX - pan.x; V.y = pan.vy + e.clientY - pan.y; kick(); });
cv.addEventListener('pointerup', e => {
  const p = pan; pan = null; cv.classList.remove('drag');
  if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4 || !BASE || S.view === 'picture') return;
  const r = cv.getBoundingClientRect(), i = Math.min(NS - 1, Math.floor((e.clientX - r.left) / (r.width / NS)));
  choose(i);
});
function choose(i) {
  if (pick === i) { kick(); return; }
  pick = i; S.focus = i; only = null; save();
  $('#approveRead').innerHTML = '';
  panel(); kick();
}
cv.addEventListener('dblclick', () => { V.fit = true; kick(); });

// ---------- the keys ----------
$('#formats').onclick = e => { const b = e.target.closest('[data-f]'); if (!b || b.dataset.f === S.format) return; S.format = b.dataset.f; save(); V.fit = true; build(); };
$('#brushes').onclick = e => { const b = e.target.closest('[data-b]'); if (!b || +b.dataset.b === S.brush) return; S.brush = brushOf(b.dataset.b); save(); V.fit = true; pick = null; build(); };
function setDab(k, v) {
  if (k === 'margin') { const now = marginOf(v, MUI); if (now === marginNow()) return panel(); S.margins = { ...S.margins, [S.format]: now }; save(); V.fit = true; pick = null; return build(); }
  const now = k === 'gap' ? dabGapOf(v, S.brush) : dabWideOf(v, S.brush);
  if (k === 'gap') { if (now === gapNow()) return panel(); S.gaps = { ...S.gaps, [S.brush]: now }; SL.forEach(sk => { if (sk) sk.est = null; }); save(); panel(); kick(); estimateAll(); }
  else { if (now === wideNow()) return panel(); S.wide = { ...S.wide, [S.brush]: now }; save(); panel(); kick(); }
}
document.querySelectorAll('.dabsl input[data-dab]').forEach(sl => {
  if (sl.dataset.dab === 'margin') { sl.max = MUI[1]; sl.oninput = () => { $('#marginNow').textContent = `${marginOf(sl.value, MUI)} mm`; }; sl.onchange = () => setDab('margin', +sl.value); }   // the sketches made again on letting go
  else sl.oninput = () => setDab(sl.dataset.dab, +sl.value);
});
document.querySelectorAll('.dabsl button[data-dab]').forEach(b => { b.onclick = () => setDab(b.dataset.dab, (b.dataset.dab === 'gap' ? gapNow() : b.dataset.dab === 'margin' ? marginNow() : wideNow()) + +b.dataset.step); });
$('#kSl').min = KR[0]; $('#kSl').max = KR[1];
$('#kSl').oninput = () => { $('#kNow').textContent = $('#kSl').value; };
$('#kSl').onchange = () => { S.slots[S.focus] = kOf($('#kSl').value); save(); buildSlot(S.focus); };
$('#kMarks').onclick = e => { const b = e.target.closest('[data-slot]'); if (b) choose(+b.dataset.slot); };
document.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { S.ground = b.dataset.bg; save(); panel(); kick(); });
$('#views').onclick = e => { const b = e.target.closest('[data-view]'); if (!b) return; S.view = b.dataset.view; save(); V.fit = true; panel(); kick(); };
$('#jarList').onclick = e => { const k = e.target.closest('[data-stripes]'); if (k) { e.stopPropagation(); return setStripes(k.dataset.stripes, k.dataset.v); } const sw = e.target.closest('[data-swap]'); if (sw) { e.stopPropagation(); return swapShow(sw); } const li = e.target.closest('li[data-id]'); if (!li) return; only = only === li.dataset.id ? null : li.dataset.id; [...$('#jarList').children].forEach(q => q.classList.toggle('only', q.dataset.id === only)); kick(); };
$('#file').onchange = e => { const f = e.target.files?.[0]; if (f) { keepPic(f, f.name); openPic(f, f.name); } e.target.value = ''; };
for (const el of [$('#drop'), $('#stage')]) {
  el.addEventListener('dragover', e => { e.preventDefault(); $('#drop').classList.add('over'); });
  el.addEventListener('dragleave', () => $('#drop').classList.remove('over'));
  el.addEventListener('drop', e => { e.preventDefault(); $('#drop').classList.remove('over'); const f = e.dataTransfer?.files?.[0]; if (f && /^image\//.test(f.type)) { keepPic(f, f.name); openPic(f, f.name); } });
}

// APPROVE: the sketch as a file, for the final work — GOGH's json (pic) and what made it; the owner saves it in Rembrandt/GOGH/
export function approvalOf(src, sk, s, when = new Date()) {
  const by = Object.fromEntries(sk.pic.jars.flatMap(j => [[j.of ?? j.id, j.name], [j.id, j.name]]));
  return {
    tool: TOOL, note: GP ? 'A postage stamp and a car in it the owner approved, for POST: Layer 0 the stamp, its grey frame and cream window, FORM-G\'s zones; Layer 1 the car upright, the nib; Layer 2 the same jars across, the angled brush, left to right; the format, the margins, the colours, the jars and every dab. Flat colours, no brush model (est.). Its card in LIB-POST and POST.' : GF1 ? 'A car in dabs the owner approved, for F1: its 40 × 40 field, the margins, the colours, the jars and every dab. Flat colours, no brush model (est.). Its card in LIB-F1, dragged from F1\'s library onto the track.' : 'A sketch in dabs the owner approved, for GOGH: the format, the colours, the jars and every dab. Flat colours, no brush model (est.). GOGH/generator/genvpic.py makes it a card of GOGH\'s library.',
    approved: when.toISOString(), image: { name: src.name, w: src.w, h: src.h, box: [src.box.x, src.box.y, src.box.w, src.box.h].map(v => Math.round(v)), ground: src.ground },
    format: s.format, colours: sk.k, screen: s.screen, ground: s.ground, brush: sk.fit.pitch, gap: s.gapNow, wide: s.wideNow, margin: s.marginNow, field_mm: s.field, made: sk.made, picture_mm: [sk.W, sk.R], columns: sk.fit.N, left: sk.fit.left, top: sk.fit.top,
    jars: sk.pic.jars.map(j => ({ name: j.name, hex: j.hex, dabs: j.cells.reduce((a, c) => a + c.legs.length, 0), line_m: +(sk.lines[j.id] / 1000).toFixed(2) })),
    out: sk.out.map(q => ({ hex: q.hex, line_m: +(q.line / 1000).toFixed(2), into: by[q.into], de: +q.de.toFixed(1) })),
    counts: { dabs: sk.dabs, stacks: sk.cells, ...(sk.est && !sk.est.fail ? { brush_m: +(sk.est.mm / 1000).toFixed(1), lines: sk.est.lines, dips: sk.est.dips, minutes_est: Math.round(sk.est.seconds / 60) } : {}) },
    gen: GEN, dab: dabOf(sk.fit.pitch), pic: sk.pic,
  };
}
// APPROVE 🐾 (the owner, 2026-11-22, the evening: "why do I download to the desktop at all … on the principle of library.html, without extra moves: I press
// APPROVE (add a paw 🐾, by the way) and the picture appears in Library-V"): the card made here (goghplan.js's cardOfSketch, its jpg as genvpic.py renders
// it), rembrandt.py's /genv/approve writes the sketch into GOGH/ and the card into GOGH's library, first; LIB-V told at once. A rembrandt.py of before
// (no /genv/approve: 404 to a probe of two bytes) — the file as before, to Downloads
const BC = typeof BroadcastChannel === 'function' ? new BroadcastChannel(GF1 ? 'rembrandt.genf1' : GP ? 'rembrandt.genpost' : 'rembrandt.genv') : null, APPROVE_URL = GF1 ? '/genf1/approve' : GP ? '/genpost/approve' : '/genv/approve';
const CARD_PPM = 3, GESSO_CARD = '#FBFAF7';   // genvpic.py's PPM and GESSO
function cardJpg(pic, gap, wide) {
  const W = pic.w, H = pic.h, c = canvasOf(Math.round(W * CARD_PPM), Math.round(H * CARD_PPM)), g = c.getContext('2d'), r = (wide || 0.96 * pic.pitch) / 2, P = CARD_PPM;
  g.fillStyle = GESSO_CARD; g.fillRect(0, 0, c.width, c.height);
  for (const j of pic.jars) {
    g.fillStyle = j.hex;
    if (j.contour) { g.strokeStyle = j.hex; g.lineWidth = NIB_MM * P; g.lineJoin = 'round'; g.beginPath(); contourPath(g, j.contour, x => x * P, y => (H - y) * P, -P); g.stroke(); }   // POST's stamp, its arcs
    for (const cl of j.cells) for (const [x, a, b, ang] of cl.legs) {
      if (j.postage) { g.fillRect((x - NIB_MM / 2) * P, (H - Math.max(a, b)) * P, NIB_MM * P, Math.abs(a - b) * P); continue; }   // POST's stamp, flat
      const top = Math.max(a, b) - gap / 2, bot = Math.min(a, b) + gap / 2;
      g.beginPath();
      if (ang) turnLeg([x, a, b, ang], tileOf(x, a, b, { gap, wide: 2 * r })).forEach(([u, v], i) => i ? g.lineTo(u * P, (H - v) * P) : g.moveTo(u * P, (H - v) * P));   // POST's Layer 2, turned
      else g.roundRect((x - r) * P, (H - top) * P, 2 * r * P, (top - bot) * P, Math.min(NIB.r, r, (top - bot) / 2) * P);   // the nib's stone (tileOf)
      g.fill();
    }
  }
  return c.toDataURL('image/jpeg', 0.92);
}
async function approveServer() {   // true: rembrandt.py has /genv/approve
  try { const r = await fetch(APPROVE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); return r.status === 400; } catch { return false; }
}
$('#btnApprove').onclick = async () => {
  const SK = pick !== null ? SL[pick] : null;
  if (!SK) return;
  const base = SRC.name.replace(/\.[^.]+$/, ''), f = formatOf(S.format);
  const F = fieldV(formatOf(S.format), S.brush, marginNow(), MUI), name = `${base} · ${TOOL} · ${S.format}${CAR ? ` · ${(GP ? SK.fit.field.w : F.w) / 10} cm` : ''} · ${SK.fit.pitch} mm · ${SK.k}.json`, sk = approvalOf(SRC, SK, { ...S, screen: pick + 1, wideNow: wideNow(), gapNow: gapNow(), marginNow: marginNow(), field: [F.w, F.h] });
  const said = t => { $('#approveRead').innerHTML = t; }, btn = $('#btnApprove');
  btn.disabled = true; said('🐾 …');
  try {
    if (GP) {                                                                         // GEN-POST: the picture in its stamp, into LIB-POST
      const T = await postCard(SK, base);
      sk.card = T.card;
      if (await approveServer()) {
        const r = await fetch(APPROVE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sketch: sk, name, card: T.card, jpg: T.jpg }) });
        const o = await r.json().catch(() => ({}));
        if (!r.ok || !o.ok) return said(`<span class="warn">Not approved: ${esc(o.message || r.status)}</span>`);
        BC?.postMessage({ approved: o.id });
        return said(`<span title="In POST's library too (a reload of POST shows it, not during a run). The sketch: POST/cars/${esc(o.sketch)}">🐾 Approved: <b>${esc(o.title)}</b> → <a href="libpost.html">LIB-POST</a></span>`);
      }
      const body = JSON.stringify(sk, null, 1), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return said(`<span title="rembrandt.py is the one before LIB-POST: restart it (not during a run), and APPROVE puts a picture straight in LIB-POST and POST">Approved: <b>${esc(name)}</b> → Downloads · <span class="warn">restart rembrandt.py</span></span>`);
    }
    if (await approveServer()) {
      const shelf = (await (await fetch('formg/porsche-red-k.json', { cache: 'no-store' })).json()).jars ?? [], d = dabOf(SK.fit.pitch);
      const card = cardOfSketch(sk, shelf, { id: idOfSketch(base, GF1 ? `${F.w / 10}cm` : S.format, SK.fit.pitch, SK.k), title: `${base} · ${GF1 ? 'car' : 'dabs'}`,
        sub: GF1 ? `a car ${SK.W / 10} × ${SK.R / 10} cm in a field of ${F.w / 10} × ${F.h / 10}, the ${SK.fit.pitch} mm nib: ${SK.dabs} dabs of ${d.min} … ${d.max} mm, ≈ ${d.aim}; GEN-F1's screen ${pick + 1}, ${SK.k} colours, as approved (est.)`
          : `${f.w / 10} × ${f.h / 10}, the ${SK.fit.pitch} mm brush: ${SK.dabs} dabs of ${d.min} … ${d.max} mm, ≈ ${d.aim}; GEN-V's screen ${pick + 1}, ${SK.k} colours, as approved (est.)` });
      const r = await fetch(APPROVE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sketch: sk, name, card, jpg: cardJpg(card, sk.gap, sk.wide) }) });
      const o = await r.json().catch(() => ({}));
      if (!r.ok || !o.ok) return said(`<span class="warn">Not approved: ${esc(o.message || r.status)}</span>`);
      BC?.postMessage({ approved: o.id });
      return said(GF1 ? `<span title="In F1's library too (a reload of F1 shows it, not during a run): drag it onto the track. The sketch: F1/cars/${esc(o.sketch)}">🐾 Approved: <b>${esc(o.title)}</b> → <a href="libf1.html">LIB-F1</a></span>`
        : `<span title="First in GOGH's library too (a reload of GOGH shows it, not during a run). The sketch: GOGH/${esc(o.sketch)}">🐾 Approved: <b>${esc(o.title)}</b> → <a href="libv.html">LIB-V</a></span>`);
    }
    // a rembrandt.py of before: the file, as till now
    const body = JSON.stringify(sk, null, 1), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    said(`<span title="rembrandt.py is the one before 🐾: restart it (not during a run), and APPROVE puts a picture straight in LIB-V">Approved: <b>${esc(name)}</b> → Downloads · <span class="warn">restart rembrandt.py</span></span>`);
  } catch (e) { said(`<span class="warn">Not approved: ${esc(e?.message || e)}</span>`); }
  finally { btn.disabled = pick === null || !SL[pick]; }
};

// GEN-POST's card: the picture in its stamp as GEN-F1's card is made (cardOfSketch, its ≈ Jar hints, a Layer 2 line its jar's); its jpg
async function postCard(SK, base) {
  const shelf = (await (await fetch('formg/porsche-red-k.json', { cache: 'no-store' })).json()).jars ?? [], f = formatOf(S.format), st = BASE.st;
  const id = idOfSketch(`post ${base}`, S.format, SK.fit.pitch, SK.k);
  const card = cardOfSketch({ pic: SK.pic, gap: gapNow(), wide: wideNow() }, shelf, { id, title: `${base} · stamp`, sub: '' });
  const code = Object.fromEntries(card.jars.filter(j => !j.late).map(j => [j.id, j.code ?? '']));
  card.jars = card.jars.map(j => j.of && j.of in code ? { ...j, code: code[j.of] } : j);   // a Layer 2 line its jar's ≈ Jar hint: one jar, one hint
  const n = dabsIn(layerOf(card, 1)), m = dabsIn(layerOf(card, 2)), d = SK.est?.L0?.dips;
  Object.assign(card, { image: `post/${id}.jpg`, sub: `a postage stamp on ${f.w / 10} × ${f.h / 10}, ${st.nx} × ${st.ny} teeth, its window ${st.win.w / 10} × ${st.win.h / 10} cm cream, and in it a car ${SK.W / 10} × ${SK.R / 10} cm in two layers crossed: STAMP the nib, its contour in arcs and its stripes, FORM-G's zones${d ? `, ${d} dips` : ''}; VERTICAL the nib, ${n} dabs; HORIZONTAL the angled brush, ${m} dabs, left to right; GEN-POST's screen ${pick + 1}, ${SK.k} colours, ${paintsOf({ jars: card.jars.filter(j => !j.postage) })} jars and the stamp's ${card.jars.filter(j => j.postage).length} (est.)` });
  return { card, jpg: cardJpg(card, gapNow(), wideNow()) };
}

// THE JARS' 🔄 on GEN-POST (the owner, 2026-12-03: "I do not see 🔄 to replace the colours. And the icon is much needed"): a colour painted by one of his numbered
// jars — FORM-G's list (formgplan.js, myJarsOf: the red classic's and app/formg/jars.json's) — its name and hex the jar's, its dabs its own (as withJars on FORM-G
// and GOGH); both its lines, Layer 1 and 2; the stamp's creams and grey too. Kept in this browser by the colour's own hex (S.swaps), so the screens made again keep
// it; back to its own colour by its first row
S.swaps = S.swaps && typeof S.swaps === 'object' ? S.swaps : {};
let MYJARS = null;
async function myJars() {
  if (MYJARS) return MYJARS;
  const plans = await Promise.all(CLASSIC.map(id => fetch(`formg/${id}.json`, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)));
  let mine = {}; try { const r = await fetch('/jars', { cache: 'no-store' }); mine = r.ok ? (await r.json()).mine ?? {} : {}; } catch { try { mine = (await (await fetch('formg/jars.json', { cache: 'no-store' })).json()).mine ?? {}; } catch { } }
  return (MYJARS = myJarsOf(plans, mine));
}
function swapped(pic) {
  if (!Object.keys(S.swaps).length) return pic;
  return { ...pic, jars: pic.jars.map(j => { const q = S.swaps[j.hex]; return q ? { ...j, name: q.name, hex: q.hex, was: { name: j.name, hex: j.hex } } : j; }) };
}
function swapAll() { SL.forEach(sk => { if (sk?.pic0) sk.pic = swapped(sk.pic0); }); panel(); kick(); }
async function swapShow(btn) {
  const pop = $('#jarPop'), own = btn.dataset.swap, now = S.swaps[own], J = await myJars(), r = btn.getBoundingClientRect();
  const was = cur()?.pic0?.jars.find(j => j.hex === own);
  pop.innerHTML = `<p class="jp-h">🔄 ${esc(was?.name ?? own)} <em>${esc(own)}</em></p>`
    + `<button class="jp-row${now ? '' : ' on'}" data-jar=""><i class="sw" style="background:${own}"></i><span>Its own colour</span><em>${esc(own)}</em></button>`
    + J.map(q => `<button class="jp-row${now?.name === q.name ? ' on' : ''}" data-jar="${esc(q.name)}" data-hex="${q.hex}"><i class="sw" style="background:${q.hex}"></i><span>${esc(q.name)}</span><em>${q.hex}</em></button>`).join('');
  pop.style.top = `${Math.max(8, Math.min(innerHeight - 420, r.top - 40))}px`; pop.style.left = `${Math.max(8, r.left - 270)}px`; pop.hidden = false;
  pop.onclick = e => {
    const b = e.target.closest('[data-jar]'); if (!b) return;
    if (b.dataset.jar) S.swaps = { ...S.swaps, [own]: { name: b.dataset.jar, hex: b.dataset.hex } }; else { const { [own]: _, ...rest } = S.swaps; S.swaps = rest; }
    save(); pop.hidden = true; swapAll();
  };
}
addEventListener('pointerdown', e => { const pop = $('#jarPop'); if (pop && !pop.hidden && !pop.contains(e.target) && !e.target.closest('[data-swap]')) pop.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#jarPop')) $('#jarPop').hidden = true; });

// The stamp's stripes, a panel of its own under Layer 0's lines (the owner, 2026-12-03: "they could be set by choice: strictly in turn / random; and a choice too, two
// stripes of one colour or three … a separate panel by LAYER 0 · THE STAMP, over LAYER 1 · VERTICAL"; asked, "both switches"): the creams' order, the lines a stripe,
// the stripes of one colour in a row (postplan.js, STRIPES_UI); kept in this browser; the stamp made again on every screen, the car as it is
const STRIPES_SAY = { order: { turn: 'In turn', random: 'Random' }, lines: { 2: '2', 3: '3' }, run: { 1: '1', 2: '2', 3: '3' } };
function stripesNow() {
  const q = S.stripes && typeof S.stripes === 'object' ? S.stripes : {}, pick = (k, v) => STRIPES_UI[k].includes(v) ? v : STRIPES_UI[k][k === 'lines' ? 1 : 0];
  return { order: pick('order', q.order), stripe: pick('lines', +q.lines), run: pick('run', +q.run) };
}
function stripesRow() {
  const n = stripesNow(), keys = (k, now) => STRIPES_UI[k].map(v => `<button class="sk${String(v) === String(now) ? ' on' : ''}" data-stripes="${k}" data-v="${v}">${STRIPES_SAY[k][v]}</button>`).join('');
  return `<li class="stampkeys" title="The window's stripes: the creams in turn (1 2 3 1 2 3 …) or at random (no two side by side alike); the lines a stripe, 2 (down, up) or 3 (down, up, down); the stripes of one colour in a row, 1, 2 or 3 — the stamp made again on every screen">`
    + `<span class="skg"><span class="skl">Creams</span>${keys('order', n.order)}</span><span class="skg"><span class="skl">Lines</span>${keys('lines', n.stripe)}</span><span class="skg"><span class="skl">In a row</span>${keys('run', n.run)}</span></li>`;
}
function setStripes(k, v) {
  const now = stripesNow(), next = { order: now.order, lines: now.stripe, run: now.run, [k]: k === 'order' ? v : +v };
  if (String(next[k]) === String(k === 'lines' ? now.stripe : now[k])) return;
  S.stripes = next; save();
  if (!BASE) return panel();
  BASE.st = stampOf(BASE.f, stripesNow());
  SL.forEach(sk => { if (!sk?.cross) return; sk.pic0 = stampCard(sk.cross, BASE.st); sk.pic = swapped(sk.pic0); sk.lines = Object.fromEntries(sk.pic.jars.map(j => [j.id, dabLine(j)])); sk.cells = sk.pic.jars.reduce((a, j) => a + j.cells.length, 0); sk.est = null; });
  panel(); kick(); estimateAll();
}

// a read behind its (i) (README, "The panel: no notes on it"): <button class="info" data-for="#fieldRead">
document.querySelectorAll('.info[data-for]').forEach(b => { b.onclick = () => { const t = $(b.dataset.for); if (!t) return; t.hidden = !t.hidden; b.classList.toggle('on', !t.hidden); }; });
lampSwitch($('#lamp'));
panel(); draw();
lastPic().then(p => { if (p?.blob && !SRC) openPic(p.blob, p.name); });
// headless checks and the final work: the page's state (Claude's, never a run)
globalThis.__GENV = { get SRC() { return SRC; }, get BASE() { return BASE; }, get SL() { return SL; }, S, build, approvalOf, openPic, choose, ...(GP ? { postCard: i => postCard(SL[i], SRC.name.replace(/\.[^.]+$/, '')) } : {}) };
