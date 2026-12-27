"""The espresso of the covers, straight from above: lime porcelain on a graphite saucer. One cup for the footer, the menu, the share picture and the podcast.

  blender -b --factory-startup -P scripts/render-espresso-cups/top.py -- <out.png> <dark|light> <pixels> <samples>

Transparent ground with the shadow in it. Save as WebP with sharp.
"""
import bpy, math, sys
from mathutils import Vector
out, theme, px, smp = sys.argv[sys.argv.index('--') + 1:]; dark = theme == 'dark'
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
