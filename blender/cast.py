"""Hellas: articulated miniature theatre, Blender 4.5. World units, Z up, facing -Y."""
from pathlib import Path
exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])
# First seven pigments are replaced per costume.
P="eb9c63 b95a45 271533 612f33 248277 b12236 ffc746 271520 fff5e7 74401e c98c40 f9da86 874726 6b251b bfddeb 57608d 33305b 189c92 79efde e84440 fc82a2 fefdfc 382030 784139 31a272 abcc4b c360a8 d88234 27565c 0e4940 8b2458 77c3ff".split()
skin,blush,hair,shine,cloth,mantle,stone,ink,ivory,leather,gold,lit,bronze,copper,silver,iron,navy,teal,glow,red,pink,white,boot,strap,green,lime,violet,ochre,iris,jade,wine,blue=range(32)
library={};activeParts={}
def piece(key):
 global bm,label
 start(key)
def done():
 me=bpy.data.meshes.new(label)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 for f in me.polygons:
  f.use_smooth=True
 me.update();me.calc_loop_triangles()
 library[label]=me
def ball(x,y,z,a,b,c,m,rot=(0,0,0),n=2):
 gem((x,y,z),(a,b,c),m,rot,n)
def sphere(x,y,z,a,b,c,m):
 ball(x,y,z,a,b,c,m,n=3)
def jewel(x,y,z,r,m=stone):
 ball(x,y,z,r*1.27,r*.73,r*1.27,bronze)
 ball(x,y-r*.32,z,r*1.14,r*.66,r*1.14,lit)
 ball(x,y-r*.64,z,r*.87,r*.63,r*.87,m,n=1)
def band(z,rx,ry,t,m,y=0,n=24):
 for i in range(n):
  a=i*2*pi/n;b=(i+1)*2*pi/n
  rod((rx*cos(a),ry*sin(a)+y,z),(rx*cos(b),ry*sin(b)+y,z),t,m,n=6)
def loft(rings,m,sides=24,fold=0):
 rows=[]
 for z,w,d,y in rings:
  row=[]
  for i in range(sides):
   a=2*pi*i/sides; s=1+(fold if i%2 else 0)
   row.append(bm.verts.new((s*w*sin(a),y-s*d*cos(a),z)))
  if rows:
   for i in range(sides):
    f=bm.faces.new((rows[-1][i-1],rows[-1][i],row[i],row[i-1]));f.material_index=m
  rows.append(row)
 for row in [rows[0],rows[-1]]:bm.faces.new(row).material_index=m
def chain(points,r,col):
 for j in range(len(points)-1):rod(points[j],points[j+1],r,col)
def leaf(x,y,z,a,col,size=1):
 ball(x,y,z,.065*size,.052*size,.159*size,col,(0,a,0))
def flower(x,y,z,r,m):
 for i in range(5):
  a=i*pi*.4;ball(x+sin(a)*r*.52,y,z+cos(a)*r*.52,r*.49,r*.38,r*.5,m)
 ball(x,y-r*.3,z,r*.43,r*.4,r*.45,lit)
exec(Path(__file__).with_name("sculpt.py").read_text())
for side,s in [('L',-1),('R',1)]:
 piece("wing"+side)
 for k in range(8):
  a=.91+.196*k
  rod((0,0,0),(s*(1.3-.09*k)*sin(a),.31,.24+(1.43-.023*k)*cos(a)),.107,lit if k%2 else ochre,.19)
  rod((0,-.03,0),(.69*s*sin(a),.07,.14+.67*cos(a)),.12,teal,.33)
 done()
