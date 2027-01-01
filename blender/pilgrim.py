"""Small standing shrines, offerings and landmarks for the open map."""
from pathlib import Path
exec(Path(__file__).with_name("relics.py").read_text().split('start("sunGate")')[0])

start("tholos")
for z,R,m in [(.1,4.4,2),(.3,4.14,1),(.5,3.91,0),(.64,3.8,6)]:tube((0,0,z),R,.2,m,n=32)
for i in range(12):
 a=pi*(i+.5)/6;col(3.34*sin(a),3.34*cos(a),.7,4.5)
for z,R,h,m in [(5.27,4,.24,0),(5.48,4.08,.26,4),(5.67,4.18,.15,5),(5.88,4.36,.25,9)]:tube((0,0,z),R,h,m,n=32)
tube((0,0,6.91),4.37,1.83,8,.41,32)
for i in range(32):
 a=pi*i/16
 rod((4.34*sin(a),4.34*cos(a),6.03),(.4*sin(a),.4*cos(a),7.88),.07,12)
 gem((4*sin(a),4*cos(a),5.49),(.103,)*3,5)
tube((0,0,7.98),.52,.26,5,n=24)
gem((0,0,8.42),(.33,.33,.51),5,sub=2)
end()
start("tripod")
tube((0,0,.15),1.17,.32,1,n=24)
for i in range(3):
 a=2*pi*i/3;x,y=sin(a),cos(a)
 rod((x*.82,y*.82,.3),(x*.54,y*.54,1.94),.087,6)
 gem((x*.81,y*.81,.44),(.16,)*3,5)
 rod((x*.7,y*.7,.82),(-x*.27,-y*.27,1.75),.044,5)
tube((0,0,1.92),.48,.54,6,1.06,24)
tube((0,0,2.21),1.11,.12,5,n=24)
tube((0,0,2.28),.97,.04,4,n=24)
for s in [-1,1]:ring(s*1.09,0,2.2,.29,.07,5)
end()
start("omphalos")
tube((0,0,.12),1.11,.25,1,n=24)
for z,w,h in [(.5,.89,.64),(.93,.76,.58),(1.26,.53,.57),(1.52,.28,.56)]:gem((0,0,z),(w,w,h),0,sub=2)
for i in range(12):
 for s in [-1,1]:
  def strand(j):
   a=pi*i/6+.126*s*j;d=.944-.052*j-.025*max(0,j-6)**2
   return (d*sin(a),d*cos(a),.26+j*.176)
  for j in range(9):rod(strand(j),strand(j+1),.03,5)
end()
start("hydria")
for i,(h,r,m) in enumerate([(0,.54,4),(.12,.55,8),(.28,.32,4),(.58,.61,12),(1.1,.75,12),(1.29,.64,4),(1.44,.34,12),(1.8,.32,8),(1.91,.45,4)]):
 if i:tube((0,0,(prev+h)/2),rad,h-prev,m,r,24)
 prev,rad=h,r
for i in range(14):
 a=i*pi/7
 gem((.72*sin(a),.72*cos(a),.979),(.056,.056,.119),4)
for s in [-1,1]:ring(s*.74,0,1.12,.27,.07,4)
end()
start("orphegg")
for z,d,m in [(.14,1.22,4),(.32,1,6),(.58,.74,5)]:tube((0,0,z),d,.28,m,n=32)
gem((0,0,1.62),(.73,.73,1.12),13,sub=3)
ring(0,0,1.62,1.56,.06,5)
for j in range(23):
 a=j*2*pi/23
 gem((1.56*cos(a),0,1.62+1.56*sin(a)),(.11,.11,.17),6)
end()
start("brightCypress")
tube((0,0,1.32),.24,2.64,2,.16)
for j in range(7):gem((0,0,1.87+.8*j),(1.05-j*.119,1.05-j*.119,1.67),[0,13,1][j%3],sub=2)
end()
start("stela")
cube((0,0,.13),(2.16,1.15,.26),1)
cube((0,0,1.35),(1.56,.55,2.33),0)
cube((0,0,2.59),(1.96,.79,.2),5)
wedge(.93,.36,2.67,.56,0)
for i in range(7):
 for j in range(7-i%3):cube((-.52+.162*j,-.281,2.18-.21*i),(.106,.03,.047+i%2*.021),6)
