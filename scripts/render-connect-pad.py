# The pad of /models/connect/: four keys with the marks of the assistants, one of them pressed and lit, and the lime cable.
# 1. node scripts/connect-pad-web.mjs marks <dir>
# 2. blender -b --factory-startup -P scripts/render-connect-pad.py -- <dir> <dir> light|dark wide|phone <width> <samples> [maker ...]
#    (the site has wide at 2200 and phone at 1100 pixels, 64 samples)
# 3. node scripts/connect-pad-web.mjs web <dir>
import bpy, json, math, os, sys
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; marks, out, theme, view, px, smp, only = a[0], a[1], a[2], a[3], int(a[4]), int(a[5]), a[6:]
dark = theme == 'dark'; phone = view == 'phone'; ORDER = ['openai', 'anthropic', 'xai', 'google']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(name, col, rough, coat, mark=None, ink=(1,1,1), glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12; b.inputs['Base Color'].default_value = (*col, 1)
    if glow: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = glow
    if mark:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); im = nt.nodes.new('ShaderNodeTexImage'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        im.image = bpy.data.images.load(mark, check_existing=True); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'CLIP'
        s = 1 / .44; mp.inputs['Scale'].default_value = (s, s, s); mp.inputs['Location'].default_value = (.5, .5, 0)
        L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], im.inputs[0]); L(im.outputs['Color'], mx.inputs['Factor']); mx.inputs[6].default_value = (*col, 1); mx.inputs[7].default_value = (*ink, 1); L(mx.outputs[2], b.inputs['Base Color'])
        if glow: L(mx.outputs[2], b.inputs['Emission Color'])
    return m
def ring(hx, hy, r, z, n=16):
    p = []
    for cx, cy, a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n):
            t = math.radians(a0 + 90 * i / (n - 1)); p.append((cx * (hx - r) + r * math.cos(t), cy * (hy - r) + r * math.sin(t), z))
    return p
def solid(name, rings, m):
    v = [p for r in rings for p in r]; n = len(rings[0]); f = [(i*n+j, i*n+(j+1)%n, (i+1)*n+(j+1)%n, (i+1)*n+j) for i in range(len(rings)-1) for j in range(n)]
    f.append(tuple((len(rings)-1)*n+j for j in range(n))); me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(m); return me
def cap():
    H = .5; R = [ring(.47,.47,.15,0), ring(.465,.465,.15,.05), ring(.425,.425,.15,H-.1)]
    for k in range(1, 11):
        t = math.radians(9*k); R.append(ring(.425-.08*(1-math.cos(t)), .425-.08*(1-math.cos(t)), .15-.02*k/10, H-.1+.1*math.sin(t)))
    top = .345
    for k in range(1, 15):
        h = top*(1-k/14.5); R.append([(x, y, H-.045*max(0, 1-(x*x+y*y)/(2*(top-.03)**2))) for x, y, _ in ring(h, h, max(.13*(1-k/14.5), .002), 0)])
    return solid('cap', R, None)
