"""The date cubes of the booking dialog: two white cubes with the day on them in a lime cradle, on a black floor.
  Blender -b --factory-startup -P scripts/render-booking-cubes.py -- <out folder> <samples> <width> 27 04 ...   from the root of the repo (.. = blank faces)
Materials, light and floor come from scripts/render-arches.py, so the cubes belong to the same family.
On the site: public/revolution/assets/book/01.webp to 31.webp and blank.webp, 1400x868, flattened on #0a0a0a (webp, quality 86).
"""
import bpy, math, sys
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; OUT,SAM,W=A[0],int(A[1]),int(A[2]); DAYS=A[3:]
FONT='public/fonts/wojciech-io-500.ttf'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,col,rough,coat):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
lime=mat('lime',(.62,.97,0),.30,.3); white=mat('white',(.88,.88,.865),.32,.4); black=mat('black',(.004,.004,.004),.6,0)
lb=lime.node_tree.nodes['Principled BSDF']; lb.inputs['Emission Color'].default_value=(.62,.97,0,1); lb.inputs['Emission Strength'].default_value=.30
def box(x0,x1,y0,y1,z0,z1,m,bev,parent=None):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new('b',me); sc.collection.objects.link(o)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=7
    for p in me.polygons: p.use_smooth=True
    o.modifiers.new('n','WEIGHTED_NORMAL'); o.parent=parent; return o
S=2.0; T=.34
black.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.05
fnt=bpy.data.fonts.load(FONT)
def cube(x,rz,dy):
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.location=(x,dy,T); e.rotation_euler=(0,0,math.radians(rz))
    box(-S/2,S/2,-S/2,S/2,0,S,white,.13,e)
    c=bpy.data.curves.new('d','FONT'); c.font=fnt; c.body='0'; c.size=2.36; c.align_x='CENTER'; c.extrude=.003
    o=bpy.data.objects.new('d',c); sc.collection.objects.link(o); c.materials.append(black); o.parent=e; o.rotation_euler=(math.pi/2,0,0); o.location=(0,-S/2-.004,.225); return o
D=[cube(-1.07,0,0),cube(1.07,0,0)]  # square to the camera, same size, one line
# cradle: a slab with a low lip at the back
box(-2.4,2.4,-1.3,1.3,0,T,lime,.10)
bpy.ops.mesh.primitive_plane_add(size=90); fl=mat('floor',(.0030,.0030,.0030),.22,0); fl.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.22; bpy.context.object.data.materials.append(fl)
nt=fl.node_tree; N=nt.nodes.new; L=nt.links.new; g=N('ShaderNodeNewGeometry'); d=N('ShaderNodeVectorMath'); d.operation='LENGTH'; L(g.outputs['Position'],d.inputs[0]); r=N('ShaderNodeMapRange'); r.inputs[1].default_value=1.8; r.inputs[2].default_value=6.5; r.interpolation_type='SMOOTHSTEP'; L(d.outputs['Value'],r.inputs[0])
em=N('ShaderNodeEmission'); em.inputs[0].default_value=(.00304,.00304,.00304,1); mx=N('ShaderNodeMixShader'); L(r.outputs[0],mx.inputs[0]); L(nt.nodes['Principled BSDF'].outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); L(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
def area(loc,size,en,t=(0,0,1.2)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=en; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o); o.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4,-9,6),3,620); area((4,-9,6),3,470); area((0,4,7.5),5,900)
# the lamps light the objects only: the floor stays black and shows nothing but the reflection
rc=bpy.data.collections.new('lit'); [rc.objects.link(o) for o in sc.collection.objects if o.type in('MESH','FONT') and not(o.data.materials and o.data.materials[0]==fl)]
for o in sc.collection.objects:
    if o.type=='LIGHT': o.light_linking.receiver_collection=rc
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.10
wt=wd.node_tree; lp=wt.nodes.new('ShaderNodeLightPath'); mr=wt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.10; mr.inputs[4].default_value=0; wt.links.new(lp.outputs['Is Glossy Ray'],mr.inputs[0]); wt.links.new(mr.outputs[0],wt.nodes['Background'].inputs[1])
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
# a view camera, so far away that nothing converges: level and centred, raised by lens shift, so nothing leans and the digits keep their drawn shape
VW=5.5; H=.62; CY=-250; CZ=26; c.clip_end=1000; co.location=(0,CY,CZ); co.rotation_euler=(math.pi/2,0,0); c.lens=36*(-CY-S/2)/VW; c.shift_y=(1.02-CZ)/VW
sc.render.use_persistent_data=True; sc.render.engine='CYCLES'; sc.cycles.samples=SAM; sc.cycles.use_denoising=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
except Exception as ex: print(ex)
sc.view_settings.view_transform='Standard'; sc.render.resolution_x,sc.render.resolution_y=W,int(W*H)
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
for n in DAYS:
    for o,ch in zip(D,n):
        o.data.body='' if ch=='.' else ch; o.location=(0,-S/2-.004,0); bpy.context.view_layer.update()
        if ch!='.':  # centre the drawn shape, not its advance width
            b=o.bound_box; o.location=(-(b[0][0]+b[6][0])/2,-S/2-.004,S/2-(b[0][1]+b[6][1])/2)
    sc.render.filepath=f"{OUT}/{'puste' if n=='..' else n}.png"; bpy.ops.render.render(write_still=True)
