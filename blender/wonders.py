"""Small reusable sculptures for the first ages of Hellas. Run with Blender 4.5."""
from pathlib import Path
exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])
random.seed(7501)
tau = pi * 2


def poly(points, material):
    bm.faces.new(points).material_index = material


def band(fn, n, tones, closed=False):
    """Loft a series of profiles and join their corresponding edges."""
    profiles = [[bm.verts.new(p) for p in fn(i/n)] for i in range(n + int(not closed))]
    for j in range(n):
        a,b = profiles[j],profiles[(j+1)%len(profiles)]
        for k in range(len(a)):
            poly([a[k-1],b[k-1],b[k],a[k]],tones[k%len(tones)])
    if not closed:
        for profile in (profiles[0],profiles[-1]):
            poly(profile,tones[0])


def ring(R,d,m,z=0,n=36,vertical=False):
    def row(u):
        result=[]
        for j in range(5):
            a,b=u*tau,j*tau/5
            x,y,h=(R+d*cos(b))*cos(a),(R+d*cos(b))*sin(a),z+d*sin(b)
            result.append((x,h,y) if vertical else (x,y,h))
        return result
    band(row,n,[m],True)


# A segmented hammered brass rim. Slender stars stand out in silhouette against the dark.
start("chaosRim")
def arc(u):
    a=(u-.5)*(tau/12-.047)
    return [(rr*cos(a),rr*sin(a),h) for rr,h in [
        (8.67,-.06),(8.67,.07),(8.77,.13),(9.13,.13),
        (9.23,.07),(9.23,-.08)]]
band(arc,10,[3,25,5,4,6,25])
for i in range(-3,4):
    ang=i*.063
    x,y=8.95*cos(ang),8.95*sin(ang)
    if i:
        cube((x,y,.15),(.17,.17,.059),27 if abs(i)==2 else 5,(0,0,pi/4+ang))
    else:
        for j in range(4):
            a=j*pi/2
            gem((x+.32*cos(a),y+.32*sin(a),.22),(.49,.17,.094),5,(0,0,a))
        gem((x,y,.315),(.29,.29,.28),27,(0,0,.6))
end()


# Separate suspension hoops face the paths leading to Night and Erebus.
start("nyxHalo")
ring(1.82,.046,5,vertical=True,n=60)
ring(1.73,.026,27,vertical=True,n=60)
for j in range(16):
    a=j*pi/8
    x,y=cos(a),sin(a)
    if j%2==0:
        gem((1.84*x,0,1.84*y),(.35 if j%4==0 else .23,.12,.12),5,(0,-a,0))
        gem((1.84*x,-.09,1.84*y),(.11,.074,.094),27)
    else:
        gem((1.82*x,0,1.82*y),(.084,.084,.084),13)
end()

start("nyxCrescent")
def moon(u):
    a=pi+(u-.5)*pi*1.58
    width=.62*sin(pi*u)**1.25+.011
    return [((1.545-width*s)*cos(a),v*width,(1.545-width*s)*sin(a))
            for s,v in [(0,0),(.41,-.42),(1,0),(.4,.25)]]
band(moon,34,[6,13,5,6])
for j in range(6):
    a=pi+j*.238-.53
    gem((1.32*cos(a),-.238,1.32*sin(a)),(.053,.05,.072),26)
end()

start("darkCorona")
for i in range(32):
    a=i*tau/32
    d=1.82 if i%4 else 2.23
    k=1.25 if i%2 else 1.32
    gem((k*cos(a),0,k*sin(a)),(d-k,.117,.175),26 if i%2 else 5,(0,-a,0))
ring(1.23,.066,27,n=60,vertical=True)
ring(1.11,.035,5,n=60,vertical=True)
end()

start("morningStar")
for i in range(8):
    a=i*tau/8
    size=1 if not i%2 else .56
    gem((.43*size*cos(a),0,.43*size*sin(a)),(.65*size,.11,.125),13 if i%2 else 5,(0,-a,0))
gem((0,0,0),(.29,.19,.29),27)
end()

# Thin leaf blades with a contrasting rib on either side.
def leaf(x,y,z,a,l,w,h,m):
    def point(d,s=0,t=0):
        return bm.verts.new((x+l*d*cos(a)-s*w*sin(a),y+l*d*sin(a)+s*w*cos(a),z+d*h+t))
    root=point(0);tip=point(1);rib=point(.45,0,.22*w)
    for i in (-1,1):
        side=point(.44,i,-.24*w)
        poly([root,rib,side],m);poly([side,rib,tip],m)
