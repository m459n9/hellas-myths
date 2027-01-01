"""Hero props for the five opening films. Run with Python and bpy 4.5."""
from pathlib import Path
exec(Path(__file__).with_name('forge.py').read_text().split("for name,red in")[0])

def oval(x,y,z,a,b,h,m,rot=(0,0,0)):
    form(bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)["verts"],(x,y,z),(a,b,h),m,rot)

def eye(x,y,z,size):
    for k,(rad,m) in enumerate([(1,6),(.86,5),(.66,15),(.45,13),(.32,23),(.21,4)]):
        tube((x,y-k*.008,z),rad*size,.024,m,n=24,rot=(pi/2,0,0))
    gem((x-size*.12,y-.07,z+size*.12),(.031,.015,.031),13)

start('laurelOfSong')
rod((0,0,-.35),(0,0,1.25),.044,11,.3,10)
for i in range(18):
    side=(-1)**i
    z=.2+i*.052
    w=sin(.35+i*.135)
    endx=side*(.24+.14*w)
    endy=.11*cos(i*3.6)
    rod((0,0,z),(endx,endy,z+.31),.019,18,.24,6)
    gem((endx*.63,endy*.65,z+.19),(.093,.041,.25*w+.04),[15,17,18,16][i%4],(0,side*.72,0),2)
    if not i%3:gem((endx*.26,-.068,z+.12),(.043,.04,.05),5,sub=2)
end()

start('bronzeCoffer')
# A cedar box with a rosette, brass corners and ship eyes on the sides.
for i in range(7):
    cube((0,0,.098+i*.19),(3.2,1.73,.18),[10,11,10,7][i%4])
for side in [-1,1]:
    for y in [-.878,.878]:
        for x in [.54,1.51]:
            cube((x*side,y,.676),(.157,.073,1.345),6)
            for j in range(7):
                gem((x*side,y*1.05,.098+j*.19),(.04,.034,.042),5)
    for y in [-.74,.74]:cube((1.619*side,y,.67),(.066,.2,1.34),6)
    for j in range(4):
        gem((side*1.03,-.896,.674),(.085,.05,.38),[5,6][j%2],(0,j*pi/4,0))
    eye(side*1.03,-.93,.674,.176)
    for z in [.06,1.285]:cube((0,0,z),(3.3,1.86,.122),6)
    for z in [.14,1.204]:cube((0,0,z),(3.25,1.81,.034),5)
    for y in [-.9,.9]:
        for j in range(6):cube((.13*side+j*.27*side,y,1.09),(.097,.049,.097),5,(0,.785,0))
    for y in [-.89,.89]:cube((0,y,.685),(.87,.057,.58),31)
    for z in [.45,.93]:cube((0,-.93,z),(.82,.051,.046),5)
eye(0,-.946,.69,.19)
for i in range(10):
    a=(i+.5)*pi/10
    cube((0,.84*cos(a),1.32+.48*sin(a)),(3.21,.26,.115),[10,11][i%2],(a,0,0))
for side in [-1,1]:
    tube((1.566*side,0,1.313),.84,.055,10,n=26,rot=(0,pi/2,0))
    for x in [.54,1.5]:
        for i in range(16):
            a=i*pi/16;b=a+pi/16
            rod((side*x,.89*cos(a),1.32+.53*sin(a)),(side*x,.89*cos(b),1.32+.53*sin(b)),.072,6)
end()

start('fleeceCouch')
for i in range(18):
    x=r(-1.1,1.1)
    gem((x,r(-.29,.29),r(.01,.075)),(.46,.33,.13),[0,1,13][i%3],sub=2)
end()
start('feastSlab')
cube((0,0,1.33),(6.3,1.92,.2),0)
for w,z,h,m in [(6.36,1.24,.05,5),(6.3,1.135,.15,9),(6.32,1.046,.053,6)]:
    cube((0,0,z),(w,1.94,h),m)
for i in range(45):
    cube((-3.08+i*.14,-.976,1.137),(.078,.027,.078),5,(0,.785,0))
for x in [-2.78,-1.0,1.0,2.78]:
    for y in [-.67,.67]:
        for z,rad,h,m in [(.13,.21,.26,11),(.64,.14,.77,10),(.26,.21,.08,6),(.94,.22,.18,6)]:
            tube((x,y,z),rad,h,m)
