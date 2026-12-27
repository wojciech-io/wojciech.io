"""Renders the pictures of the pack pages (/packs/<id>/): the folder of the closing panel and the objects of the three
cards under it. Everything is modelled here; the file names on the sheets are the files of the pack.

  Blender -b --factory-startup -P scripts/render-pack.py -- <out folder> <folder|clipboard|declined|keys|issues> <font.ttf> [scale %] [samples]

Transparent PNG with the shadow in it, so one picture works on the lime panel and on a light or dark card.
"""
import bpy, math, sys
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT, WHAT, FONT = A[:3]; SCALE = int(A[3]) if len(A) > 3 else 100; SAMPLES = int(A[4]) if len(A) > 4 else 160
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def mat(n, col, rough, coat=0, metal=0, glow=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    if max(col) < .02: b.inputs['Specular IOR Level'].default_value = .28
    if glow: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = glow
    return m
LIME = mat('lime', (.60, .97, 0), .38, .15, glow=.16); WHITE = mat('white', (.84, .84, .83), .42, .12); PAPER = mat('paper', (.86, .86, .85), .62)
INK = mat('ink', (.005, .005, .0055), .38, .12); BOARD = mat('board', (.0065, .0065, .007), .46, .08); GREY = mat('grey', (.62, .62, .62), .6); STEEL = mat('steel', (.42, .42, .43), .30, 0, 1)
font = bpy.data.fonts.load(FONT)

def link(o, parent=None):
    if o.name not in sc.collection.objects: sc.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = link(bpy.data.objects.new('e', None), parent); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def outline(w, h, r, k=10):
    """a rounded rectangle, its lower left corner at 0,0"""
    p = []
    for cx, cy, a in ((w - r, r, -90), (w - r, h - r, 0), (r, h - r, 90), (r, r, 180)):
        p += [(cx + r * math.cos(math.radians(a + 90 * i / k)), cy + r * math.sin(math.radians(a + 90 * i / k))) for i in range(k + 1)]
    return p
def slab(poly, d, m, parent=None, bev=.012, loc=(0, 0, 0), rot=(0, 0, 0)):
    """a polygon in x-y with the thickness d upwards"""
    n = len(poly); v = [(x, y, 0) for x, y in poly] + [(x, y, d) for x, y in poly]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new('s'); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new('s', me), parent)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); b.harden_normals = True
    return o
def box(x, y, w, h, z, d, m, parent, r=None, bev=.004): return slab(outline(w, h, min(w, h) / 2 - .001 if r is None else r), d, m, parent, bev, (x, y, z))
def text(s, x, y, z, size, m, parent, align='LEFT', d=.003):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.font = font; c.size = size; c.extrude = d; c.align_x = align; c.space_character = .97; c.materials.append(m)
    o = link(bpy.data.objects.new('t', c), parent); o.location = (x, y, z); return o
def tick(x, y, z, s, m, parent, d=.012):
    t = .13 * s; p = [(-.36, .02), (-.36 + t / s, .02 + t / s), (-.08, -.26 + 2 * t / s), (.36 - t / s, .30), (.36, .30 - t / s), (-.08, -.26)]
    return slab([(a * s, b * s) for a, b in reversed(p)], d, m, parent, .004, (x, y, z))