end()
start("wreath")
tube((0,0,.54),.77,1.08,1,.63,16)
tube((0,0,1.13),.9,.18,0,n=16)
ring(0,0,1.79,.622,.06,5)
for i in range(20):
 a=i*pi/10
 gem((.693*cos(a),-.04,1.79+.693*sin(a)),(.102,.052,.228),5,(0,.64-a,0),2)
end()
start("oracleBoat")
# Tapered keel and continuous clinker planking, with a curved, striped sail.
def hull(u,side,v):
 return (2.58*u,side*(1-.928*u*u)*(.31+.82*v),.034+.54*u**4+1.28*v)
def quad(points,m,back=False):
 vs=[bm.verts.new(p) for p in points]
 bm.faces.new(vs[::-1] if back else vs).material_index=m
for j in range(20):
 u=j*.1-1;v=u+.1
 for side in [-1,1]:
  for k in range(5):
   a=k*.2;b=a+.2
   quad([hull(u,side,a),hull(v,side,a),hull(v,side,b),hull(u,side,b)], [10,11,10,11,8][k])
  for a in [.78,.99]:rod(hull(u,side,a),hull(v,side,a),.04,5)
  if j%2==0:
   x,y,z=hull(u,side,.66)
   gem((x,y,z),(.087,.05,.082),5)
 quad([hull(u,-1,1),hull(v,-1,1),hull(v,1,1),hull(u,1,1)],11 if j%2 else 10)
for sign in [-1,1]:
 x=sign*2.58
 rod((x,0,.54),(x,0,2.21),.111,10)
 gem((x,0,2.22),(.133,.153,.173),5)
 for side in [-1,1]:
  gem((2.166*sign,.327*side,1.304),(.193,.096,.109),13)
  gem((2.166*sign,.399*side,1.304),(.078,.06,.084),4)
 rod((x,0,1.96),(0,0,5.54),.023,6)
tube((0,0,3.46),.087,4.45,10)
def sail(a,b):
 return (a*(1.82-.23*b),-.14-.58*sin(b*pi)*(1-.21*a*a),5.22-2.63*b+.18*a*a*b)
for j in range(12):
 for k in range(9):
  a=j/6-1;b=k/9
  quad([sail(a,b),sail(a+1/6,b),sail(a+1/6,b+1/9),sail(a,b+1/9)],13 if j%3 else 8)
 rod(sail(j/6-1,1),sail((j+1)/6-1,1),.036,5)
rod((-2,-.12,5.25),(2,-.12,5.25),.082,6)
end()
start("votivePool")
for h,w,m in [(-.161,2.46,2),(.048,2.4,0),(.162,2.36,6),(.224,2.29,15),(.24,2.07,16)]:
 tube((0,0,h),w,.58 if h<0 else .162,m,n=48)
for j in range(54):
 a=j*pi/27
 gem((2.373*sin(a),2.373*cos(a),.137),(.051,)*3,5)
 if j%4==0:gem((1.846*sin(a),1.846*cos(a),.336),(.171,.056,.034),13,(0,0,-a))
end()
start("causeway")
for j in [-1,1]:
 for i in range(6):cube((j*1.63,0,.52+i*.91),(1.6,2.85,.93),1+i%2)
 cube((j*1.63,0,5.57),(1.94,3.1,.33),5)
 for x in [-.63,.63]:cube((j*1.63+x,0,6),(.53,2.85,.69),2)
cube((0,0,4.33),(4.5,2,.48),2)
cube((0,-1.12,4.41),(2.82,.33,.26),9)
end()
start("lyricStone")
cube((0,0,.26),(1.58,1.06,.52),1)
tube((0,0,.99),.58,.99,0,n=12)
for s in [-1,1]:rod((s*.36,0,1.47),(s*.83,0,2.81),.086,6)
rod((-.78,0,2.57),(.78,0,2.57),.091,5)
for j in range(-3,4):rod((j*.098,0,1.52),(j*.163,0,2.57),.02,5)
end()
start("columnLight")
tube((0,0,.3),.92,.6,2,n=16)
tube((0,0,2.2),.68,3.3,1,.43,n=16)
tube((0,0,3.99),.61,.51,6,.95,n=16)
for a in range(5):gem((.33*cos(a*1.22),.33*sin(a*1.22),4.61),(.32,.32,.56),8 if a%2 else 12)
gem((0,0,4.92),(.35,.34,.8),5)
end()
start("thebanBanner")
tube((0,0,.18),.48,.36,2,n=8)
tube((0,0,2.15),.059,4.3,6)
tube((0,0,4.52),.14,.44,5,0)
for j in range(9):
 x=.122+j*.224;y=.16*sin(j*.76)
 cube((x,y,3.5),(.25,.11,1.46),9)
 for u in [-1,1]:cube((x,y,3.5+u*.61),(.25,.13,.084),5)
 cube((x,y,3.5),(.24,.14,.135*max(.01,5-abs(j-4)*2)),5)
