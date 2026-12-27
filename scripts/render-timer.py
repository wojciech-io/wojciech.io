"""Renders the timer of the call card beside an article: a desk timer set to thirty minutes, the length of the call.

  Blender -b --factory-startup -P scripts/render-timer.py -- <out.png> [scale %] [samples]

Transparent PNG with the shadow in it, so one picture works on the light and the dark card. The site has it as
public/revolution/h/timer.webp: 640 px wide, the shadow faded out before the edges.
"""
import bpy, math, sys
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; SCALE = int(A[1]) if len(A) > 1 else 100; SAMPLES = int(A[2]) if len(A) > 2 else 160
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def mat(n, col, rough, coat=0, glow=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if max(col) < .02: b.inputs['Specular IOR Level'].default_value = .28
    if glow: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = glow
    return m
LIME = mat('lime', (.60, .97, 0), .38, .15, .16); WHITE = mat('white', (.84, .84, .83), .42, .12); INK = mat('ink', (.005, .005, .0055), .38, .1); GREY = mat('grey', (.50, .50, .50), .6)

def link(o, parent=None):
    sc.collection.objects.link(o); o.parent = parent; return o
def outline(w, h, r, k=14):
    p = []
    for cx, cy, a in ((w / 2 - r, r - h / 2, -90), (w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180)):
        p += [(cx + r * math.cos(math.radians(a + 90 * i / k)), cy + r * math.sin(math.radians(a + 90 * i / k))) for i in range(k + 1)]
    return p
def disc(r, a=0, b=360, k=96):
    p = [(r * math.sin(math.radians(a + (b - a) * i / k)), r * math.cos(math.radians(a + (b - a) * i / k))) for i in range(k if b - a == 360 else k + 1)]
    return list(reversed(p))
def slab(poly, z, d, m, parent, bev=.01, seg=4):
    n = len(poly); v = [(x, y, z) for x, y in poly] + [(x, y, z + d) for x, y in poly]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new('s'); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new('s', me), parent)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); b.harden_normals = True
    return o

# the body stands on its lower edge, leaning back a little, turned a little to the side
S = 2.7
R = link(bpy.data.objects.new('r', None)); R.rotation_euler = (math.radians(80), 0, math.radians(-24)); R.location = (0, 0, S / 2 * math.sin(math.radians(80)) + .02)
slab(outline(S, S, .62), -.42, .84, INK, R, .10, 8)
slab(disc(1.13), .40, .06, WHITE, R, .02)
slab(disc(.93, 0, 180), .46, .045, LIME, R, .012)
for i in range(12):
    if i in (0, 6): continue
    a = math.radians(i * 30); x, y = math.sin(a), math.cos(a); L = .13 if i % 3 == 0 else .09
    o = slab(outline(.045 if i % 3 == 0 else .03, L, .012, 3), 0, .006, INK if i % 3 == 0 else GREY, R, .002)
    q = 1.04 if i < 6 else 1.0; o.location = (x * q, y * q, .459); o.rotation_euler = (0, 0, -a)
slab(disc(.30), .46, .24, INK, R, .05, 6)
hand = slab(outline(.09, .62, .04, 6), .56, .05, INK, R, .015); hand.location = (0, -.52, 0)
dot = slab(outline(.05, .20, .024, 6), .70, .006, WHITE, R, .002); dot.location = (0, -.14, 0)
# the button on top
B = link(bpy.data.objects.new('b', None), R); B.location = (0, S / 2, 0); B.rotation_euler = (math.radians(-90), 0, 0)
slab(disc(.27), -.02, .20, LIME, B, .05, 6)

bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.is_shadow_catcher = True
def area(p, size, en, t=(0, 0, 1.3)):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = en; o = link(bpy.data.objects.new('a', d)); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
area((-5, -5.5, 7.5), 2.6, 480); area((7, -4, 4), 5, 90); area((1, 6, 7), 4, 260, (0, 0, 2))
W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = (1, 1, 1, 1); g.inputs[1].default_value = .40
c = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', c)); sc.camera = co; c.lens = 62
co.location = (0, -10.5, 3.9); co.rotation_euler = (Vector((.12, 0, 1.36)) - co.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1000, 720, SCALE
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
