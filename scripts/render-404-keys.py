"""The keyboard on the 404 page (public/revolution/h/404/), rendered with Blender: a 4, an empty place and a 4, and the lime
key with the 0 thrown up out of it. Made from scripts/render-model-keys.py, with the same keycap and rooms.

  blender -b --factory-startup -P scripts/render-404-keys.py -- <marks dir> <out dir> light|dark <width> <samples> [wide|rtl|phone]

<marks dir> holds m-4.png and m-0.png, the digit in the site font, white on black, 1024 px. "wide" leaves room for the text on
the left, "rtl" on the right. The site has 1700 px wide and 900 px phone pictures, 48 samples, saved with sharp as WebP, quality 84.
"""
import bpy, math, os, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
marks, out, theme, px, smp, view = a[0], a[1], a[2], int(a[3]), int(a[4]), a[5] if len(a) > 5 else 'wide'; phone = view == 'phone'
dark = theme == 'dark'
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
        s = 1 / .60; mp.inputs['Scale'].default_value = (s, s, s); mp.inputs['Location'].default_value = (.5, .5, 0)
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

hole=(0,0)
for r in range(-6, 7):
    for c in range(-14, 15):
        if (c,r)==hole: continue
        n={(-1,0):'4',(1,0):'4'}.get((c,r))
        put(c, -r, mat('k4'+str(c), body, .36, .25, f'{marks}/m-{n}.png', ink) if n else blank)
# the socket the key came out of: a well with the stem still in it
wm=mat('well',(.004,.004,.004) if dark else (.34,.34,.345),.7,0)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.01)); w0=bpy.context.object; w0.scale=(.94,.94,.03); w0.data.materials.append(wm)
sm=mat('stem',(.03,.03,.03) if dark else (.70,.70,.70),.4,.2)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.09)); q=bpy.context.object; q.scale=(.52,.52,.17); q.data.materials.append(sm); bv=q.modifiers.new('b','BEVEL'); bv.width=.04; bv.segments=4
for sx,sy in ((.24,.07),(.07,.24)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.24)); q=bpy.context.object; q.scale=(sx,sy,.16); q.data.materials.append(mat('lm',LIME,.4,.2,None,(1,1,1),.3)); bv=q.modifiers.new('b','BEVEL'); bv.width=.012; bv.segments=3
# the key itself, thrown up out of its place
o=put(.62,.18,mat('lit',LIME,.3,.35,f'{marks}/m-0.png',(.004,.004,.004),.9 if dark else .25)); o.location=(.16,-.05,1.36); o.rotation_euler=(math.radians(27),math.radians(-15),math.radians(-12))
bpy.context.view_layer.update()
plate = bpy.data.meshes.new('plate'); plate.from_pydata([(-40, -40, -.02), (40, -40, -.02), (40, 40, -.02), (-40, 40, -.02)], [], [(0, 1, 2, 3)])
po = bpy.data.objects.new('plate', plate); sc.collection.objects.link(po); plate.materials.append(mat('plate', (.006, .006, .006) if dark else (.62, .62, .62), .6, 0))

def area(loc, at, sx, sy, en):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = en; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
if dark:
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .035
    area((-2, 9, 4.2), (0, 0, 0), 26, 2.2, 760); area((-9, -1, 5), (0, -1, 0), 3, 8, 160)
else:
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .5
    area((-6, 8, 9), (0, -.5, 0), 11, 9, 1050); area((7,-5,7),(0,0,0),6,6,120)

c = bpy.data.cameras.new('c'); c.lens = 47 if not phone else 80; c.shift_x = {'wide': -.20, 'rtl': .20, 'phone': 0}[view]; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -6.4, 6.6); at = Vector((0, .1, .42)); co.rotation_euler = (at - co.location).to_track_quat('-Z', 'Y').to_euler()
c.dof.use_dof = True; c.dof.focus_distance = (Vector((0, -.2, .6)) - co.location).length; c.dof.aperture_fstop = .55
sc.render.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.render.use_persistent_data = True
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x = px; sc.render.resolution_y = round(px * (.47 if not phone else .80)); sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
bpy.context.view_layer.update()
sc.render.filepath=os.path.join(out,f'{theme}-{view}.png'); bpy.ops.render.render(write_still=True)
