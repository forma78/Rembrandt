# F1 · 1, the stroke (the owner, 2026-12-01: "now Emile has a 40 x 40 canvas on the table. A quick test of how the brush leaves a stroke";
# "you may take IMG_3851.jpg for now as the model of the turn at the top of R and the bottom of U"; of the track: "first we lay a short dashed
# line of drop-strokes, 15 mm with a gap of 15 mm. The inner and the outer"). A GOGH card, the 4 mm nib, GOGH's run as it is:
#   - a ribbon 40 mm wide, ∩ then ∪, as IMG_3851: three stems along X (up the picture, down, up), the turns along Y — their inner edge 20 mm round,
#     their outer 60; both its edges in dashes 15 mm long, 15 mm apart, the left edge as the car drives first, then the right, every dash the way
#     the car drives (a turned leg, goghplan.js's [x, a, b, ang]);
#   - a fan on the left, first: seven lone dashes of 15 mm, turned 0, 15 … 90° from down the picture (0 along X, 90 along Y).
# Every dash a dip of its own, a stamp (nib). All est.
# Run on GOGH 2026-12-01 (F1/IMG_3852.jpg, the owner's report Screenshot 2026-12-01 at 5.24.27 PM.png): "the longest grooves when the nib went from
# the top down"; up the picture a dot, across (along Y) a comma. So every track after this one has its dashes all down the picture (DOWN, his answer
# the same day: "all the dashes from the top down"); this card stays as it ran, the car's way.
# Its preset RUN 16, run +2 (the owner, 2026-12-01, the evening: "by default RUN 16 is better"; RUN 12, run 0, till then).
# The card's `track` (app/src/f1plan.js): the ribbon's middle line as the car drives, straights and arcs, and its width — F1's RACING MOVE runs on it.
#   python3 f1_stroke.py            → app/f1/f1-stroke-40.json and F1/generator/f1-stroke-40.svg (its jpg made from it)
import json, math, os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
ID, SIDE, DASH, GAP, WIDE = 'f1-stroke-40', 400, 15, 15, 40
RI = 20                       # mm, a turn's inner edge round
RC = RI + WIDE / 2            # its centre line
S1, S2, S3 = 120, 200, 280    # the stems' centre lines, x (2 · RC apart)
TOP, BOT, LO, HI = 280, 120, 60, 340   # the ∩'s middle, the ∪'s middle; stem 1 from LO up, stem 3 up to HI
DOWN = False                  # every dash down the picture (an upward one turned round): False for F1 · 1 alone, as it ran

def edge(side):               # side −1 the left as the car drives, +1 the right → the edge as a polyline, every 0.5 mm
    d, P = side * WIDE / 2, []
    line = lambda x, y0, y1: [(x, y0 + (y1 - y0) * i / max(1, int(abs(y1 - y0) * 2))) for i in range(int(abs(y1 - y0) * 2) + 1)]
    arc = lambda cx, cy, r, a0, a1: [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in (a0 + (a1 - a0) * i / int(abs(a1 - a0) * r * 2) for i in range(int(abs(a1 - a0) * r * 2) + 1))]
    P += line(S1 + d, LO, TOP)                                   # up stem 1: the left x − 20
    P += arc((S1 + S2) / 2, TOP, RC - d, math.pi, 0)[1:]         # the ∩, to the right over the top: the left the outer
    P += line(S2 - d, TOP, BOT)[1:]                              # down stem 2: the left x + 20
    P += arc((S2 + S3) / 2, BOT, RC + d, math.pi, 2 * math.pi)[1:]   # the ∪, to the right under the bottom: the left the inner
    P += line(S3 + d, BOT, HI)[1:]                               # up stem 3
    return P

def at(P, cum, s):
    for i in range(1, len(P)):
        if cum[i] >= s:
            t = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) or 1)
            return (P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t)
    return P[-1]

def dashes(P):
    cum = [0]
    for i in range(1, len(P)): cum.append(cum[-1] + math.dist(P[i], P[i - 1]))
    out, s = [], 0
    while s + DASH <= cum[-1] + 1e-9:
        p, e = at(P, cum, s), s + DASH                           # a dash straight, 15 mm: on a turn it ends a hair farther along the edge
        while math.dist(p, at(P, cum, e)) < DASH - 1e-3 and e < cum[-1]: e += 0.01
        out.append((p, at(P, cum, e))); s = e + GAP
    return out, cum[-1]