end()
start("delphin")
for x,w,z,d in [(-.9,.09,-.13,.28),(-.54,.22,.02,.49),(-.03,.355,.16,.64),(.49,.26,.13,.43),(.88,.082,.04,.31)]:
 gem((x,0,z),(d,w,w),23,(0,x*.39,0),2)
gem((.01,0,.04),(.64,.286,.23),0,sub=2)
gem((-.17,0,.51),(.14,.07,.29),24,(0,-.5,0))
for s in [-1,1]:
 gem((.59,s*.21,.2),(.05,)*3,4)
 gem((-.973,s*.21,-.109),(.14,.356,.045),23,(0,0,s*.41))
 gem((.086,s*.38,.05),(.14,.326,.079),23,(s*-.37,0,s*.59))
end()
for name,m in [('goldCoil',5),('grassCoil',15)]:
 start(name)
 def coil(j):
  a=j*.47
  if j<=16:return (.42*cos(a),.34*sin(a),.078+j*.013)
  return (.42*cos(16*.47)+.123*sin((j-16)*.57),.34*sin(16*.47),.28+.117*(j-16))
 for j in range(24):rod(coil(j),coil(j+1),.086,m)
 x,y,z=coil(24)
 gem((x,y,z),(.213,.14,.14),m,sub=2)
 for u in [-1,1]:gem((x+.045,y+.124*u,z+.042),(.037,)*3,4)
 rod((x+.16,y,z),(x+.37,y,z-.03),.018,8)
 end()
start("ionCloth")
cube((0,0,0),(1,.09,1.1),9)
for s in [-1,1]:
 cube((0,0,s*.449),(1,.13,.064),5)
 gem((.1*s,-.13,.042),(.052,.056,.036),4)
 for j in range(6):rod((s*(.28-j*.033),0,-.55),(s*(.28-j*.033),0,-.66),.015,5)
gem((0,0,0),(.23,.104,.24),5,sub=2)
for j in range(13):
 a=j*pi*2/13
 gem((.29*sin(a),0,.29*cos(a)),(.083,.087,.123),17,(0,a-.44,0))
end()
start("oliveCrown")
ring(0,0,0,.449,.032,10)
for j in range(21):
 a=j*2*pi/21
 gem((.46*sin(a),0,.46*cos(a)),(.072,.058,.165),17+(j%2),(0,a+.82,0),2)
end()
start("wingOfLight")
for j in range(7):
 a=j*.185
 gem((.63*cos(a),0,.63*sin(a)),(.63,.082,.124),5 if j%2 else 13,(0,-a,0),2)
end()
start("doveBird")
gem((0,0,0),(.39,.177,.17),0,sub=2)
gem((.23,0,.165),(.144,)*3,13,sub=2)
gem((.384,0,.17),(.099,.04,.034),5)
for s in [-1,1]:
 gem((.259,s*.117,.196),(.021,)*3,4)
 gem((-.12,.25*s,.06),(.23,.38,.074),13,(s*.41,0,s*.44),2)
gem((-.42,0,.018),(.23,.15,.05),0)
end()
for name,m in [('soil',11),('lotStone',1),('waterBead',27),('goldBead',5)]:
 start(name);gem((0,0,0),(.103,)*3,m,sub=2);end()
start("scroll")
for j in range(2):
 z=.18+1.04*j
 rod((-.72,0,z),(.72,0,z),.053,10)
 rod((-.554,0,z),(.554,0,z),.115,12)
 rod((-.534,0,z),(.534,0,z),.125,13)
 for sign in [-1,1]:
  gem((sign*.739,0,z),(.083,.084,.084),5)
  rod((sign*.572,0,z),(sign*.615,0,z),.101,5)
