# Press test 6, the ¼ (the owner, 2026-12-02, the night: "let us try to make the stroke smaller still. Now we have two kinds: 1 and ½. I propose to add a
# third kind for our metal 4 mm brush. ¼!"; of a tap, way 0 / 1 / 2 mm, a press test first: "OK. Let us do it so for now. We will see"). A ¼: a dip, the nib
# down at one point and up — a tap, as TEST's at the corners — or a way of 1 or 2 mm; its mark on the canvas not measured yet (≈ 4 × 3 … 4 mm, est.).
# On a 20 × 20, the nib's columns 4 mm apart, one paint, every dab a stamp on a dip of its own. Four blocks, a line each (a pause before each):
#   1 · 2 · 3: the ¼ at a way of 0.2 (DAB_LEG, a tap), 1 and 2 mm (a jar's own seedJ3: 0, 0.4, 0.9; the way = 0.2 + 2 · seedJ3) — each
#        a row of six lone ¼, 8 mm apart; patch A, 5 columns × 4, the ¼ end to end, 4 mm apart; patch B, 5 × 4, 6 mm apart along the column;
#   4: the ½ and the 1 beside them, as the headlight's (a 7 mm dab a ½, its way 4.2; a 12 mm a leg, at the RUN): six lone each.
# python3 press6_quarter.py → app/gogh/press-quarter-20.json and .svg
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'gogh')
ID, W, H, HEX = 'press-quarter-20', 200, 200, '#4A4744'
def block(x0, top):
    lone = [[x0 + 8 * i, top, top - 4] for i in range(6)]
    a = [[x0 + 4 * i, top - 14 - 4 * r, top - 18 - 4 * r] for i in range(5) for r in range(4)]
    b = [[x0 + 24 + 4 * i, top - 14 - 6 * r, top - 18 - 6 * r] for i in range(5) for r in range(4)]
    return lone + a + b
def cells(legs):   # a column's dabs end to end one cell, top first; the columns left to right
    legs = sorted(legs, key=lambda l: (l[0], -l[1])); out = []
    for l in legs:
        z = out[-1][-1] if out else None
        if z and abs(z[0] - l[0]) < 1e-6 and abs(z[2] - l[1]) < 1e-6: out[-1].append(l)
        else: out.append([l])
    return [{'n': i + 1, 'legs': s} for i, s in enumerate(out)]
WAYS = [(0.2, 0), (1, 0.4), (2, 0.9)]
PLACES = [(30, 180), (118, 180), (30, 90)]
jars = [{'id': f'q{k + 1}', 'name': 'Colour 1', 'code': f'block {k + 1} · ¼ · way {w:g} mm', 'hex': HEX, 'coats': 1, 'seeds': True, 'stamp': True, 'seedJ3': j3, 'cells': cells(block(*PLACES[k])), **({'of': 'q1'} if k else {})}
        for k, (w, j3) in enumerate(WAYS)]
ref = [[118 + 8 * i, 90, 83] for i in range(6)] + [[118 + 8 * i, 70, 58] for i in range(6)]
jars.append({'id': 'q4', 'name': 'Colour 1', 'code': 'block 4 · ½ and 1', 'hex': HEX, 'coats': 1, 'stamp': True, 'of': 'q1', 'cells': cells(ref)})   # one paint: one 🔄 for all four lines
legs = [l for j in jars for c in j['cells'] for l in c['legs']]
X = [l[0] for l in legs]; Y = [v for l in legs for v in l[1:3]]
card = {'id': ID, 'title': 'Press test 6 · ¼ · the nib',
        'sub': f'20 × 20, the 4 mm nib, one paint: the ¼ — a tap, a way of 0.2, 1, 2 mm, a block each: six lone, a patch end to end, a patch 6 mm apart — and the ½ and the 1 beside them; {len(legs)} dabs, a dip each, stamps (the owner, 2026-12-02: "¼!") (est.)',
        'w': W, 'h': H, 'pitch': 4, 'columns': 50, 'kind': 'dabs', 'dab': {'aim': 12, 'min': 6, 'max': 15, 'brush': 4, 'seed': 7.5, 'seedJ3': 2}, 'nib': True,
        'box': [min(X) - 2, min(Y), max(X) + 2, max(Y)], 'image': f'gogh/{ID}.svg', 'look': {'gap': 0.2, 'wide': 4.3}, 'preset': {'run': 0}, 'jars': jars}
json.dump(card, open(os.path.join(R, f'{ID}.json'), 'w'), ensure_ascii=False, indent=1)
k = 1.6   # px a mm
rects = ''.join(f'<rect x="{(l[0] - 2.15) * k:.1f}" y="{(H - l[1]) * k:.1f}" width="{4.3 * k:.1f}" height="{(l[1] - l[2] - 0.2) * k:.1f}" rx="{1.4 * k:.1f}"/>' for l in legs)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W * k:.0f}" height="{H * k:.0f}"><rect width="100%" height="100%" fill="#FBFAF7"/><g fill="{HEX}">{rects}</g></svg>'
open(os.path.join(R, f'{ID}.svg'), 'w').write(svg)
print(ID, len(legs), 'dabs')
