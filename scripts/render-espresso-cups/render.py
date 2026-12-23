"""The espressos of the newsletter page: black and white porcelain with a lime lip, a maker's mark as the foam.

  blender -b --factory-startup -P scripts/render-espresso-cups/render.py -- cups.png 1700 80
  blender -b --factory-startup -P scripts/render-espresso-cups/render.py -- cups-rtl.png 1700 80 rtl
  blender -b --factory-startup -P scripts/render-espresso-cups/render.py -- cup.png 800 64 one

The first is the opening (public/revolution/h/espresso/cups*.webp), the second the closing sign-up (cup-lime.webp). The marks are the
blurred white-on-black pictures beside this file, drawn from simple-icons. Take 5% off the
alpha, so the widest shadow leaves no edge, and save as WebP at quality 82 with sharp.
"""
import bpy, math, sys, os
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; px=int(a[1]); smp=int(a[2]); here=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,col,rough,coat):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
lime=mat('lime',(.645,1,0),.25,.5); white=mat('white',(.90,.90,.885),.28,.5); black=mat('black',(.010,.010,.011),.30,.45)
def lathe(n,pts,m,root,seg=160):
    me=bpy.data.meshes.new(n); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); k=len(pts); v=[]; f=[]
    for i in range(seg):
        t=2*math.pi*i/seg
        for r,z in pts: v.append((max(r,.001)*math.cos(t),max(r,.001)*math.sin(t),z))
    for i in range(seg):
        j=(i+1)%seg
        for p in range(k-1): f.append((i*k+p,j*k+p,j*k+p+1,i*k+p+1))
    me.from_pydata(v,[],f); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; o.parent=root; return o