def folder():
    """stands on its lower edge, open towards the camera, with the five files in it"""
    R = empty((0, 0, .02), (0, 0, -24)); W, H = 4.6, 3.25
    back = empty((-W / 2, .42, 0), (82, 0, 0), R)
    tab = [(0, 0), (W, 0)] + [(x, y) for x, y in outline(W, H, .16)[11:22]] + [(2.05, H), (1.83, H + .30), (1.72, H + .36), (.14, H + .36), (.04, H + .32), (0, H + .22)]
    slab(tab, .035, BOARD, back, .014)
    names = ['write-emails/SKILL.md', 'how-we-write.md', 'disqualifiers.md', 'past-wins.md', 'profile.md']
    for i, n in enumerate(names):
        up = 1.62 - i * .37; s = empty((-W / 2 + .30 + (.10, -.06, .07, -.03, .02)[i], .30 - i * .125, .03 + up), (84 + i * 3.2, (.9, -.7, .5, -.4, .3)[i], 0), R)
        w, h = W - .60, 3.05
        front = i == len(names) - 1
        slab(outline(w, h, .10), .022, LIME if front else PAPER, s, .006)
        text(n, .24, h - .275, .022, .235, INK, s)
        if front: tick(w - .32, h - .20, .022, .26, INK, s)
        else: box(w - .72, h - .225, .46, .05, .022, .003, GREY, s)
    f = empty((-W / 2, -.34, 0), (103, 0, 0), R)
    slab(outline(W, 2.62, .16), .035, BOARD, f, .014)
    text('GTM agent', .34, .72, .035, .50, WHITE, f, d=.006); text('for Claude Code', .35, .34, .035, .235, GREY, f, d=.004)
    # the bottom fold that holds the two boards together
    box(-W / 2, -.36, W, .80, 0, .03, BOARD, R, .02)
    return ((.0, -13.2, 4.5), (.10, 0, 2.02), 59, 1500, 1200)

def clipboard():
    R = empty((0, 0, .02), (0, 0, 13)); w, h = 2.9, 3.7; B = empty((-w / 2, -h / 2, 0), parent=R)
    slab(outline(w, h, .20), .13, INK, B, .03)
    slab(outline(w - .34, h - .52, .06), .02, PAPER, B, .005, (.20, .14, .13), (0, 0, -1.4)); slab(outline(w - .34, h - .52, .06), .02, WHITE, B, .005, (.17, .16, .155))
    box(w / 2 - .62, h - .50, 1.24, .30, .13, .15, STEEL, B, .07, .02); box(w / 2 - .28, h - .30, .56, .42, .13, .11, STEEL, B, .16, .02)
    for i in range(4):
        y = h - 1.12 - i * .66; on = i < 3
        slab(outline(.40, .40, .08), .055, LIME if on else GREY, B, .014, (.42, y, .174))
        if on: tick(.62, y + .19, .229, .34, INK, B, .03)
        else: slab(outline(.32, .32, .05), .058, WHITE, B, .006, (.46, y + .04, .174))
        box(1.02, y + .22, (1.32, 1.05, 1.40, .92)[i], .10, .174, .006, INK if on else GREY, B); box(1.02, y + .05, (.86, 1.22, .70, .62)[i], .07, .174, .005, GREY, B)
    return ((-1.2, -5.8, 7.6), (0, .02, .0), 62, 1200, 900)

def declined():
    """the list of /now/: three lines crossed out, the last one ticked"""
    R = empty((0, 0, .02), (0, 0, 13)); w, h = 3.5, 3.7; B = empty((-w / 2, -h / 2, 0), parent=R)
    slab(outline(w, h, .20), .13, INK, B, .03)
    slab(outline(w - .34, h - .52, .06), .02, PAPER, B, .005, (.20, .14, .13), (0, 0, -1.4)); slab(outline(w - .34, h - .52, .06), .02, WHITE, B, .005, (.17, .16, .155))
    box(w / 2 - .62, h - .50, 1.24, .30, .13, .15, STEEL, B, .07, .02); box(w / 2 - .28, h - .30, .56, .42, .13, .11, STEEL, B, .16, .02)
    for i in range(4):
        y = h - 1.14 - i * .68; yes = i == 3
        slab(outline(.46, .46, .09), .07, LIME if yes else INK, B, .016, (.40, y - .02, .174))
        if yes: tick(.63, y + .20, .244, .38, INK, B, .03)
        else:
            for a in (45, -45): slab([(x - .14, q - .03) for x, q in outline(.28, .06, .02)], .02, WHITE, B, .004, (.63, y + .21, .244), (0, 0, a))
        L = (1.72, 1.45, 1.84, 1.60)[i]
        box(1.10, y + .24, L, .11, .174, .006, INK if yes else GREY, B); box(1.10, y + .06, L * .62, .08, .174, .005, GREY, B)
        if not yes: box(1.02, y + .275, L + .16, .04, .182, .02, INK, B)
    return ((-1.2, -5.8, 7.6), (0, -.06, .0), 53, 1200, 900)

