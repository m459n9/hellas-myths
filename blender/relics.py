"""Additional stage properties. Shares materials and bmesh primitives with forge."""
from pathlib import Path
exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])

def ring(x,y,z,size,thick,m,vertical=True,stretch=1):
 def point(a):
  d=size*sin(a)*stretch
  return (x+size*cos(a),y if vertical else y+d,z+d if vertical else z)
 for i in range(20):rod(point(i*pi/10),point((i+1)*pi/10),thick,m)
def arch(m):
 for i in range(2):cube((0,.1,.09+i*.16),(3.6-i*.28,1.48-i*.16,.18),m)
 for s in [-1,1]:col(s*1.12,0,.32,2.72)
 for i in range(3):cube((0,0,3.11+.16*i),(3.3+i*.21,1.2,.17),[2,6,5][i])
 for i in range(6):
  a=i*pi/3
  rod((0,-.64,3.34),(.24*cos(a),-.64,3.34+.24*sin(a)),.049,13)
start("sunGate");arch(2);end()
start("bolt")
arch(2)
for j in range(6):
 x=-.9+j*.36
 cube((x,0,1.68),(.35,.39,2.72),10+j%2)
for z in [.69,2.67]:
 cube((0,-.25,z),(2.2,.1,.18),28)
 for j in range(6):gem((-.9+j*.36,-.35,z),(.065,)*3,6)
cube((0,-.46,1.6),(2.93,.26,.22),5)
for x in [-.7,.7]:cube((x,-.47,1.6),(.18,.42,.44),4)
end()
start('apple')
tube((0,0,.1),.66,.2,1)
tube((0,0,.41),.47,.49,0,.36)
tube((0,0,.72),.56,.13,5,.68)
for s in [-1,1]:gem((s*.19,0,1.36),(.49,.55,.58),5,(0,s*.18,0),2)
rod((0,0,1.72),(.11,0,2.17),.055,10)
gem((-.15,0,2.03),(.31,.16,.085),17,(0,.39,0),2)
end()
start("breastplate")
for z in [.17,1.43]:cube((0,0,z),(.28,.31,2*z),10)
cube((0,0,.11),(1.63,.75,.22),10)
tube((0,0,1.15),.47,1,6,.79)
tube((0,0,.68),.51,.15,5)
for s in [1,-1]:
 gem((s*.34,-.46,1.45),(.43,.23,.34),5,sub=2)
 gem((s*.72,0,1.62),(.39,.64,.24),6,sub=2)
 for j in [0,1,2]:cube((s*(.1+j*.17),-.51,.4),(.14,.09,.46),9,(0,-s*.12,0))
gem((0,0,2.18),(.56,.57,.54),5,sub=2)
cube((0,-.49,2.05),(.83,.28,.45),4)
cube((0,-.64,2.07),(.12,.12,.38),6)
for i in range(11):
 a=pi*i/10
 rod((0,cos(a)*.49,2.23+sin(a)*.42),(0,cos(a)*.86,2.23+sin(a)*.88),.133,8,1.2)
end()
start('fetters')
gem((0,0,.34),(1.45,.98,.69),3,sub=2)
for s in [-1,1]:
 ring(.76*s,0,1.24,.51,.118,6)
 for i in range(4):ring(.23*s,-.33-.17*i,1.24-i*.26,.13,.06,5,i%2==0,1.42)
end()
start("islet")
for z,size,m in [(.02,2.85,16),(.12,2.58,0),(.29,2.29,1),(.43,2,17)]:
 tube((0,0,z),size,.24,m,size-.14,15)
for x in [-1.59,1.57]:
 h=2.1 if x>0 else 2.56
 tube((x,.58,.67),.09,.54,10)
 tube((x,.58,h*.5+.48),.27,h,14,.02,9)
for i in range(4):cube((0,-1+i*.39,.51+i*.13),(1.42,.4,.18),0)
for i in [-1,1]:col(.43*i,.32,.97,1.5)
cube((0,.32,2.51),(1.93,1.08,.24),5)
for s in [-1,1]:cube((s*.48,.32,2.82),(1.26,1.29,.15),8,(0,s*.42,0))
end()
start("cyprus")
for k,(z,size,m) in enumerate([(.03,3.16,16),(.1,2.91,27),(.18,2.67,0),(.25,2.5,1),(.31,2.3,17)]):
 tube((.1*k,.1*k,z),size,.16,m,size-.11,17)
