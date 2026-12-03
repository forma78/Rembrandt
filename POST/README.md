# POST — a postage stamp, and a picture in two brushes crossed

The owner, 2026-12-02, the evening (Wednesday): a new tab, POST. A postage stamp on the canvas — its grey frame with the
perforation, a fixed number of teeth by the canvas (70 × 100, 60 × 60, 40 × 40 …) — and in its window a picture (a car, a
cola can) in two layers of dabs crossed: upright and across. A new 60 × 60 test canvas lies on the machine.

## Why

For Instagram. The owner, 2026-12-02: F1's post of the day before had over 9,000 views, the red GT of GOGH 560 — but F1's
like rate was 0.3 %, the GT's 4.1 %. "So the ground is for the camera and the content, but we need a beautiful generation,
GEN-POST, for a high like rate, visits to the profile and in the end sales of the pictures." (≈ 27 likes against ≈ 23: F1
brought sixteen times the reach and no more likes; POST is to have both.)

## The canvas never turns — the brush changes

README's canon of the same day: the canvas is laid once, by TEST, and never turned. The owner: "the canvas cannot be turned,
so here is what I thought of — since the canvas cannot be turned, the brush can be changed! IMG_3889, an angled flat one,
especially for strokes left to right (really cool, isn't it? :) I think it is a real find), but it needs testing."

- **Layer 1, vertical**: the metal nib, GEN-F1's dabs, every one down the picture, along X — "first that pass, all of it.
  The paint dries."
- **Layer 2, horizontal**: "I change the brush, we paint the horizontal strokes" — the angled rubber shaper, every dab
  across, along Y, left to right. "It will repeat the photo fully, the same algorithm of generation as GEN-F1, only
  horizontal bricks." No layer of ½ of its own ("on the red GT C19 black and C18 dark grey are all ½ — there is no point
  now in a separate layer for them, the horizontal bricks take their place").
- Why (the owner): "all this should make the car denser. I hope it will not be as thin as IMG_3844 in GOGH"
  (`GOGH/IMG_3843.jpg`, `IMG_3844.jpg`: the canvas white between the bricks — where one layer leaves a slit, the other's
  dab lies across it).
- The stamp: Layer 0, one run of its own, RUN 0 · STAMP (below); "only the object in the centre — the car, the cola can — is
  painted in two runs, wagons and bricks". Emile paints all of it.

## The stamp (2026-12-02, the night; 2026-12-03)

The owner: "a set of templates prepared in advance, for 40 × 40, for 60 × 60 and for 70 × 100 cm … I would not enlarge the ears,
the perforation, but simply add them, as if postage stamps of different sizes. One can start with 60 × 60"; "a grey frame and
inside it the cream"; asked: "drops, then the snake", "the 4 mm nib". The next night (`Screenshot 2026-12-03 at 2.24.18 AM.png`,
`2.32.52 AM.png`, `2.50.49 AM.png`): "the perforation must be arcs — exactly the contour. Emile can drive so"; "12, as mine … I took
the svg as the model"; "more air at the edges … the stamp elegant and a little smaller"; "three different creams"; "three lines from
the top down, one shade of cream — down, up, down again. Not in rows".

| canvas | teeth | the stamp | air | the window |
|---|---|---|---|---|
| 40 × 40 | 7 × 7 | 316 × 316 mm | 42 mm | 228 × 228 |
| 60 × 60 | 12 × 12 | 524 × 524 mm | 38 mm | 436 × 436 |
| 70 × 100 | 12 × 19 | 524 × 820 mm | 88 · 90 mm | 436 × 732 (in the code, not on GEN-POST yet) |