def keys():
    R = empty((0, 0, 0), (0, 0, 16))
    def key(x, y, w, m, s, ink, size, h=.62):
        b = empty((x, y, .14), parent=R); d = 1.42
        for z, t, inset, r, bev in ((0, h * .62, 0, .22, .05), (h * .50, h * .5, .09, .24, .07)): slab(outline(w - 2 * inset, d - 2 * inset, r), t, m, b, bev, (inset, inset, z))
        text(s, w / 2, d / 2 - size * .33, h, size, ink, b, 'CENTER', .004)
    slab(outline(5.02, 3.44, .30), .16, BOARD, R, .05, (-2.51, -1.72, 0))
    key(-2.32, .07, 1.42, WHITE, '/', INK, .80); key(-.80, .07, 1.42, WHITE, '{ }', INK, .62); key(.72, .07, 1.60, WHITE, '#', INK, .74)
    key(-2.32, -1.51, 1.42, INK, 'esc', WHITE, .40); key(-.80, -1.51, 3.12, LIME, '> run', INK, .70)
    return ((-1.4, -6.6, 7.0), (0, -.05, .1), 53, 1200, 900)

def issues():
    R = empty((0, 0, .01), (0, 0, 0)); w, h = 2.75, 3.6; z = 0
    for i, (rot, dx, dy, m) in enumerate(((21, .20, .05, INK), (5, -.12, .02, PAPER), (13, .04, -.03, WHITE))):
        b = empty((dx, dy, z), (0, 0, rot), R); o = empty((-w / 2, -h / 2, 0), parent=b)
        slab(outline(w, h, .035), .02, m, o, .006); 
        for k in range(9): slab(outline(w - .05, h - .06, .02), .017, PAPER, o, .003, (.02 + .004 * (k % 3), .03, .022 + k * .019))
        slab(outline(w, h, .035), .02, m, o, .006, (0, 0, .195)); slab(outline(.10, h, .03), .215, m, o, .01, (-.01, 0, 0)); z += .225
        if i == 2:
            t = .215; text('AI', .20, h - 1.52, t, 1.80, INK, o, d=.004)
            for k, q in enumerate((.42, .64, .92, 1.30)): slab(outline(.46, q, .05), .10 if k == 3 else .05, LIME if k == 3 else INK if k == 2 else GREY, o, .012, (.28 + k * .57, .24, t))
    return ((-1.0, -5.9, 7.6), (.05, .0, .1), 58, 1200, 900)

loc, at, lens, rx, ry = {'folder': folder, 'clipboard': clipboard, 'declined': declined, 'keys': keys, 'issues': issues}[WHAT]()
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.is_shadow_catcher = True

def area(p, size, en, t=(0, 0, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = en; o = link(bpy.data.objects.new('a', d)); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
if WHAT == 'folder': area((-6, -6.5, 8.5), 2.6, 800, (0, 0, 1.6)); area((8, -4, 5), 5, 170, (0, 0, 1.6)); area((1, 7, 8), 4, 420, (0, 0, 2))
else: area((-5, 3.5, 7.5), 2.2, 520, (0, 0, 0)); area((6, -4, 6), 5, 110, (0, 0, 0)); area((0, 7, 5), 4, 120, (0, 0, 0))
W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = (1, 1, 1, 1); g.inputs[1].default_value = .40
c = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', c)); sc.camera = co; c.lens = lens
co.location = loc; co.rotation_euler = (Vector(at) - co.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = rx, ry, SCALE
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{OUT}/{WHAT}.png'
bpy.ops.render.render(write_still=True)