cube((0,0,.7),(1.026,.054,1.05),13)
for side in [-1,1]:
 for j in range(5):cube((-.051*(j%2),side*.032,.944-.089*j),(.594+.111*(j%2),.021,.03),10)
 gem((.243,side*.048,.442),(.105,.046,.11),9,sub=2)
 gem((.243,side*.077,.442),(.068,.045,.068),5)
end()
start("pot")
tube((0,0,.055),.46,.11,4,n=20)
tube((0,0,.389),.39,.602,12,.643,20)
tube((0,0,.79),.643,.21,8,.66,20)
tube((0,0,.99),.66,.212,12,.375,20)
tube((0,0,1.159),.375,.125,9,.416,20)
tube((0,0,1.234),.485,.09,5,.479,20)
tube((0,0,1.283),.385,.016,4,n=20)
for i in range(17):
 a=i*2*pi/17;gem((.649*sin(a),.649*cos(a),.794),(.044,.044,.073),5)
for s in [-1,1]:ring(s*.566,0,.955,.211,.054,10)
end()
start("mist")
for i in range(19):
 a=.46*i
 w=.168+.065*sin(i*.286)
 gem((.162*cos(a),.162*sin(a),.081+.055*i),(w,w,w*1.23),[3,4,25,3,26][i%5])
for sign in [-1,1]:
 gem((.047+.102*sign,-.29,.622),(.042,.032,.059),8)
 for j in range(6):
  gem((sign*(.28+.039*j),.16*sin(j*.84),.49+.081*j),(.062,.062,.103),25)
end()
start("flame")
for j in range(13):
 a=j*2.41
 d=.026*j
 x,y=d*cos(a),d*sin(a)
 h=1.08-.044*j+.18*sin(a)
 gem((x,y,.323),(.181,.181,.31),8 if j%2 else 12)
 rod((x,y,.26),(x*1.53+.12,y*1.53,h),.16,5 if j%3==0 else 12 if j%2 else 8,.01)
 gem((x+.11,y,h+.139),(.028,.028,.064),5)
end()
# Furnishings for the nine districts. Local heights measured from the paving.
def basket(x,y,z,r,fruit):
 tube((x,y,z+.31*r),r*.69,.62*r,11,r,14)
 for j in range(4): ring(x,y,z+r*(.17*j+.08),r*(.75+.082*j),r*.048,12,False)
 for j in range(10):
  a=2*pi*j/10
  rod((x+.69*r*cos(a),y+.69*r*sin(a),z),(x+r*cos(a),y+r*sin(a),z+.62*r),.023,10)
 for j in range(14):
  a=2.4*j; d=.19*j**.5
  gem((x+d*r*cos(a),y+d*r*sin(a),z+r*(.94-d*.51)),(r*.25,)*3,fruit if j%4 else 18)
def amphora(x,y,z,r,m):
 for a,b,u,v,k in [(0,.12,.28,.28,4),(.12,.67,.18,.42,m),(.67,.86,.42,.4,m),(.86,1.05,.4,.19,4),(1.05,1.25,.19,.18,m),(1.25,1.31,.25,.25,4)]:
  tube((x,y,z+r*(a+b)*.5),r*u,r*(b-a),k,r*v,16)
 for sign in [-1,1]: ring(x+sign*.29*r,y,z+1.06*r,.15*r,.038*r,m,True,1.25)
 ring(x,y,z+.716*r,.417*r,.024*r,5,False)
 for j in range(9):
  a=j*2*pi/9
  gem((x+.374*r*sin(a),y+.374*r*cos(a),z+.56*r),(.045*r,.045*r,.082*r),4)
for name,color in [('figStall',15),('grapeStall',9)]:
 start(name)
 for s in [-1,1]:
  for j in [-1,1]:
   cube((s*1.41,j*.72,1.32+j*.18),(.12,.12,2.64+j*.36),10)
   gem((s*1.41,j*.72,2.74+j*.36),(.13,)*3,5)
  cube((0,s*.72,.88),(3,.13,.21),11)
 cube((0,0,.98),(3.1,1.58,.14),12)
 for i in range(11):
  x=(i-5)*.31;m=0 if i%2 else color
  cube((x,0,2.72),(.314,2.25,.082),m,(.44,0,0))
  cube((x,-1.01,2.13),(.313,.08,.28),m)
  gem((x,-1.01,1.99),(.158,.052,.149),m)
 for i in range(3):basket((i-1)*.965,-.15,1.05,.44,[8,17,25][(i+(color==9))%3])
 end()
