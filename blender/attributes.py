"""Emblems, headdresses and hand-held attributes. Executed by cast.py."""
def crescent(x,y,z,k,m):
 sweep([(x+k*.27*cos(a),y,z+k*.27*sin(a)) for a in [2.71,3.45,4,4.71,5.42,6,6.72]],[k*r for r in [.001,.047,.072,.098,.072,.047,.001]],m)
for kind in ['owl','horseShield','cosmos','mirror']:
 piece(kind)
 for rad,y,m in [(.558,0,leather),(.546,-.029,gold),(.502,-.048,bronze),(.473,-.066,silver if kind=='mirror' else navy if kind=='cosmos' else mantle)]:
  tube((0,y,0),rad,.069,m,n=48,rot=(pi/2,0,0))
 for i in range(32):
  a=i*pi/16
  ball(.492*cos(a),-.094,.492*sin(a),.014,.009,.014,lit,n=1)
 if kind=='mirror':
  ball(0,-.094,0,.458,.057,.458,silver,n=3)
  for r in [.24,.28]:
   sweep([(r*cos(a),-.15+r*.03,r*sin(a)) for a in [1.52,1.94,2.22,2.55,2.97]],.005,white)
 if kind=='owl':
  for s in [-1,1]:
   sweep([(.351*s,-.119,.293),(.239*s,-.119,.22),(0,-.12,.157)],[.003,.047,.019],lit)
   for r,y,m in [(.134,-.118,lit),(.095,-.135,navy),(.047,-.156,gold)]:
    ball(.143*s,y,.065,r,.019,r,m,n=3)
   for i in range(3):sweep([((.364-i*.045)*s,-.119,.026),((.307-i*.045)*s,-.119,-.142),((.112-i*.045)*s,-.119,-.332)],[.005,.022,.004],gold)
  rod((0,-.132,.015),(0,-.134,-.143),.065,gold,.019,4)
 if kind=='cosmos':
  for r in [.183,.328,.402]:chain([(r*cos(i*pi/24),-.119,r*sin(i*pi/24)) for i in range(49)],.009,gold)
  for i in range(16):
   a=i*pi/8
   rod((.093*cos(a),-.144,.093*sin(a)),(.29*cos(a),-.144,.29*sin(a)),.024,lit,.02)
   ball(.373*cos(a),-.123,.373*sin(a),.016,.015,.016,ivory)
  jewel(0,-.126,0,.094,gold)
 if kind=='horseShield':
  shape=[(-.203,-.267),(.298,-.267),(.259,.104),(.088,.261),(-.064,.311),(-.12,.392),(-.135,.23),(-.342,.013),(-.263,-.081),(-.024,.023)]
  ringmesh([[(x,y,z) for x,z in shape] for y in [-.113,-.128]],lit)
  ball(-.138,-.147,.136,.026,.02,.026,navy)
  for j in range(5):rod((.08+j*.052,-.115,.22-j*.058),(.136+j*.061,-.11,.324-j*.074),.037,gold,.011)
 done()
for kind in ['pilos','phrygian','moon','oak','night','coral']:
 piece(kind)
 if kind in ['pilos','phrygian']:
  colr=mantle if kind=='phrygian' else leather
  loft([(.776,.552,.525,0),(.886,.568,.558,0),(1.148,.442,.449,0),(1.336,.271,.295,-.043),(1.427,.102,.131,-.105)],colr)
  if kind=='phrygian':sweep([(0,-.067,1.266),(0,-.416,1.492),(0,-.626,1.259)],[.293,.163,.057],colr)
  band(.831,.572,.556,.029,bronze)
 else:
  band(.909,.578,.607,.024,gold)
  if kind=='moon':crescent(0,-.539,1.282,1,silver)
  if kind=='night':
   crescent(0,-.612,1.371,1.31,lit)
   for j in range(9):
    a=j*.631
    ball(.64*cos(a),.628*sin(a),1.164+.17*sin(6*a),.042,.033,.042,lit)
  if kind=='oak':
   for s in [-1,1]:
    for j in range(7):
     a=.157+j*.292
     leaf(s*.576*sin(a),-.569*cos(a),1.026+.054*sin(a),-.811*s,gold,1.19)
     ball(s*.609*sin(a),-.621*cos(a),.947,.051,.052,.069,bronze)
  if kind=='coral':
   for j in range(-4,5):
    x=.638*sin(j*.314);y=-.616*cos(j*.314)
    sweep([(x,y,.873),(x*1.177,y,1.123),(x*1.113,y,1.396-.073*abs(j))],[.063,.041,.002],gold)
    ball(x,y-.04,.963,.036,.042,.042,glow)
 done()
piece('stars')
fabric([(-1.984,.629,.148,.484),(-1.817,.624,.147,.46),(-1,.458,.128,.391),(-.491,.429,.114,.301),(.009,.369,.128,.157)],mantle,16,.112,.091,True)
for j in range(58):
 z=-.136-j*.029
 x=(.348-.11*z)*sin(j*4.369)*.87
 ball(x,.177-.18*z+.095,z,.019,.024,.024,lit if j%4 else white,n=1)
done()
piece('quiver')
rod((-.229,.196,-.606),(.288,.099,.238),.127,leather)
for j in range(4):
 x=.211+.063*j
 rod((x,.126,.134),(x+.198,.126,.494+j*.036),.012,strap)
 rod((x+.133,.126,.393+j*.036),(x+.198,.126,.494+j*.036),.032,ivory,.7)