- A tooth 42 mm, its arc r 14 between two (the svg's: the arc twice its bridge); from a corner to its first arc 10 mm more than half
  a tooth, a solid corner ("+ 10 mm at every corner", the four tips gone); the frame 44 mm (the svg's 45); as many teeth as the canvas,
  38 mm in, and the nib's reach let in.
- **STAMP**, the nib: the grey first — **its contour**, the perforated edge 2 mm in, its drops (one every 45 mm, a dip each), then
  one drag round it, lines and true arcs, no dip (≈ 2.8 m on 60 × 60) — then its fill; then the three creams. Every fill in
  **stripes** of three legs top to bottom — down, up, down — as FORM-G paints a zone: a stripe's drops first, then the snake and
  back, no dip. The window's stripes in the three creams strictly in turn, 1 2 3 1 2 3 … left to right; the cream round the picture, 2 mm
  under its edge. Then VERTICAL and HORIZONTAL on the dry stamp.
- 60 × 60 with IMG_3882 (the window full): 1160 dips, ≈ 4 h 30 min (est.).
- GEN-POST's 🔄 on every row: one of his numbered jars for a colour, the stamp's creams and grey too.
- The stripes' panel on GEN-POST, under Layer 0's lines (the owner, 2026-12-03: "strictly in turn / random; and a choice too, two
  stripes of one colour or three"; asked, "both switches"): **Creams** in turn (1 2 3 1 2 3 …) or random (no two side by side alike);
  **Lines** a stripe, 2 (down, up) or 3 (down, up, down); **In a row**, 1, 2 or 3 stripes of one colour. The card keeps them
  (`post.stamp.stripes`).

## How it is made

- **GEN-POST** (`app/genpost.html`, `src/genv.js` with the tab GEN-POST, `src/postplan.js`): GEN-F1's page — the 40 × 40
  field, MARGINS · ZOOM (50 → the car 30 cm), the nib, two screens, 10 … 30 colours — and the sketch twice: GEN-F1's upright
  one, its jars by the canon; then the very same dynamic programme on the picture turned a quarter clockwise, in the very
  same jars (no k-means again, no canon), its columns the picture's rows 4 mm apart, its dabs turned back: legs
  `[x, a, b, 90]`, painted from their left end. Views: Sketch (both), 1 · Vertical, 2 · Horizontal, Drag, Picture.
  🐾 APPROVE makes the test's card (`threeOf`); rembrandt.py has no `/genpost/approve` yet (asked first), so the file goes
  to Downloads and Claude puts it in `app/post/`.
- **POST** (`app/post.html`, `src/formg.js` with the tab POST): GOGH's page, its library `app/post/` (`local.json`,
  gitignored). **STAMP**, **VERTICAL** and **HORIZONTAL**, each its own key (README's canon "Run keys keep their
  meaning"): DRAG of one layer's lines alone — in the journal a DRAG (`pass: 'drag'`, its `to` and `post`), so the wand,
  FROM THE BREAK (a run's own) and the remote read it. **Brush 2 · offset** → and ↑, ±5 mm: RUN 2's way on the machine
  alone, the screen as planned, live during RUN 2 by `/run/swap`. No B, no G (they write GOGH's cards).
- A horizontal dab on the machine: F1's turned dab, landed and lifted with the carriage against the elbow
  (`strokes.js`, `sweptMove`, 1.25 mm/°, est.), so the tip stays on its row as the elbow drops and rises; a stamp, the
  J3's 3 + 3 along the dab. Nothing new in `rembrandt.py` or the firmware.

All numbers est. until the test's photos.

## Files

| file | what it shows |
|---|---|
| `post-stamp-abstract.svg` | The stamp on 80 × 60 (a sketch): the grey frame, its perforation 30 mm apart, r 9; the cream ground in its window; vertical stripes, then long wedges up and down, the colours stepping by hue. Placeholder colours. |
| `post-stamp-can.svg` | The stamp on 60 × 80: the same frame; pale peach stripes over the cream, a crumpled red can, no logo. Placeholder colours. |
| `IMG_3888.jpg` | The two rubber colour shapers side by side on paper: a flat chisel and an angled one. |
| `IMG_3889.jpg` | The same two, upright; the angled one circled in green — the brush for strokes left to right. |
| `GEN-.png` | His scheme of the crossed strokes, green outlines of horizontal bricks drawn over GEN-F1's vertical ones (8.40.59 PM's crop). On this Mac alone (the stock car). |
| `Screenshot 2026-12-02 at 8.38.45 PM.png` · `8.39.51 PM.png` · `8.40.59 PM.png` | GEN-F1's sketches of f1.jpg: 19 colours → 11 jars, 290 dabs; 10 colours → 9 jars, 1111 dabs; its close-up. On this Mac alone. |
| `f1.jpg` · `f1-1.jpg` | The F1 car from above, a stock photo, and his edit of it: the test's picture. On this Mac alone. |
| `IMG_3882.PNG` · `IMG_3883.PNG` | Others' works, references shown for POST. On this Mac alone. |

The photos full size, off the owner's HEIC.
