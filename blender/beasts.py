"""Blender 4.5 model sheets for Ellada. Run with bpy. Same palette as forge.py.
Creature coordinates are in metres, Y up, nose pointing +Z. All moving meshes
are rooted at the actual joint, so the Blender file and the engine share pivots.
"""
from pathlib import Path
exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])
def xyz(v):
 x,y,z=v;return (x,-z,y)
def oval(p,sz,C,tilt=0,sub=2):
 gem(xyz(p),xyz((sz[0],sz[1],-sz[2])),C,(0,-tilt,0),sub)
def thorn(a,b,r,C,r2=.01):
 rod(xyz(a),xyz(b),r,C,r2/r,8)
def skin(points,colors,n=12):
 # The cross section on each ring lies in the plane normal to the spine.
 rings=[]
 for k,(x,y,z,w,h) in enumerate(points):
  t=Vector(points[min(k+1,len(points)-1)][:3])-Vector(points[max(k-1,0)][:3]);t.normalize()
  v=t.cross(Vector((1,0,0)));v.normalize();u=v.cross(t);u.normalize()
  ring=[bm.verts.new(xyz(Vector((x,y,z))+w*cos(2*pi*i/n)*u+h*sin(2*pi*i/n)*v)) for i in range(n)]
  if k==0:bm.faces.new(ring).material_index=colors[0]
  else:
   prev=rings[-1]
   for i in range(n):
    f=bm.faces.new((prev[i-1],prev[i],ring[i],ring[i-1]))
    f.material_index=colors[(i*len(colors)-1)//n]
  rings.append(ring)
 bm.faces.new(ring).material_index=colors[0]
def ring(x,y,z,rad,r,C):
 for i in range(16):
  def pt(j):return (x+rad*cos(pi*j/8),y+rad*sin(pi*j/8),z)
  thorn(pt(i),pt(i+1),r,C,r)
def piece(label):
 start('wild'+label)
def finish():
 ob=end();ob.location=(0,0,0)
 objects[label]=ob
objects={}
graphs={}
def construct(name,x,y):
 global items,base,parts
 items=graphs[name]=[];parts={}
 base=bpy.data.objects.new(name,None);S.collection.objects.link(base)
 base.location=(x,y,0)
def attach(id,mesh,at=(0,0,0),parent=None,rot=(0,0,0),size=1):
 src=objects['wild'+mesh]
 obj=bpy.data.objects.new(base.name+'_'+id,src.data);S.collection.objects.link(obj)
 obj.parent=parts[parent] if parent else base;parts[id]=obj
 obj.location=xyz(at);obj.scale=(size,)*3
 obj.rotation_euler=Euler(rot,'XYZ').to_matrix().to_quaternion().to_euler() if not any(rot) else Euler((rot[0],-rot[2],rot[1]),'XZY')
 items.append([id,'wild'+mesh,parent,*at,*rot,size])
def maleEyes(xs,yy,z,R,col=5,brow=4):
 for d in [-1,1]:
  x=xs*d
  oval((x,yy,z),(R*1.21,R*.98,R*.69),4,d*.28)
  oval((x,yy,z+R*.35),(R*.89,R*.71,R*.65),col,d*.28)
  oval((x-d*R*.11,yy,z+R*.94),(R*.27,R*.65,R*.15),4,sub=1)
  oval((x+d*R*.22,yy+.22*R,z+R),(R*.24,)*3,13,sub=1)
  oval((x-d*R*.11,yy+R*.8,z+.008),(R*1.53,R*.32,R*.66),brow,d*.33)
# Lion and guardian. Independent head and jaw hinges for howling.
for name,hide,brow,glint,muzzle in [('Lion',12,10,5,29),('Hound',3,4,8,23)]:
 dog=name=='Hound'
 piece(name+'Body')
 skin([(0,0,-1.29,.12,.11),(0,0,-1.02,.49,.51),(0,-.05,-.49,.54,.52),(0,-.03,0,.49,.53),(0,.04,.51,.67,.7),(0,.16,.88,.67,.65),(0,.18,1.2,.3,.36)],[hide,hide,hide,24 if dog else 29],16)
 for s in [-1,1]:
  oval((.43*s,.14,.55),(.33,.57,.45),hide)
  oval((.36*s,-.06,-.82),(.34,.52,.46),hide)
  for i in range(3):
   x=s*(.53-.025*i);z=-.57+.26*i
   thorn((x,.32,z),(x+s*.065,-.19,z-.15),.088,24 if dog else 6)
 if dog:
  for z in [-.4,-.15,.1,.35]:
   thorn((0,.49,z),(0,.84,z-.18),.155,6)
 finish()
 piece(name+'Paw')
 oval((0,-.23,.012),(.267,.445,.294),hide)
 thorn((0,-.35,0),(0,-.83,.06),.218,hide,.165)
 oval((0,-.809,.135),(.26,.19,.345),hide)
 for j in [-1,0,1]:
  x=j*.144
  oval((x,-.854,.336-.03*abs(j)),(.116,.147,.173),hide)
  thorn((x,-.871,.418),(x,-.96,.578-.05*abs(j)),.071,13)
 if dog:
  thorn((0,-.61,.034),(0,-.72,.05),.235,5,.232)
 finish()
 piece(name+'Head')
 if not dog:
  # Roan undercoat and two overlapping tiers of curls.
  oval((0,0,-.17),(.87,.85,.56),7)
  for i in range(17):
   a=i*2*pi/17
   x,y=sin(a),cos(a)
   oval((x*.76,y*.76,-.13),(.239,.31,.294),[7,11,30][i%3],-a)
   thorn((x*.8,y*.8,-.2),(x*1.13+.105*y,y*1.13-.105*x,-.24),.187,7 if i%2 else 11)
   oval((x*.62,y*.61,.113),(.165,.269,.207),[6,30,11][i%3],-a+.23)
  oval((0,.528,.33),(.23,.29,.188),11,.32)
  oval((-.15,.61,.36),(.13,.24,.17),12,-.55)
 else:
  # Spiked collar.
  thorn((0,-.06,-.45),(0,-.06,-.18),.692,9,.712)
  for i in range(11):
   x,y=sin(i*.571),cos(i*.571)
   thorn((.655*x,.655*y,-.31),(.889*x,.89*y,-.36),.097,5)
  for d in [-1,1]:
   thorn((d*.31,.33,-.021),(d*.568,.974,-.21),.276,4)
   thorn((d*.31,.36,.113),(d*.54,.828,-.077),.15,9)
 oval((0,.055,.12),(.608,.57,.5),hide)
 for d in [-1,1]:
  if not dog:
   oval((d*.486,.428,.109),(.203,.208,.111),12)
   oval((d*.49,.428,.212),(.13,.134,.065),7)
  else:
   for i in range(3):
    thorn((d*.43,.011-.101*i,.08),(d*(.78-.053*i),-.17-.166*i,.015),.193,24 if i==2 else 3)
   oval((d*.214,.352,.461),(.108,.047,.064),6,d*.23)
  oval((d*.173,-.145,.59),(.222,.18,.273),muzzle)
  for j in range(3):oval((d*(.142+j*.075),-.146-.04*(j%2),.862-j*.019),(.027,)*3,10 if not dog else 4,sub=1)
  thorn((d*.263,-.21,.652),(d*.229,-.52,.764),.081,13)
 oval((0,-.051,.826),(.166,.108,.11),4)
 oval((0,-.33,.46),(.38,.17,.374),4)
 maleEyes(.255,.139,.542,.123,glint,brow)
 if dog:
  oval((0,.418,.457),(.095,.162,.066),5)
  oval((0,.418,.504),(.059,.119,.054),8)
 finish()
 piece(name+'Jaw')
 oval((0,-.044,.21),(.337,.122,.353),hide)
 oval((0,.04,.286),(.287,.084,.273),9)
 oval((0,.076,.37),(.18,.062,.215),19 if not dog else 8)
 for d in [-1,1]:thorn((d*.19,.026,.422),(d*.20,.19,.421),.05,13)
 finish()
 piece(name+'Tail')
 skin([(0,0,0,.125,.12),(.03,.11,-.43,.112,.11),(.11,.43,-.75,.091,.09),(.26,.92,-.87,.082,.09),(.29,1.26,-.79,.07,.07)],[hide])
 if dog:
  oval((.26,1.29,-.75),(.215,.183,.317),15)
  for s in [-1,1]:oval((.26+s*.14,1.36,-.59),(.061,.058,.077),8)
  thorn((.24,1.27,-.48),(.15,1.31,-.2),.03,8)
 else:
  oval((.29,1.22,-.78),(.169,.272,.19),11)
  thorn((.31,1.2,-.73),(.327,1.66,-.57),.153,7)
 finish()
 construct(name,-5 if dog else -11,2)
 attach('body',name+'Body',(0,1.04,0))
 for i in range(4):
  attach('leg'+str(i),name+'Paw',(.442*(-1 if i%2 else 1),-.029,-.835 if i>1 else .687),'body')
 attach('tail',name+'Tail',(0,.058,-.971),'body')
 for index,d in enumerate([0,-1,1] if dog else [0]):
  at=(d*.844,.977-.33*abs(d),.981-.15*abs(d)) if dog else (0,.668,.879)
  attach('head'+str(index),name+'Head',at,'body',(-.29,d*.53,-.14*d),1-.2*abs(d))
  attach('jaw'+str(index),name+'Jaw',(0,-.351,.24),'head'+str(index),(.26,0,0))
 if dog:
  piece('Medal')
  ring(0,0,0,.18,.04,5)
  thorn((0,.13,0),(0,-.14,0),.068,8)
  finish()
  attach('medal','Medal',(0,.12,1.34),'body')
# Serpent modules. The belly plates and dorsal crests follow the spine.
for k,(name,back,edge,belly) in enumerate([('Lerna',15,17,18),('Typhon',31,8,12),('Keto',14,27,16),('Colchis',25,5,26)]):
 fire=k==1; sea=k==2
 piece(name+'Coil')
 for i in range(24):
  def at(j):
   u=j*pi/9;d=1.01-.018*j
   return (.92*d*sin(u),.24+.014*j,.65*d*cos(u))
  thorn(at(i),at(i+1),.299-.001*i,back,.299)
  if i<14:
   x,y,z=at(i)
   oval((x,y+.243,z),(.115,.077,.13),edge,sub=1)
 finish()
 piece(name+'Neck')
 points=[(0,0,0,.358,.368),(0,.38,-.17,.351,.34),(.05,.77,-.28,.32,.305),(.15,1.06,-.29,.271,.272),(.17,1.28,-.19,.261,.269),(.12,1.46,-.05,.269,.265),(0,1.53,.121,.294,.3)]
 skin(points,[back,back,back,back,back,belly,belly,back],16)
 for i,(x,y,z,w,h) in enumerate(points[1:-1]):
  thorn((x,y,z-h*.81),(x,y+.22,z-h*1.92),.1,edge)
  if fire:
   oval((x,y,z+h*.95),(.125,.059,.061),5)
 finish()
 piece(name+'Head')
 oval((0,.036,.02),(.546,.421,.55),back)
 oval((0,.024,.395),(.392,.247,.401),edge)
 oval((0,-.148,.466),(.407,.125,.341),4)
 for d in [-1,1]:
  oval((d*.136,.112,.725),(.054,.039,.064),4)
  for j in range(3):
   thorn((d*(.221+j*.058),-.107,.683-j*.128),(d*(.227+j*.047),-.432+j*.08,.724-j*.127),.065-j*.01,13)
  if sea:
   for j in range(5):
    oval((d*(.64-.05*j),.098+j*.054,-.124),(.45,.077,.155),edge if j%2 else 16,d*(j*.21-.13))
  else:
   thorn((d*.27,.26,-.09),(d*.486,.618,-.426),.151,5 if fire else edge)
   for i in range(2):thorn((d*.373,.02-i*.128,-.058),(d*.731,-.059-i*.15,-.267),.141,edge)
  if k==3:oval((d*.458,-.22,-.226),(.31,.508,.141),26,-d*.35)
 for i in range(3):
  thorn((0,.401-i*.041,.034-.176*i),(0,.629+.069*i,-.223-.244*i),.125,5 if fire else edge)
 maleEyes(.293,.142,.37,.135,5 if k!=2 else 19,back)
 finish()
 piece(name+'Jaw')
 oval((0,-.026,.285),(.366,.125,.408),belly)
 oval((0,.064,.341),(.321,.08,.333),9)
 for d in [-1,1]:
  thorn((d*.214,.078,.536),(d*.223,.198,.522),.051,13)
  thorn((0,.071,.55),(d*.073,.058,1.046),.028,8)
 finish()
 if k in [1,2]:
  piece(name+'Wing')
  for i in range(5):
   a=(0,0,0);b=(.6+.16*i,.05+.21*i,-.11*i)
   val=edge if i%2==0 else back
   oval((.43+.064*i,.07*i,-.081*i),(.635,.138,.202),val,.24*i)
   thorn(a,b,.108,5 if fire else 27)
  finish()
 construct(name,1+k*5.6,2)
 attach('body',name+'Coil')
 for j,d in enumerate([0,-1,1] if fire else [0]):
  attach('neck'+str(j),name+'Neck',(d*.384,.31,0),'body',(0,.43*d,-.479*d),1-.12*abs(d))
  attach('head'+str(j),name+'Head',(0,1.53,.11),'neck'+str(j),(-.22,.05,0))
  attach('jaw'+str(j),name+'Jaw',(0,-.256,.061),'head'+str(j),(.266,0,0))
 if k in [1,2]:
  for i,d in enumerate([-1,1]):attach('wing'+str(i),name+'Wing',(d*.241,.579,-.27),'body',(0,pi if d==-1 else 0,.13),.96 if fire else .746)
# Stymphalian bird, dove, siren. Layered feather banks surround the wrist.
for k,(name,coat,plume,trim) in enumerate([('Stymphalus',6,24,12),('Dove',13,0,23),('Siren',15,24,27)]):
 siren=k==2
 piece(name+'Body')
 oval((0,0,0),(.421,.481,.758),coat)
 oval((0,-.19,.222),(.36,.349,.54),5 if not k else coat)
 for i in range(-2,3):
  oval((.122*i,.05,-.856+.042*i*i),(.12,.079,.683),plume if i%2 else coat)
  oval((.122*i,.06,-1.298+.042*i*i),(.112,.081,.14),trim)
 for s in [-1,1]:
  thorn((.16*s,-.36,0),(.201*s,-.629,.177),.072,6)
  for j in range(3):thorn((.201*s,-.629,.177),(.201*s+.082*(j-1),-.741,.337),.034,5)
 if siren:
  thorn((0,.119,.278),(0,.94,.411),.24,25,.366)
  oval((0,.835,.422),(.412,.221,.264),16)
  thorn((0,.934,.413),(0,1.217,.448),.183,29,.165)
  oval((0,.84,.668),(.116,.151,.065),5)
 else:
  oval((0,.259,.469),(.305,.466,.368),coat,-.17)
  if k==0:
   for j in range(3):oval((0,.341+j*.10,-.153+j*.21),(.183,.081,.46),plume)
 finish()
 piece(name+'Head')
 if siren:
  oval((0,.12,-.136),(.592,.66,.476),25)
  oval((0,.01,.122),(.465,.491,.412),29)
  for s in [-1,1]:
   oval((s*.224,.366,.382),(.323,.166,.146),25,-s*.51)
   oval((s*.461,-.127,.11),(.174,.602,.219),25,s*.161)
   oval((s*.188,-.036,.49),(.074,.115,.053),4)
   oval((s*.205,.004,.541),(.025,)*3,13,sub=1)
   oval((s*.188,.141,.486),(.118,.025,.035),25,-.25*s)
   oval((s*.42,-.25,.341),(.068,.147,.059),5)
   for j in range(3):oval((s*(.324-.112*j),.543+.055*j,.263),(.096,.25,.096),5 if j%2 else 16,-s*.545)
  oval((0,-.252,.461),(.094,.08,.033),9)
 else:
  oval((0,0,.02),(.325,.309,.34),coat)
  for s in [-1,1]:
   oval((s*.226,.051,.22),(.077,.089,.084),4)
   oval((s*.226,.075,.276),(.044,.049,.05),5 if not k else 13)
   if k==0:
    oval((s*.171,.136,.235),(.174,.045,.083),24,.193*s)
    thorn((s*.151,.086,.038),(s*.196,.409,-.344),.101,6)
  thorn((0,0,.234),(0,-.09,.841-.313*k),.157,5 if k==0 else 12)
  if not k:thorn((0,-.021,.719),(0,-.244,.829),.083,5)
 finish()
 piece(name+'Wing')
 oval((.521,0,0),(.694,.138,.384),coat)
 for i in range(7):
  x=.232+i*.137
  oval((x,.014,-.275),(.168,.082,.518),plume if i%2 else trim)
  oval((x,.091,-.124),(.167,.081,.38),coat)
  oval((x,.099,.095),(.142,.082,.167),trim)
 finish()
 piece(name+'Feather')
 for j in range(7):
  x=.662-.051*j;y=.022*j;z=.32-j*.153
  oval((x,y,z),(x+.066,.071,.132),plume if j%2==0 else trim)
  oval((x*1.718,y+.004,z),(.176,.07,.088),13 if k==1 else 5)
  oval((x*.41,y+.053,z),(.276,.081,.133),coat)
 finish()
 construct(name,7*k-8,-5)
 attach('body',name+'Body',(0,1.31,0))
 attach('head0',name+'Head',(0,1.468 if siren else .554,.511 if siren else .617),'body',(-.24,0,0))
 for j,d in enumerate([-1,1]):
  attach('wing'+str(j),name+'Wing',(d*.268,.493 if siren else .09,0),'body',(0,0,.219*d))
  attach('tip'+str(j),name+'Feather',(1.049,.004,0),'wing'+str(j),(0,.13,-.38))
  if d==-1:parts['wing0'].scale.x=-1
# Ceryneian hind. The antlers belong to the head so they dip as she drinks.
piece('HindBody')
skin([(0,0,-.91,.08,.14),(0,.06,-.69,.32,.46),(0,0,-.16,.33,.44),(0,.04,.43,.34,.51),(0,.09,.71,.25,.35),(0,.19,.81,.17,.21)],[13,12,30,30,12,13],16)
for side in [-1,1]:
 for j in range(5):oval((.296*side,.17+.082*(j%2),-.62+j*.23),(.038,.042,.061),13,sub=1)
finish()
piece("HindNeck")
skin([(0,0,0,.29,.34),(0,.34,.19,.226,.229),(0,.79,.34,.162,.175),(0,.88,.37,.15,.13)],[12,30,30,12,13],14)
finish()
piece("HindHead")
oval((0,0,.08),(.245,.244,.314),12)
oval((0,-.081,.298),(.176,.152,.248),12)
oval((0,-.155,.37),(.132,.083,.175),13)
oval((0,-.066,.525),(.119,.074,.061),4)
for s in [-1,1]:
 oval((s*.188,.044,.214),(.068,.081,.065),4)
 oval((s*.217,.067,.249),(.024,.025,.021),13)
 oval((s*.278,.208,-.093),(.081,.228,.064),30,-s*.9)
 oval((s*.291,.224,-.039),(.047,.174,.031),1,-s*.9)
 p=(s*.105,.145,0)
 for i in range(5):
  q=(s*(.143+i*.117+.06*sin(i)),.285+i*.174,-.051-i*.124)
  thorn(p,q,.068-.009*i,5,.061-i*.012)
  if i in [1,2,3]:thorn(p,(s*(.126+.1*i),.41+i*.177,.14-i*.06),.04,5)
  p=q
finish()
piece("HindLeg")
oval((0,-.184,0),(.154,.36,.174),12)
thorn((0,-.36,0),(0,-.722,-.051),.096,30,.061)
oval((0,-.714,-.05),(.065,.083,.085),30)
thorn((0,-.75,-.051),(0,-1.155,.05),.052,12,.046)
oval((0,-1.2,.078),(.079,.085,.137),6)
finish()
piece("HindTail")
oval((0,.07,-.09),(.124,.141,.21),13)
finish()
construct("Hind",13,-5)
attach('body','HindBody',(0,1.48,0))
attach('neck0','HindNeck',(0,.22,.56),'body')
attach('head0','HindHead',(0,.84,.33),'neck0')
attach('tail','HindTail',(0,.19,-.79),'body')
for k in range(4):attach('leg'+str(k),'HindLeg',(.165*(-1 if k%2 else 1),-.195,.48 if k<2 else -.568),'body')

exec(Path(__file__).with_name("livestock.py").read_text())
# Serialize shared local meshes, then retain assembled hierarchies in the editable library.
lib={}
for label,src in objects.items():
 me=src.data;me.calc_loop_triangles()
 lib[label]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
 bpy.data.objects.remove(src,do_unlink=True)
(root/'beasts.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');\nconst wildGraphs='+json.dumps(graphs,separators=(',',':'))+';')
bpy.context.preferences.filepaths.save_version=0
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Чудовища.blend'),compress=True)
