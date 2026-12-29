"""Sculpting utilities in the local frame of cast.py. Face points towards -Y."""
from math import exp, sqrt
def ringmesh(lines,m,cap=True):
 rows=[]
 for row in lines:
  curr=[bm.verts.new(v) for v in row]
  if rows:
   for j in range(len(row)):
    bm.faces.new((rows[-1][j-1],rows[-1][j],curr[j],curr[j-1])).material_index=m
  rows.append(curr)
 if cap:
  for row in (rows[0],rows[-1]):bm.faces.new(row).material_index=m
def sweep(coords,radius,m,n=7,aspect=1):
 # Catmull-Rom spine with variable-width sections, preserving the roll of the strand.
 pp=[Vector((*p,radius if isinstance(radius,(int,float)) else radius[i])) for i,p in enumerate(coords)]
 samples=[]
 for j in range(len(pp)-1):
  a,b,c,d=pp[max(0,j-1)],pp[j],pp[j+1],pp[min(len(pp)-1,j+2)]
  for t in [0,.33333,.66667]:
   samples.append(b+(c-a)*t*.5+(2*a-5*b+4*c-d)*t*t*.5+(-a+3*b-3*c+d)*t**3*.5)
 samples.append(pp[-1])
 rows=[]; normal=Vector((0,1,0))
 for j,p in enumerate(samples):
  tangent=(samples[min(len(samples)-1,j+1)]-samples[max(0,j-1)]).xyz.normalized()
  tangent=tangent if tangent.length else Vector((1,0,0))
  lateral=tangent.cross(normal)
  if lateral.length<.001:lateral=tangent.cross(Vector((0,0,1)))
  lateral.normalize();normal=lateral.cross(tangent).normalized()
  rows.append([p.xyz+max(.001,p.w)*(lateral*cos(i*2*pi/n)+normal*aspect*sin(i*2*pi/n)) for i in range(n)])
 ringmesh(rows,m)

def faceSculpt(kind):
 fem=kind in ['girl','matron','maiden']
 strong=kind in ['elder','warrior','titan','cyclops']
 age=kind in ['elder','matron']
 width={'girl':.95,'maiden':.92,'warrior':1.055,'elder':1.035,'titan':1.09}.get(kind,1)
 jaw=.028 if strong else -.025 if fem else 0
 piece(kind)
 profile=[(-.033,.083,.29,.129),(.001,.168,.396,.20),(.074,.245+jaw,.434,.274),(.16,.316+jaw,.445,.346),(.245,.376+jaw,.451,.412),(.347,.419,.466,.457),(.423,.446,.467,.49),(.486,.45,.444,.504),(.534,.449,.448,.513),(.591,.446,.473,.512),(.652,.445,.484,.512),(.747,.445,.477,.506),(.849,.438,.454,.482),(.965,.392,.414,.427),(1.065,.314,.332,.359),(1.133,.17,.219,.256),(1.16,.052,.061,.098)]
 rows=[]
 for z,w,d,back in profile:
  row=[]
  for i in range(44):
   a=2*pi*i/44;x=sin(a)*w*width;f=cos(a)
   y=-back*f if f<0 else -d*f**.61
   if f>0:
    y+=.032*exp(-((abs(x)-.186)/.115)**2-((z-.527)/.072)**2)
    y-=.026*exp(-((abs(x)-.227)/.123)**2-((z-.407)/.097)**2)
    y-=.014*exp(-(x/.158)**2-((z-.172)/.093)**2)
   row.append((x,y,z))
  rows.append(row)
 ringmesh(rows,skin)
 for s in [-1,1]:
  ball(s*.442*width,.002,.389,.069,.066,.133,skin,(.17,s*.12,0))
  ball(s*.462*width,-.048,.399,.028,.012,.069,blush)
  if fem:
   jewel(s*.469*width,-.034,.288,.03)
   ball(s*.474*width,-.041,.218,.024,.022,.057,gold)
  if age:
   sweep([(s*.26,-.412,.411),(s*.32,-.36,.426),(s*.374,-.302,.443)],[.004,.007,.001],blush)
 if kind not in ['bone','bull']:
  # Straight nasal bridge, alae, philtrum and bow of the lips
  l=.017 if strong else 0
  loft([(.248,.029,.036,-.453),(.282,.074+l,.048,-.482),(.309,.062+l,.084+l,-.499),(.348,.048+l,.078+l,-.49),(.448,.042+l,.055,-.46),(.58,.064,.046,-.442),(.65,.084,.027,-.432)],skin,14)
  for s in [-1,1]:
   ball(s*(.054+l),-.498,.293,.034,.043,.026,skin)
   ball(s*(.048+l),-.527,.274,.019,.013,.007,blush)
   sweep([(0,-.465,.183),(s*.039,-.472,.19),(s*.092,-.46,.175),(s*.137,-.429,.18 if not strong else .152)],[.014,.018,.013,.002],blush)
   sweep([(0,-.48,.165),(s*.055,-.478,.165),(s*.121,-.449,.173 if not strong else .158)],[.006,.007,.001],copper)
  ball(0,-.46,.146,.091,.022,.018,blush)
 if kind=='bull':
  loft([(.199,.295,.183,-.312),(.274,.333,.251,-.293),(.494,.172,.218,-.331),(.705,.259,.167,-.324),(.891,.32,.144,-.263)],skin)
  ball(0,-.371,.21,.38,.342,.258,strap,n=3)
  for j in range(-3,4):
   sweep([(j*.094,-.185,1.089),(j*.15,-.173,.836),(j*.143,-.19,.541)],[.158,.169,.031],hair)
   sweep([(j*.081,-.22,1.092),(j*.105,-.38,.901),(j*.1,-.456,.752+.034*sin(j*5))],[.149,.106,.013],hair)
  for s in [-1,1]:
   ball(s*.153,-.674,.254,.075,.036,.045,ink)
   sweep([(s*.365,.016,.801),(s*.774,.02,1.05),(s*.992,-.05,1.45)],[.209,.114,.002],ivory,12)
   ball(s*.469,.01,.627,.261,.106,.123,hair,(0,-s*.327,0))
  chain([(.151*cos(k*pi/10),-.713,.097+.148*sin(k*pi/10)) for k in range(21)],.024,gold)
 if kind=='bone':
  for s in [-1,1]:ball(.035*s,-.466,.304,.031,.02,.047,ink)
  for j in range(5):cube(((j-2)*.054,-.423,.16),(.031,.038,.08),ink)
 done()