def blossom(x,y,z,radius,m):
    for j in range(6):
        a=j*pi/3
        gem((x+.54*radius*cos(a),y+.54*radius*sin(a),z+.11*radius),(.56*radius,.4*radius,.22*radius),m,(0,-.36,a))
    gem((x,y,z+.22*radius),(.4*radius,.4*radius,.38*radius),5)
for kind in range(3):
    start(["cosmicIris","earthAnemone","ashenFlower"][kind])
    for k in range(16):
        a=k*2.4
        leaf(0,0,.02,a,r(.34,.79),r(.07,.127),r(.14,.65),[15,16,17,18][k%4] if kind==1 else [24,23,16,27][k%4])
    for i in range(3):
        a=i*2.4;h=.26+i*.11
        x,y=.28*cos(a),.28*sin(a)
        rod((0,0,0),(x,y,h),.023,15,.7,5)
        blossom(x,y,h,.2+i*.03,[[26,13,27],[20,21,19],[0,13,13]][kind][i])
    end()

# A gnarled flowering bow. Two facing boughs form an arch.
for night in [False,True]:
    start("nightBough" if night else "earthBough")
    def branch(u):
        x=1.86*(1-cos(u*pi/2))-.23*sin(u*pi*2)
        h=-.2+3.9*sin(u*pi/2)
        r0=.32*(1-u)+.052
        return [(x+r0*cos(i*tau/7+u*3),.27*sin(u*pi*2)+r0*sin(i*tau/7+u*3),h-r0*cos(i*tau/7+u*3)*u) for i in range(7)]
    band(branch,17,[24,3,4,23,3,25,24] if night else [10,11,28,11,10,12,10])
    for j in range(5):
        a=j*tau/5
        rod((0,0,.37),(1.01*cos(a),.63*sin(a),-.17),.19,24 if night else 10,.19)
    last=(-.15,0,.14)
    for i in range(21):
        u=i/21*.85+.08
        x,y,z=branch(u)[i%7]
        rod(last,(x,y,z),.036,5 if night else 15,.95,5)
        last=x,y,z
        if i%2==0:
            for j in range(8):
                a=2.4*j
                leaf(x,y,z,a,r(.26,.52),.105,r(0,.38),([24,16,26,27] if night else [14,15,16,17])[j%4])
            blossom(x,y-.09,z+.27,.253,[27,26,13][i%3] if night else [19,13,20][i%3])
    for i in (0,1,2):
        x=.8+i*.41
        z=3.37-abs(x-1.75)*.35
        length=.57+i*.15
        rod((x,0,z),(x,0,z-length),.017,5,1,5)
        gem((x,0,z-length),(.105,.105,.245),27 if night else 5)
    end()

start("pontStone")
for j in range(7):
    a=j*2.4
    h=r(.37,.92)
    x,y=.74*cos(a),.55*sin(a)
    gem((x,y,.02),(.71,.47,h),[23,2,3][j%3],(.09,.16,a))
    for k in range(5):
        leaf(.6*x,.6*y,.61*h,k*1.32,.36,.09,.26,15+k%3)
end()

# Raised ground is built of stratified volcanic ridges with limestone caps.
start("firstSummit")
for j in range(6):
    angle=j*tau/5
    x,y=(1.3*cos(angle),1.2*sin(angle)) if j<5 else (0,0)
    height=r(1.8,3.1) if j<5 else 4.12
    def peak(u):
        a=tau*u
        a0=1+.17*sin(3*a+j)
        return [(x+rr*cos(a)*a0+.16*h,y+rr*sin(a)*a0,h*height+.1*cos(4*a)) for rr,h in [
            (1.21,-.13),(1.03,.13),(.92,.24),(.78,.47),(.65,.56),(.54,.76),(.31,.86),(.06,1),(0.0,1),(0.0,-.13)]]
    band(peak,12,[3,14,15,23,24,22,1,0,13,3],True)
end()

# Bronze shackles are made from interlocked individual links.
start("tartarLink")
for j in range(2):
    def loop(u):
        a=u*tau
        path=[]
        for k in range(5):
            v=tau*k/5
            x=(.414+.078*cos(v))*cos(a)+.594*j
            y=(.245+.078*cos(v))*sin(a)
            z=.078*sin(v)
            path.append((x,z,y) if j else (x,y,z))
        return path
    band(loop,15,[22,23,24,6,23],True)
end()

start("tartarSeal")
for h,rad,mat in [(0,.84,4),(.19,.73,24),(.32,.65,6),(.38,.62,4),(.83,.53,5),(.92,.48,23),(1.1,.44,6)]:
    tube((0,0,h),rad,.2,mat,n=8)
