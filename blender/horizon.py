"""Sculpt additional environmental props, reusing the palette of the core library."""
from pathlib import Path
exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])
# Eroded upper rim, crystalline underside and metal seams.
start("cosmosShard")
verts=[]
for i in range(7):
 a=i*2*pi/7
 x,y=cos(a),sin(a)
 k=r(.84,1.07)
 row=[]
 for z,s in ((.19,.84),(.05,1),(-.44,.83),(-.535,.788),(-.8,.704),(-1.9,.148)):
  row.append(bm.verts.new((k*x*s+z*.12,k*y*s,z+r(-.025,.025))))
 verts.append(row)
for i,b in enumerate(verts):
 a=verts[i-1]
 for j,m in enumerate([25,3,5,25,4]):
  for tri in [(b[j],a[j],b[j+1]),(b[j+1],a[j],a[j+1])]:
   bm.faces.new(tri).material_index=m if j==2 else random.choice([m,m,m,3,25 if j<3 else 4])
for j in [0,5]:
 bm.faces.new([v[j] for v in verts]).material_index=3
for i in range(3):
 a=i*2.1
 gem((.45*cos(a),.45*sin(a),.34),(.15,.14,.46 if i else .83),[26,27,22][i],(.3*sin(a),.3*cos(a),a))
end()
# Old tree with rugged twisted boughs, shoots and subtle light over the crown.
for kind,tones in (('WildOlive',(14,15,17,22)),('Blossom',(31,20,19,13)),('Juniper',(14,15,16,17))):
 start('grove'+kind)
 for i in range(6):
  a=pi*i/3
  rod((.08,.06,.55),(.91*cos(a),.73*sin(a),0),.23,10,.28)
 for i in range(4):
  a=pi*i*.5
  pts=[(.26*cos(a),.26*sin(a),-.1),(-.23+.19*cos(a+.6),.16*sin(a+.6),.76),(.11+.16*cos(a+1),.07+.15*sin(a+1),1.4),(.03+.12*cos(a+1.5),.12*sin(a+1.5),2.49)]
  for j in range(3):rod(pts[j],pts[j+1],.215-j*.045,10 if i%2 else 28,.85)
 for i in range(9):
  a=i*2.4+1
  d=1.4 if i<5 else .86 if i<8 else .07
  z=r(1.95,2.35) if i<5 else 2.93 if i<8 else 3.59
  p=(d*cos(a),d*sin(a),z)
  q=(.73*p[0],.73*p[1],z-.77)
  rod((.07,.05,1.13 if i<5 else 1.76),q,.173,28,.67)
  rod(q,p,.125,10,.63)
  s=.97 if i%2 else .83
  for k in range(3):
   gem((p[0]+k*.052,p[1],p[2]+k*.25),(s-.08*k,s-.06*k,.63-.037*k),tones[k],(.13,-.18,a+k*.2),2)
  for j in range(13):
   b=2.4*j
   d=r(.36,.81)
   gem((p[0]+d*cos(b),p[1]+d*sin(b),p[2]+1.07-.72*d*d),(.21,.078,.085),tones[3] if j%3==0 else tones[2],(.13,r(-.35,.35),b))
 end()
for name,base,accent in [('honey',21,13),('mauve',26,19),('anemone',8,19)]:
 start('grove'+name)
 for i in range(5):
  a=i*2.4
  gem((.17*cos(a),.17*sin(a),.17),(.38,.078,.086),15+i%3,(0,-.59,a))
 for i in range(3):
  a=i*2.4
  x,y,z=.19*cos(a),.19*sin(a),.39+i*.144
  rod((0,0,.013),(x,y,z),.03,15,.57,5)
  for j in range(5):
   b=2*pi*j/5
   gem((x+.1*cos(b),y+.1*sin(b),z+.04),(.135,.107,.052),base if i<2 else accent,(0,-.31,b))
  gem((x,y,z+.061),(.105,.105,.07),5)
 end()
start('groveSedge')
for i in range(16):
 a=i*2.4
 d=r(.3,.74)
 h=r(.18,.8)
 pts=[bm.verts.new((x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z)) for x,y,z in [(0,.08,-.02),(0,-.08,-.02),(.34*d,.092,h*.63),(.34*d,-.092,h*.63),(d,0,h)]]
 bm.faces.new([pts[j] for j in [0,1,3,2]]).material_index=14+i%2
 bm.faces.new([pts[j] for j in [2,3,4]]).material_index=15+i%3
end()
start('groveBasalt')
for j in range(5):
 d=r(.45,.94)
 a=j*2.4
 x,y=d*cos(a),d*sin(a)
 h=r(.45,.91)
 gem((x,y,0),(.82,.57,h),[2,3,2,23,3][j],(.12,.13,a),1)
 if j%2==0:gem((x,y,h*.54),(.61,.43,.32),15,(.03,.17,a),1)
end()
# Native reusable Blender objects, plus compact Y-up triangles for Three.js.
bpy.context.view_layer.update()
lib={}
for obj in S.objects:
 me=obj.data;me.calc_loop_triangles()
 lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'horizons.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Долина.blend'),compress=True)
