"""Children of Rhea, five embroidered blankets and a stone for the family scene."""
from pathlib import Path

exec(Path(__file__).with_name("forge.py").read_text().split("for name,red in")[0])


def orb(x, y, z, sx, sy, sz, colour, rot=(0, 0, 0)):
    form(bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)["verts"],
         (x,y,z), (sx,sy,sz), colour, rot)


def border(z, radius, material, tilt):
    layers=[]
    for i in range(28):
        a=2*pi*i/28
        layers.append([bm.verts.new((radius*cos(a),radius*.86*sin(a),z+.08*k+tilt*cos(a))) for k in [-1,1]])
    for i,row in enumerate(layers):
        prev=layers[i-1]
        bm.faces.new([*row,*reversed(prev)]).material_index=material


for i, (fabric, trim, hair) in enumerate([(9,8,10),(15,17,12),(25,26,28),(4,23,4),(14,16,23)]):
    start("swaddled"+str(i))
    # All figures use the same body proportions. The hair, blanket and brooch
    # repeat the visual vocabulary of the corresponding adult.
    orb(0,0,-.25,.45,.379,.753,fabric)
    for j in range(3):
        z=-.655+.255*j
        orb(0,0,z,.43+.011*j,.38+.013*j,.254,trim if j!=1 else fabric,(0,(-1)**j*.31,0))
    for s in [-1,1]:
        orb(s*.161,-.234,.041,.35,.202,.153,13,(0,s*-.62,0))
        orb(s*.16,-.297,-.04,.36,.178,.127,5,(0,-s*.56,0))
    orb(0,.035,.487,.557,.46,.595,fabric)
    orb(0,-.13,.479,.525,.395,.524,13)
    orb(0,-.26,.487,.445,.329,.454,29)
    for s in [-1,1]:
        x=.198*s
        # Short curved lashes and cheeks catch the light at close range.
        for a in [-1,1]:
            rod((x,-.571,.432),(x+.083*a,-.57-(.024 if s!=a else -.045),.459),.019,4,.79,6)
        orb(.253*s,-.527,.348,.08,.019,.041,19,(0,0,s*.44))
        orb(.39*s,-.32,.452,.094,.088,.091,29)
    orb(0,-.583,.38,.056,.053,.045,29)
    orb(0,-.555,.277,.059,.02,.026,11)
    for j in range(7):
        a=.245+j*.442
        orb(.337*cos(a),-.414-.058*sin(a),.508+.329*sin(a),.114,.075,.065+(.042 if j==i else 0),hair,(0,.22*cos(a),0))
    tube((0,-.449,-.325),.246,.048,5,n=24,rot=(pi/2,0,0))
    tube((0,-.475,-.325),.215,.044,4,n=24,rot=(pi/2,0,0))
    def stitch(u,v,x,y,m=5,r=.019):
        rod((u,-.525,v-.325),(x,-.525,y-.325),r,m,1,6)
    if i==0: # Hearth
        gem((0,-.525,-.349),(.125,.063,.144),8)
        gem((-.023,-.55,-.269),(.082,.05,.136),21,(0,.27,0))
        gem((0,-.596,-.384),(.064,.04,.089),5)
    elif i==1: # Ear of barley
        stitch(0,-.179,0,.144)
        for k in range(3):
            for s in [-1,1]:
                gem((s*.049,-.527,-.389+.073*k),(.033,.036,.077),5,(0,.75*s,0))
    elif i==2: # Diadem
        stitch(-.111,-.086,.111,-.086)
        for s in [-1,1]:
            stitch(s*.109,-.086,s*.144,.077)
            stitch(s*.133,.039,s*.032,-.039)
            stitch(s*.032,-.039,0,.124)
        gem((0,-.551,-.2),(.044,.038,.044),27)
    elif i==3: # Helm of Hades
        orb(0,-.521,-.28,.129,.041,.093,22)
        for s in [-1,1]:
            stitch(s*.11,.033,s*.098,-.113,22,.033)
        stitch(0,.096,0,-.065,5)
        stitch(-.071,.138,.083,.138,5)
    else: # Trident
        for k in [-1,0,1]:
            stitch(k*.11,-.154 if k==0 else -.01,k*.11,.17 if k==0 else .096,27,.018)
        stitch(-.11,-.01,0,-.051,27)
        stitch(.11,-.01,0,-.051,27)
    end()

start("delphicStone")
gem((0,0,.04),(.57,.526,.79),23,(.19,.125,.2),2)
for i in range(3):
    orb(0,-.04,-.365+.24*i,.614,.532,.242,1 if i==0 else 13,(0,(-1)**i*.34,0))
border(-.117,.638,5,.138)
for j in range(12):
    a=2*pi*j/12
    gem((.646*cos(a),.557*sin(a),-.117+.138*cos(a)),(.027,.028,.053),4)
end()

# A bronze dish for the stone.
start("delphicDish")
for height,width,r1,r2,mat in [(-2.725,5,.64,.68,23),(-.21,.165,.71,.78,5),(-.105,.111,.78,.814,6),(-.054,.104,.836,.888,4),(.07,.12,.8,.64,6),(.158,.054,.7,.64,5),(.31,.28,.38,.53,23),(.51,.16,.66,.82,6),(.675,.22,.85,1.19,5),(.81,.099,1.18,1.22,6),(.883,.055,1.22,1.24,5)]:
    tube((0,0,height),r1,width,mat,r2,24)
for j in range(16):
    a=j*2*pi/16
    gem((1.057*cos(a),1.057*sin(a),.681),(.078,.142,.094),4,(0,-.77,a))
end()

bpy.context.view_layer.update()
lib={}
for obj in S.objects:
    me=obj.data
    me.calc_loop_triangles()
    lib[obj.name]=[[round(w,4) for v in me.vertices for w in (v.co.x,v.co.z,-v.co.y)],[x for tr in me.loop_triangles for x in (*tr.vertices,tr.material_index)]]
(root/'titanModels.js').write_text('Object.assign(models,'+json.dumps(lib,separators=(',',':'))+');\n')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Дети Реи.blend'),compress=True)
print("Models exported",len(lib))