for kind in ['roses','queen','wheat','sun','star','wing','horn','tiara','vine','veil','crown','ears','lionhead','cap','war','guard']:
 piece(kind)
 if kind not in ['veil','cap','war','guard','lionhead','ears']:
  band(.936,.646,.627,.047,gold)
  jewel(0,-.642,.941,.108)
 if kind=='veil':
  ball(0,.254,.815,.697,.547,.52,mantle)
  for s in [-1,1]:
   ball(s*.638,.185,.39,.151,.423,.705,mantle,(0,-s*.05,0))
   chain([(0,-.49,1.235),(.43*s,-.41,1.114),(.62*s,-.26,.791),(.638*s,-.245,.311)],.035,gold)
 if kind in ['queen','crown','tiara','star','horn']:
  for j in range(-3,4):
   a=j*.435
   z=.975+(.455 if j==0 else .29 if j%2==0 else .18)
   x,y=.68*sin(a),-.625*cos(a)
   rod((x,y,.91),(x*1.12,y,z),.086,gold,.032)
   ball(x*1.12,y,z,.055,.055,.055,lit)
  if kind=='queen':
   loft([(.94,.589,.589,0),(1.363,.644,.614,.005),(1.49,.691,.668,0)],gold)
   band(1.463,.685,.66,.027,lit)
   for j in range(-2,3):
    ball(j*.28,.228,1.22-abs(j)*.066,.19,.078,.456,teal,(0,j*.416,0))
    jewel(j*.28,.108,1.434-abs(j)*.082,.102,navy)
 if kind=='sun':
  for j in range(15):
   a=j*2*pi/15
   rod((.775*sin(a),.236,.54+.775*cos(a)),(1.12*sin(a),.24,.54+1.12*cos(a)),.106,gold,.012)
 if kind in ['roses','vine','wheat']:
  for s in [-1,1]:
   for i in range(5):
    x=s*(.085+.118*i);z=1.004+.052*sin(i*1.07)
    leaf(x,-.653+i*i*.016,z,-.85*s,[green,lime][i%2] if kind=='roses' else gold,1.12)
    leaf(x,-.64+i*i*.016,z+.153,.8*s,green if kind=='roses' else lit,.93)
   if kind=='roses':
    flower(.48*s,-.51,1.01,.154,red)
    flower(.222*s,-.664,1.052,.09,ivory)
   if kind=='wheat':
    for j in range(5):
     leaf(s*(.65+j*.038),-.043,.91+j*.088,.54*s,gold,.67)
 if kind in ['cap','war','guard']:
  ball(0,.04,.905,.586,.561,.472,mantle if kind=='cap' else gold,n=3)
  band(.848,.582 if kind!='cap' else .76,.563 if kind!='cap' else .692,.039,bronze if kind!='cap' else lit)
  if kind!='cap':
   for s in [-1,1]:
    ball(s*.479,-.235,.441,.095,.171,.337,gold,(.09,s*.262,0))
    jewel(s*.603,-.292,.611,.083)
   rod((0,-.542,.865),(0,-.556,.592),.058,gold,.48)
   for j in range(15):
    a=j*pi/16
    rod((0,-.452*cos(a),1.102+.177*sin(a)),(0,-.88*cos(a),1.205+.59*sin(a)),.077,mantle,1.17)
   if kind=='guard':jewel(0,-.552,.984,.18)
 if kind in ['wing','cap','horn','ears']:
  for s in [-1,1]:
   for j in range(3):
    leaf(s*(.739+j*.061),-.072,.903+j*.134,s*(1.22-j*.38),ivory if kind!='horn' else navy,1.86)
 if kind=='lionhead':
  ball(0,.146,.92,.734,.645,.556,ochre)
  for s in [-1,1]:
   ball(s*.491,-.036,1.29,.173,.112,.167,bronze)
   ball(s*.171,-.493,1.005,.233,.196,.141,lit)
   ball(s*.297,-.419,1.222,.088,.064,.057,ink)
   rod((s*.232,-.541,.959),(s*.274,-.555,.713),.065,ivory,.018)
   for k in range(3):ball(.615*s,.037,.779-k*.174,.173,.211,.208,ochre)
  ball(0,-.682,1.093,.117,.078,.067,ink)
 done()
piece('shield')
for radius,y,m in [(.478,0,leather),(.46,-.042,gold),(.399,-.079,cloth),(.343,-.113,navy)]:
 tube((0,y,0),radius,.073,m,n=28,rot=(pi/2,0,0))
for j in range(12):
 a=j*pi/6
 rod((.123*sin(a),-.15,.123*cos(a)),(.321*sin(a),-.15,.321*cos(a)),.052,gold,.035)
 ball(.424*sin(a),-.085,.424*cos(a),.022,.018,.022,lit,n=1)
