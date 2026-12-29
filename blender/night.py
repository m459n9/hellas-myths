"""Trojan horse short film. Run with Blender 4.5 or its Python distribution."""
import bpy, math, random
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root/'blender'/'Эллада.blend'))
s=bpy.context.scene;cam=s.camera
bpy.context.preferences.filepaths.save_version=0
s.render.resolution_x=960;s.render.resolution_y=540;s.render.fps=18
s.render.engine='CYCLES';s.cycles.samples=3;s.cycles.max_bounces=0;s.cycles.use_denoising=False
s.render.image_settings.file_format='PNG'
s.render.filepath='/tmp/trojan/shot'
s.frame_start=1;s.frame_end=306
s.world.color=(.19,.14,.32)
stock={o.name:o for o in s.objects if o.type=='MESH'}
for o in stock.values():o.hide_render=True;o.hide_set(True)
for o in s.objects:
 if o.type=='LIGHT':o.data.energy=5;o.data.color=(1,.54,.29);o.rotation_euler=(.91,.38,-.4)
def spawn(name,x,y,z=0,sz=1,a=0):
 ob=bpy.data.objects.new(name,stock[name].data);s.collection.objects.link(ob);ob.scale=(sz,)*3
 ob.rotation_euler.z=a;ob.location=(x,y,z);return ob
def mat(rgb,power=0):
 m=bpy.data.materials.new('pigment');m.diffuse_color=rgb+(1,)
 if power:
  m.use_nodes=True;shader=m.node_tree.nodes.get('Principled BSDF')
  shader.inputs['Emission Color'].default_value=rgb+(1,);shader.inputs['Emission Strength'].default_value=power
 return m
def block(loc,dims,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 ob=bpy.context.object;ob.dimensions=dims;ob.data.materials.append(m);return ob
def loc(ob,f,p):
 ob.location=p;ob.keyframe_insert(data_path='location',frame=f)
def look(f,pt,aim,width):
 cam.location=pt;cam.data.ortho_scale=width
 cam.rotation_euler=(Vector(aim)-Vector(pt)).to_track_quat('-Z','Y').to_euler()
 cam.keyframe_insert(data_path='rotation_euler',frame=f);cam.keyframe_insert(data_path='location',frame=f);cam.data.keyframe_insert(data_path='ortho_scale',frame=f)
sea=mat((.02,.19,.26));foam=mat((.34,.69,.82));gold=mat((1,.44,.05),2.4);sand=mat((.72,.49,.36));wall=mat((.52,.38,.32));wood=mat((.12,.04,.02))
block((0,0,-.65),(200,200,.7),sea);block((0,12,-.32),(90,27,.64),sand)
random.seed(86)
for i in range(320):
 x,y=random.uniform(-20,24),random.uniform(-20,-1.7)
 o=block((x,y,-.29),(random.uniform(.16,1.24),.09,.04),foam if i%4 else gold)
 loc(o,1,o.location);loc(o,306,(x+random.uniform(-3,5),y+.52,-.29))
for x in [-1,1]:
 for j in range(8):
  for k in range(7):block((x*(3.72+1.81*k+.25*(j%2)),6,j*.56+.27),(1.79,1,.54),wall)
 for j in range(9):block((x*(3.7+j*1.56),6,4.81),(.85,.96,.68),wall)
 for j in range(5):spawn('house',x*(4+3*j),10+random.random(),0,1.3)
 for j in range(5):spawn('pine',x*(5+2*j),8+random.random(),0,1.36)
 for j in range(4):spawn('rock',x*(6+j),-1,0,1.5)
 spawn('brazier',x*3.8,3.67,0,1.28)
spawn('gate',0,6,0,1.4);spawn('naos',0,16,0,1.5)
h=spawn('horse',-4,1)
loc(h,1,(-4,1,0));loc(h,82,(-4,1,0));loc(h,156,(0,9,0))
h.rotation_euler.z=.17;h.keyframe_insert(data_path='rotation_euler',frame=82);h.rotation_euler.z=pi/2;h.keyframe_insert(data_path='rotation_euler',frame=119)
for i in range(4):
 ship=spawn('ship',0,0,0,1.1,pi)
 loc(ship,1,(6+i*5,-4-i*2.84,-.21))
 loc(ship,90,(-19+i*2,-4-i*2.84,-.21));loc(ship,153,(-19+i*2,-4-i*2.84,-.21))
 ship.rotation_euler.z=pi;ship.keyframe_insert(data_path='rotation_euler',frame=90);ship.rotation_euler.z=.31;ship.keyframe_insert(data_path='rotation_euler',frame=150)
 loc(ship,258,(2+i*4,-3-i*2.84,-.21))
for sign in [-1,1]:
 d=block((sign*1.11,5.97,2.68),(2.2,.42,5.38),wood)
 for f,x in [(1,1.11),(90,1.11),(106,3.2),(156,3.2),(161,1.11),(238,1.11),(284,3.2)]:loc(d,f,(sign*x,5.97,2.68))
for i in range(32):
 o=spawn('lava',random.uniform(-10,10),random.uniform(8,13),1)
 o.scale=(.001,)*3;o.keyframe_insert(data_path='scale',frame=260+i%10)
 o.scale=(.9,.9,random.uniform(2,6));o.keyframe_insert(data_path='scale',frame=300)
sun=next(o.data for o in s.objects if o.type=='LIGHT')
for f,col,en in [(1,(1,.62,.24),5),(135,(1,.45,.21),4),(164,(.22,.5,1),2),(264,(.25,.48,1),2),(306,(1,.16,.025),6)]:
 sun.color=col;sun.energy=en;sun.keyframe_insert(data_path='color',frame=f);sun.keyframe_insert(data_path='energy',frame=f)
for x in [-3.8,3.8]:
 bpy.ops.object.light_add(type='POINT',location=(x,3.4,3.4));o=bpy.context.object;o.data.energy=400;o.data.color=(1,.24,.04)
look(1,(-1,-23,14),(1,-5,0),21);look(72,(12,-25,13),(-3,1,1),17)
look(73,(-12,-14,7),(-4,1,2.3),10);look(149,(10,-12,8),(0,6.7,3),13)
look(150,(-11,-21,12),(-7,-6,1),16);look(232,(14,-26,9),(1,-3,1.5),18)
look(233,(-8,-15,5),(0,6,2.6),10);look(306,(19,-33,18),(0,4,2),27)
s.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Ночь в Трое.blend'),compress=True)
bpy.ops.render.render(animation=True)
