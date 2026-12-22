"""The opening film of /models/ (public/models/film/), rendered with Blender: the makers as volumes of one encyclopedia. The row
slides past, and the volume in the middle turns to face you and lights up. It loops without a seam.

  blender -b --factory-startup -P scripts/render-model-film.py -- <marks dir> <out dir> <width> <samples> <first frame> <last frame> [step]

<marks dir> holds m-<maker>.png, the mark in white on black. 240 frames at 24 a second, then ffmpeg makes the mp4.
"""
import bpy, math, os, shutil, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
marks, out, px, smp, f0, f1 = a[0], a[1], *map(int, a[2:6]); step = int(a[6]) if len(a) > 6 else 1
MAKERS = ['openai', 'anthropic', 'google', 'meta', 'deepseek', 'mistral', 'xai', 'alibaba']
N, FRAMES, SIDE = len(MAKERS), 240, 12
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
W, H, D = 1.62, 2.3, .2

def slab():
    r, n, e = .13, 10, .022
    def ring(inset, y):
        p = []
        for cx, cz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(n):
                t = math.radians(a0 + 90 * i / (n - 1)); p.append((cx * (W / 2 - r) + (r - inset) * math.cos(t), y, cz * (H / 2 - r) + (r - inset) * math.sin(t)))
        return p
    rings = [ring(e * (1 - math.sin(math.radians(90 * k / 4))), -D / 2 + e * (1 - math.cos(math.radians(90 * k / 4)))) for k in range(5)]
    rings += [[(x, -y, z) for x, y, z in r_] for r_ in reversed(rings)]
    v = [p for q in rings for p in q]; m = len(rings[0])
    f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(len(rings) - 1) for j in range(m)]
    f += [tuple(reversed(range(m))), tuple((len(rings) - 1) * m + j for j in range(m))]
    me = bpy.data.meshes.new('slab'); me.from_pydata(v, [], f); me.validate()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    me.materials.append(None); return me

LIME = (.645, 1.0, .0)
def mat(maker):
    """Black lacquer with the mark on both sides; `on` (object colour, red) turns it to lit lime."""
    m = bpy.data.materials.new(maker); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new; new = nt.nodes.new
    tc = new('ShaderNodeTexCoord'); sx = new('ShaderNodeSeparateXYZ'); cx = new('ShaderNodeCombineXYZ'); im = new('ShaderNodeTexImage'); info = new('ShaderNodeObjectInfo'); on = new('ShaderNodeSeparateColor')
    im.image = bpy.data.images.load(f'{marks}/m-{maker}.png', check_existing=True); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'CLIP'
    L(tc.outputs['Object'], sx.inputs[0]); s = .82
    for axis, i in (('X', 0), ('Z', 1)):
        k = new('ShaderNodeMath'); k.operation = 'MULTIPLY_ADD'; k.inputs[1].default_value = 1 / s; k.inputs[2].default_value = .5; L(sx.outputs[axis], k.inputs[0]); L(k.outputs[0], cx.inputs[i])
    L(cx.outputs[0], im.inputs[0]); L(info.outputs['Color'], on.inputs[0])
    def mix(x, y, f):
        k = new('ShaderNodeMix'); k.data_type = 'RGBA'; L(f, k.inputs['Factor'])
        for i, c in ((6, x), (7, y)):
            if isinstance(c, tuple): k.inputs[i].default_value = (*c, 1)
            else: L(c, k.inputs[i])
        return k.outputs[2]
    dark = mix((.010, .010, .011), (.55, .55, .55), im.outputs['Color']); lit = mix(LIME, (.004, .004, .004), im.outputs['Color'])
    L(mix(dark, mix((.07, .11, 0), (.004, .004, .004), im.outputs['Color']), on.outputs[0]), b.inputs['Base Color'])
    L(mix(mix((0, 0, 0), (.32, .32, .32), im.outputs['Color']), lit, on.outputs[0]), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .92
    b.inputs['Roughness'].default_value = .2; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .06
    return m

mesh = slab(); mats = [mat(m) for m in MAKERS]; row = []
for i in range(-SIDE, SIDE + N + 1):
    o = bpy.data.objects.new('volume', mesh); sc.collection.objects.link(o); o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mats[i % N]; row.append((i, o))
fl = bpy.data.meshes.new('floor'); z = -H / 2 - .012; fl.from_pydata([(-60, -30, z), (60, -30, z), (60, 60, z), (-60, 60, z)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new('floor', fl); sc.collection.objects.link(fo)
fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fb = fm.node_tree.nodes['Principled BSDF']; fb.inputs['Base Color'].default_value = (.004, .004, .004, 1); fb.inputs['Roughness'].default_value = .16; fl.materials.append(fm)

def smooth(x): x = max(0, min(1, x)); return x * x * x * (x * (6 * x - 15) + 10)
def pose(frame):
    t = (frame % FRAMES) / FRAMES * N; k = math.floor(t); at = k + smooth((t - k - .42) / .58)
    for i, o in row:
        d = i - at; near = smooth(1 - abs(d)); side = max(-1, min(1, d)); far = max(0, abs(d) - 1)
        s = math.copysign(smooth(abs(side)), side)
        o.location = (s * 1.72 + math.copysign(far, d) * .74, -1.05 * near + .10 * far, .0)
        o.rotation_euler = (0, 0, -s * math.radians(66)); lit = smooth((near - .35) / .65); o.color = (lit, lit, lit, 1)
    glow.data.energy = 26 * smooth((max(smooth(1 - abs(i - at)) for i, _ in row) - .35) / .65)

def area(loc, at, sx, sy, en, col=(1, 1, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = en; d.color = col; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
area((0, 3, 7), (0, 0, 0), 14, 1.2, 420); area((-9, -3, 2.6), (0, 0, 0), .8, 5, 260); area((9, -3, 2.6), (0, 0, 0), .8, 5, 260)
glow = area((0, -2.0, .2), (0, 6, 0), 1.6, 2.2, 0, (.65, 1, .05)); glow.visible_glossy = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .004
c = bpy.data.cameras.new('c'); c.lens = 34; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -8.6, .75); co.rotation_euler = (Vector((0, 0, -.78)) - co.location).to_track_quat('-Z', 'Y').to_euler()
c.dof.use_dof = True; c.dof.focus_distance = 7.4; c.dof.aperture_fstop = .7
sc.render.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.render.use_persistent_data = True; sc.cycles.max_bounces = 5
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = px; sc.render.resolution_y = round(px * 9 / 16); sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
hold = round(.42 * FRAMES / N)   # the row rests this many frames at every volume, so one picture serves them all
for f in range(f0, f1 + 1, step):
    k = f % (FRAMES // N); path = os.path.join(out, f'f{f:04d}.png')
    if 0 < k <= hold and os.path.exists(first := os.path.join(out, f'f{f - k:04d}.png')): shutil.copy(first, path); continue
    pose(f); sc.render.filepath = path; bpy.ops.render.render(write_still=True)