for kind in ['girl','matron','maiden','boy','elder','warrior','cyclops','titan','bone','bull']:faceSculpt(kind)
piece('lips')
ball(0,0,0,.096,.019,.049,copper)
ball(0,-.014,-.019,.054,.008,.014,blush)
done()
for kind in ['soft','regal','youth','sage','grim','mono']:
 piece('eyes'+kind)
 for s in ([0] if kind=='mono' else [-1,1]):
  female=kind in ['soft','regal']
  unit=1.59 if not s else 1 if female or kind=='youth' else .924
  def posEye(u,v,d=0):
   return ((.189+u*unit)*s if s else u*unit,(-.448+.335*u+.632*u*u if s else -.46)+d,v*unit+.084*u)
  # Tapered eye whites with iris, pupil, a single catchlight, eyelids and brow
  rot=(0,0,.323*s)
  ball(*posEye(0,0),.123*unit,.041,.053*unit,ivory,rot,n=3)
  ball(*posEye(-.011,0,-.033),.051*unit,.016,.053*unit,iris,rot)
  ball(*posEye(-.011,.004,-.043),.033*unit,.014,.038*unit,ink,rot)
  ball(*posEye(-.022,.023,-.057),.011,.008,.012,white,rot)
  sweep([posEye(u,v,-.022) for u,v in [(-.119,-.001),(-.045,.046),(.032,.053),(.102,.023),(.148,.043 if female else .017)]],[.004,.013,.016,.013,.001],ink)
  sweep([posEye(u,v,-.011) for u,v in [(-.115,0),(-.033,-.047),(.05,-.04),(.122,.012)]],[.002,.009,.008,.003],blush)
 done()
 piece('brow'+kind)
 for s in ([0] if kind=='mono' else [-1,1]):
  lift={'soft':.123,'regal':.097,'youth':.104,'sage':.073,'grim':.054,'mono':.18}[kind]
  thick=.021 if kind in ['soft','regal'] else .032
  if s:
   sweep([(s*.066,-.482,lift),(s*.149,-.47,lift+.028),(s*.246,-.434,.157),(s*.352,-.35,.113)],[.009,thick,thick*.79,.002],hair)
  else:sweep([(-.27,-.409,.148),(0,-.5,.197),(.27,-.409,.148)],[.017,.065,.014],hair)
 done()

