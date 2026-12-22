"""The broken pipe on Solutions (public/revolution/h/solutions/leak*.webp), rendered with Blender on transparency.

  blender -b --factory-startup -P scripts/render-leaking-pipe.py -- leak.png 1400 128

Then fade the alpha at the left, top and bottom (170 px, 70 px at the bottom), never at the right, where the pipe leaves the picture.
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

import random; random.seed(11)
cupm=mat('cupm',(.010,.010,.011),.16,.8)
def tube(n,pts,r,m,inner=None):
    # hollow pipe along a polyline with rounded bends
    cu=bpy.data.curves.new(n,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=16; cu.resolution_u=32; cu.use_fill_caps=False
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for q,(co,hl,hr) in zip(sp.bezier_points,pts): q.co=co; q.handle_left=hl; q.handle_right=hr
    o=bpy.data.objects.new(n,cu); sc.collection.objects.link(o); cu.materials.append(m)
    w=o.modifiers.new('s','SOLIDIFY'); w.thickness=.09; w.offset=-1
    return o
def ring(loc,rot,r,w,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=w,location=loc,rotation=rot); o=bpy.context.object
    bv=o.modifiers.new('b','BEVEL'); bv.width=.045; bv.segments=4; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    # bore, so a flange is a ring
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.52,depth=w*3,location=loc,rotation=rot); c=bpy.context.object; c.hide_render=True
    bo=o.modifiers.new('c','BOOLEAN'); bo.object=c; bo.operation='DIFFERENCE'
Z=1.55; R=.6
# left part: comes from the upper left, turns, and stops at the break
tube('l',[((-1.75,3.6,Z),(-1.75,4.6,Z),(-1.75,2.4,Z)),((-1.75,1.5,Z),(-1.75,2.0,Z),(-1.75,.75,Z)),((-1.0,.72,Z),(-1.6,.72,Z),(-.7,.72,Z)),((-.42,.72,Z),(-.6,.72,Z),(-.2,.72,Z))],R,cupm)
o=tube('r',[((.95,.55,Z-.12),(.7,.55,Z-.12),(1.3,.55,Z-.12)),((4.5,.55,Z-.12),(3.5,.55,Z-.12),(5.5,.55,Z-.12))],R,white)
ring((-.52,.72,Z),(0,math.pi/2,0),.76,.24,lime); ring((1.05,.55,Z-.12),(0,math.pi/2,0),.76,.24,lime); ring((-1.75,2.3,Z),(math.pi/2,0,0),.74,.2,lime)
# coins
def coin(loc,rot,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=.27,depth=.075,location=loc,rotation=rot); c=bpy.context.object
    bv=c.modifiers.new('b','BEVEL'); bv.width=.018; bv.segments=3; bpy.ops.object.shade_smooth(); c.data.materials.append(m)
    bpy.ops.mesh.primitive_torus_add(major_radius=.2,minor_radius=.014,major_segments=64,location=loc,rotation=rot); t=bpy.context.object; t.data.materials.append(m)
    t.location=Vector(loc)+Vector((0,0,.036)) @ __import__('mathutils').Euler(rot).to_matrix().inverted()
P=[]
for k in range(70):
    a=random.uniform(0,6.28); d=abs(random.gauss(0,.62)); x=.28+d*math.cos(a)*1.35; y=-.55+d*math.sin(a)
    z=.04
    for (px_,py_,pz_) in P:
        if (px_-x)**2+(py_-y)**2<.2: z=max(z,pz_+.078)
    if z>.75: continue
    P.append((x,y,z)); f=z>.05
    coin((x,y,z),(random.uniform(-.16,.16) if f else 0,random.uniform(-.16,.16) if f else 0,0),random.choice([lime,lime,lime,cupm,white]))
for x,y,z,r in [(.12,.45,1.62,(1.2,.4,0)),(.42,.2,1.45,(.3,1.1,.4)),(.2,-.05,1.18,(1.5,.2,.9)),(.5,-.25,.98,(.6,.5,0)),(-.02,.12,1.30,(.2,1.4,.2)),(.62,.35,1.75,(.9,.9,0))]: coin((x,y,z),r,lime)
# shadow catcher
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.is_shadow_catcher=True
def area(loc,size,en,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o)
    o.rotation_euler=(Vector((0,0,.8))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.5,3.5,6),2.2,430); area((5,-2,5),5,170); area((0,5.5,3),3,140)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.38
c=bpy.data.cameras.new('c'); c.lens=66; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
co.location=(.3,-8.6,6.4); co.rotation_euler=(Vector((.3,.35,.85))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=smp; sc.cycles.use_denoising=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True
sc.render.resolution_x=sc.render.resolution_y=px; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