start('offerings')
for x,y,z,r,m in [(-.52,0,0,1,12),(.39,.13,0,1.24,8),(.16,-.59,0,.62,12)]:amphora(x,y,z,r,m)
end()
start('harborGoods')
for j in range(3):
 x=.42 if j==2 else -.42
 y=.17 if j==1 else -.23
 z=.71 if j==1 else 0
 for i in range(4):cube((x,y,z+.11+i*.168),(.8,.74,.161),10+i%2)
 for s in [-1,1]:cube((x+s*.31,y,z+.36),(.083,.79,.73),12)
for i in range(5):ring(.43,-.22,.76+i*.076,.274,.04,5,False)
amphora(.32,.58,0,.87,12)
end()
start('spearStand')
for s in [-1,1]:
 cube((s*.96,0,.79),(.14,.16,1.6),11)
 cube((s*.96,0,.1),(.31,.81,.21),10)
for z in [.27,1.42]:cube((0,0,z),(2.13,.22,.19),10)
for i in range(5):
 x=(i-2)*.364;h=2.46+.15*(i%2)
 rod((x,-.17,.08),(x,-.17,h),.046,11)
 tube((x,-.17,h),.086,.23,5)
 gem((x,-.17,h+.24),(.138,.057,.29),22)
end()
start('stoneSeat')
for s in [-1,1]:
 cube((s*.89,0,.28),(.34,.68,.61),1)
 cube((s*.89,0,.12),(.49,.78,.23),0)
cube((0,0,.66),(2.68,.89,.21),0)
cube((0,0,.534),(2.49,.79,.113),6)
end()
start('roseBed')
tube((0,0,.23),.64,.48,1,.78,12)
tube((0,0,.49),.81,.12,0,n=12)
for i in range(18):
 a=i*2.4;d=.16*i**.5
 x,y=d*cos(a),d*sin(a);z=1.37-d
 gem((x,y,z-.22),(.34,.32,.44),[14,15,17][i%3])
 gem((x,y,z+.13),(.185,)*3,[20,19,9][i%3])
end()
start('sheaves')
for i in range(34):
 a=i*2.4;d=.097*i**.5;x=d*cos(a);y=d*sin(a);h=1.64-.51*d+.12*sin(i)
 rod((x,y,0),(x*.48,y*.48,.77),.043,12)
 rod((x*.48,y*.48,.77),(x,y,h),.043,5)
 gem((x,y,h),(.09,.08,.18),[12,5,21][i%3])
for j in range(3):ring(0,0,.72+.075*j,.32,.036,7,False)
end()
start("fieldMouse")
gem((0,0,.237),(.25,.418,.21),2,sub=2)
gem((0,-.31,.267),(.198,.25,.173),1,sub=2)
for sign in [-1,1]:
 gem((sign*.146,-.21,.4),(.115,.051,.115),19,sub=2)
 gem((sign*.133,-.47,.32),(.046,)*3,4)
gem((0,-.56,.241),(.047,)*3,7)
for j in range(9):
 def cord(i):return (.21*sin(i*.47),.29+.083*i,.164-.014*i)
 rod(cord(j),cord(j+1),.027,19)
end()
start("wellRope")
tube((0,0,0),.03,1,12,n=7)
end()
start("wellFrame")
for sign in [-1,1]:
 cube((sign*1.31,0,2.04),(.17,.24,2.12),10)
 cube((sign*1.31,0,2.65),(.25,.29,.153),6)
cube((0,0,3.08),(3.27,.3,.26),11)
tube((0,0,2.91),.23,.15,6,n=16,rot=(pi/2,0,0))
end()
# A portable balance. The beam pivots independently, the two pans hang vertically.
start("marketCounter")
cube((0,0,.77),(2.28,.68,.115),11)
for s in [-1,1]:
 for q in [-1,1]:cube((s*.954,.224*q,.365),(.109,.109,.75),10)
for z,r,h,m in [(.87,.237,.103,6),(.963,.16,.113,5),(1.51,.046,1.09,6),(2.048,.087,.134,5)]:
 tube((0,0,z),r,h,m)
end()
start("scaleBeam")
rod((-.87,0,0),(.87,0,0),.039,6)
for s in [-1,1]:
 gem((.826*s,0,0),(.068,)*3,5,sub=2)
 rod((s*.12,0,.089),(s*.56,0,.012),.024,5)
