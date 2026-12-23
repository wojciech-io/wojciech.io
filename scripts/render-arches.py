"""Renders the arches that open /ai-systems/: five white arches, each held by a lime keystone, and a steel bolt nobody needed.

  Blender -b --factory-startup -P scripts/render-arches.py -- <out folder> still    one frame, 1800x1560
  Blender -b --factory-startup -P scripts/render-arches.py -- <out folder> fall     17 frames of the front keystone falling in

The film goes up first (frames 11 to 0) and then falls (0 to 16), so it starts and ends on the still:
flatten on #0a0a0a, 30 frames a second, no sound.
"""
import bpy, math, sys
from mathutils import Vector
OUT, MODE = sys.argv[sys.argv.index('--') + 1:][:2]
COUNT = 5
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,col,rough,coat):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
lime=mat('lime',(.62,.97,0),.30,.3); white=mat('white',(.88,.88,.865),.32,.4); grey=mat('grey',(.10,.10,.102),.35,.3); black=mat('black',(.008,.008,.009),.30,.35)
lb=lime.node_tree.nodes['Principled BSDF']; lb.inputs['Emission Color'].default_value=(.62,.97,0,1); lb.inputs['Emission Strength'].default_value=.30
def prism(poly,y0,y1,m,bev=.05):
    """a polygon in the x-z plane pulled from y0 to y1"""
    n=len(poly); v=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly]
    f=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[((i+1)%n,i,i+n,(i+1)%n+n) for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new('p',me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; b.limit_method='ANGLE'; b.angle_limit=math.radians(25); return o
R0,R1,Y,Z=1.75,2.95,.85,2.5
def wedge(t0,t1,r0,r1,y,m,g=.012,yo=0):
    k=6; p=[]
    for i in range(k+1): t=t0+(t1-t0)*i/k; e=g/r1*(1 if i==0 else -1 if i==k else 0); p.append((r1*math.cos(t+e),Z+r1*math.sin(t+e)))
    for i in range(k,-1,-1): t=t0+(t1-t0)*i/k; e=g/r0*(1 if i==0 else -1 if i==k else 0); p.append((r0*math.cos(t+e),Z+r0*math.sin(t+e)))
    return prism(p,yo-y,yo+y,m)
GAP=3.1
def arch(yo,up):
    key=math.radians(13); n=4; st=(math.pi/2-key)/n
    for i in range(n):
        wedge(i*st,(i+1)*st,R0,R1,Y,white,yo=yo); wedge(math.pi-(i+1)*st,math.pi-i*st,R0,R1,Y,white,yo=yo)
    # the keystone: wider at the top, proud of the arch on every side
    r0,r1=R0-.20,R1+.42; t0,t1=math.pi/2-key*.93,math.pi/2+key*.93
    ks=prism([(r1*math.cos(t0)*1.10,Z+r1+up),(-r1*math.cos(t0)*1.10,Z+r1+up),(-r0*math.cos(t0)*.98,Z+r0*math.sin(t0)+up),(r0*math.cos(t0)*.98,Z+r0*math.sin(t0)+up)],yo-Y-.26,yo+Y+.26,lime,.07)
    for s in (-1,1):
        x0,x1=sorted((s*R0,s*R1)); hs=[.62,.62,.62]; z=.64
        for hh in hs: prism([(x0,z+.012),(x1,z+.012),(x1,z+hh-.012),(x0,z+hh-.012)],yo-Y,yo+Y,white); z+=hh
        q=.24; prism([(x0-q,0),(x1+q,0),(x1+q,.63),(x0-q,.63)],yo-Y-q,yo+Y+q,grey,.06)
    return ks
K=[arch(k*GAP,0) for k in range(COUNT)]
# the bolt that nobody needed
def bolt(loc,rz,sz):
    r=bpy.data.objects.new('r',None); sc.collection.objects.link(r); L=[]
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.5,depth=.34,location=(0,0,0)); L.append(bpy.context.object)
    b=L[0].modifiers.new('b','BEVEL'); b.width=.045; b.segments=4
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.56,depth=.07,location=(0,0,.2)); L.append(bpy.context.object); b=L[1].modifiers.new('b','BEVEL'); b.width=.02; b.segments=3
    # one turned body with a real helix for the thread
    v=[];f=[];seg=64;pit=.105;turns=15;ks=8;N=seg*turns
    for i in range(N+1):
        t=2*math.pi*i/seg; z=.62+pit*i/seg
        for j in range(ks): u=j/ks; rr=.215+.055*(1-abs(2*u-1)); rr=.2+(rr-.2)*min(1,i/seg,(N-i)/seg+.05); v.append((rr*math.cos(t),rr*math.sin(t),z+pit*u))
    for i in range(N):
        for j in range(ks-1): p=i*ks+j; f.append((p,p+ks,p+ks+1,p+1))
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); o=bpy.data.objects.new('t',me); sc.collection.objects.link(o); L.append(o)
    for p in me.polygons: p.use_smooth=True
    ln=.62+pit*turns+.1; bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.225,depth=ln,location=(0,0,ln/2+.1)); o=bpy.context.object; L.append(o); b=o.modifiers.new('b','BEVEL'); b.width=.04; b.segments=3
    for o in L: o.data.materials.append(black); o.parent=r
    tilt=math.asin((.5*math.cos(math.radians(30))-.27)/(ln)); r.rotation_mode='XYZ'
    q=(Vector((math.cos(rz)*math.cos(tilt),math.sin(rz)*math.cos(tilt),-math.sin(tilt)))).to_track_quat('Z','Y'); r.rotation_mode='QUATERNION'; r.rotation_quaternion=q; r.scale=(sz,)*3; r.location=(loc[0],loc[1],.5*sz)