def lock(points,widths,glint=True):
 sweep(points,widths,hair,9,.74)
 if glint:sweep([(x-.013,y-.706*r,z) for (x,y,z),r in zip(points,widths)],[w*.098 for w in widths],shine,5)
for kind in ['short','braids','mane','wave','braid','bun','royal','flame','snake','helm','curly','windswept','golden']:
 piece('locks'+kind)
 sphere(0,.165,.726,.496,.461,.54,hair)
 sphere(0,.253,.491,.471,.324,.473,hair)
 if kind!='helm':
  if kind in ['bun','braid','royal']:
   sphere(0,.486,1.037,.365,.35,.318,hair)
   for j in range(8):
    a=j*pi/4
    lock([(.225*cos(a),.328,1+.229*sin(a)),(.352*cos(a+.41),.533,1+.32*sin(a+.41)),(.178*cos(a+.76),.724,1+.185*sin(a+.76)),(0,.774,1.013)],[.078,.112,.119,.047])
  if kind in ['curly','golden','windswept','short']:
   for j in range(-4,5):
    x=.106*j
    z=1.043-.061*abs(j)
    lock([(x-.053,-.263,z+.192),(x+.032,-.406,z+.14),(x+.102,-.492+.009*j*j,z-.021),(x+.028,-.499+.009*j*j,z-.076),(x-.023,-.485+.009*j*j,z-.028)],[.06,.114,.093,.054,.003],j%2==0)
  for s in [-1,1]:
   for j in range(6):
    d=j*.053
    pts=[(-.079+d*.34,-.452+d*.99,.873+.064*j),(.217*s,-.43+d,.994+.055*j),(.42*s,-.304+d,.859+.054*j),(.482*s,-.159+d,.643+.047*j),(.462*s,-.167+d,.522+.035*j)]
    if kind in ['curly','short','flame','golden','windswept']:
     pts=[(-.211*s,-.178+d,.987),(.051*s,-.326+d,1.154+.031*j),(.304*s,-.439+d,1.015+.043*j),(.382*s,-.359+d,.788+.046*j),(.283*s,-.425+d,.737+.051*j)]
    lock(pts,[.079,.131,.135,.086,.008],j%2==0)
   for j in range(5):
    a=j*.327
    x=s*.45*cos(a);y=.398*sin(a)
    long=kind in ['wave','mane','royal','golden','braids','snake']
    l=(.985 if long else .312)+.08*j
    lock([(x*.65,y,1.054),(x*1.11,y+.036,.775),(x*1.19,y+.034,.647-l*.31),(x*.96,y+.099,.638-l*.58),(x*1.17,y+.132,.606-l*.85),(x*.84,y+.231,.558-l)],[.099,.154,.128,.156,.112,.003],j<2)
   if kind in ['braids','wave','mane','golden','windswept']:
    for j in range(2):
     x=s*(.433+.087*j)
     lock([(x,-.177,.797),(x*1.12,-.195,.535),(x*1.06,-.13,.267),(x*1.155,-.177,.041),(x*.979,-.246,-.26),(x*1.13,-.143,-.58+j*.26)],[.083,.076,.053,.074,.05,.005])
    if kind=='braids':
     for j in range(8):ball(s*(.517+.035*(-1)**j),-.094,.46-j*.111,.088,.079,.139,hair,(0,(-1)**j*.541,0))
     jewel(s*.51,-.132,-.41,.055)
   if kind=='flame':
    for j in range(4):lock([(s*j*.115,0,.97),(s*j*.158,.041,1.28-j*.088),(s*(j*.181+.157),.129,1.61-j*.11)],[.16,.117,.003])
 if kind=='snake':
  for j in range(-4,5):
   x=.19*j
   h=1.593-.73*abs(x)+.086*sin(j*4)
   sweep([(x*.51,.098,.71),(x*.76,.02,h-.127),(x+.143,.026,h+.164),(x+.203,-.098,h+.033),(x+.084,-.191,h-.036)],[.107,.083,.067,.063,.064],hair)
   ball(x+.084,-.24,h-.047,.096,.143,.077,shine)
   for i in [-1,1]:ball(x+.084+.056*i,-.345,h-.028,.017,.016,.018,lit)
 done()
