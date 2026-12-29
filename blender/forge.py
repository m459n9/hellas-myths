"""Create the native Blender model library and export the evaluated meshes to the game."""
import bpy, bmesh, json, os, random, math
from mathutils import Vector, Euler
from math import sin,cos,pi
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
S.cycles.samples=4
S.render.resolution_x=1280
S.render.resolution_y=720
S.render.resolution_percentage=100
random.seed(32)
r=random.uniform
P='eee0bf d3b897 91777a 484161 28253e ffd174 b67636 773729 e34d39 992d38 5f392a 995636 d99555 fdf0cd 143f47 167169 32a681 8bbb59 cad453 eb8996 cb376a ffbc73 809bac 4c6c87 314550 683e70 a36bbb 5debe6 49312c f5be88 b96144 672137'.split()
mats=[]
for v in P:
 m=bpy.data.materials.new(v)
 m.diffuse_color=tuple((int(v[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 m.roughness=.77
 mats.append(m)
def start(name):
 global bm,label
 bm=bmesh.new();label=name
def end():
 me=bpy.data.meshes.new(label)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(me);bm.free()
 for m in mats:me.materials.append(m)
 ob=bpy.data.objects.new(label,me);S.collection.objects.link(ob)
 k=len(S.objects)-1
 ob.location=((k%7-3)*10,(k//7-3)*9,0)
 return ob
def form(verts,at,sz,m,angles):
 R=Euler(angles).to_matrix()
 for v in verts:
  v.co=R@Vector([a*b for a,b in zip(v.co,sz)])+Vector(at)
  for f in v.link_faces:f.material_index=m
def cube(at,sz,m,rot=(0,0,0)):
 form(bmesh.ops.create_cube(bm,size=1)['verts'],at,sz,m,rot)
def tube(at,rad,h,m,top=None,n=12,rot=(0,0,0)):
 vs=bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=rad,radius2=top if top!=None else rad,depth=h)['verts']
 form(vs,at,(1,1,1),m,rot)
def gem(at,sz,m,rot=(0,0,0),sub=1):
 form(bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)['verts'],at,sz,m,rot)
def rod(a,b,rad,m,k=1,n=7):
 d=Vector(b)-Vector(a)
 tube((Vector(a)+Vector(b))/2,rad,d.length,m,rad*k,n,d.to_track_quat('Z','Y').to_euler())
def wedge(a,b,z,h,m):
 vv=[bm.verts.new((x,y,z+i*h)) for i in (0,1) for x,y in [(-a,-b),(a,-b),(0,b)]]
 for f in [(0,1,2),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]:bm.faces.new([vv[i] for i in f]).material_index=m
def col(x,y,z,h=3.6,red=False):
 for a,b,d,m in [(0,.55,.22,1),(.22,.43,.14,5),(.36,.37,h-.78,8 if red else 0),(h-.42,.43,.12,6),(h-.3,.51,.13,5),(h-.17,.55,.17,4 if red else 0)]:
  if a==0 or a==h-.17:cube((x,y,z+a+d/2),(b*2,b*2,d),m)
  else:tube((x,y,z+a+d/2),b,d,m,b*(1.07 if red else .87) if a==.36 else b,16)
 if not red:
  for k in range(10):
   a=k*pi/5
   rod((x+.36*sin(a),y+.36*cos(a),z+.37),(x+.31*sin(a),y+.31*cos(a),z+h-.44),.037,13,.84,5)
for name,red in [('pillar',False),('minoan',True)]:
 start(name);col(0,0,0,3.65,red);end()
for name,red in [('naos',False),('palace',True),('shrine',False)]:
 start(name)
 for i in range(3):cube((0,0,.14+i*.26),(8.1-i*.44,5.8-i*.46,.28),[2,1,0][i])
 cube((0,1,2.58),(4.65,1.6,3.6),9 if red else 1)
 cube((0,.14,2.45),(1.95,.15,3.35),4)
 for x in [-2.8,-.945,.945,2.8]:
  for y in [-1.74,1.74]:col(x,y,.78,3.63,red)
 for i,(m,h,w) in enumerate([(5,.2,7.23),(4 if red else 23,.49,7.0),(5,.13,7.27),(13,.18,7.52)]):
  cube((0,0,4.4+[.1,.445,.755,.91][i]),(w,w*.68,h),m)
 for j in range(-6,7):
  cube((j*.53,-2.4,4.84),(.235,.08,.24),5,(0,.785,0))
 for j in [-1,1]:
  cube((1.89*j,0,6.05),(4.52,5.45,.38),9 if red else 8,(0,j*.39,0))
  for i in range(14):cube((1.89*j,i*.4-2.6,6.25),(4.48,.09,.085),12,(0,j*.39,0))
  cube((1.89*j,-2.77,6.09),(4.63,.16,.23),5,(0,j*.39,0))
 for i in range(12):cube((0,0,5.38+i*.12),(6.92-i*.55,5.21,.14),0)
 tube((0,-2.65,6.02),.53,.18,5,n=20,rot=(pi/2,0,0))
 tube((0,-2.77,6.02),.36,.12,9,n=16,rot=(pi/2,0,0))
 for i in [-1,1]:
  for j in range(4):cube((i*(1+j*.32),-2.65,5.83-j*.07),(.51,.14,.165),6,(0,i*.58,0))
 end()
for label0 in ['olive','rose','deadwood','pine']:
 start(label0);rod((0,0,0),(.15,0,2.15),.31,10,.48)
 for k in range(5):
  a=k*2*pi/5
  rod((.04,0,.37),(.54*cos(a),.54*sin(a),.07),.15,10,.4)
  x,y=.88*cos(a),.88*sin(a);z=1.72+r(0,1)
  rod((.12,0,.8),(.5*x,.5*y,z-.66),.18,10,.73);rod((.5*x,.5*y,z-.66),(x,y,z),.135,11,.6)
  if label0 in ['pine','deadwood']:continue
  for j in range(3):gem((x*.84,y*.84,z+.28*j),(1.12-j*.15,1.1-j*.13,.82),[14,15,17][j] if label0=='olive' else [31,20,19][j],(0,.21,a+j),2)
  for j in range(5):gem((x+r(-.54,.54),y+r(-.56,.56),z+.96),(.19,.19,.19),5 if label0=='olive' else 13)
 if label0=='pine':
  for j in range(4):tube((0,0,1.9+j*.77),.91-j*.125,2.7,14+j%3,.07,9)
 if label0 in ['olive','rose']:gem((0,0,3.09),(1.19,1.26,.91),17 if label0=='olive' else 19,sub=2)
 end()
for name in ['bloom','grass','herbs','corn','crystal','lava','ice','rock']:
 start(name)
 for i in range(12 if name in ['bloom','grass','herbs','corn'] else 5):
  a=i*2.4;x,y=.41*sin(a),.41*cos(a)
  h=r(.64,1.32)
  if name=='rock':gem((x,y,.15),(.78,h*.75,h*.68),random.choice([2,22,23,24]),(r(0,.6),0,a));continue
  if name in ['crystal','lava','ice']:
   color={'crystal':[25,26,27],'lava':[4,8,5],'ice':[23,22,27]}[name]
   rod((0,0,0),(x,y,h),.23,color[i%2],.79,5);rod((x,y,h),(x*1.34,y*1.34,h+.41),.18,color[2],.01,5);continue
  rod((0,0,.02),(x*1.2,y*1.2,h*.54),.085,15+i%3,.045,4)
  if name=='grass':continue
  if name=='corn':
   rod((x,y,0),(x,y,h),.03,6);gem((x,y,h),(.075,.075,.27),5);continue
  gem((x,y,h*.52),(.15,.16,.12),[8,19,20][i%3] if name=='bloom' else 13);gem((x,y,h*.52+.09),(.065,.065,.07),5)
 end()
start('brazier')
for h,k,d,m,rt in [(.11,.59,.22,2,.54),(.3,.5,.18,5,.47),(.67,.4,.61,4,.29),(1,.46,.14,5,.51),(1.24,.42,.35,6,.77),(1.44,.79,.11,5,.81)]:
 tube((0,0,h),k,d,m,rt)
for k in range(6):
 a=pi*k/3;rod((0,0,1.45),(.39*cos(a),.39*sin(a),1.98+r(0,.38)),.28,8,0,5)
tube((0,0,1.98),.44,1.13,5,.01,7);end()
start('well')
for i in range(3):
 for j in range(12):
  a=(j+i*.5)*pi/6
  cube((1.25*cos(a),1.25*sin(a),i*.34+.17),(.44,.64,.32),1 if i!=2 else 0,(0,0,a))
tube((0,0,.48),1.14,.06,15,n=24)
end()
start('gate')
for x in [-2.24,2.24]:
 cube((x,0,2.5),(1.48,2,5),2)
 for i in range(9):cube((x,-.88,i*.53+.27),(1.6,.4,.49),1+i%2)
 for i in range(2):cube((x-.5+i,0,5.35),(.6,1.91,.84),1)
 cube((x,-1.15,3.44),(.88,.1,2.65),9);cube((x,-1.23,3.1),(.6,.11,.61),5,(0,.785,0))
cube((0,0,4.28),(3.3,1.85,.76),10);cube((0,-1,4.35),(3.18,.1,.26),5)
end()
start('house')
cube((0,0,1.25),(3.75,3.1,2.5),0)
cube((-.6,-1.56,.88),(.95,.12,1.86),10);cube((.74,-1.56,1.57),(.7,.08,.72),15)
for i in [-1,1]:
 cube((i*1.07,0,2.91),(2.46,3.82,.31),8,(0,i*.39,0))
 for j in range(10):cube((i*1.07,.4*j-1.8,3.07),(2.45,.08,.09),12,(0,i*.39,0))
end()
start('ship')
for i in range(15):
 x=(i-7)/7
 w=1.7*(1-.88*x*x)
 cube((x*2.36,0,.44+.45*x**4),(.35,w,.79),11 if i%2 else 10)
 cube((x*2.36,0,.83+.45*x**4),(.35,w+.12,.12),5)
 for j in [-1,1]:
  if 1<i<12 and i%2:
   rod((x*2.36,0,.99),(x*2.36+.6,j*1.6,0),.05,12)
   gem((x*2.36+.58,j*1.56,.02),(.16,.36,.055),6)
rod((0,0,.78),(0,0,4.11),.102,10)
rod((-1.65,0,3.71),(1.65,0,3.71),.095,6)
for i in range(9):
 a=pi*i/8
 cube((0,-.41*sin(a),2.66+1*cos(a)),(2.9-.33*cos(a),.12,.39),13 if i in [0,8] else 8,(a*.26-.45,0,0))
tube((0,-.49,2.7),.52,.12,5,n=16,rot=(pi/2,0,0))
rod((2.33,0,1.02),(2.72,0,1.96),.18,6);rod((2.69,0,1.96),(2.31,0,2.2),.18,5);end()
start('horse')
for x in [-1.07,1.07]:
 for y in [-.45,.45]:
  cube((x,y,1.37),(.43,.32,2.23),11,(0,x*.11,0))
  tube((1.14*x,y,.37),.36,.26,10,n=12,rot=(pi/2,0,0))
  tube((1.14*x,y*1.32,.37),.14,.08,6,n=10,rot=(pi/2,0,0))
for i in range(11):cube((.3*i-1.5,0,2.53),(.283,1.45,1.62),11 if i%2 else 12)
for i in [-1,1]:
 for z in [2,3.04]:cube((0,i*.75,z),(3.65,.09,.15),10)
cube((1.24,0,3.66),(.98,1,2.35),11,(0,.34,0))
cube((2.04,0,4.67),(1.84,.94,.82),12,(0,.27,0))
for y in [-.51,.51]:
 gem((1.88,y,4.76),(.16,.08,.16),4)
 tube((1.4,y*.66,5.2),.22,.7,10,.02,5)
for i in range(7):cube((.39+i*.14,0,3.35+i*.23),(.6,.79,.17),9)
rod((-1.5,0,3.17),(-2.35,0,1.2),.28,10);end()
start('altar')
for j in range(5):tube((0,0,.12+j*.22),[1.1,1,.86,.91,1.12][j],.22,[2,6,0,5,13][j],n=8)
end()
start('sheep')
gem((0,0,.65),(.73,.47,.48),13,sub=2);gem((.6,0,.8),(.38,.36,.39),10,sub=2)
for x in [-.38,.38]:
 for y in [-.21,.21]:
  rod((x,y,0),(x,y,.54),.08,10);gem((.78,y,.86),(.08,.08,.09),0)
end()
start('cow')
gem((0,0,.96),(1.06,.55,.66),1,sub=2);gem((.89,0,1.08),(.47,.43,.44),12,sub=2)
for y in [-.24,.24]:
 rod((.96,y,1.28),(.96,y*2,1.8),.15,13,.05);gem((1.18,y,1.18),(.09,.08,.1),4)
 for x in [-.61,.59]:rod((x,y,0),(x,y,.98),.14,11)
end()
start('chest')
cube((0,0,.43),(1.6,1,.86),10)
for i in [-1,1]:cube((i*.5,0,.48),(.15,1.03,.97),5)
cube((0,-.51,.52),(.32,.11,.35),6)
end()
# Export Blender's triangulated mesh data in the browser's Y-up coordinate system.
bpy.context.view_layer.update()
lib={}
for obj in S.objects:
 me=obj.data;me.calc_loop_triangles()
 lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'models.js').write_text('const palette='+json.dumps(P)+',models='+json.dumps(lib,separators=(',',':'))+';')
bpy.ops.object.light_add(type='SUN',location=(4,-3,12),rotation=(.43,-.46,.6))
bpy.context.object.data.energy=3
bpy.ops.object.camera_add(location=(28,-55,52))
cam=S.camera=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=86
S.world=bpy.data.worlds.new('Aegean');S.world.color=(.36,.4,.52)
S.render.filepath=str(root/'blender'/'gallery.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Эллада.blend'),compress=True)
bpy.ops.render.render(write_still=True)