for i in range(8):
    a=i*tau/8
    gem((.53*cos(a),.53*sin(a),.59),(.15,.12,.35),22,(0,0,a))
gem((0,0,1.31),(.44,.44,.59),8)
end()

# Repeated wings on the approaches to the high court and the lower hall.
for dark in [False,True]:
    start("crackedStele" if dark else "eagleStele")
    marble,gild,gemstone=(24,6,27) if dark else (13,5,16)
    for i in range(3):
        cube((0,0,.125+i*.21),(2.74-.31*i,1.84-.22*i,.25),marble if i!=1 else gild)
    for x in [-.61,.61]:
        if not dark:
            col(x,0,.64,2.8)
        else:
            tube((x,0,2),.38,2.8,24,.285)
            for z0 in [.73,.91,2.98,3.2,3.37]:
                tube((x,0,z0),.44,.127,6 if z0 in [.91,2.98] else 23,n=14)
            for j in range(5):
                a=.4+j*.62
                rod((x+.33*cos(a),-.33*sin(a),.97),(x+.275*cos(a),-.275*sin(a),2.92),.024,27,.81,5)
    for i in range(3):
        cube((0,0,3.54+i*.16),(2.53+.23*i,1.29+.2*i,.17),marble if i!=1 else gild)
    for s in (-1,1):
        for j in range(6):
            z=4.27+.192*j
            x=s*(.8+.129*j)
            gem((x,0,z),(.87+.11*j,.196,.192),gild if j%2 else marble,(0,-s*(.17+.049*j),0))
    for i,m in enumerate([gild,4,gild,gemstone]):
        tube((0,-.25-i*.11,4.52),.74-.15*i,.15,m,n=24,rot=(pi/2,0,0))
    for i in range(12):
        a=i*pi/6
        gem((.65*cos(a),-.38,4.52+.65*sin(a)),(.08,.06,.084),gemstone)
    end()


# Reeds and ears of barley, paired with stubble at the time of the famine.
def spikelet(x,y,z,a,s,l,mat):
    def stem(ax,side,height):
        return bm.verts.new((x+ax*cos(a)-side*sin(a),y+side*cos(a)+ax*sin(a),z+height))
    v=[stem(0,0,0),stem(.5*s,.4*s,l*.63),stem(.5*s,-.4*s,l*.63),stem(.96*s,0,l*.43),stem(s*.81,0,l)]
    poly([v[i] for i in (0,1,3,2)],mat)
    for i in [1,2]:
        poly([v[i],v[3],v[4]],mat)

for dry in (False,True):
    start("winterStems" if dry else "eleusisBarley")
    for j in range(6):
        a=j*2.4
        x,y=.27*cos(a),.27*sin(a)
        h=r(.64,1.06)
        endP=(1.56*x,1.56*y,h if not dry else h*.42)
        rod((x,y,0),endP,.019,1 if dry else 12,.64,4)
        for k in [0,1,2]:
            leaf(x,y,.04+.14*k,a+k*1.68,.22,.038,.47 if not dry else .09,11 if dry else 17)
        if not dry:
            for k in range(9):
                spikelet(*endP[:2],h-.036+k*.029,a+2.4*k,.102,.144,5 if k%2 else 21)
    end()

# One sculpture of broken strata. The exposed seam on the crust glows.
start("abyssBasalt")
for i in range(5):
    x,y=i*.58,.28*sin(2*i)
    h=r(.38,1.34)
    for z0,rad,mat in [(0,.55,4),(.41,.565,24),(.64,.55,8),(.7,.52,3)]:
        depth={4:.5,24:.24,8:.063,3:.3}[mat]
        tube((x,y,(z0+.5*depth)*h-.16),rad,h*depth,mat,rad*.93,6)
end()

# Single chamber of a nautilus shell accompanies the rising of Pontos.
start("ammonite")
def shell(u):
    a=-u*tau*1.92
    d=.15+1.07*u*u
    size=(.085+u*u*.56)*(1+.059*cos(146*u))
    return [((d+size*cos(b*tau/13))*cos(a),(d+size*cos(b*tau/13))*sin(a),.16+size*.71*sin(b*tau/13)) for b in range(13)]
band(shell,76,[2,5,1,0,13,0,21,13,0,1,2,22,1])
end()

bpy.context.view_layer.update()
lib={}
for obj in S.objects:
    me=obj.data
    me.calc_loop_triangles()
    lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'wonderModels.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');\n')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Первые века.blend'),compress=True)
print("Models exported",len(lib))