steel=mat('steel',(.62,.62,.62),.24,.2); steel.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1; black=steel; bolt((-.75,-2.75),math.radians(-20),1.12)
bpy.ops.mesh.primitive_plane_add(size=90); fl=mat('floor',(.0030,.0030,.0030),.22,0); fl.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.22; bpy.context.object.data.materials.append(fl)
nt=fl.node_tree; N=nt.nodes.new; L=nt.links.new; g=N('ShaderNodeNewGeometry'); d=N('ShaderNodeVectorMath'); d.operation='LENGTH'; L(g.outputs['Position'],d.inputs[0]); r=N('ShaderNodeMapRange'); r.inputs[1].default_value=3; r.inputs[2].default_value=13; r.interpolation_type='SMOOTHSTEP'; L(d.outputs['Value'],r.inputs[0])
em=N('ShaderNodeEmission'); em.inputs[0].default_value=(.00304,.00304,.00304,1); mx=N('ShaderNodeMixShader'); L(r.outputs[0],mx.inputs[0]); L(nt.nodes['Principled BSDF'].outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); L(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
def area(loc,size,en,t=(0,0,2.4)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o); o.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-9,-6.5,9.5),1.5,1750); area((10,-3,5),4,300); area((2,8,9),4,2200)
for k in range(1,COUNT): area((-4.5,k*GAP-1.4,7.5),1.6,430,(0,k*GAP,3))
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); W.node_tree.nodes['Background'].inputs[1].default_value=.10
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
P=((-3.0,-10.7,1.05),(.35,0,3.0),44)
co.location=P[0]; co.rotation_euler=(Vector(P[1])-co.location).to_track_quat('-Z','Y').to_euler(); c.lens=P[2]
sc.render.use_persistent_data=True; sc.render.engine='CYCLES'; sc.cycles.samples=120 if MODE=='still' else 28; sc.cycles.use_denoising=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True; sc.render.resolution_x,sc.render.resolution_y=(1800,1560) if MODE=='still' else (1350,1170)
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; 
n=12; H=2.6; fall=[H*(1-(k/n)**2) for k in range(n)]+[0,.045,.06,.045,0]
for k,z in enumerate([0] if MODE=='still' else fall):
    K[0].location.z=z; sc.render.filepath=f"{OUT}/{'still' if MODE=='still' else 'k%02d'%k}.png"; bpy.ops.render.render(write_still=True)