jewel(0,-.169,0,.119)
done()
for kind in ['spear','blade','club','staff','trident','bolt','harpe','torch','bow','lyre','grain','rose','serpent','spindle','thread','caduceus','axe']:
 piece(kind)
 if kind=='spear':
  rod((0,0,-1.231),(0,0,1.17),.029,leather,n=9)
  tube((0,0,1.14),.069,.14,gold)
  rod((0,0,1.27),(0,0,1.769),.127,silver,.012,4)
  rod((0,0,1.151),(0,0,1.27),.037,iron,3.4,4)
 if kind in ['staff','trident','torch','grain','rose','serpent','caduceus','axe']:
  rod((0,0,-1.25 if kind in ['staff','trident'] else -.59),(0,0,1.16),.034,leather,n=10)
  for h in [-.54,.83,1.01,1.12]:tube((0,0,h),.072,.074,gold)
  if kind=='trident':
   for s in [-1,0,1]:
    rod((0,0,.944),(.23*s,0,1.122),.056,gold)
    rod((.23*s,0,1.102),(.23*s,0,1.437),.044,gold)
    rod((.23*s,0,1.42),(.23*s,0,1.7-.088*abs(s)),.087,lit,.021)
  if kind=='grain':
   for s in [-1,1]:
    for j in range(5):leaf(.111*s,0,1.084+.111*j,.731*s,lit if j%2 else gold)
  if kind=='rose':
   flower(0,0,1.264,.196,red)
   for s in [-1,1]:leaf(s*.108,0,.968,s*.84,green)
  if kind=='staff':
   jewel(0,0,1.288,.196)
   rod((0,0,1.43),(0,0,1.763),.104,gold,.025)
  if kind=='torch':
   tube((0,0,1.12),.102,.201,gold,.18)
   for i in [-1,0,1]:
    rod((.109*i,0,1.21),(.177*i-.055,0,1.68-.127*abs(i)),.12,red if i else lit,.033)
  if kind=='axe':
   for s in [-1,1]:ball(s*.269,0,1.12,.253,.056,.272,iron)
  if kind in ['serpent','caduceus']:
   for s in [-1,1]:
    chain([(.121*s*cos(i*.495),.085*s*sin(i*.495),.37+i*.058) for i in range(16)],.034,gold)
    leaf(s*.135,0,1.168,s*1.163,ivory,1.4)
 if kind in ['blade','harpe']:
  rod((0,0,-.265),(0,0,.324),.057,boot)
  rod((-.248,0,.159),(.248,0,.159),.054,gold)
  if kind=='blade':
   rod((0,0,.209),(0,0,.861),.113,silver,.78,4)
   rod((0,0,.859),(0,0,1.138),.088,ivory,.01,4)
  else:
   for i in range(14):
    a=i*pi/12;b=a+pi/12
    rod((.32*cos(a)-.32,0,.48+.32*sin(a)),(.32*cos(b)-.32,0,.48+.32*sin(b)),.09-.0057*i,ivory,.85)
   rod((0,0,.211),(0,0,.52),.061,bronze)
 if kind=='club':
  tube((0,0,.437),.067,1.32,leather,.215)
  ball(0,0,1.027,.217,.227,.264,strap)
  for j in [.633,1.01]:band(j,.175 if j<1 else .21,.175 if j<1 else .21,.036,bronze)
 if kind=='bolt':
  chain([(-.22,0,-.49),(.084,0,-.091),(-.1,0,-.04),(.151,0,.472),(-.063,0,.501),(.25,0,1.28)],.083,gold)
  chain([(-.22,-.061,-.49),(.084,-.061,-.091),(-.1,-.061,-.04),(.151,-.061,.472),(-.063,-.061,.501),(.25,-.061,1.28)],.042,ivory)
 if kind=='bow':
  chain([(.36-.371*cos(i*pi/14),0,.758*sin(i*pi/14)) for i in range(-7,8)],.047,gold)
  rod((.36,0,-.756),(.36,0,.756),.014,ivory)
 if kind=='lyre':
  ball(0,0,.076,.299,.099,.17,gold)
  for s in [-1,1]:chain([(0,0,0),(.293*s,0,.217),(.218*s,0,.529),(.312*s,0,.688)],.053,gold)
  rod((-.285,0,.545),(.285,0,.545),.036,lit)
  for i in range(-2,3):rod((i*.074,0,.123),(i*.074,0,.55),.012,ivory)
 if kind in ['spindle','thread']:
  ball(0,0,.097,.205,.206,.221,red if kind=='thread' else ivory)
  for j in [-.092,-.035,.03,.075]:band(.099+j,.207,.205,.016,gold)
  if kind=='spindle':tube((0,0,.15),.033,.884,leather)
 done()