gem((0,-.059,0),(.093,.05,.093),5,sub=2)
end()
start("scalePan")
for i in range(3):
 a=i*2*pi/3
 rod((0,0,0),(.31*sin(a),.31*cos(a),-.72),.012,5)
tube((0,0,-.77),.18,.105,6,.326,24)
tube((0,0,-.713),.33,.038,5,n=24)
end()
start("bronzeWeight")
tube((0,0,.066),.072,.132,6,.055,8)
tube((0,0,.122),.059,.027,5,n=8)
end()
start("figBundle")
for i in range(11):
 a=i*2.4;d=.064*i**.5
 gem((d*sin(a),d*cos(a),.203-.71*d),(.087,.087,.114),[17,25,18][i%3],sub=2)
end()
start("coalBowl")
for i in range(9):
 a=2*pi*i/9
 x,y=.34*sin(a),.34*cos(a)
 rod((x,y,.081),(-.54*y,-.54*x,.15),.069,10)
 gem((x*.39,y*.4,.174),(.078,.073,.056),8)
end()
# Bronze lattice, double horns and polychrome masonry for the two passages.
start("labLattice")
for j in range(-4,5):
 x=j*.39
 cube((x,0,1.04),(.085,.13,2.08),6)
 gem((x,0,2.12),(.115,.089,.23),5)
for z in [.23,1,1.92]:
 cube((0,0,z),(3.56,.16,.13),6)
 for j in range(-4,5):gem((j*.39,-.09,z),(.064,)*3,5)
for s in [-1,1]:
 rod((1.52*s,0,.23),(0,0,1.9),.064,5)
 tube((0,s*.102,1.1),.53,.096,14,n=24,rot=(pi/2,0,0))
 ring(0,s*.169,1.1,.5,.042,5)
 gem((0,s*.17,1.1),(.204,.151,.23),5,sub=2)
 for j in [-1,1]:
  rod((0,s*.2,1.15),(.26*j,s*.19,1.23),.07,5)
  rod((.26*j,s*.19,1.23),(.32*j,s*.19,1.42),.067,13,.12)
end()
start("labHorns")
for z,w,h,m in [(.08,2.6,.16,6),(.2,2.42,.14,5),(.43,2.22,.35,9),(.649,2.42,.11,5)]:
 cube((0,0,z),(w,.73,h),m)
for s in [-1,1]:
 for i in range(8):
  def arc(j):return (s*(.275+.84*sin(j*.195)),0,.74+1.31*(1-cos(j*.195)))
  rod(arc(i),arc(i+1),.31-.037*i,0,(.31-.037*(i+1))/(.31-.037*i),12)
gem((0,0,.83),(.39,.37,.36),5,sub=2)
end()
start("labPlate")
for z,r,m in [(.04,1.22,4),(.086,1.14,5),(.123,1.02,15),(.158,.72,14)]:
 tube((0,0,z),r,.065,m,n=32)
for k in range(12):
 a=k*pi/6
 gem((.873*sin(a),.873*cos(a),.153),(.107,.107,.061),5)
for s in [-1,1]:
 rod((.44,0,.216),(-.28,s*.38,.216),.082,5)
end()
start("labCoping")
cube((0,0,.07),(1,.9,.14),14)
for s in [-1,1]:
 cube((0,.41*s,.145),(1,.08,.063),5)
 rod((0,-.29,.151),(.36*s,0,.151),.039,12)
 rod((0,.29,.151),(.36*s,0,.151),.039,12)
gem((0,0,.16),(.139,.139,.063),5)
end()
start("labSpool")
tube((0,0,.28),.24,.56,6,n=20)
for j in range(9):tube((0,0,.145+.042*j),.327,.043,8 if j%2 else 20,n=24)
for z in [.08,.559]:
 tube((0,0,z),.419,.096,5,n=20)
tube((0,0,.624),.13,.12,6,n=12)
end()
# Nemea. Two fissures in a single ridge, with one movable block.
start("nemeaRidge")
for i in range(-8,9):
 x=i*1.9
 h=4.9+.9*cos(i*1.8)
 gem((x,2,h*.29),(2.8,2.25,h*.81),[2,3,24,3][i%4],(0,.21*sin(i),0))
 gem((x,1.5,h*.85),(2.3,1.85,.85),[1,2,2][i%3])
 if abs(abs(x)-5)>1.86:
  gem((x,0,1.2),(1.86,1.55,2.66),2,(0,.41*cos(x),0))
