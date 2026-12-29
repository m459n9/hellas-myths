"""Costume work and keyed actions for the game. Uses cast.py's Z-up joint frame."""
# Herald's cloak, winged sandals, brooch and feathered shoulder trim.
piece('travelCloak')
fabric([(-1.32,.517,.124,.473),(-1.16,.496,.121,.481),(-.75,.459,.118,.352),(-.48,.43,.116,.274),(.056,.379,.133,.154)],mantle,13,.072,.18,True)
for s in [-1,1]:
 sweep([(.34*s,.212,.044),(.375*s,.336,-.351),(.42*s,.458,-.696),(.467*s,.531,-1.107),(.48*s,.507,-1.293)],.017,lit)
 for j in range(8):
  x=s*(.189+.041*j);z=-.326+.082*j-.012*j*j
  sweep([(x*.26,.462,-.48),(x*.64,.48,z-.174),(x,.469,z)],[.052,.048,.004],gold if j%2 else lit)
 sweep([(0,.496,-.23),(.049*s,.513,-.289),(0,.517,-.472),(-.129*s,.575,-.651),(.017*s,.602,-.863)],[.016,.026,.019,.022,.002],lit)
jewel(0,.492,-.413,.069)
done()
for s,side in [(-1,'L'),(1,'R')]:
 piece("talaria"+side)
 for j in range(5):
  a=.18*j
  sweep([(s*.083,.008,-.562),(.127*s,.145,-.523+.027*j),(.2*s,.28-.017*j,-.443+.034*j),(.24*s,.414-.047*j,-.411+.047*j)],[.033,.038,.034,.001],ivory if j%2 else lit)
 ball(.095*s,-.015,-.549,.042,.081,.081,gold)
 done()
# Flowers, gilt leaves, diadem pendants and a curved lunula.
for motif in ['orchard','oracle','midnight','storm','tide','grief','laurel','sunset']:
 piece(motif)
 col1,col2={'orchard':(green,red),'oracle':(gold,ivory),'midnight':(silver,blue),'storm':(gold,glow),'tide':(teal,glow),'grief':(navy,silver),'laurel':(gold,lime),'sunset':(bronze,red)}[motif]
 for s in [-1,1]:
  for k in range(8):
   a=.13+k*.172
   x,y,z=.622*sin(a)*s,-.644*cos(a)-.028,.962+.087*sin(k*.79)
   if k in [0,3,6] and motif=='orchard':flower(x,y,z+.073,.086,col2)
   else:
    ball(x,y,z,.055,.034,.132,col1,(.15,.76*s,0))
    ball(x,y-.029,z,.012,.011,.104,lit,(.15,.76*s,0))
   if k%2==0:ball(x,y-.04,z-.039,.027,.026,.031,col2)
  if motif in ['oracle','orchard','grief','midnight']:
   sweep([(.568*s,-.244,.864),(.609*s,-.28,.744),(.625*s,-.325,.47),(.614*s,-.357,.348)],.012,gold)
   jewel(.614*s,-.357,.335,.051,col2)
   ball(.617*s,-.36,.217,.036,.025,.076,col1)
 done()
piece('sunClasp')
for s in [-1,1]:
 sweep([(0,-.29,.546),(.21*s,-.23,.602),(.351*s,-.141,.757),(.29*s,.02,.836)],.02,gold)
 jewel(.24*s,-.204,.658,.056)
jewel(0,-.285,.557,.073)
done()

# Second locomotion cycle and additive body-language tracks, sampled in Blender and WebGL.
def slowStride(q):
 a=q*2*pi
 out={'hip':(0,.041*cos(a),-.072*sin(a)),'torso':(.052,-.035*cos(a),.153*sin(a)),'head':(-.037,.011*sin(a),-.09*sin(a)),'cape':(.131+.04*cos(2*a),0,.072*sin(a))}
 for side,s in [('L',-1),('R',1)]:
  d=s*sin(a);flex=max(0,-s*cos(a))
  out['hip'+side]=(-.433*d-.058,-s*.055,0)
  out['knee'+side]=(.077+.61*flex**2,0,0)
  out['arm'+side]=(.32*d-.03,-s*.137,0)
  out['elbow'+side]=(-.35+.136*d,0,0)
 return out
def gestures(name,q):
 # Rest -> anticipation -> impulse -> settle -> rest.
 t=sin(pi*q)**2;u=sin(pi*q**.76)**2;v=sin(pi*q**1.42)**2
 return {
 'welcome':{'armL':(-.68*u,.84*t,-.17*t),'elbowL':(-.67*t,0,-.38*v),'torso':(-.053*t,0,.18*u),'head':(.145*u-.14*v,.11*v,-.18*t)},
 'lament':{'armL':(-.57*t,.31*u,.43*t),'elbowL':(-1.52*t,-.29*t,.72*t),'torso':(.15*u,0,-.126*t),'head':(.24*v,-.16*t,.24*t)},
 'command':{'armL':(-1.38*t,.44*v,-.26*t),'elbowL':(-.73*u+.39*v,0,.19*t),'torso':(-.104*v,.054*u,.32*t),'head':(-.18*u+.18*v,0,-.28*t)},
 'appeal':{'armL':(-.78*u,.836*v,.09*t),'armR':(-.27*u,-.36*v,0),'elbowL':(-.98*v,0,.22*t),'torso':(.075*t,.049*t,.116*t),'head':(-.265*u+.112*v,.129*t,-.165*t)},
 'inspect':{'hip':(0,0,-.09*t),'armL':(-.94*t,.22*v,.06*t),'elbowL':(-.35*v,0,.26*t),'torso':(.354*t,0,.15*t),'head':(.21*u,0,-.18*t)}
 }[name]
actions={}
for i,name in enumerate(['stride','welcome','lament','command','appeal','inspect']):
 samples=[slowStride(j/16) if not i else gestures(name,j/16) for j in range(17)]
 actions[name]={k:[[round(v,5) for v in f[k]] for f in samples] for k in samples[0]}
