"""Renders the site icon: the letter is cut deep into lime porcelain and its tall stroke runs out through the top edge.

  Blender -b --factory-startup -P scripts/render-site-icon/render.py -- <out.png> <pixels> <samples>

The kept render is icon-1024.webp (1024 pixels, 140 samples, lossless), a full square. scripts/gen-brand-icons.mjs cuts
every large icon from it. The outline comes from shape.json (see shape.py).
"""
import bpy, json, math, os, sys
from mathutils import Vector
out, px, samples = sys.argv[sys.argv.index('--') + 1:][:3]
RINGS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shape.json')))
U = .1  # one pixel of the 32 grid
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def link(o): sc.collection.objects.link(o); return o
def mat(name, col, rough, coat, coat_rough, spec):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for k, v in (('Base Color', (*col, 1)), ('Roughness', rough), ('Coat Weight', coat), ('Coat Roughness', coat_rough), ('Specular IOR Level', spec)):
        b.inputs[k].default_value = v
    return m
def slab(rings, z, h, bevel, m):
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    cu.extrude = h / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 10; cu.offset = -bevel
    for r in rings:
        s = cu.splines.new('POLY'); s.points.add(len(r) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, r): p.co = (x * U, y * U, 0, 1)
    o = link(bpy.data.objects.new('s', cu)); o.location.z = z + h / 2; cu.materials.append(m); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    n = link(bpy.data.objects.new('m', me)); n.matrix_world = o.matrix_world.copy(); bpy.data.objects.remove(o)
    n.data.shade_smooth(); n.data.set_sharp_from_angle(angle=math.radians(35))
    q = n.modifiers.new('n', 'WEIGHTED_NORMAL'); q.keep_sharp = True; q.weight = 100
def area(loc, sx, sy, energy):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = energy
    o = link(bpy.data.objects.new('a', d)); o.location = loc
    o.rotation_euler = (Vector((0, 0, .2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

slab(RINGS, -.14, .60, .05, mat('lime', (.645, 1, 0), .22, 1, .03, .5))
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.12))
bpy.context.object.data.materials.append(mat('black', (.002, .002, .0022), .5, 0, .1, .12))
area((-5.2, 5.4, 7), 2.6, 3.6, 830); area((4.6, -3, 4.5), .8, 3.4, 70)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .44
# Straight down from a point below the middle, with the frame shifted back: 32 pixels of the grid fill the picture at the
# top of the plate, and the walls of the cut show without the letter leaning.
W, FAR, TOP, OFF = 3.2, 9, .46, -1.3
c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); sc.camera = o
c.lens = 36 * FAR / W; o.location = (0, OFF, TOP + FAR); c.shift_y = -OFF / W

sc.render.engine = 'CYCLES'; sc.cycles.samples = int(samples); sc.cycles.use_denoising = True
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e: print(e)
sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = sc.render.resolution_y = int(px)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
sc.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
