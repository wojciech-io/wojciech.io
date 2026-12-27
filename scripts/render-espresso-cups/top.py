"""The espresso of the covers, straight from above: lime porcelain on a graphite saucer. One cup for the footer, the menu, the share picture and the podcast.

  blender -b --factory-startup -P scripts/render-espresso-cups/top.py -- <out.png> <dark|light> <pixels> <samples> [w]

The word w at the end pours the logo (w.png) on the coffee as raised lime foam. Transparent ground with the shadow in it. Save as WebP with sharp.
"""
import bpy, math, os, sys
from mathutils import Vector
out, theme, px, smp, *mark = sys.argv[sys.argv.index('--') + 1:]; dark = theme == 'dark'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, col, rough, coat=.4, sss=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    return m
lime = mat('lime', (.645, 1, 0), .28); inner = mat('inner', (.42, .66, 0), .35, .2)
plate = mat('plate', (.030, .033, .036) if dark else (.80, .805, .80), .34, .5); spoon_m = mat('spoon', (.045, .049, .053) if dark else (.90, .90, .885), .25, .6)
def lathe(pts, m, seg=256, sub=2):
    k = len(pts); v = []; f = []
    for i in range(seg):
        t = 2 * math.pi * i / seg; v += [(max(r, .001) * math.cos(t), max(r, .001) * math.sin(t), z) for r, z in pts]
    for i in range(seg):
        j = (i + 1) % seg; f += [(i * k + p, j * k + p, j * k + p + 1, i * k + p + 1) for p in range(k - 1)]
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.materials.append(m); me.shade_smooth(); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o)
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub; o.visible_diffuse = o.visible_glossy = m not in (lime, inner); return o  # the lime does not tint the saucer
# saucer: a well, a step and a turned-up lip, so the light draws three rings
lathe([(0, .05), (.95, .05), (1.02, .06), (1.07, .11), (1.13, .125), (1.22, .115), (1.55, .16), (1.95, .27), (2.22, .37), (2.31, .405), (2.37, .40), (2.385, .37), (2.32, .31), (1.9, .10), (1.1, 0), (0, 0)], plate)
lathe([(0, .12), (.60, .12), (.70, .10), (.77, .20), (1.0, .46), (1.19, .88), (1.265, 1.32), (1.30, 1.52), (1.31, 1.58), (1.29, 1.635), (1.24, 1.66), (1.18, 1.655), (1.135, 1.62), (1.115, 1.56)], lime)
lathe([(1.115, 1.56), (1.10, 1.45), (1.06, 1.2), (.95, .8), (.7, .5), (0, .4)], inner)
cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .125; cu.bevel_resolution = 12; cu.resolution_u = 40; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(3)
for b, (x, z) in zip(sp.bezier_points, [(1.2, 1.36), (1.74, 1.42), (1.88, 1.0), (1.08, .62)]): b.co = (x, 0, z); b.handle_left_type = b.handle_right_type = 'AUTO'
h = bpy.data.objects.new('h', cu); sc.collection.objects.link(h); cu.materials.append(lime); h.rotation_euler[2] = math.radians(38); h.visible_diffuse = h.visible_glossy = False
# coffee: dark heart, hazelnut crema, a thin bright edge
bpy.ops.mesh.primitive_circle_add(vertices=256, radius=1.10, fill_type='NGON', location=(0, 0, 1.36)); o = bpy.context.object
m = bpy.data.materials.new('coffee'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; b = nt.nodes['Principled BSDF']
tc = N('ShaderNodeTexCoord'); ln = N('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(tc.outputs['Object'], ln.inputs[0])
ns = N('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3.4; ns.inputs['Detail'].default_value = 10; ns.inputs['Distortion'].default_value = 1.1; L(tc.outputs['Object'], ns.inputs['Vector'])
ma = N('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .34; ma.inputs[2].default_value = -.17; L(ns.outputs['Fac'], ma.inputs[0])
ad = N('ShaderNodeMath'); L(ln.outputs['Value'], ad.inputs[0]); L(ma.outputs[0], ad.inputs[1])
cr = N('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .52; e[0].color = (.020, .0075, .0035, 1); e[1].position = 1.0; e[1].color = (.40, .19, .06, 1)
for p, c in ((.72, (.045, .016, .006, 1)), (.86, (.16, .062, .019, 1))): q = e.new(p); q.color = c
L(ad.outputs[0], cr.inputs[0]); L(cr.outputs[0], b.inputs['Base Color'])
fv = N('ShaderNodeTexVoronoi'); fv.inputs['Scale'].default_value = 60; L(tc.outputs['Object'], fv.inputs['Vector']); bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .02; L(fv.outputs['Distance'], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
b.inputs['Roughness'].default_value = .32; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .10; o.data.materials.append(m)
if mark:  # the logo as milk foam: a raised surface of its own, soft at the edge, lighter where it is thick
    import numpy as np
    from mathutils import noise
    im = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'w.png')); W = im.size[0]
    px_ = np.empty(W * W * 4, np.float32); im.pixels.foreach_get(px_); g = px_.reshape(W, W, 4)[..., 0]
    def blur(x, r):
        for _ in range(3):
            for ax in (0, 1):
                c0 = np.cumsum(np.pad(x, [(r + 1, r) if k == ax else (0, 0) for k in (0, 1)], mode='edge'), axis=ax); n = x.shape[ax]
                x = (np.take(c0, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c0, range(0, n), ax)) / (2 * r + 1)
        return x
    edge, soft = blur(g, 9), blur(g, 40); G = 640; ax_ = np.linspace(-1, 1, G); X, Y = np.meshgrid(ax_, ax_)
    n1 = np.array([noise.noise_vector((x * 2.1, y * 2.1, 1.7)) for x, y in zip(X.flat, Y.flat)]); n2 = np.array([noise.noise_vector((x * 13, y * 13, 5.1)) for x, y in zip(X.flat, Y.flat)])
    U = X.ravel() + n1[:, 0] * .026 + n2[:, 0] * .0025; V = Y.ravel() + n1[:, 1] * .026 + n2[:, 1] * .0025
    def at(t):  # bilinear: the nearest pixel leaves steps in the light
        x, y = (np.clip((c + 1) / 2 * (W - 1), 0, W - 1.001) for c in (U, V)); i, j = x.astype(int), y.astype(int); p, q = x - i, y - j
        return (t[j, i] * (1 - p) + t[j, i + 1] * p) * (1 - q) + (t[j + 1, i] * (1 - p) + t[j + 1, i + 1] * p) * q
    ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    f = ss(at(edge), .04, .50); d = np.clip((at(soft) - .16) / .84, 0, 1); f = f * ss(d, .10, .34); z = 1.3585 + (.022 * np.sqrt(d) + .062 * d * d) * f
    d = np.clip(d + .085 * np.sin(d * 26 + n1[:, 2] * 6) * (1 - d) + n2[:, 2] * .035 * (1 - d), 0, 1)  # thin lines along the edge, as poured milk leaves
    me = bpy.data.meshes.new('foam'); idx = np.arange(G * G).reshape(G, G); keep = f.reshape(G, G) > .01; q = keep[:-1, :-1] | keep[1:, 1:] | keep[:-1, 1:] | keep[1:, :-1]
    fa = np.stack([idx[:-1, :-1][q], idx[:-1, 1:][q], idx[1:, 1:][q], idx[1:, :-1][q]], 1)
    me.from_pydata(np.stack([X.ravel(), Y.ravel(), z], 1).tolist(), [], fa.tolist()); me.shade_smooth(); o = bpy.data.objects.new('foam', me); sc.collection.objects.link(o)
    for name, val in (('f', f), ('d', d)): me.attributes.new(name, 'FLOAT', 'POINT').data.foreach_set('value', val.astype(np.float32))
    m = bpy.data.materials.new('foam'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; b = nt.nodes['Principled BSDF']
    af = N('ShaderNodeAttribute'); af.attribute_name = 'f'; at_ = N('ShaderNodeAttribute'); at_.attribute_name = 'd'
    cr = N('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .26; e[0].color = (.23, .115, .020, 1); e[1].position = 1; e[1].color = (.70, 1, .045, 1)
    for p, c in ((.40, (.33, .34, .014, 1)), (.54, (.44, .66, .006, 1)), (.76, (.62, .97, .004, 1))): x = e.new(p); x.color = c
    L(at_.outputs['Fac'], cr.inputs[0]); L(cr.outputs[0], b.inputs['Base Color']); L(af.outputs['Fac'], b.inputs['Alpha'])
    tc = N('ShaderNodeTexCoord'); h = []
    for scale, w_ in ((46, .35), (120, .25)):  # bubbles of two sizes
        v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = scale; L(tc.outputs['Object'], v.inputs['Vector'])
        r = N('ShaderNodeMath'); r.operation = 'SMOOTH_MIN'; r.inputs[1].default_value = .32; r.inputs[2].default_value = .1; L(v.outputs['Distance'], r.inputs[0])
        k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = w_; L(r.outputs[0], k.inputs[0]); h.append(k)
    su = N('ShaderNodeMath'); L(h[0].outputs[0], su.inputs[0]); L(h[1].outputs[0], su.inputs[1])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .02; L(su.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .34; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .14; b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.05, .06, .01); o.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.is_shadow_catcher = True
def area(loc, size, en):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = en; o = bpy.data.objects.new('a', d); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (Vector((0, 0, .8)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-6.5, 6.5, 7), 2.6, 1150); area((7, -3, 6), 5, 170); area((-3, 9, 3), 3, 260)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .16 if dark else .45
c = bpy.data.cameras.new('c'); c.lens = 100; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; co.location = (0, 0, 16.4)
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(smp); sc.cycles.use_denoising = True
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; sc.cycles.device = 'GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = int(px)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