for i in range(8):
 a=i*pi/7
 gem((2.22*cos(a)+.3,1.92*sin(a)+.36,.46),(.58,.48,.44+i*.05),0 if i%2 else 2,sub=2)
for j in range(4):
 x,y=[(-1.26,.4),(-.8,1.5),(1.62,.63),(1.95,.19)][j]
 h=[2.6,1.9,1.65,2.17][j]
 tube((x,y,.69),.077,.62,11)
 for k in range(3):tube((x,y,.78+k*.31+h*.33),.34-k*.057,h*.63,14+k,.03,9)
for i in range(74):
 a=i*2.4; x=1.67*cos(a)+.3; y=1.46*sin(a)+.15
 if y<-.68 and -.66<x<1:continue
 gem((x,y,.5),(.28,.31,.24),15,sub=2)
 gem((x+.12*cos(i*3),y+.17*sin(i*3),.72),(.145,.11,.13),[13,19,20,5][i%4],sub=2)
end()
start("hollow")
gem((0,0,.28),(2.37,.83,.99),4,sub=2)
for j in range(11):
 a=j*pi/10
 gem((1.63*cos(a),.08,2*sin(a)),(.78,.88,.76),[2,3,23][j%3],(0,j,0),2)
gem((0,.55,1.02),(1.59,.39,1.33),4,sub=2)
for x in [-1.6,1.69]:gem((x,-.59,.19),(.85,.48,.41),17)
end()
start("flower")
for x,z in [(0,1.53),(-.48,.96),(.46,.82)]:
 rod((0,0,0),(x,0,z),.041,15)
 for j in range(6):
  a=j*pi/3
  gem((x+.24*cos(a),0,z+.24*sin(a)),(.28,.12,.139),13,(0,-a,0),2)
 tube((x,-.12,z),.175,.26,5,.12,9,(pi/2,0,0))
for s in [-1,1]:gem((s*.24,-.13,.37),(.14,.12,.57),17,(0,s*.76,0))
end()
start('spring')
for j in range(9):
 a=j*pi/4.5
 gem((1.06*cos(a),1.05*sin(a),.17),(.46,.5,.35),[23,2,1][j%3])
tube((0,0,.26),1.09,.22,27)
for i in range(5):
 a=pi*i*.4
 rod((0,0,.25),(.33*cos(a),.33*sin(a),.86),.14,16,.42)
 gem((.54*cos(a),.54*sin(a),1.16),(.09,.09,.16),27)
end()
start('eclipse')
for z in [.12,.42,.65]:tube((0,0,z),1-z*.69,.26,4 if z==.42 else 25)
gem((0,0,1.52),(.83,.83,.83),4,sub=2)
for j in [-1,1]:ring(0,j*.11,1.52,1.02,.048,26 if j==1 else 5)
end()
start('crossroads')
tube((0,0,1),.12,2,10)
for s in [-1,1]:
 z=1.4+s*.32
 cube((s*.36,0,z),(1.42,.23,.34),11)
 for j in [-1,1]:rod((s*.71,-.13,z+j*.12),(s*.92,-.13,z),.04,5)