for kind in ['sage','fork','trim']:
 piece(kind)
 length={'sage':.64,'fork':.481,'trim':.107}[kind]
 for j in range(-5,6):
  s=j/5;x=s*.417;y=-.434+.259*abs(s)**2;h=.288*abs(s)
  l=length*(1-abs(s)*.52)+.045*sin(5*j)
  if kind=='fork':l-=.16*(1-abs(s))**6
  lock([(x,y,.063+h),(x*.946,y-.023,-.009+h*.744),(x*.953+.038,y-.057,-l*.448+h*.31),(x*.8,y-.103,-l*.747),(x*.56+.054,y-.074,-l)],[.058,.084,.08,.069,.003],j%2==0)
 for s in [-1,1]:
  lock([(0,-.479,.219),(.104*s,-.47,.198),(.212*s,-.428,.126),(.281*s,-.373,.069)],[.028,.057,.047,.004])
 done()
# The hem and its decorative seam share a contour. Ridges taper towards the waist.
def fabric(rings,m,folds=18,amount=.057,twist=.27,trim=False):
 lines=[]
 for i,(z,w,d,y) in enumerate(rings):
  row=[]
  for j in range(folds*4):
   u=j*pi/(2*folds);k=i/(len(rings)-1)
   a=u+twist*k+.012*sin(4*u)
   f=1+amount*(.91-k*.54)*(cos(folds*u)+.47*sin(u*5)+.33*cos(u*9))
   row.append((w*f*sin(a),y-d*f*cos(a),z+.018*(1-k)*sin(7*u)))
  lines.append(row)
 ringmesh(lines,m)
 if trim:
  for off,h,mat in [(.019,.016,gold),(.05,.044,mantle),(.099,.009,lit)]:
   ringmesh([[(x*1.016,y*1.016,z+off+v) for x,y,z in lines[0]] for v in (0,h)],mat,False)
  for i,(x,y,z) in enumerate(lines[0]):
   if i%3==0:ball(x*1.022,y*1.022,z+.071,.016,.016,.016,gold,n=1)