for x in [-1.7,1.7]:
    cube((x,0,1.44),(.98,1.99,.018),31)
    cube((x,-.986,.938),(.98,.033,1.02),31)
    for u in [-.443,-.383,.383,.443]:
        cube((x+u,0,1.46),(.026,2,.015),5)
        cube((x+u,-1,.933),(.026,.023,1.025),5)
    for i in range(13):
        rod((x-.47+i*.078,-.991,.44),(x-.47+i*.078,-.991,.32),.018,5)
    eye(x,-1.02,.94,.257)
end()

start('goldenKylix')
for z,a,h,m,b in [(.03,.25,.052,6,.22),(.09,.19,.065,5,.06),(.18,.06,.16,6,.05),(.307,.11,.133,6,.42),(.406,.42,.104,5,.45)]:
    tube((0,0,z),a,h,m,b,n=22)
tube((0,0,.463),.398,.009,31,n=22)
for sign in [-1,1]:
    rod((sign*.343,0,.34),(sign*.61,0,.419),.033,5)
    rod((sign*.61,0,.419),(sign*.45,0,.46),.033,5)
end()

start('discordFruit')
# Dimpled apple, hammered spirals and a single green leaf.
rings=[]
for i in range(19):
    a=pi*(i+.01)/18.02
    row=[]
    for j in range(36):
        t=j*pi/18
        d=sin(a)*(.38+.036*cos(a))*(1+.035*cos(5*t))
        row.append(bm.verts.new((cos(t)*d,sin(t)*d,.348*cos(a)-.068*cos(a)**15)))
    if rings:
        for j in range(36):
            bm.faces.new((rings[-1][j-1],rings[-1][j],row[j],row[j-1])).material_index=5 if i<14 else 6
    rings.append(row)
rod((0,0,.26),(.093,0,.54),.038,10,.7)
gem((-.086,0,.472),(.205,.07,.048),17,(0,.41,0),2)
for i in range(24):
    a=i*pi/12
    gem((.381*sin(a),-.381*cos(a),0),(.038,.022,.041),6,(0,.77,a))
end()

start('votiveFire')
for i in range(8):
    a=i*pi/4
    rod((-.52*sin(a),-.52*cos(a),.069+i*.031),(.59*sin(a),.59*cos(a),.16+i*.031),.077,10)
for i in range(20):
    a=i*.314
    gem((.611*sin(a),.611*cos(a),.073),(.153,.128,.092),[2,3,1][i%3],(0,0,-a))
end()

start('sailShuttle')
gem((0,0,0),(.49,.091,.097),6,sub=2)
for i in range(13):tube((-.19+i*.031,0,0),.105,.022,9 if i%4 else 5,n=10,rot=(0,pi/2,0))
end()

start('fisherNet')
for i in range(15):
    for j in range(9):
        x=i*.21-1.47
        z=-j*.224
        def q(x,z):
            return (x*(1+.11*z),.327*cos(x*2)+.11*sin(z*6),z+.31*(x*x-1))
        for dx in [-.105,.105]:rod(q(x,z),q(x+dx,z-.112),.012,12,n=4);rod(q(x+dx,z-.112),q(x,z-.224),.012,12,n=4)
    gem(q(x,0),(.067,.077,.057),11)
end()

start("meconeCuts")
for j in range(4):
    ang=j*1.43
    oval(0,0,.061*j,.304,.17,.068,9,(0,0,ang))
    oval(.018,-.009,.061*j+.028,.269,.14,.054,8,(0,0,ang))
    gem((.084*cos(ang),.084*sin(ang),.061*j+.076),(.093,.045,.016),21,(0,0,ang),2)
end()
start("meconeBones")
for j in range(4):
    x,y,z=.25*cos(j*1.4),.25*sin(j*1.4),j*.056
    rod((x,y,z),(-x,-y,z+.032),.041,0,.81,10)
    for d in [-.029,.029]:
        gem((x+d,y,z),(.064,.068,.055),13,sub=2)
        gem((-x+d,-y,z+.029),(.059,.061,.061),1,sub=2)
end()

bpy.context.view_layer.update()
lib={}
for obj in S.objects:
    me=obj.data
    me.calc_loop_triangles()
    lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'prologueModels.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');\n')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Песни муз.blend'),compress=True)
print('Cast',list(lib))
