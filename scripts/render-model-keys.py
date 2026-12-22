"""The keyboard of makers on /models/ (public/models/keys/), rendered with Blender: one key for each maker, and one picture
for each maker with its key pressed and lit. The page shows the picture of the model it recommends.

  blender -b --factory-startup -P scripts/render-model-keys.py -- <marks dir> <out dir> light|dark|ink <width> <samples> [maker ...]

"ink" is the light room with a black key instead of a lit one: the other models on /models/compare/.

<marks dir> holds m-<maker>.png, the mark in white on black. With no maker named it renders "none" and all of them, and
writes keys.json (src/data/model-keys.json) with the middle of each key as a share of the picture. Then save each PNG with
sharp as WebP, quality 76: light ones with linear(1.09, 0), dark ones with recomb [[1, -.17, .17], [0, 1, 0], [0, 0, 1]], which
brings the glowing key back from yellow to the lime of the site and leaves the greys alone, and linear(1.04, 0).
"""
import bpy, json, math, os, sys
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
marks, out, theme, px, smp, only = a[0], a[1], a[2], int(a[3]), int(a[4]), a[5:]
dark = theme == 'dark'; second = theme == 'ink'
# the makers people know stand in the middle row, in front of the lens
ROWS = [
    ['reve', 'fishaudio', 'minimax', 'moonshot', 'microsoft', 'amazon', 'zai', 'stepfun', 'cartesia'],
    ['bytedance', 'mistral', 'alibaba', 'openai', 'anthropic', 'google', 'meta', 'deepseek', 'xai'],
    ['skywork', 'moss', 'kuaishou', 'elevenlabs', 'bfl', 'ideogram', 'speechify'],
]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col, rough, coat, mark=None, ink=(1, 1, 1), glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Base Color'].default_value = (*col, 1)
    if glow: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = glow
    if mark:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); im = nt.nodes.new('ShaderNodeTexImage'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        im.image = bpy.data.images.load(mark, check_existing=True); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'CLIP'
        s = 1 / .36; mp.inputs['Scale'].default_value = (s, s, s); mp.inputs['Location'].default_value = (.5, .5, 0)
        L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], im.inputs[0]); L(im.outputs['Color'], mx.inputs['Factor'])
        mx.inputs[6].default_value = (*col, 1); mx.inputs[7].default_value = (*ink, 1); L(mx.outputs[2], b.inputs['Base Color'])
        # the print is matt, so no reflection washes it out; on black keys it shines through a little
        co = nt.nodes.new('ShaderNodeMath'); co.operation = 'MULTIPLY_ADD'; co.inputs[1].default_value = -coat; co.inputs[2].default_value = coat; L(im.outputs['Color'], co.inputs[0]); L(co.outputs[0], b.inputs['Coat Weight'])
        sp = nt.nodes.new('ShaderNodeMath'); sp.operation = 'MULTIPLY_ADD'; sp.inputs[1].default_value = -.5; sp.inputs[2].default_value = .5; L(im.outputs['Color'], sp.inputs[0]); L(sp.outputs[0], b.inputs['Specular IOR Level'])
        if dark and not glow: b.inputs['Emission Color'].default_value = (1, 1, 1, 1); em = nt.nodes.new('ShaderNodeMath'); em.operation = 'MULTIPLY'; em.inputs[1].default_value = .5; L(im.outputs['Color'], em.inputs[0]); L(em.outputs[0], b.inputs['Emission Strength'])
        if glow: L(mx.outputs[2], b.inputs['Emission Color'])
    return m

def ring(half, r, z, n=14):
    p = []
    for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n):
            t = math.radians(a0 + 90 * i / (n - 1)); p.append((cx * (half - r) + r * math.cos(t), cy * (half - r) + r * math.sin(t), z))
    return p