for kind in ['robe','armor','tunic','hide','scale','bare','aegis','thunder','peplos','hunter','chiton','seafarer','nightDress','mantled','musician','verdure']:
 piece(kind)
 armor=kind in ['scale','armor','aegis']
 bare=kind in ['bare','thunder']
 women=kind in ['robe','aegis','peplos','hunter','chiton','nightDress','verdure']
 base=skin if bare else bronze if armor else cloth
 def waist(x):return x*(.87 if women else 1)
 w=waist(.282); shoulder=waist(.4)
 profile=[(-.064,w+.049,.218,0),(.139,w,.176,0),(.236,w-.01,.175,0),(.396,w+.025,.187,0),(.606,shoulder,.241,0),(.736,shoulder+.004,.219,0),(.807,shoulder-.013,.182,0),(.899,.148,.139,0)]
 if armor:
  # One continuous bronze breastplate, shaped along the ribs
  rings=[]
  for z,wc,d in [(-.03,w+.034,.206),(.183,w+.009,.187),(.234,w,.193),(.31,w+.016,.201),(.364,w+.023,.19),(.425,w+.039,.206),(.499,shoulder*.92,.212),(.534,shoulder,.223),(.625,shoulder*1.026,.235),(.709,shoulder*1.024,.231),(.788,shoulder,.189),(.824,shoulder*.912,.173),(.894,.151,.137)]:
   row=[]
   for j in range(44):
    a=j*pi/22;x=wc*sin(a)
    relief=.061*exp(-((z-.632)/.129)**2-((abs(x)-.192)/.176)**2)+.016*exp(-((z-.36)/.174)**2-((abs(x)-.085)/.106)**2)
    row.append((x,-(d+relief*max(cos(a),0))*cos(a),z))
   rings.append(row)
  ringmesh(rings,bronze if kind=='armor' else cloth)
 elif bare:loft(profile,base,36)
 else:fabric(profile,base,15,.079)
 loft([(.77,.203,.152,0),(.941,.129,.113,0),(1.048,.123,.115,.016),(1.16,.154,.133,0)],skin)
 if armor or bare:
  for s in ([-1,1] if bare else []):
   ball(s*shoulder*.48,-.156,.647,shoulder*.531,.104,.138,skin if bare else gold if kind=='armor' else cloth,(0,-s*.14,0),3)
   for k in range(3):ball(s*(.119+.013*k),-.133,.284+.116*k,.131,.061+k*.012,.086,base)
  if armor:
   band(.202,w+.006,.185,.015,lit)
   if kind!='aegis':
    for s in [-1,1]:
     sweep([(s*.36,-.146,.755),(s*.278,-.194,.549),(s*.157,-.24,.529),(0,-.251,.6)],[.009,.013,.012,.004],gold)
     for j in range(4):
      x=(j+1)*.062
      leaf(x*s,-.295+x*.219,.759-.04*j,.97*s,lit,.39)
    jewel(0,-.268,.674,.051)
   band(.856,.267,.168,.024,gold)
  if kind=='aegis':
   # Gorgoneion and snakes at the edge of the aegis
   loft([(.482,.148,.055,-.239),(.652,.328,.053,-.241),(.794,.343,.088,-.147),(.907,.172,.12,-.048)],cloth)
   for i in range(-4,5):
    x=.072*i;z=.478+.167*abs(i/4)
    sweep([(x,-.254,z+.03),(x+.035,-.277,z-.035),(x,-.266,z-.07),(x-.023,-.264,z-.117)],[.022,.018,.013,.003],gold)
   ball(0,-.287,.663,.133,.04,.134,bronze)
   ball(0,-.324,.663,.073,.027,.091,lit)
   for s in [-1,1]:
    ball(s*.028,-.356,.677,.017,.007,.007,ink)
    for j in range(4):sweep([(s*.053,-.333,.721-j*.036),(s*.093,-.352,.74-j*.051),(s*.112,-.33,.711-j*.043)],.011,gold,5)
 elif not armor:
  for j in range(7):
   sweep([(-.34+j*.032,-.126,.801),(-.26+j*.069,-.235,.687),(.051+j*.031,-.211,.406),(.172+j*.011,-.172,.15)],[.025,.028,.024,.009],cloth,7,.81)
 # Himation folded across the chest
 if kind in ['chiton','peplos','musician','seafarer','nightDress','verdure']:
  for j in range(4):
   z=.731-j*.057
   sweep([(-shoulder,.01,.812),(-shoulder+.117,-.187,z+.04),(0,-.248,z-.081),(shoulder-.093,-.17,z+.044),(shoulder,0,.817)],.035 if j else .021,cloth if j else gold)
  if kind in ['seafarer','verdure','peplos']:
   for j in range(3):
    sweep([(.338,.087,.827),(.294,-.195,.768),(.258,-.205,.434),(.304,-.178,.094),(.344,-.17,-.579),(.395,-.112,-1.136 if kind!='seafarer' else -.413)],[.056,.066,.047,.061,.081,.073],mantle)
  if kind in ['nightDress','verdure','peplos']:
   for i in range(-5,6):
    x=i*.043
    ball(x,-.29+abs(x)*.181,.497+abs(x)**1.45,.018,.016,.029,lit)
   jewel(0,-.274,.437,.058)
  if kind in ['seafarer','musician']:
   sweep([(.315,.058,.803),(.289,-.15,.821),(.118,-.295,.62),(-.22,-.152,.272),(-.261,.115,.248)],.047,strap)
 elif not armor and kind!='bare':
  for j in range(5):
   k=j*.036
   sweep([(-shoulder+.04+k*.7,.064,.803),(-shoulder+k*.77,-.16,.852),(-.262+k,-.24,.674+k),(0,-.266,.413+k),(.266,-.114,.199+k),(.281,.043,.19+k)],[.039,.06,.057,.056,.044,.032],mantle)
   if j in [0,4]:sweep([(-shoulder+k*.77,-.19,.88),(-.265+k,-.286,.681+k),(0,-.314,.414+k),(.281,-.144,.22+k)],[.009,.013,.011,.004],gold)
 for s in [-1,1]:
  if armor:
   for i in range(3):
    ball(s*(shoulder+.011+i*.02),0,.814-i*.058,.162,.205,.072,bronze if i%2 else gold,(0,.228*s,0))
  elif not bare:ball(s*shoulder,.023,.717,.149,.175,.168,cloth)
  if not bare or (kind=='thunder' and s<0):jewel(s*(shoulder-.088),-.178,.797,.057)
 loft([(.059,w+.028,.218,0),(.175,w+.021,.207,0)],strap)
 for z in [.069,.172]:band(z,w+.02,.213,.012,gold)
 jewel(0,-.215,.127,.062)
 done()