gem((0,0,2.05),(.18,)*3,5);end()
start('targetRing')
for i in range(3):tube((0,0,.055*i),1.27-i*.19,.061,[4,5,10][i])
for s in [-1,1]:rod((-.38,s*.48,.2),(.45,0,.2),.08,5)
end()
# Aegean orchard. Each kind has a different branching habit, fruit and leaf shape.
for species,name in enumerate(['pearTree','appleTree','figTree','vines']):
 start(name)
 if species==3:
  for x in [-1.54,0,1.54]:
   tube((x,0,1.23),.088,2.46,10)
   rod((x,-.1,0),(x+.27,-.114,1.1),.085,11)
   rod((x+.27,-.114,1.1),(x,-.1,2.25),.063,10)
  for z in [1.25,2.22]:cube((0,0,z),(3.53,.115,.126),11)
 else:
  tube((0,0,.741),.235,1.482,10,.143)
  for j in range(7):
   a=j*2*pi/7
   rod((.54*cos(a),.54*sin(a),0),(0,0,.473),.094,11)
   rod((0,0,1.09),(.883*cos(a),.75*sin(a),1.62+j%3*.257),.107,11,.59)
 for i in range(10):
  a=2*pi*i/10
  x,y,z=[(1.048*cos(a),.839*sin(a),1.938+.48*(i%3)),(1.179*cos(a),.839*sin(a),2.13+.265*(i%3)),(1.32*cos(a),1.035*sin(a),1.88+.177*(i%3)),(-1.58+i*.355,0,2.266+.12*cos(a*4))][species]
  if species==3:
   gem((x,y,z),(.43,.491,.34),[18,16,25][i%3],sub=2)
  else:
   gem((x,y,z),(.692,.692,.873 if not species else .634),[16,18,17][i%3],sub=2)
   if i<4:gem((x*.45,y*.41,z+.405),(.751,.661,.864),[17,18][i%2],sub=2)
  for j in range(4):
   b=.749*j+2.8
   gem((x+.56*cos(b),y+.54*sin(b),z+.191*cos(b*4)),(.23,.136,.073),[18,17,25][j%3],(.37,.65,b),2)
  if species==3:
   for j in range(4):
    for k in range(4-j):
     gem((x+.09*(k-1.5+j*.5),-.348,z-.169-.113*j),(.083,.089,.103),[26,4,22][(k+j)%3],sub=2)
  else:
   y-=.653
   rod((x,y+.112,z+.113),(x,y,z-.124),.023,10)
   if species==0:
    gem((x,y,z-.168),(.102,.119,.155),25,sub=2)
    gem((x,y,z-.245),(.154,.142,.148),5,sub=2)
   elif species==1:gem((x,y,z-.124),(.149,.159,.164),19,sub=2)
   else:gem((x,y,z-.141),(.129,.144,.211),26,sub=2)
 end()
start("ballot")
for h,r,m in [(.075,1.06,2),(.19,.915,1),(.324,.804,5)]:
 tube((0,0,h),r,.133,m,n=32)
for h,w,u,m in [(.35,.36,.53,11),(.55,.53,.722,12),(.923,.722,.628,11),(1.2,.628,.481,12),(1.37,.481,.507,11)]:
 tube((0,0,h),w,.33,m,u,n=32)
for z,w in [(.45,.56),(.84,.708),(1.09,.68),(1.522,.583)]:tube((0,0,z),w,.074,5,n=32)
tube((0,0,1.57),.476,.036,4,n=32)
for s in [-1,1]:ring(.632*s,0,1.17,.217,.042,5)
end()
start("skyBolt")
for h,w,m in [(0,.783,2),(.15,.648,1),(.396,.532,0),(.632,.584,5)]:tube((0,0,h),w,.22,m,n=16)
for a,b in [((-.394,0,.747),(.242,0,1.863)),((.242,0,1.863),(-.19,0,1.721)),((-.19,0,1.721),(.436,0,2.893))]:
 rod(a,b,.132,5,n=5)
 rod((a[0],-.102,a[2]),(b[0],-.102,b[2]),.055,13,n=5)
end()

# Calydonian and Parnassian boars have separate silhouettes and coats. -X is forward.
for j in [0,1]:
 dark,mid,light=(28,7,10) if j else (4,28,3)
 start('boar'+str(j))
 gem((.018,0,1.05),(1.178,.553,.69),dark,sub=3)
 gem((-.51,0,1.29),(.799,.6,.645),mid,sub=2)
 gem((-1.07,0,1.06),(.669,.504,.6),mid,(0,-.25,0),3)
 gem((-1.549,0,.842),(.542,.33,.274),mid,(0,-.22,0),2)
 gem((-1.982,0,.772),(.123,.287,.17),11,(0,-.25,0),2)
 for s in [-1,1]:
  rod((-1.025,s*.221,1.431),(-.921,s*.541,1.886),.197,mid,.06)
  gem((-1.382,s*.391,1.256),(.108,.059,.076),9)
  gem((-1.436,s*.426,1.27),(.039,.036,.033),13)
  gem((-2.071,s*.138,.783),(.038,.055,.049),dark)
  rod((-1.529,s*.186,.698),(-1.71,s*.465,.91),.116,0,.81)
  rod((-1.71,s*.465,.91),(-1.693,s*.548,1.29+.102*j),.094,13,.013)
 for i in range(19):
  x=i*.099-.933
  z=1.652-.217*x-.205*(x+.32)**2
  rod((x,0,z-.082),(x+.217,0,z+.384+.09*sin(i*3)),.118,dark,.03,6)
 rod((.932,0,1.193),(1.365,0,.858),.048,mid)
 end()