def cap():
    """A keycap: straight skirt, soft shoulder, and a shallow dish for the finger."""
    H, rings = .52, [ring(.468, .12, 0), ring(.462, .12, .06)]
    rings.append(ring(.415, .13, H - .09))
    for k in range(1, 9):
        t = math.radians(90 * k / 8); rings.append(ring(.415 - .07 * (1 - math.cos(t)), .13 - .02 * k / 8, H - .09 + .09 * math.sin(t)))
    top = .345
    for k in range(1, 13):
        h = top * (1 - k / 12.5); rings.append([(x, y, H - .05 * max(0, 1 - (x * x + y * y) / (2 * (top - .032) ** 2))) for x, y, _ in ring(h, max(.11 * (1 - k / 12.5), .002), 0)])
    v = [p for r in rings for p in r]; n = len(rings[0]); f = []
    for i in range(len(rings) - 1):
        for j in range(n): f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    f.append(tuple((len(rings) - 1) * n + j for j in range(n)))
    me = bpy.data.meshes.new('cap'); me.from_pydata(v, [], f); me.validate()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(None); return me

LIME = (.645, 1.0, .0)
body, ink = ((.016, .016, .017), (.62, .62, .62)) if dark else ((.80, .80, .80), (.012, .012, .013))
blank = mat('blank', body, .42 if dark else .36, .25)
mesh = cap(); keys = {}
def put(x, y, m):
    o = bpy.data.objects.new('key', mesh); sc.collection.objects.link(o); o.location = (x, y, 0); o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m; return o
for r in range(-3, 5):
    y = -r * 1.0; shift = {-3: .1, -2: .4, -1: .15, 0: 0, 1: .25, 2: .75, 3: .4, 4: 0}[r]
    row = ROWS[r] if 0 <= r < 3 else []
    x0 = -(len(row) - 1) / 2 - (1 if r == 2 else 0) * 0
    for c in range(-12, 13):
        i = c + (len(row) - 1) // 2 if row else -1; name = row[i] if row and 0 <= i < len(row) else None
        o = put(c + shift - .25, y, mat(name, body, .42 if dark else .36, .25, f'{marks}/m-{name}.png', ink) if name else blank)
        if name: keys[name] = o
plate = bpy.data.meshes.new('plate'); plate.from_pydata([(-40, -40, -.02), (40, -40, -.02), (40, 40, -.02), (-40, 40, -.02)], [], [(0, 1, 2, 3)])
po = bpy.data.objects.new('plate', plate); sc.collection.objects.link(po); plate.materials.append(mat('plate', (.006, .006, .006) if dark else (.62, .62, .62), .6, 0))

def area(loc, at, sx, sy, en):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = en; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
if dark:
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .035
    area((-2, 9, 4.2), (0, 0, 0), 16, 1.6, 620); area((-9, -1, 5), (0, -1, 0), 3, 8, 160)
else:
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .5
    area((-7, 9, 9), (0, -.5, 0), 7, 7, 1150)

c = bpy.data.cameras.new('c'); c.lens = 52; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -11.2, 8.6); at = Vector((0, -.62, .1)); co.rotation_euler = (at - co.location).to_track_quat('-Z', 'Y').to_euler()
c.dof.use_dof = True; c.dof.focus_distance = (Vector((0, -1, .5)) - co.location).length; c.dof.aperture_fstop = .3
sc.render.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.render.use_persistent_data = True
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x = px; sc.render.resolution_y = round(px * .42); sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
bpy.context.view_layer.update()
at = {k: world_to_camera_view(sc, co, o.location + Vector((0, 0, .5))) for k, o in keys.items()}
json.dump({k: [round(v.x, 4), round(1 - v.y, 4)] for k, v in at.items()}, open(os.path.join(out, 'keys.json'), 'w'))
for name in only or ['none', *keys]:
    o = keys.get(name)
    if o: was = o.material_slots[0].material; o.material_slots[0].material = mat('lit', (.012, .012, .013), .32, .4, f'{marks}/m-{name}.png', (.9, .9, .9)) if second else mat('lit', LIME, .3, .3, f'{marks}/m-{name}.png', (.004, .004, .004), 1.15 if dark else .32); o.location.z = -.13
    sc.render.filepath = os.path.join(out, f'{theme}-{name}.png'); bpy.ops.render.render(write_still=True)
    if o: o.material_slots[0].material = was; o.location.z = 0