# Each line is a casting recipe. Members can share anatomical components, but not an outfit.
roles="""
smith warrior curly torchBand fork apron short axe - 321e1c b65b29 bb5a31 78372a ff941f
sisKing elder windswept crown trim tunic split - - 46343b ba9968 2c5368 981f2d eba963
sisDead warrior windswept - trim hide short - - 46343b ba9968 563848 88462b 74c6bd
death boy mane star - scale split blade - 18233f 6092b4 284260 161733 96e0eb
ares warrior helm war fork armor plate spear shield 311e22 9f5529 913326 471717 ff6c31
asopus elder wave coral sage thunder long staff - 285563 60babc 268c91 213e5a 91eeff
atalanta maiden braid runnerBand - hunter short bow - 732816 e77c2f 1c6f58 d9a72b f7e498
runner boy curly vine - tunic short - - 401c1a aa5245 e59b38 863144 c4f787
meleager warrior short vine trim scale plate spear - 3b2827 a56a35 554545 7c3826 f3ac4c
deiphobus boy helm war - armor plate blade shield 2d252b 8c6045 2a4c82 472d72 db9731
youngSailor boy curly - - hunter short spear - 4a2325 804434 067f89 ee922f 5be0d7
beggar elder curly - fork hide short staff - 564442 c1b1a2 705447 48392f 96988c
eurycleia matron bun veil - peplos long wool - 716859 e9d8c3 846083 473655 dab276
gaia matron wave roses - robe long rose - 184736 3d8050 fff0bc 18775b db3238
kron elder curly crown fork scale plate harpe - 322036 64373c 302340 8a1934 ff3c3c
sky elder windswept star sage robe long staff - 666aca e4eaff 363380 302144 79e2ff
mother matron bun veil - robe long - - 92472c c97034 41a7a9 b62b39 1aa393
zeus elder curly vine sage thunder long bolt - a19a90 fff9f4 fff5df 415099 39dcff
hippolyta girl underhelm war - armor split - shield 492332 cf6930 d3a553 145043 ffd97e
amazon girl braids tiara - scale short spear shield 491931 b46738 254962 8c2540 ffebae
amazonBlade maiden bun - - hunter split blade - 341833 a84b33 3a5f54 9e411d ffe987
amazonGuard matron underhelm guard - armor plate spear shield 563835 763522 7e2836 3c2849 ffb143
diomedesThrace warrior windswept crown fork scale plate blade shield 1d1c25 604353 703a20 432148 eb632e
abderus boy curly - - tunic short - - 692d1c b78743 f0d492 2e5680 f0deac
athena girl braids guard - aegis split spear shield 492b23 8d4826 f1e6c8 126361 25e3d6
ariadne maiden braids tiara - robe long thread - 8e3325 dd6230 fdd691 af233e ff524e
fire warrior curly - trim tunic short torch - 8b3021 e96623 c74d2a 502744 ffd978
grain matron braid wheat - robe long grain - a85116 ffb845 648336 cd6223 61c794
dead elder mane crown fork armor long staff - 231a38 504072 392256 562484 94f2fa
lion warrior helm lionhead trim bare short club - 693826 984c2d 8b3828 b12422 ffc939
sailor warrior curly cap fork tunic short bow - 4a2325 804434 067f89 ee922f 5be0d7
giant cyclops short - fork bare short club - 572827 883a20 52303a b34d1d ffd957
kore maiden braids roses - robe long rose - 57205c a53674 ef85a2 6e256f f3bf42
seaGod warrior windswept crown fork thunder split trident - 194564 24b1af 137a87 243474 72f9de
queen matron royal queen - peplos long staff - 3c1a31 782e32 743891 195c83 72ffdf
messenger boy short cap - tunic short caduceus - 9f4920 fbc040 77c6e4 9d1821 2adccb
singer boy curly vine - tunic short lyre - 5f2835 ac3c29 4269ae e77a32 fff5a6
stone girl snake - - scale long serpent - 245f49 5aaf64 06766d 512060 f9d61a
fast warrior golden war - armor plate blade shield c58224 ffd873 941f31 c92a25 1993e2
troyan warrior helm guard trim scale plate spear shield 381d26 733521 154581 1e92c8 f24b32
wife girl bun veil - robe long spindle - 4f292a 914339 f9dcae 753175 a84aa5
captain boy short tiara - armor plate blade - 692e1a b9511c 8c1827 f8b12b 068f89
witch girl mane tiara - robe long serpent - 271433 5e2582 82295c 291e54 35f7ba
wing boy short wing - armor plate harpe shield 392235 673533 55a791 195771 3cfeff
hunt girl bun - - hunter short bow - 603433 a55338 26794a 0e5345 cfffd0
sun boy golden vine - tunic short lyre - dc771d ffdd62 ffeeaf e9581a a2301e
love maiden golden roses - robe long - - c44642 f68f6e fff4e8 eb575c 85dcee
pandora maiden bun vine - robe long - - 532843 832c48 d76246 eeb547 4ab4c9
ghost girl braid veil - robe long - - 598fa7 94dade 95d5db 749bce b8f3ff
prince boy curly tiara - scale plate blade - 89361d d77130 eaddbe cf3e21 295bbb
sphinx girl braids ears - scale short - - 2b1e37 644256 ca8324 282544 fa4d61
old elder short crown sage robe long staff - c6a38e fbeecc 9c392b 693859 e55748
cureteWest boy helm guard trim scale plate blade shield 572d25 c67547 305e72 189793 e49332
cureteEast boy helm war - armor plate blade shield 442433 892830 f4e5ac 973a39 eed37c
hero boy helm war - armor plate blade - 583128 762434 5e517d b9372b f5bd49
bull bull helm - - bare short axe - 43242a 6f3928 4a2231 a72d38 fe4222
bone bone helm war - scale plate blade shield 3b2b38 682732 374b53 539868 f4574e
oedipus boy short - fork tunic long staff - 241d2d 5b3034 a14125 683976 ffc748
paris boy curly cap - tunic short bow - 50262b 993c1e f5e3bf b3243c 38d9bb
deucalion elder short - trim tunic short - - 79402c 926044 947044 306768 86d1df
telemachus boy braid - - tunic short blade - 49292c 703029 85b8c1 246483 9bfff9
andromache girl curly veil - robe long - - 773b1d a14b2c fce5aa 1b8090 db2938
andromeda girl wave - - robe long - - 4a2824 68342a 4aa6a2 ed9f3b c23228
iphigenia girl braid vine - robe long - - 873c1c ff9b31 fcf9cf 489daa 96244c
tiresias elder mane - sage robe long staff - 8e9abe cdcadf 5b5c92 29376c 92e9e7
herdsman elder short - trim hide short staff - 826154 a9775e 785632 5e733f cda25c
envoy boy braid - trim tunic short - - 8c5527 cb9355 e6c782 bc562e c82c2b
iolas boy short - - tunic short torch - 281e2a 673126 768825 ae3422 f57243
rower boy short - trim tunic short - - 231321 5e3121 d3d3ad 7a4032 df7824
pyrrha girl curly - - robe long - - 9e381b c34920 f5d690 ca502a 31a69c
briareus titan flame - fork bare short - - 68312e a14523 993021 4a2732 5fc8ca
cottus titan mane - trim bare short - - 353048 896454 312239 6a657e e03120
gyes titan curly - sage bare short - - 7d4b29 a26b32 744334 4d9b85 efad35
hestia matron bun veil - peplos long torch - 452826 8c5832 f4d699 9d3927 ffba34
aegeus elder curly crown sage robe long staff - 604540 c7a16f 52456d 93464c e27445
laertes elder short - sage hide short - - 999386 f0dcc6 b07645 5c643e b49c57
daedalus elder short - fork tunic short - - 76624b cfb69b efcc8e 73421a 2f8b91
icarus boy curly - - tunic short - - a3451c efa232 6bcbd6 f79e48 f9bc64
orestes boy windswept - trim tunic short - - 301e25 884525 5f7891 833026 f5cc8d
fury matron snake - - nightDress long torch - 241822 842235 3a1937 7c2627 b02d25
nyx girl royal star - robe long - - 251940 6d4589 342169 25214c a4deff
pythia matron braid vine - peplos long - - 53343a e8daba f5ae47 843c35 eee3bb
antigone maiden curly veil - robe long - - 231929 523767 c98b6a 261e40 9e5e4d
oxylus warrior short cap trim hide short staff - 3e2821 845336 dabc62 4a302a 5b8763
hypermnestra maiden wave tiara - chiton split - - 482133 1c7d91 f3be62 faeebd 206867
creusa matron royal vine - peplos long - - 301624 943341 edb823 ffdda4 27435a
polyidus elder windswept - sage musician long staff - b3a295 285468 f6bd62 0a2b47 b43833
nauplius elder mane pilos fork seafarer short torch - 766154 1c5c78 d79a39 902c25 f6af53
phigalian boy braid - - tunic short - - 342125 a7c05d eed899 547647 8f4933
initiate maiden bun star - nightDress long torch - 25304a 3e4782 dba753 192346 7ae5eb
atlasTitan titan windswept - sage bare short - - 677388 e3dccd 213253 375681 65dccf
"""
# Equipment is parented to the hand. F-curves store a one-second run in the .blend.
exec(Path(__file__).with_name('attributes.py').read_text())
exec(Path(__file__).with_name("motion.py").read_text())
data={};clips={};pigments={}
def pigment(col):
 if col not in pigments:
  m=bpy.data.materials.new('Enamel '+col);m.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  m.roughness=.43; m.metallic=.4 if col in P[10:13] else .025
  pigments[col]=m
 return pigments[col]