start('boarFoot')
rod((0,0,.81),(.083,0,.28),.162,28,.663)
gem((0,0,.125),(.174,.126,.137),4)
end()
start('anvil')
tube((0,0,.41),.62,.82,10,.542)
for z in [.165,.688]:tube((0,0,z),.638,.069,3)
cube((0,0,.851),(1.21,.79,.198),4)
cube((0,0,1.07),(.735,.543,.51),3)
cube((0,0,1.361),(1.568,.814,.32),24)
rod((.618,0,1.297),(1.481,0,1.387),.287,24,.014)
cube((0,0,1.564),(1.13,.17,.083),21)
end()
start('bronzeBowl')
for z,b,a,c in [(.09,.46,.43,6),(.27,.27,.36,5),(.58,.31,.84,6),(.788,.863,.86,5)]:tube((0,0,z),b,.133 if z!=.58 else .433,c,a,n=34)
tube((0,0,.86),.791,.021,27,n=32)
for s in [-1,1]:ring(s*.859,0,.66,.17,.043,5)
end()
start("raceApple")
for s in [-1,1]:gem((s*.087,0,.314),(.276,.31,.302),5,(0,s*.23,0),3)
rod((0,0,.548),(.091,0,.797),.034,10)
gem((-.101,0,.688),(.194,.119,.047),17,(0,.372,0),2)
end()
start('crag')
gem((0,0,0),(1.33,1.35,1.355),3,sub=2)
for j in range(39):
 a=2.396*j;z=(j-19)*.059;rad=(1.48-z*z)**.5
 gem((rad*cos(a),rad*sin(a),z),(.254,.275,.24),[3,28,24,23][j%4])
end()

start("wrapped")
gem((0,0,.48),(.74,.5,.54),0,sub=3)
for i in [-1,0,1]:
 ring(i*.33,0,.48,.51-.047*abs(i),.046,6)
for i in [-1,1]:rod((i*.48,-.38,.23),(-i*.48,-.4,.78),.078,2)
end()
start("bronzeHelm")
gem((0,0,.5),(.55,.55,.48),6,sub=3)
tube((0,0,.45),.568,.11,5,n=32)
for i in [-1,1]:
 cube((i*.4,-.22,.27),(.142,.4,.51),6,(0,i*.19,0))
for j in range(19):
 a=(j-11)*.13
 rod((0,.49*sin(a),.48+.49*cos(a)),(0,.85*sin(a),.48+.85*cos(a)),.092,9)
cube((0,-.55,.3),(.099,.099,.51),5)
end()
start("bedstead")
for s in [-1,1]:
 cube((0,s*.61,.52),(3,.17,.29),10)
 for i in [-1,1]:
  if not(i==-1 and s==1):tube((i*1.39,s*.61,.46),.111,.91,10)
  else:
   tube((-1.39,s*.61,.63),.21,1.26,10,.147)
   for j in [-1,1]:rod((-1.39,s*.61,.25),(-1.39+j*.55,s*.88,.01),.086,10)
  gem((i*1.39,s*.61,.93),(.14,)*3,5,sub=2)
cube((0,0,.69),(2.79,1.23,.34),0)
cube((.58,0,.81),(1.62,1.47,.22),9)
for i in [0,1]:cube((1-i*.21,0,.934),(.055,1.49,.04),5)
gem((-1,0,.953),(.33,.58,.198),2,sub=2)
end()
start("watchShield")
for i,(r,m) in enumerate([(.97,5),(.86,6),(.68,4),(.32,5)]):tube((0,-.04*i,1),r,.125,m,n=36,rot=(pi/2,0,0))
for j in range(12):gem((.78*sin(j*pi/6),-.154,1+.78*cos(j*pi/6)),(.046,)*3,5)
for s in [-1,1]:rod((s*.47,.05,1.46),(0,-.159,.57),.056,5)
end()
start("dike")
for i in range(6):cube((-.95+.38*i,0,.68),(.35,.37,1.42),10+i%2)
for z in [.24,1.06]:cube((0,-.18,z),(2.32,.08,.15),6)
end()
bpy.context.view_layer.update()
lib={}
for obj in S.objects:
 me=obj.data;me.calc_loop_triangles()
 lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'relics.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Реликвии.blend'),compress=True)
