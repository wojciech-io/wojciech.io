"""The AI Espresso cup (public/revolution/h/espresso/cup-3d*.webp), rendered with Blender on transparency.

  blender -b --factory-startup -P scripts/render-espresso-cup.py -- cup.png 1400 160

Then fade the outer 170 px of the alpha (90 px at the bottom), so the shadow has no edge, and save as WebP at 1400 and 800 px.
"""
import bpy, math, sys
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1]; px=int(sys.argv[sys.argv.index('--')+2]); smp=int(sys.argv[sys.argv.index('--')+3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,col,rough=.3,coat=0,spec=.5,sss=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.05
    return m
def lathe(n,pts,m,seg=128):
    me=bpy.data.meshes.new(n); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o)
    v=[];f=[]
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in pts: v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(pts)
    for i in range(seg):
        j=(i+1)%seg
        for p in range(k-1): f.append((i*k+p,j*k+p,j*k+p+1,i*k+p+1))
    me.from_pydata(v,[],f); me.validate(); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    w=o.modifiers.new('w','WELD'); w.merge_threshold=.0005
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2
    return o
# lime #D2FF00 in linear light
lime=mat('lime',(0.645,1.0,0.0),.22,.6); white=mat('white',(.86,.86,.84),.2,.7); black=mat('black',(.012,.012,.013),.25,.6)
cupm=mat('cupm',(.010,.010,.011),.16,.8)
lathe('cup',[(0,.12),(.62,.12),(.66,.10),(.70,.10),(.74,.16),(.95,.40),(1.13,.80),(1.22,1.25),(1.245,1.5),(1.235,1.53),(1.20,1.545),(1.165,1.53),(1.15,1.5),(1.12,1.25),(1.03,.82),(.84,.46),(.6,.26),(0,.24)],cupm)
lathe('saucer',[(0,.05),(.8,.05),(.86,.09),(.95,.07),(1.5,.14),(2.05,.30),(2.12,.335),(2.14,.325),(2.12,.29),(1.55,.06),(1.0,0),(0,0)],white)
# handle
cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.115; cu.bevel_resolution=8; cu.resolution_u=24
sp=cu.splines.new('BEZIER'); pts=[(1.14,1.28),(1.70,1.30),(1.72,.78),(1.0,.55)]
sp.bezier_points.add(3)
for b,(x,z) in zip(sp.bezier_points,pts): b.co=(x,0,z); b.handle_left_type=b.handle_right_type='AUTO'
h=bpy.data.objects.new('handle',cu); sc.collection.objects.link(h); cu.materials.append(cupm); h.rotation_euler[2]=math.radians(-28)
# coffee with crema
m=bpy.data.materials.new('coffee'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
tc=nt.nodes.new('ShaderNodeTexCoord'); ln=nt.nodes.new('ShaderNodeVectorMath'); ln.operation='LENGTH'
n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=2.4; n1.inputs['Detail'].default_value=9; n1.inputs['Distortion'].default_value=2.2
ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.55
cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements
e[0].position=.45; e[0].color=(.030,.009,.003,1); e[1].position=1; e[1].color=(.50,.225,.06,1)
x=e.new(.72); x.color=(.16,.06,.016,1); x=e.new(.88); x.color=(.30,.13,.038,1)
L=nt.links.new; L(tc.outputs['Object'],ln.inputs[0]); L(tc.outputs['Object'],n1.inputs['Vector']); L(n1.outputs['Fac'],ad.inputs[0]); 
sb=nt.nodes.new('ShaderNodeMath'); sb.operation='MULTIPLY_ADD'; sb.inputs[1].default_value=.62; sb.inputs[2].default_value=-.02
L(ln.outputs['Value'],sb.inputs[0]); L(sb.outputs[0],ad.inputs[2]); L(ad.outputs[0],cr.inputs[0]); L(cr.outputs[0],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=.16
bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05; L(n1.outputs['Fac'],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_circle_add(vertices=128,radius=1.148,fill_type='NGON',location=(0,0,1.33)); bpy.context.object.data.materials.append(m)
# spoon
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(-1.02,-1.42,.36)); s=bpy.context.object; s.scale=(.34,.22,.055); s.rotation_euler=(0,0,math.radians(-32)); bpy.ops.object.shade_smooth(); s.data.materials.append(lime)
bpy.ops.mesh.primitive_cylinder_add(radius=.05,depth=1.9,location=(-.02,-2.04,.40)); s=bpy.context.object; s.rotation_euler=(0,math.radians(90),math.radians(-32)); s.scale=(.6,1.3,1); bpy.ops.object.shade_smooth(); s.data.materials.append(lime)
# shadow catcher
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.is_shadow_catcher=True
def area(loc,size,en,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o)
    o.rotation_euler=(Vector((0,0,.8))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.5,3.5,6),2.2,430); area((5,-2,5),5,170); area((0,5.5,3),3,140)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.38
bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=(.785,-2.543,.40)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(lime)
c=bpy.data.cameras.new('c'); c.lens=70; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
co.location=(0,-6.6,9.2); co.rotation_euler=(Vector((.02,-.12,.62))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=smp; sc.cycles.use_denoising=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True
sc.render.resolution_x=sc.render.resolution_y=px; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