done()
for kind in ['branch','bident','vial','apple','fruit','sheaf']:
 piece(kind)
 if kind=='bident':
  rod((0,0,-1.278),(0,0,1.148),.036,iron)
  for s in [-1,1]:
   sweep([(0,0,.859),(.162*s,0,1.123),(.156*s,0,1.614)],[.037,.056,.002],gold)
  jewel(0,-.043,1.044,.073,red)
 if kind=='branch':
  sweep([(0,0,-1.298),(-.095,0,-.829),(0,0,0),(.032,0,.734),(-.064,0,1.055),(.057,.01,1.443)],[.061,.074,.048,.049,.042,.004],strap)
  for s in [-1,1]:
   for j in range(3):
    x=s*(.362-.08*j);z=.909+j*.205
    sweep([(0,0,z-.191),(x*.681,0,z-.142),(x,0,z)],[.026,.018,.002],leather)
    leaf(x,0,z,.792*s,green if j%2 else lime,.764)
    leaf(x*.495,-.043,z-.031,-.442*s,green,.81)
    if j==1:flower(x,-.042,z,.092,ivory)
 if kind=='vial':
  loft([(-.129,.082,.082,0),(-.041,.114,.114,0),(.041,.107,.107,0),(.124,.05,.05,0),(.165,.061,.061,0)],teal)
  band(.147,.061,.061,.014,gold)
  jewel(0,0,.191,.049)
 if kind in ['apple','fruit']:
  sphere(0,-.014,.104,.131,.128,.115,gold if kind=='apple' else red)
  leaf(.043,-.015,.231,1.19,green,.459)
  rod((0,0,.174),(-.022,0,.253),.015,strap)
 if kind=='sheaf':
  for j in range(-2,3):
   rod((-.044*j,0,-.277),(.083*j,0,.704-.038*abs(j)),.009,gold)
   for i in range(5):
    leaf(.083*j+(-1)**i*.018,0,.595-.041*abs(j)+.043*i,(-1)**i*.48,lit,.332)
 done()
piece('locksunderhelm')
sphere(0,.16,.695,.479,.421,.501,hair)
for s in [-1,1]:
 for j in range(5):
  x=.405*s*cos(.311*j);y=.239+.118*j
  lock([(x,y*.71,.814),(x*1.11,y*.716,.484),(x*1.08,y*.775,.216),(x*.971,y*.783,-.101),(x*1.12,y*.83,-.437+.196*sin(4*j)),(x*.927,y*.86,-.551+.201*sin(4*j))],[.116,.104,.09,.123,.094,.011],j%2==0)
done()

# Daedalus' armature has separate carpal hinges. Vanes overlap along each spar.
for side,sign in [('L',-1),('R',1)]:
 for outer in [0,1]:
  piece(('pinion' if outer else 'spar')+side)
  sweep([(0,0,0),(.39*sign,.015,.068),(.873*sign,.08,.113)],[.068,.047,.034],leather)
  for j in range(9):
   f=j/8
   x=.096*j
   z=.102*f
   reach=.285*f+(.256+.547*f if outer else .015)
   length=.55+.318*f if not outer else .883-.25*f*f
   # Each feather has a bowed central rachis and an ivory tip.
   featherRoot=(sign*x,.017*j,z)
   mid=(sign*(x+reach*.42),.163+.013*j,z-length*.434)
   tip=(sign*(x+reach),.363+.016*j,z-length)
   sweep([featherRoot,mid,tip],[.062,.117,.005],ivory if j%2 else white,8,.28)
   sweep([(v[0],v[1]-.031,v[2]) for v in (featherRoot,mid,tip)],[.011,.006,.001],ochre,5)
   sweep([(sign*x,-.021+.015*j,z),(sign*(x+.056),.038+.016*j,z-.18),(sign*(x+.116),.12+.016*j,z-.323)],[.058,.089,.004],lit if j%2 else cloth,8,.47)
   ball(sign*x,-.037+.012*j,z,.04,.037,.04,gold,n=1)
  done()

# Protective leather smith's apron, riveted edging and tools at the belt.
piece('apron')
fabric([(-.49,.369,.283,0),(-.12,.367,.245,0),(.19,.378,.247,0),(.68,.46,.285,0),(.8,.39,.23,0)],leather,18,.02,.009,True)
loft([(.015,.416,.293,0),(.114,.414,.298,0)],boot)
for s in [-1,1]:
 rod((s*.12,-.318,.099),(s*.306,-.204,.81),.034,copper)
 for j in range(5): ball(s*(.14+j*.037),-.311+.018*j,.176+j*.129,.023,.021,.023,lit)
jewel(0,-.321,.073,.086,bronze)
for a in [-.35,.23]:
 rod((.367,-.116,.095),(.362+a*.18,-.14,-.313),.021,iron)
done()
piece('torchBand')
band(.859,.607,.603,.061,copper)
for j in range(7):
 a=j*.44-1.32
 ball(.625*sin(a),-.622*cos(a),.859,.031,.03,.031,gold)
done()
piece('runnerBand')
band(.858,.626,.606,.035,cloth)
for s in [-1,1]:
 for i in range(3):leaf(s*.584,-.18+i*.091,.929+i*.069,s*.437,lit if i==0 else bronze,.69)
done()
piece('pall')
fabric([(-1.9,.715,.097,.418),(-1.26,.605,.154,.332),(-.53,.496,.12,.196),(.06,.424,.103,.169)],navy,16,.073,.071,True)
for s in [-1,1]:
 for j in range(7):
  x=s*(.526+j*.078)
  ball(x,.296,-.161+j*.054,.155,.104,.608-j*.026,navy if j%2 else iron,(0,-.6*s,0))
done()
piece('wool')
sweep([(-.21,0,-.07),(.02,-.05,.073),(.19,0,-.053)],.086,ivory)
done()
