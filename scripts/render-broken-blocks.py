"""The six blocks that open Solutions, one of them broken (public/revolution/h/solutions/block-*.webp).

  blender -b --factory-startup -P scripts/render-broken-blocks.py -- out.png d 1 all 56 2

Arguments: file, d (wide) or m (phone), the broken block 0 to 5, all | base | piece, samples, scale. "all" is the picture at rest, "base"
the blocks without the piece and "piece" the lime piece alone, so the page can move it. One unit is 100 CSS px and the camera looks
straight at the front faces, so the names stand on them as text: the heights here are the ones in six-blocks.tsx.
Take 5% off the alpha, so the widest shadow leaves no edge, and save as WebP at 1640 and 820 px.
"""
import bpy, math, sys, random
from mathutils import Vector, noise
a=sys.argv[sys.argv.index('--')+1:]; out,kind,act,part,smp,scale=a[0],a[1],int(a[2]),a[3],int(a[4]),float(a[5])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,col,rough,coat):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
lime=mat('lime',(.62,.97,0),.34,.15); white=mat('white',(.88,.88,.865),.32,.4); black=mat('black',(.006,.006,.0065),.34,.12); black.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.28
limein=mat('limein',(.40,.66,0),.75,0); darkin=mat('darkin',(.085,.085,.088),.7,0)
# 1 unit = 100 css px, the front plane is y=0
W,H=(8.2,7.2) if kind=='d' else (3.9,4.6)
hs=[5.62,4.90,4.22,3.55,2.90,2.32] if kind=='d' else [3.55,3.18,2.84,2.52,2.22,1.96]
bw=(W-.55)/6 if kind=='d' else W/6; x0=.55 if kind=='d' else 0; dep=1.45 if kind=='d' else .8; gap=.018; bev=.045 if kind=='d' else .025
def box(x,w,z0,z1,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x+w/2,dep/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(w-gap,dep,z1-z0); bpy.ops.object.transform_apply(location=True,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(m); return o
def cutter(x,w,zl,zr,m,seed):
    """a solid below a jagged, faceted surface that runs from zl on the left to zr on the right"""
    nx,ny=8,6; v=[];f=[]; random.seed(seed); amp=w*.055
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx; t=j/ny; px=x-.1+(w+.2)*u; py=-.1+(dep+.2)*t
            if 0<i<nx: px+=random.uniform(-.3,.3)*w/nx
            if 0<j<ny: py+=random.uniform(-.3,.3)*dep/ny
            z=zl+(zr-zl)*u+.10*w*math.sin(t*3.1)+random.uniform(-amp,amp)+.16*w*noise.noise(Vector((px*3/w,py*2.4/w,seed)))
            v.append((px,py,z))
    n=len(v); v+=[(p[0],p[1],-2) for p in v]; k=nx+1
    for j in range(ny):
        for i in range(nx):
            p=j*k+i; q=[p,p+1,p+k+1,p+k]
            if (i+j)%2: f+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
            else: f+=[(q[0],q[1],q[3]),(q[1],q[2],q[3])]
            f.append(tuple(z+n for z in reversed(q)))
    for i in range(nx): f.append((i+1,i,i+n,i+1+n)); p=ny*k+i; f.append((p,p+1,p+1+n,p+n))
    for j in range(ny): p=j*k; f.append((p,p+k,p+k+n,p+n)); p=j*k+nx; f.append((p+k,p,p+n,p+k+n))
    me=bpy.data.meshes.new('c'); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new('c',me); sc.collection.objects.link(o); return o
def cut(o,c,op):
    bpy.context.view_layer.objects.active=o; b=o.modifiers.new('x','BOOLEAN'); b.operation=op; b.object=c; b.solver='EXACT'; b.material_mode='TRANSFER'; bpy.ops.object.modifier_apply(modifier='x')
    bpy.data.objects.remove(c)
x=x0+bw*act; h=hs[act]; zl,zr=h-bw*.34,h-bw*.98
if part!='piece':
    for i,hh in enumerate(hs):
        if i!=act: box(x0+bw*i,bw,-1,hh,white)
    b=box(x,bw,-1,h,black); cut(b,cutter(x,bw,zl,zr,darkin,act+3),'INTERSECT')
if part!='base':
    p=box(x,bw,-1,h,lime); cut(p,cutter(x,bw,zl,zr,limein,act+3),'DIFFERENCE')
    bpy.context.view_layer.objects.active=p; p.select_set(True); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS'); s=-1 if act==5 else 1
    p.location+=Vector((bw*(.62 if s>0 else -.08),-.25,bw*(.62 if s>0 else .95))); p.rotation_euler=(math.radians(-10),math.radians(20*s),math.radians(-9*s))
    random.seed(act+20)
    for k,(dx,dz,sz) in enumerate([(-.30,.42,.085),(-.12,.78,.05),(.02,.30,.04),(-.42,.12,.045),(.20,.02,.05)]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=bw*sz,location=(x+bw*(.35+dx),dep*random.uniform(.1,.5),h-bw*.35+bw*dz)); q=bpy.context.object
        for vv in q.data.vertices: vv.co*=random.uniform(.6,1.25)
        q.rotation_euler=[random.uniform(0,3) for _ in range(3)]; q.data.materials.append(lime if k%2==0 else limein)
if part!='piece':
    bpy.ops.mesh.primitive_plane_add(size=60,location=(W/2,dep+2.2,3),rotation=(math.radians(90),0,0)); bpy.context.object.is_shadow_catcher=True
c0=Vector((W/2,0,H*.55))
def area(loc,size,en):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; o=bpy.data.objects.new('a',d); o.location=c0+Vector(loc); sc.collection.objects.link(o); o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-7,-8.5,9),3.2,1180); area((9,-9,2),7,330); area((1,-3,10),4,240)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
D=20 if kind=='d' else 12; cx,cz=(12.5,12.5) if kind=='d' else (6.6,7.4)
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co; co.location=(cx,-D,cz); co.rotation_euler=(math.radians(90),0,0)
big=max(W,H); c.sensor_width=36; c.lens=36*D/big; c.shift_x=(W/2-cx)/big; c.shift_y=(H/2-cz)/big
sc.render.engine='CYCLES'; sc.cycles.samples=smp; sc.cycles.use_denoising=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True; sc.render.resolution_x=round(W*100*scale); sc.render.resolution_y=round(H*100*scale)
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