for x in [-5,5]:
 gem((x,-.54,.3),(2.28,1.09,3.14),4,sub=2)
 for s in [-1,1]:
  for i in range(3):
   gem((x+s*(2.16-i*.12),-1.17,.47+1.11*i),(.78,.84,1.18),[3,2,1][i],(0,-s*.32,0))
  for i in range(5):
   gem((x+2.12*s+random.uniform(-.4,.4),-2.07,.1),(.39,.4,.22),[1,2,3][i%3])
  for i in range(4):
   rod((x+2.22*s,-1.88,.12),(x+2.22*s+random.uniform(-.55,.55),-1.92,random.uniform(.4,1.1)),.14,17,.01)
 gem((x,-1.14,3.51),(2.49,.93,.85),2,(0,.06,0))
 gem((x,-1.13,4.05),(1.86,.72,.54),1)
end()
start("labBlock")
gem((0,0,1.01),(2.04,1.31,1.92),3,sub=2)
gem((.09,0,1.72),(1.87,1.33,1.46),2,(0,-.19,.1))
gem((.33,-.14,2.46),(1.42,1.04,.65),1)
for x in [-1,1]:
 gem((x*1.43,-.42,.37),(.6,.7,.79),2)
end()
# Ends of the eight mortal necks coincide with the animated joints in labours.js
start("lernaBack")
gem((0,0,.63),(3.18,2.93,1.31),14,sub=2)
for i in range(24):
 u=i*pi/12
 gem((2.22*cos(u),1.92*sin(u),1.33),(.61,.51,.39),15,(0,0,u))
 rod((2.31*cos(u),2*sin(u),1.46),(2.72*cos(u),2.42*sin(u),1.96),.18,17,.03)
for sign in [-1,1]:
 for j,(X,Y) in enumerate([(8,2),(7,5),(5,7),(2,8.1)]):
  last=(0,0,.94)
  for i in range(1,13):
   q=i/12; a=(sign*(X*q+.77*sin(q*pi)),-Y*q+.8*sin(q*pi*(1+j*.2)),.48+.68*(1-q)+.32*sin(q*pi*2+j)*sin(q*pi))
   radius=.87-.46*q
   rod(last,a,radius+.06,15,.94,10)
   gem(a,(radius,radius,radius),15)
   if i>2:
    x,y,z=a
    gem((x,y,z+radius*.86),(.19,.21,.13),16)
    rod((x,y,z+radius*.82),(x-.22*sign,y+.18,z+radius+.35),.135,17,.02)
   last=a
end()
start("lernaCrab")
gem((0,0,.44),(.85,.58,.49),9,sub=2)
gem((0,0,.6),(.79,.57,.41),8)
for s in [-1,1]:
 for j in range(4):
  y=j*.29-.33
  rod((s*.53,y,.3),(s*1.13,1.44*y,.53),.127,8)
  rod((s*1.13,1.44*y,.53),(s*1.31,y*1.77,0),.14,12,.1)
 rod((.46*s,-.22,.36),(.88*s,-.75,.74),.18,9)
 gem((s*.85,-.72,.71),(.32,.39,.33),8)
 for q in [-1,1]:
  rod((s*.85+q*.18,-.82,.72),(s*.85+q*.08,-1.34,.86),.153,8,.06)
 gem((s*.31,-.49,.79),(.124,)*3,5)
 gem((s*.31,-.59,.79),(.067,)*3,4)
end()
start("lernaQuiver")
for i in range(5):
 x=.14*i-.28
 rod((x,-.18,.04),(x*1.51,.17,1.6),.03,10)
 rod((x*1.51,.17,1.6),(x*1.66,.24,1.98),.12,18,.01)
tube((0,0,.52),.37,1.06,7)
for z in [.08,.9,1.04]:tube((0,0,z),.398,.07,5)
end()
exec(Path(__file__).with_name("keepsakes.py").read_text())
exec('bpy.context.view_layer.update()'+Path(__file__).with_name("relics.py").read_text().split("bpy.context.view_layer.update()")[1].replace("relics.js","monuments.js").replace("Реликвии.blend","Святилища.blend"))