for mesh in library.values():
 for code in P:mesh.materials.append(pigment(code))
def create(name,parent,at,meshes):
 global bones
 ob=bpy.data.objects.new(name,None);ob.empty_display_size=.08;col.objects.link(ob);ob.parent=bones.get(parent)
 ob.location=at;bones[name]=ob
 if name=='head':
  broad={'zeus':1.101,'lion':1.132,'gaia':1.079,'dead':.898,'stone':.934,'old':.939,'queen':.959,'wife':1.068,'troyan':1.059,'sailor':1.091,'kron':.964}.get(key,1)
  ob.scale=(headSize*broad,headSize,headSize*(1.043 if key in ['dead','queen','old','kron','sky'] else .969 if key in ['sailor','fast','gaia'] else 1))
 if name.startswith('tool') and fem:ob.scale=(1.129,1.129,1)
 if name.startswith('hip') and len(name)>3 and skirt in ['long','split']:ob.scale=(.79,.78,1)
 if name.startswith('arm') and fem:ob.scale=(.832,.832,.991)
 for asset in meshes:
  if asset=='-':continue
  part=bpy.data.objects.new(asset,library[asset]);col.objects.link(part);part.parent=ob
  for j,c in enumerate(colors):
   part.material_slots[j].link='OBJECT';part.material_slots[j].material=pigment(c)
 nodes.append([name,parent,*at,[v for v in meshes if v!='-'],[round(v,4) for v in ob.scale]])
