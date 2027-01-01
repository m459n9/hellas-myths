"""Animals from the Peloponnese, Crete and Thrace. See beasts.py for axes."""
for name,hide,lower,hoof,accent,leg in [('Tusker',10,28,4,11,.67),('Cretan',0,1,4,13,1.04),('Courser',3,4,4,24,1.24)]:
 boar=name=='Tusker';horse=name=='Courser';bull=name=='Cretan'
 piece(name+'Body')
 r=.48 if horse else .63
 skin([(0,0,-1.22,.17,.2),(0,.01,-1,.44,.48),(0,.02,-.64,r,.56),(0,-.08,-.13,r,.56),(0,.07,.59,r+.07,.65),(0,.15,.89,r,.55),(0,.14,1.12,.27,.34)],[hide,hide,hide,accent,lower],16)
 for s in [-1,1]:
  for z in [-.72,.67]:oval((s*r*.64,-.05,z),(.215,.474,.36),hide)
  if bull:
   for i in range(3):oval((s*.575,.14-i*.086,.7+i*.12),(.08,.27,.19),accent)
 if boar:
  for j in range(12):
   z=j*.127-.65
   thorn((0,.43,z),(0,.71+.23*sin(j*.22),z-.2),.14,28)
  for s in [-1,1]:
   for i in range(8):
    z=i*.18-.62
    thorn((s*.53,.25,z),(s*.64,-.155,z-.122),.126,11 if i%3==0 else 28)
 finish()
 piece(name+'Neck')
 high=1.04 if horse else (.15 if bull else .055)
 skin([(0,0,0,.42,.48),(0,.31 if horse else .04,.21,.35,.42),(0,.77 if horse else high,.43,.243 if horse else .376,.33),(0,high,.6,.222,.255)],[hide,hide,accent,hide],14)
 if horse:
  for i in range(10):
   thorn((0,.16+i*.093,.15+i*.046),(0,.18+i*.11,-.39+i*.072),.132,4)
 finish()
 piece(name+'Head')
 width=.275 if horse else .399
 skin([(0,.03,-.29,.139,.17),(0,0,-.04,width,.392),(0,-.024,.23,width,.329),(0,-.148,.51,.22,.235),(0,-.173,.786,.21,.165)],[hide,hide,accent,hide],16)
 oval((0,-.147,.79),(.25,.174,.13),11 if boar else 28)
 for s in [-1,1]:
  oval((s*.108,-.112,.894),(.044,.052,.024),4)
  oval((s*(width-.02),.082,.242),(.068,.082,.07),4)
  oval((s*width,.092,.283),(.047,.041,.051),5)
  oval((s*(width+.025),.106,.318),(.022,)*3,13)
  thorn((s*.192,.205,-.039),(s*(.58 if bull else .332),.55 if horse else .38,-.19),.117,hide)
  if boar or bull:
   points=[(.2,-.22,.58),(.36,-.146,.615),(.452,-.024,.619),(.497,.166,.581)] if boar else [(.22,.221,0),(.537,.273,.056),(.81,.417,.168),(.934,.668,.222),(.945,.949,.23)]
   for j in range(1,len(points)):
    x,y,z=points[j-1];xx,yy,zz=points[j]
    thorn((s*x,y,z),(s*xx,yy,zz),(.118 if boar else .186)*(1-j/(len(points)+1)),13 if boar else 5,.01 if j==len(points)-1 else .087)
  else:
   thorn((s*.268,.09,-.114),(s*.209,-.07,.631),.034,6,.03)
   oval((s*.23,-.164,.614),(.048,.08,.071),5)
 if horse:
  ring(0,-.123,.619,.231,.03,6)
  oval((0,.21,.249),(.065,.109,.122),0)
 finish()
 piece(name+'Foot')
 muscle=.196 if horse else .235
 oval((0,-.177,0),(muscle,.364,muscle*1.19),hide)
 thorn((0,-.2,0),(0,-leg*.63,-.052),muscle*.75,hide,.083)
 oval((0,-leg*.635,-.055),(.1,.112,.109),lower)
 thorn((0,-leg*.61,-.064),(0,-leg,.043),.085,lower,.059)
 for s in [-1,1]:oval((s*.048,-leg+.016,.088),(.073,.101,.139),hoof)
 finish()
 piece(name+'Tail')
 length=.395 if boar else 1.06
 thorn((0,0,0),(0,-length,-.22),.124 if horse else .054,lower,.05)
 if horse or bull:
  for s in [-1,0,1]:thorn((0,-length*.4,-.151),(.109*s,-length-.22,-.29-.08*s),.1 if horse else .064,4)
 finish()
 construct(name,{'Tusker':-10,'Cretan':-4,'Courser':4}[name],-13)
 attach('body',name+'Body',(0,leg+.32,0))
 attach('neck0',name+'Neck',(0,.18,.656),'body')
 attach('head0',name+'Head',(0,high,.539),'neck0')
 attach('tail',name+'Tail',(0,.27,-1.086),'body')
 for k in range(4):attach('leg'+str(k),name+'Foot',(r*.57*(-1 if k%2 else 1),-.252,.668 if k<2 else -.745),'body')
