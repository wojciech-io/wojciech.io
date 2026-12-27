"""Parts of the vertical time rail that runs down /now/: seamless bed, one long work block (three-sliced in CSS), lime playhead.
Orthographic camera and sun lights only, so every part looks the same at any height of the page.
Crops saved to public/images/now/ (x, y, w, h): bed 199,500,502,64; block and ink 269,146,362,840; head 165,441,686,175.
  Blender -b --factory-startup -P render-now-rail.py -- <bed|block|ink|head> <out.png> light|dark <samples>"""
import bpy, math, sys
from mathutils import Vector
PART,OUT,TH,SMP=sys.argv[sys.argv.index('--')+1:][:4]; D=TH=='dark'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,c,r,coat=.3,em=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em; return m
lime=mat('lime',(.62,.97,0),.28,.4,.25)
bed=mat('bed',(.020,)*3 if D else (.78,)*3,.42); groove=mat('g',(.007,)*3 if D else (.60,)*3,.6,0)
solid=mat('s',(.10,)*3 if D else (.86,)*3,.26,.5); ink=mat('i',(.80,)*3 if D else (.012,)*3,.28,.5)
def box(x0,x1,y0,y1,z0,z1,m,bev):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,y1-y0,z1-z0)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=min(bev,(z1-z0)/2.05); b.segments=8; o.data.materials.append(m); bpy.ops.object.shade_smooth()
H=6.0  # world height of the frame
if PART=='bed':
    box(-1.25,1.25,-30,30,-.34,0,bed,.12); box(-.98,.98,-29.8,29.8,-.02,.03,groove,.02)
elif PART in('block','ink'):
    box(-.9,.9,-2.35,2.35,.03,.62,solid if PART=='block' else ink,.14)
else:
    box(-1.42,1.42,-.06,.06,.04,1.15,lime,.05); box(1.30,2.0,-.36,.36,.35,1.0,lime,.12)
def sun(rot,en,ang):
    d=bpy.data.lights.new('s','SUN'); d.energy=en; d.angle=ang; o=bpy.data.objects.new('s',d); o.rotation_euler=rot; sc.collection.objects.link(o)
k=1.0 if not D else 1.7
sun((math.radians(28),math.radians(-38),0),2.1*k,.35); sun((math.radians(-20),math.radians(50),0),.7*k,.9)
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; g=W.node_tree.nodes['Background']; g.inputs[0].default_value=(1,1,1,1); g.inputs[1].default_value=.42 if not D else .16
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=H; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
co.location=(0,-20*math.sin(math.radians(32)),20*math.cos(math.radians(32))); co.rotation_euler=(-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=int(SMP); sc.cycles.use_denoising=True; sc.render.film_transparent=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
except Exception as e: print(e)
sc.render.resolution_x=900; sc.render.resolution_y=1200; sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