S.frame_start=1;S.frame_end=24
for ix,role in enumerate(roles.strip().splitlines()):
 key,face,locks,crown,beard,outfit,skirt,tool,shield,*palette=role.split()
 fem=face in ['girl','matron','maiden']
 skin0={'bull':'824432','bone':'f4e2b3','ghost':'afeeed','stone':'9ac17c','nyx':'9573bf','andromeda':'af603c','giant':'b45b37','briareus':'d66e3d','gyes':'a15735','cottus':'b87962','tiresias':'b2abc7'}.get(key,'e9ac86' if fem else 'cd855e')
 skin0={'death':'7797ad','smith':'b96938','eurycleia':'bd825c','atalanta':'cf8558','youngSailor':'ad6844','athena':'e3a783','zeus':'c48665','kron':'a5634b','seaGod':'bc7958','dead':'a78178','fast':'dfa37a','troyan':'b66e4c','lion':'ab6544','love':'f4be9d','wife':'d49977','gaia':'c48a5b','old':'b58c77','sailor':'ad6844','kore':'f5c3aa','witch':'b77750','queen':'deb08a'}.get(key,skin0)
 colors=[skin0,'ae4d4a' if fem else '914739',*palette]
 outfit={'gaia':'verdure','nyx':'nightDress','love':'chiton','kore':'chiton','witch':'nightDress','wife':'peplos','sailor':'seafarer','singer':'musician','sky':'musician','pandora':'peplos','ariadne':'chiton','ghost':'chiton','andromeda':'verdure','stone':'nightDress'}.get(key,outfit)
 if key in ['sailor','paris','messenger','athena','fast']:locks='helm'
 if key=='sailor': crown='pilos'
 if key=='paris': crown='phrygian'
 if key=='hunt': crown='moon'
 if key=='athena':shield='owl';locks='underhelm'
 if key=='fast':shield='cosmos';locks='underhelm'
 if key=='troyan':shield='horseShield'
 if key=='wing':shield='mirror'
 if key=='love':tool='apple'
 if key=='gaia':tool='branch'
 if key=='grain':tool='sheaf'
 if key=='mother':tool='-'
 if key=='dead':tool='bident'
 if key=='zeus':crown='oak'
 if key=='seaGod':crown='coral'
 if key=='nyx':crown='night'
 if key=='singer':crown='-'
 if key=='stone':tool='-'
 if key=='kore':tool='fruit'
 if key=='witch':tool='vial'
 headSize=.608 if face in ['bull','cyclops','titan'] else .465 if fem else .458
 bones={};nodes=[]
 col=bpy.data.collections.new(key);S.collection.children.link(col)
 create('root',None,(0,0,0),[])
 create('hip','root',(0,0,1.446),[skirt])
 create('torso','hip',(0,0,0),[outfit,'sunClasp' if key in ['messenger','pythia','antigone','creusa','initiate','gaia','queen'] else '-'])
 if face not in ['bull','cyclops','titan'] and key not in ['smith','atalanta','runner','sisDead','youngSailor','beggar','daedalus','icarus','seaGod','lion','rower','herdsman','singer','fire','love','pandora','ariadne','kore','andromeda','zeus','grain']:
  create('cape','torso',(0,0,.79),['travelCloak' if key=='messenger' else 'pall' if key=='death' else 'stars' if key in ['nyx','sky'] else 'cape'])
 if key in ['hunt','paris','atalanta']:create('quiver','torso',(.148,.203,.663),['quiver'])
 create('head','torso',(0,-.014,1.038),[face,'locks'+locks,crown,beard,{'gaia':'orchard','nyx':'midnight','pythia':'oracle','antigone':'grief','creusa':'laurel','initiate':'midnight','seaGod':'tide','hypermnestra':'sunset','zeus':'storm','phigalian':'orchard','oxylus':'laurel'}.get(key,'-')])
 eye='mono' if face=='cyclops' else 'regal' if key in ['queen','athena','witch','hunt','stone'] else 'soft' if fem else 'sage' if face=='elder' else 'grim' if face in ['warrior','bull','titan'] else 'youth'
 create('eyes','head',(0,0,.511),['eyes'+eye])
 create('brow','head',(0,0,.511),['brow'+eye])
 if face not in ['bull','bone']:create('mouth','head',(0,-.479,.164),['lips'])
 if key in ['daedalus','icarus']:
  for side,s in [('L',-1),('R',1)]:
   create('spar'+side,'torso',(s*.274,.167,.707),['spar'+side])
   create('pinion'+side,'spar'+side,(s*.81,.081,.11),['pinion'+side])
 if key=='sphinx':
  for side,s in [('L',-1),('R',1)]:create("wing"+side,"torso",(s*.35,.18,.53),["wing"+side])
 for s,side in [(-1,'L'),(1,'R')]:
  create('hip'+side,'hip',(s*.158,0,0),['-' if skirt in ['split','long'] else 'thigh'])
  create('knee'+side,'hip'+side,(0,0,-.666),['boot' if outfit in ['armor','scale','aegis'] else 'sandal','talaria'+side if key=='messenger' else '-'])
  create('arm'+side,'torso',(s*(.372 if fem else .423),0,.769),['upper'])
  create('elbow'+side,'arm'+side,(0,0,-.447),['fore','grip' if (tool if s>0 else shield)!='-' else 'hand','bracer' if outfit in ['armor','scale','aegis','hunter'] else '-'])
  create('tool'+side,'elbow'+side,(0,-.021,-.50),[tool if s>0 else shield])
 if face=='titan' and key!='atlasTitan':
  for s,side in [(-1,'L'),(1,'R')]:
   for j in range(2):
    create('fist'+side+str(j),'torso',(s*(.41+j*.077),.066,.5-.16*j),['fore'])
 data[key]=dict(nodes=nodes,palette=colors,item=tool,shield=shield!='-',size=1.21 if face in ['titan','bull','cyclops'] else {'smith':1.24,'sisDead':1.12,'ares':1.21,'atalanta':.91,'runner':.93,'lion':1.19,'zeus':1.153,'seaGod':1.129,'dead':1.02,'old':.957,'singer':.947,'prince':.971,'troyan':1.084,'fast':1.093,'giant':1.29,'gaia':.99,'athena':.982,'hunt':.904}.get(key,.942 if fem else 1))
 bones['root'].location=((ix%8-3.5)*4.25,(ix//8-3)*4.83,0)
 for frame in range(1,26,3):
  a=2*pi*(frame-1)/24
  rot={'torso':(.139,.039*cos(a),.131*sin(a)),'head':(-.082,.038*sin(a),-.13*sin(a)),'hip':(0,0,-.065*sin(a)),'cape':(.211+.101*cos(2*a),0,0)}
  bones['hip'].location.z=1.446+.084*abs(cos(a))
  bones['hip'].keyframe_insert('location',frame=frame)
  for s,side in [(-1,'L'),(1,'R')]:
   d=s*sin(a)
   rot['hip'+side]=(-.714*d-.166,-s*.038,0)
   rot['knee'+side]=(.235+.893*max(0,-s*cos(a)),0,0)
   rot['arm'+side]=(.478*d-.084,-s*.177,0)
   rot['elbow'+side]=(-.73+.233*d,0,0)
   rot['tool'+side]=(.726,-s*.185,0)
   for j in range(2):rot['fist'+side+str(j)]=(-.53,-s*(1.31-j*.57+.18*d),0)
  for name,angles in rot.items():
   if name in bones:
    bones[name].rotation_euler=angles
    bones[name].keyframe_insert("rotation_euler",frame=frame)
    if face=='titan':clips.setdefault(name,[])
    if ix==0 or key=='briareus' and name.startswith('fist'):clips.setdefault(name,[]).append([round(x,4) for x in angles])
 if key in ['messenger','pythia','gaia','zeus','antigone']:
  for i,(name,track) in enumerate(actions.items()):
   for j in range(17):
    for joint in ('hip','torso','head','armL','armR','elbowL','elbowR','cape','hipL','hipR','kneeL','kneeR'):
     if joint not in bones:continue
     bones[joint].rotation_euler=track[joint][j] if joint in track else (0,0,0)
     bones[joint].keyframe_insert('rotation_euler',frame=30+36*i+2*j)
for i,name in enumerate(actions):S.timeline_markers.new(name,frame=30+36*i)
S.frame_set(1)
meshDB={}
for name,me in library.items():
 meshDB[name]=[[round(v,4) for point in me.vertices for v in (point.co.x,point.co.z,-point.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'cast.js').write_text('const studio='+json.dumps(dict(parts=meshDB,roles=data,colors=P,run=clips,actions=actions),separators=(',',':'))+';')
bpy.ops.object.light_add(type='SUN',location=(6,-8,12),rotation=(.62,-.45,-.38))
bpy.context.object.data.energy=2.4
bpy.ops.object.camera_add(location=(7,-36,18))
cam=S.camera=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.4))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=42
S.world=bpy.data.worlds.new('Stage');S.world.color=(.26,.18,.31)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Герои.blend'),compress=True)
print(len(data),len(library))
