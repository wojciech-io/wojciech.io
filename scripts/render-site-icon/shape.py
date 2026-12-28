"""The outline of the site icon, from the same numbers as the flat files in scripts/gen-brand-icons.mjs, so the render and
the small icon are one mark. Units: pixels of the 32 grid, y up, the middle is 0,0.

  python3 scripts/render-site-icon/shape.py      writes shape.json beside it, needs shapely
"""
import json, os
from shapely.geometry import Point, box
from shapely.ops import unary_union

def letter(x, r, y, tops, stroke):  # x: first stroke, r: radius of the two bowls, y: their centre, tops of the three strokes
    h = stroke / 2; parts = []
    for c in (x + r, x + 3 * r):
        parts.append(Point(c, y).buffer(r + h, 256).difference(Point(c, y).buffer(r - h, 256)).intersection(box(0, y, 32, 32)))
    for i, top in enumerate(tops):
        parts.append(box(x + 2 * r * i - h, top, x + 2 * r * i + h, y + .01))
    return unary_union(parts)

def soft(g, r):
    return g.buffer(-r, 64).buffer(2 * r, 64).buffer(-r, 64)

# the last stroke starts far above the tile, so the cut runs out through the top edge
plate = box(-30, -30, 62, 62).difference(soft(letter(7, 4, 21, (13, 13, -40), 4.2), .55)).simplify(.002)
rings = [[[round(a - 16, 3), round(16 - b, 3)] for a, b in r.coords[:-1]] for r in [plate.exterior, *plate.interiors]]
json.dump(rings, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shape.json'), 'w'), separators=(',', ':'))