def coffee(logo,root,rot):
    m=bpy.data.materials.new('c'+logo); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']
    tc=N('ShaderNodeTexCoord')
    wob=N('ShaderNodeTexNoise'); wob.inputs['Scale'].default_value=5; wob.inputs['Detail'].default_value=3; L(tc.outputs['Object'],wob.inputs['Vector'])
    sub=N('ShaderNodeVectorMath'); sub.operation='SUBTRACT'; sub.inputs[1].default_value=(.5,.5,.5); L(wob.outputs['Color'],sub.inputs[0])
    sca=N('ShaderNodeVectorMath'); sca.operation='SCALE'; sca.inputs['Scale'].default_value=.045; L(sub.outputs[0],sca.inputs[0])
    add=N('ShaderNodeVectorMath'); add.operation='ADD'; L(tc.outputs['Object'],add.inputs[0]); L(sca.outputs[0],add.inputs[1])
    mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5/1.14,)*3; mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Rotation'].default_value=(0,0,math.radians(rot)); L(add.outputs[0],mp.inputs['Vector'])
    im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.join(here,logo+'.png')); im.image.colorspace_settings.name='Non-Color'; im.extension='CLIP'; L(mp.outputs[0],im.inputs['Vector'])
    st=N('ShaderNodeValToRGB'); st.color_ramp.elements[0].position=.16; st.color_ramp.elements[1].position=.52; L(im.outputs['Color'],st.inputs[0])
    ln=N('ShaderNodeVectorMath'); ln.operation='LENGTH'; L(tc.outputs['Object'],ln.inputs[0])
    n1=N('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.7; n1.inputs['Detail'].default_value=5; n1.inputs['Distortion'].default_value=1.2; L(tc.outputs['Object'],n1.inputs['Vector'])
    ma=N('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.22; ma.inputs[2].default_value=-.11; L(n1.outputs['Fac'],ma.inputs[0])
    ad=N('ShaderNodeMath'); L(ln.outputs['Value'],ad.inputs[0]); L(ma.outputs[0],ad.inputs[1])
    cr=N('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.45; e[0].color=(.010,.0045,.003,1); e[1].position=1; e[1].color=(.30,.16,.035,1); x=e.new(.78); x.color=(.016,.006,.003,1); x=e.new(.93); x.color=(.075,.028,.008,1); L(ad.outputs[0],cr.inputs[0])
    fo=N('ShaderNodeValToRGB'); fe=fo.color_ramp.elements; fe[0].position=.25; fe[0].color=(.16,.24,.004,1); fe[1].position=.8; fe[1].color=(.66,1,.02,1); z=fe.new(.52); z.color=(.50,.78,.01,1); L(im.outputs['Color'],fo.inputs[0])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; L(st.outputs[0],mx.inputs[0]); L(cr.outputs[0],mx.inputs[6]); L(fo.outputs[0],mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color'])
    fine=N('ShaderNodeTexVoronoi'); fine.inputs['Scale'].default_value=42; L(tc.outputs['Object'],fine.inputs['Vector'])
    h=N('ShaderNodeMath'); h.operation='MULTIPLY_ADD'; h.inputs[1].default_value=.05; L(fine.outputs['Distance'],h.inputs[0]); L(st.outputs[0],h.inputs[2])
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.03; L(h.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.3; b.inputs['Coat Weight'].default_value=.45; b.inputs['Coat Roughness'].default_value=.12
    bpy.ops.mesh.primitive_circle_add(vertices=160,radius=1.14,fill_type='NGON',location=(0,0,1.36)); o=bpy.context.object; o.data.materials.append(m); o.parent=root
def cup(x,y,logo,hrot,out_m,sauc,rot=0,spoon=None):
    r=bpy.data.objects.new('r',None); sc.collection.objects.link(r)
    lathe('o',[(0,.12),(.60,.12),(.66,.09),(.72,.10),(.77,.20),(1.0,.46),(1.19,.88),(1.265,1.32),(1.28,1.54),(1.27,1.585),(1.235,1.60)],out_m,r)
    lathe('i',[(1.235,1.60),(1.195,1.59),(1.165,1.55),(1.145,1.36),(1.05,.85),(.8,.48),(0,.3)],white,r)
    lathe('l',[(1.268,1.46),(1.296,1.48),(1.302,1.54),(1.294,1.595),(1.265,1.622),(1.225,1.622),(1.192,1.60),(1.176,1.56),(1.172,1.50)],lime,r)
    lathe('s',[(0,.05),(.78,.05),(.84,.06),(.88,.105),(.93,.115),(1.0,.10),(1.30,.12),(1.62,.21),(1.86,.33),(1.93,.372),(1.985,.375),(2.0,.35),(1.94,.29),(1.6,.08),(1.0,0),(0,0)],sauc,r)
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.115; cu.bevel_resolution=10; cu.resolution_u=32; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(3)
    for b,(hx,z) in zip(sp.bezier_points,[(1.18,1.33),(1.66,1.40),(1.80,1.0),(1.06,.62)]): b.co=(hx,0,z); b.handle_left_type=b.handle_right_type='AUTO'
    h=bpy.data.objects.new('h',cu); sc.collection.objects.link(h); cu.materials.append(out_m); h.rotation_euler[2]=math.radians(hrot); h.parent=r
    coffee(logo,r,rot)
    if spoon is not None:
        q=bpy.data.objects.new('q',None); sc.collection.objects.link(q); q.parent=r; q.rotation_euler[2]=math.radians(spoon*m); q.scale[0]=m
        me=bpy.data.meshes.new('sp'); o=bpy.data.objects.new('sp',me); sc.collection.objects.link(o); vs=[];fs=[]; nl=120; nw=24
        for i in range(nl+1):
            t=(i/nl)**2*.5+(i/nl)*.5; X=-1.35+2.9*t
            w=.27*math.sqrt(max(0,1-((t-.13)/.13)**2)) if t<.13 else (.27*(.5+.5*math.cos(math.pi*min(1,(t-.13)/.17)))+.05*min(1,(t-.13)/.17)+.035*max(0,(t-.6)/.4)); w=max(w,.004)
            if t>.96: w*=math.sqrt(max(.02,1-((t-.96)/.04)**2))
            bowl=max(0,1-((t-.14)/.15)**2)
            for j in range(nw+1):
                s=j/nw*2-1; vs.append((X,w*s,.44-.075*bowl*(1-s*s)+.03*t))
        for i in range(nl):
            for j in range(nw): p=i*(nw+1)+j; fs.append((p,p+nw+1,p+nw+2,p+1))
        me.from_pydata(vs,[],fs); me.materials.append(lime); [setattr(p,'use_smooth',True) for p in me.polygons]
        so=o.modifiers.new('t','SOLIDIFY'); so.thickness=.05; so.offset=0; bv=o.modifiers.new('b','BEVEL'); bv.width=.018; bv.segments=3; o.parent=q; o.location=(0,-1.50,.02)
    r.location=(x,y,0)
one='one' in a; m=-1 if 'rtl' in a else 1 # rtl: the same table seen from the other side, the marks stay readable
if one:
    cup(0,0,'claude',152,black,black,6,spoon=-24)
else:
    cup(-1.95*m,-.25,'claude',152 if m>0 else 28,black,black,6,spoon=-24)
    cup(1.75*m,2.2,'openai',28 if m>0 else 152,white,white,-8)
    cup(1.95*m,-2.2,'github',-32 if m>0 else 212,white,white,4)
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.is_shadow_catcher=True
def area(loc,size,en):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o); o.rotation_euler=(Vector((0,0,.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-9*m,7,8.5),2.2,1650); area((9*m,-4,8),7,260); area((1,11,4),4,240)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.40
c=bpy.data.cameras.new('c'); c.lens=88; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
co.location=(.05,-8.4,20.2); co.rotation_euler=(Vector((.05,-.1,.5))-co.location).to_track_quat('-Z','Y').to_euler()
if one: co.location=(0,-4.6,11.2); co.rotation_euler=(Vector((0,-.1,.5))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=smp; sc.cycles.use_denoising=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=px
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