for kind in ['long','short','plate','split']:
 piece(kind)
 length={'long':1.346,'short':.521,'plate':.422,'split':.769}[kind]
 rx={'long':.493,'short':.386,'plate':.391,'split':.447}[kind]
 fabric([(-length,rx,.339,.029),(-length+.125,rx-.011,.324,.022),(-length*.51,.362,.288,0),(-length*.19,.326,.248,0),(.073,.298,.213,0)],cloth,18,.093,.151,True)
 if kind=='plate':
  for j in range(16):
   a=j*pi/8
   x=sin(a);y=-cos(a)
   cube((.389*x,.33*y,-.195),(.127,.039,.424),strap,(.22,0,a))
   ball(.438*x,.381*y,-.356,.025,.025,.025,gold)
   ball(.363*x,.306*y,-.058,.016,.016,.016,lit,n=1)
 done()
piece('cape')
fabric([(-1.93,.54,.136,.514),(-1.806,.51,.14,.488),(-1,.46,.118,.392),(-.569,.412,.104,.285),(.023,.362,.118,.137)],mantle,17,.118,.122,True)
done()
for name in ['upper','fore','hand','grip','boot','sandal','thigh','bracer']:
 piece(name)
 if name=='upper':
  loft([(-.473,.089,.083,0),(-.355,.102,.114,-.004),(-.238,.117,.121,-.01),(-.127,.125,.118,0),(.019,.096,.093,0)],skin)
  ball(0,.01,-.058,.135,.137,.16,skin)
  ball(0,0,-.446,.092,.093,.096,skin)
  for z in [-.168,-.205]:band(z,.127,.128,.011,gold,n=16)
 if name=='fore':
  loft([(-.431,.062,.064,0),(-.348,.063,.064,0),(-.177,.087,.086,0),(-.081,.102,.106,0),(.015,.086,.085,0)],skin)
  band(-.369,.068,.069,.015,gold,n=14)
 if name=='bracer':
  tube((0,0,-.225),.077,.228,leather,.104,16)
  for z,w in [(-.332,.078),(-.129,.103)]:band(z,w,w,.01,gold,n=16)
  ball(0,-.081,-.239,.048,.027,.109,bronze)
 if name in ['hand','grip']:
  ball(0,-.008,-.459,.069,.086,.102,skin)
  for i in range(4):
   y=-.074+i*.043;z=-.472+.008*(i-2)**2
   sweep([(.026,y,z),(.038,y,z-.073),(-.028 if name=='grip' else .009,y-.014,z-(.096 if name=='grip' else .144))],[.025,.023,.018],skin,6)
  ball(-.047,-.066,-.476,.035,.049,.069,skin,(.375,-.342,0))
 if name=='thigh':
  loft([(-.694,.093,.097,0),(-.589,.108,.109,0),(-.376,.113,.119,-.011),(-.214,.102,.097,0)],skin)
  ball(0,-.008,-.666,.106,.114,.117,skin)
 if name in ['boot','sandal']:
  loft([(-.687,.077,.083,0),(-.589,.069,.077,0),(-.477,.071,.079,.01),(-.276,.111,.121,.024),(-.187,.113,.127,.021),(0,.093,.099,0)],skin)
  ball(0,-.102,-.694,.109,.218,.089,leather if name=='boot' else skin)
  ball(0,-.112,-.761,.117,.229,.039,boot)
  for z,w in [(-.117,.109),(-.518,.08),(-.587,.081)]:band(z,w,w+.016,.012,leather,n=14)
  for i in range(2):
   ball(0,-.131-i*.089,-.68,.112,.034,.093,strap)
  if name=='boot':
   ball(0,-.078,-.244,.118,.078,.327,bronze)
   ball(0,-.142,-.178,.069,.031,.193,gold)
  else:
   for s in [-1,1]:
    sweep([(.081*s,-.024,-.592),(0,-.119,-.369),(-.103*s,-.04,-.222),(0,-.104,-.113)],.015,strap,6)
 done()