LIME = (.645, 1.0, 0)
body, ink = ((.022,.022,.024), (.75,.75,.75)) if dark else ((.82,.82,.82), (.012,.012,.013))
mesh = cap(); step = 1.1; pos = {}
for i, n in enumerate(ORDER): pos[n] = ((i % 2 - .5) * step, (.5 - i // 2) * step) if phone else ((i - 1.5) * step, 0)
hx, hy = (step + .16, step + .16) if phone else (2 * step + .16, .5 * step + .16)
def slab():
    R = [ring(hx-.05, hy-.05, .25, -.62)]
    for k in range(0, 7): t = math.radians(15*k); R.append(ring(hx-.05+.05*math.sin(t), hy-.05+.05*math.sin(t), .28, -.57-.05*math.cos(t)))
    for k in range(0, 9): t = math.radians(11.25*k); R.append(ring(hx-.07*(1-math.cos(t)), hy-.07*(1-math.cos(t)), .28, -.07+.07*math.sin(t)))
    return solid('slab', R, mat('slab', (.010,.010,.011), .38, .35) if not dark else mat('slab', (.045,.045,.048), .4, .35))
o = bpy.data.objects.new('slab', slab()); sc.collection.objects.link(o)
keys = {}
for n, (x, y) in pos.items():
    k = bpy.data.objects.new(n, mesh); sc.collection.objects.link(k); k.location = (x, y, .02); k.material_slots[0].link = 'OBJECT'; k.material_slots[0].material = mat(n, body, .4, .25, f'{marks}/m-{n}.png', ink); keys[n] = k
# the cable: out of the back of the pad, one loop on the table, away over the right edge
lm = mat('cable', LIME, .42, .2, glow=.5 if dark else .16)
def tube(pts, r, m):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.resolution_u = 40; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    c.materials.append(m); c.use_fill_caps = True; ob = bpy.data.objects.new('c', c); sc.collection.objects.link(ob)
z = -.545; r = .075
if phone: tube([(.55, hy-.1, -.3), (.55, hy+.3, -.34), (.35, hy+.85, z), (-.5, hy+1.1, z), (-1.0, hy+.65, z), (-.35, hy+.35, z), (.6, hy+.95, z+.13), (1.6, hy+1.25, z), (4, hy+.7, z)], r, lm)
else: tube([(1.4, hy-.1, -.3), (1.4, hy+.3, -.34), (1.15, hy+.95, z), (.2, hy+1.35, z), (-.5, hy+.95, z), (.25, hy+.5, z), (1.7, hy+1.1, z+.13), (3.6, hy+.9, z), (5.0, hy-.5, z), (9, hy-1.1, z)], r, lm)
col = (.55 if phone else 1.4)
tube([(col, hy-.05, -.3), (col, hy+.2, -.32)], .125, mat('plug', (.012,.012,.013) if not dark else (.05,.05,.052), .4, .3))
pl = bpy.data.meshes.new('f'); pl.from_pydata([(-40,-40,-.62),(40,-40,-.62),(40,40,-.62),(-40,40,-.62)], [], [(0,1,2,3)]); fo = bpy.data.objects.new('f', pl); sc.collection.objects.link(fo); fo.is_shadow_catcher = True
def area(loc, at, sx, sy, en):
    d = bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=en; q=bpy.data.objects.new('a',d); q.location=loc; sc.collection.objects.link(q); q.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1,1,1,1)
if dark: bg.inputs[1].default_value = .06; area((-1, 7, 3.6), (0,0,0), 12, 1.6, 420); area((-7,-1,5), (0,0,0), 3, 6, 190); area((5,-5,6), (0,0,0), 4, 4, 60)
else: bg.inputs[1].default_value = .72; area((-5, 6, 8), (0,0,0), 7, 7, 520)
c = bpy.data.cameras.new('c'); c.lens = 60; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co
co.location = (-.75, -5.6, 5.5) if phone else (-1.7, -8.6, 6.6); at = Vector((0, .42, -.3)) if phone else Vector((.12, .3, -.25)); co.rotation_euler = (at - co.location).to_track_quat('-Z','Y').to_euler()
c.sensor_width = 36
ratio = 1.0 if phone else .42
sc.render.engine='CYCLES'; sc.cycles.samples=smp; sc.cycles.use_denoising=True; sc.render.use_persistent_data=True; sc.render.film_transparent=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.resolution_x=px; sc.render.resolution_y=round(px*ratio); sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
bpy.context.view_layer.update(); pt = {}
for n, k in keys.items():
    q = [world_to_camera_view(sc, co, k.location + Vector((x*.47, y*.47, zz))) for x in (-1,1) for y in (-1,1) for zz in (0,.5)]
    pt[n] = [round(v,4) for v in (min(v.x for v in q), 1-max(v.y for v in q), max(v.x for v in q), 1-min(v.y for v in q))]
json.dump(pt, open(f'{out}/{view}.json','w'))
for n in only or ORDER:
    k = keys[n]; was = k.material_slots[0].material; k.material_slots[0].material = mat('lit', LIME, .3, .3, f'{marks}/m-{n}.png', (.004,.004,.004), 1.0 if dark else .3); k.location.z = -.13
    sc.render.filepath = f'{out}/{theme}-{view}-{n}.png'; bpy.ops.render.render(write_still=True); k.material_slots[0].material = was; k.location.z = .02