def down(w):                  # a dash that would go up the picture painted from its other end: the nib lays a groove only going down
    p, q = w
    return (q, p) if DOWN and q[1] > p[1] + 1e-9 else (p, q)

def leg(p, q):                # goghplan.js's legOfWay: [x, a, b, ang], the upright dab about its middle turned ang° anticlockwise, 0 down the picture
    dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy); cx, cy = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
    ang = round(math.degrees(math.atan2(dx, -dy)), 1)
    l = [round(cx, 2), round(cy + L / 2, 2), round(cy - L / 2, 2)]
    return l + [ang] if ang else l

fan = []
for k in range(7):            # 0, 15 … 90°, from the top down the left side, 45 mm apart
    t = math.radians(15 * k); c = (55, 330 - 45 * k); u = (math.sin(t), -math.cos(t))
    fan.append(((c[0] - u[0] * DASH / 2, c[1] - u[1] * DASH / 2), (c[0] + u[0] * DASH / 2, c[1] + u[1] * DASH / 2)))
left, Ll = dashes(edge(-1)); right, Lr = dashes(edge(1))
ways = fan + [down(w) for w in left + right]
cells = [{'n': i + 1, 'legs': [leg(p, q)]} for i, (p, q) in enumerate(ways)]
xs = [v[0] for w in ways for v in w]; ys = [v[1] for w in ways for v in w]
pic = {'id': ID, 'title': 'F1 · 1 · the stroke · 40 × 40 · 4 mm',
       'sub': f"40 × 40, the 4 mm nib: the track's dashes, {DASH} mm with a gap of {GAP}, along both edges of a ribbon {WIDE} mm wide, ∩ then ∪ as IMG_3851, its turns {RI} and {RI + WIDE} mm round, every dash the way the car drives — the left edge, then the right; first a fan of seven lone dashes 0 … 90° from down the picture on the left; {len(ways)} dashes, every one a dip of its own (est.)",
       'w': SIDE, 'h': SIDE, 'pitch': 4, 'columns': SIDE // 4, 'kind': 'dabs',
       'dab': {'aim': 12, 'min': 6, 'max': 15, 'brush': 4, 'seed': 7.5, 'seedJ3': 2}, 'nib': True, 'preset': {'run': 2},
       'box': [math.floor(min(xs) - 3), math.floor(min(ys) - 3), math.ceil(max(xs) + 3), math.ceil(max(ys) + 3)],
       'image': f'f1/{ID}.jpg', 'look': {'gap': 0.2, 'wide': 4.3},
       'track': {'wide': WIDE, 'way': [['L', S1, LO, S1, TOP], ['A', (S1 + S2) / 2, TOP, RC, 180, 0], ['L', S2, TOP, S2, BOT],
                                       ['A', (S2 + S3) / 2, BOT, RC, 180, 360], ['L', S3, BOT, S3, HI]]},
       'jars': [{'id': 'f1', 'name': 'Colour 1', 'code': '', 'hex': '#6E6E6E', 'coats': 1, 'cells': cells}]}
json.dump(pic, open(R + f'app/f1/{ID}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# its picture: every dash a stone 4.3 wide with round corners, as GOGH draws it, on the canvas's white, 600 px
k = 600 / SIDE
def stone(l):
    x, a, b = l[:3]; ang = l[3] if len(l) > 3 else 0; L = a - b - 0.2; cy = (a + b) / 2
    return f'<rect x="{(x - 2.15) * k:.1f}" y="{(SIDE - cy - L / 2) * k:.1f}" width="{4.3 * k:.1f}" height="{L * k:.1f}" rx="{1.4 * k:.1f}" transform="rotate({-ang} {x * k:.1f} {(SIDE - cy) * k:.1f})"/>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#FBFAF7"/><g fill="#6E6E6E" stroke="#4D4D4D" stroke-width="1">' + ''.join(stone(c['legs'][0]) for c in cells) + '</g></svg>'
open(R + f'F1/generator/{ID}.svg', 'w').write(svg)
print(f'{len(fan)} fan, {len(left)} + {len(right)} edge dashes (edges {Ll:.0f}, {Lr:.0f} mm), {len(ways)} in all; box {pic["box"]}')
