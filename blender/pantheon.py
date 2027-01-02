"""Render the reference book portraits with the game's Blender sculpt and costumes.
Run blender -b --factory-startup --python blender/pantheon.py [-- id ...].
No game scene or animation export is overwritten.
"""
from pathlib import Path
import sys
pantheon_dir=Path(__file__).resolve().parent
source=(pantheon_dir/'cast.py').read_text()
# Share the sculpt, materials and joint placement, stop before the run cycle.
exec(source.split('for ix,role in enumerate(')[0])
wardrobe={line.split()[0]:line for line in roles.strip().splitlines()}
pantheon_dir_cast=dict(zeus='zeus',hera='queen',poseidon='seaGod',hades='dead',demeter='grain',
    persephone='kore',athena='athena',apollo='sun',artemis='hunt',aphrodite='love',
    hermes='messenger',hestia='hestia',hephaestus='smith',ares='ares',nyx='nyx',
    cronus='kron',rhea='mother',gaia='gaia',uranus='sky',atlas='atlasTitan',
    prometheus='fire',thanatos='death',asopus='asopus',erinyes='fury',
    cyclopes='giant',hundred='briareus',ariadne='ariadne',heracles='lion')
# Original outfits and unique headpieces for characters without a playable rig.
extra="""
dionysus boy mane grapevine - musician long thyrsus - 251425 77394b 823057 3c7552 ce9afc
chaos elder windswept - sage nightDress long - - 231c3f 8a7db9 201531 4f366d c195fb
tartarus titan short horn trim scale short - - 281438 904341 551339 260f37 eb7031
erebus warrior wave night fork nightDress long - - 111627 243458 171c38 303667 7faad2
aether boy windswept star - robe long - - b4cee9 fff2c8 ecf7ff 4499de 6dd6ff
hemera maiden golden sun - chiton long rose - c86817 fdd44b fce3a5 fe925b ffb572
eros boy curly wing - hunter short bow - 8e4622 ffb56b f8b88d ac2453 f63a6e
hypnos boy wave poppies - nightDress long rose - 5c3865 9e7598 766196 251541 f4e4b4
nemesis matron braid laurel - armor long blade - 1b1834 5c4d6e 6c213a 101e44 ef6865
eris girl flame tiara - nightDress long apple - 551520 d44c2e 471331 2b1132 fceb48
moirae matron bun moon - robe long spindle - a796a0 fde7d9 5c4266 934459 ffd993
hesperides maiden braid orchard - verdure long apple - 81531c f2a022 7a9348 225e6c f7b444
pontus titan wave - sage seafarer long trident - 153556 348d92 174862 68bac4 a9eaff
nereus elder mane tide sage robe long staff - a3cfc4 eeffff 3b9299 233b65 90ebef
phorcys elder short horn fork scale plate spear - 6a3952 b58262 394154 71304c 31c0be
ceto matron snake coral - scale long serpent - 134635 019686 459698 00373b e19f42
doris matron royal tide - peplos long vial - 784421 e8bd7c 209397 1a3165 92ffec
amphitrite girl wave coral - chiton long staff - 152739 33839b b4ffd4 14667b e99265
triton warrior windswept tide trim seafarer split trident - 3d4c38 53b38c 33ae9a 173d63 9defee
thetis maiden mane tide - robe long - - 2a2b36 695e78 c6f0ed 205397 88d5fb
oceanus elder curly horn sage robe long staff - 154a62 d7fff2 1cb1b2 125476 5feeff
tethys matron wave veil - seafarer long branch - 244b64 75a5a3 208289 2b345e d1d899
styx girl royal oracle - nightDress long vial - 17182c 4b6992 304d5e 201c47 e7ebff
metis girl bun laurel - verdure long staff - 222033 80727c 2c7564 525075 eac96e
hyperion titan windswept sun trim thunder short - - a74115 f5a532 ba6724 682321 fff687
theia matron golden star - robe long mirror - 9a4a27 ebad69 fae59b a43558 bdfcff
helios boy golden sun - thunder long - - d04d05 ffa817 fcd370 b04112 fcd166
eos maiden braids roses - musician long torch - a52131 f76966 f79a7c 982755 f6ce9f
selene girl wave moon - nightDress long - - 8a87b6 f8f2ff 97acdc 37448a b3eafa
coeus elder short star trim tunic long staff - 313052 8780ad 6e548a 283359 afddff
phoebe matron braid star - nightDress long branch - b49087 fde9d3 657ca4 353863 e2d1f7
crius warrior braid horn fork armor plate spear - 9e562c e4be70 883828 273337 f09531
iapetus elder mane oak trim hide short - - 2c2826 a36943 853935 3d2021 d28840
themis matron braids crown - peplos long staff - 372520 91552c e8e2da 912239 7dd4cf
mnemosyne matron royal vine - musician long lyre - 672c37 b56453 6e4677 261745 ffdb86
epimetheus boy curly oak - tunic short - - 512c22 aa6d3c 98742d 25576b cbaa52
clymene maiden wave wheat - robe long - - 492b35 ab5947 bdc992 427871 d1be44
perses warrior curly guard trim armor plate blade - 342531 6d4e52 a74c21 462030 dc6b2d
asteria maiden bun night - musician long - - 3d3351 9461a0 83a0ed 53316a d7dffc
leto matron royal veil - chiton long rose - 3d1f19 945b3d e7ae65 70578a f2cc74
dione matron mane roses - robe long - - 6e2924 bd674e d08e83 5d144c e2c676
maia maiden bun orchard - peplos long wool - 5a251b ba6a3b 69b29a 2a604c f7cf68
hectate matron royal moon - nightDress long torch torch 281827 761447 4c2463 212042 d90051
hebe girl braid vine - chiton long vial - a63d29 e7964c f1dad0 f27548 8ddadd
calliope matron bun roses - musician long lyre - 3f2019 894528 d2844b 6c1c31 fdecb1
circe matron braids sun - nightDress long vial - 9a3013 e8963b 9a2545 612365 f29354
semele girl curly wheat - verdure long - - 422125 8a3b27 c47932 81355f e46dff
harmonia maiden braids sunset - chiton long - - 38171c 784846 f5cb83 466966 54d78c
perseis girl braid moon - robe long vial - 2f5361 7ab29a 82dbc4 434e7a 50bdaa
idyia maiden bun tide - peplos long branch - 541825 af3655 5b969e 1d3c57 6bfefa
pasiphae matron bun sun - peplos long - - 452233 97392a 9d381b 4b2656 ffd677
aegina maiden curly tiara - chiton long rose - 2e383f 784422 44a2af 2f567c 7aefed
cyrene girl braid runnerBand - hunter short spear - 482623 9d4931 929735 3c7156 ead290
nike girl windswept vine - robe long branch - 783720 f39740 e1e7fc 2b4f95 e9911c
iris maiden golden wing - musician long caduceus - 75315d fbaaac 4d94c7 b12462 59e5b5
pan boy curly horn trim hide short pipes - 421f18 8e4b1d 43724b 93562a e0af56
asclepius elder curly vine trim peplos long serpent - 3e3026 9a694b f5e8bf 066866 cce395
eileithyia matron braid torchBand - robe long torch - 362336 995f3a ffdda9 8e482a ff9145
phobos warrior underhelm guard - scale plate spear - 45312d 722833 441e22 8a3b2e f6be4a
deimos warrior short war trim armor split blade - 361e1b 48131a 231b21 521928 f62d10
muses girl braids laurel - musician long lyre - 813624 d6772d 7c3484 423883 d2e6f7
charites girl golden roses - chiton long rose - ab6227 f7d986 fecee3 963b59 49e5ff
horae maiden curly orchard - verdure long sheaf - 54321b b78853 c0ce48 196d66 ff9c35
boreas warrior windswept moon sage scale plate - - 666d8a c2ddf4 4c5e92 243b5a 5ccdea
zephyrus boy windswept orchard - chiton short branch - 673a2c b67b46 94d98c 2f7b5c aaffca
notus warrior curly tide fork tunic long staff - 4b3a36 b08060 247375 593046 d6947a
winds elder wave crown trim thunder long - - 69452a c9a25c 468ba8 81522b febb88
"""
piece("grapevine")
band(1.01,.611,.634,.036,green)
for side in [-1,1]:
 for i in range(5):
  leaf((i*.124+.065)*side,-.635+i*i*.012,1.02+.07*sin(i),.72*side,lime if i%2 else green,1.15)
 for i in range(3):
  for j in range(3-i):ball(side*(.53+j*.105+i*.057),-.472,1.07-i*.101,.075,.085,.085,violet if i%2 else wine)
done()
piece("poppies")
for i in range(8):
 a=i*.38-1.33
 flower(.61*sin(a),-.657*cos(a),.95+.05*cos(a*4),.125,red)
done()
piece("thyrsus")
rod((0,0,-.84),(0,0,1.13),.03,leather)
for j in range(10):leaf(.09*sin(j*1.2),.045*cos(j*1.2),.29+j*.071,sin(j*2.2),lime if j%2 else green,.77)
for i in range(4):
 for j in range(7):
  a=(j+i*.5)*2*pi/7
  ball(.105*sin(a),.105*cos(a),1+i*.072,.067,.064,.091,bronze if i%2 else gold)
ball(0,0,1.29,.085,.087,.106,ochre)
done()
piece("pipes")
for i in range(7):
 x=(i-3)*.06
 rod((x,0,.42),(x,0,-.04-.064*i),.032,ochre)
for z in [0,.31]:rod((-.21,-.036,z),(.21,-.036,z),.018,leather)
done()
for asset in ["pipes","thyrsus","poppies","grapevine"]:
 for code in P:library[asset].materials.append(pigment(code))
journey_roles="""
pandion elder wave crown fork seafarer long staff - 66543f a7743a 347895 251c4b d5b56c
amphiaraus elder mane laurel sage scale plate spear - 807366 e7a672 665585 5e3b49 ecbd7a
absyrtus warrior short tide trim armor split blade - 321b30 7e2a1f 257780 453e76 f6cc7b
hyacinth boy wave runnerBand - hunter short - - 542332 a35730 83427e 335b80 ffc065
daphne maiden windswept laurel - verdure long branch - 693626 d67c36 60864c 15545c f8e896
semele maiden bun tiara - chiton long - - 302034 773a40 b1562a 592c50 fff1b0
lycurgus warrior short war sage armor plate blade - 381a13 713134 743141 401d22 d58b5a
pentheus boy short crown - scale plate - - 402027 682924 4b3f6a 962d2e f3c265
agave matron mane grapevine - hide long thyrsus - 401832 993331 b54634 663557 f2b273
cecrops elder wave crown sage scale long staff - 43392b 86745a 447464 203a4a f4da8d
erichthonius boy curly laurel - armor short spear shield 272330 965029 217679 384684 e4bc64
erechtheus warrior underhelm guard fork scale plate spear - 4f2d28 b68256 7c464f 34304c e7b859
hypsipyle girl braid crown - robe long - - 382130 7c412a 78304e 1a6976 fac35d
glauce girl braids roses - peplos long rose - 976232 edb65a c77b5b 943759 fff3b8
eriphyle matron royal tiara - robe long - - 2a1b31 9d5743 532560 882754 e9bd63
alcmaeon warrior windswept runnerBand trim hunter split blade - 522623 9b4625 3e585c 654245 f6c46b
callirrhoe maiden golden tide - musician long - - 19465b 42898c 369d9d 4c4c90 d8fada
memnon warrior curly sun trim armor plate spear shield 251628 593131 7b2450 281b3b ffb83c
philoctetes warrior mane vine fork hide short bow - 3b211e 79352b 944933 3e3e35 e0ab67
cassandra maiden braid veil - robe long torch - 282333 6d3931 b43828 7e333d ecc477
idomeneus elder short guard sage scale plate blade - 4b3839 a28b7d 1c476e 326f84 d5a557
menelaus warrior wave crown trim seafarer long - - 982e17 e07231 324069 6a2f29 f3c556
callisto maiden braid runnerBand - hunter short bow - 402433 a84335 28696e 96384a eabb64
psyche girl golden roses - chiton long vial - 803e2c e7a45b 58b9c1 662d58 d4ade3
triptolemus boy wave orchard - verdure long sheaf - 4f2114 a55323 315a45 ecc882 f8995b
antaeus titan short - fork hide short - - 3f1c19 772419 713a23 906338 f2bd52
philomela girl braids veil - robe long thread - 312332 805579 b995c1 823c79 ffe3be
peleus warrior wave vine trim armor plate spear - 512c2a 975333 15324d e2a052 aacadc
aeneas warrior helm guard fork scale plate blade shield 3b1c24 6d2611 861c2e bd7233 e9b248
ino matron royal tide - robe long - - 2c2346 586484 87daca 245270 ffda9e
"""
epilogue_cast="prince cureteWest pandora pyrrha singer ghost wing stone witch captain oedipus antigone iphigenia fast paris andromache orestes sailor wife".split()
pantheon_dir_cast.update({name:name for name in epilogue_cast})
definitions={k:wardrobe[v] for k,v in pantheon_dir_cast.items()}
definitions.update({line.split()[0]:line for line in extra.strip().splitlines()})
for item in journey_roles.strip().splitlines():
 name=item.split()[0]
 definitions[name]=item
 epilogue_cast.append(name)
pale={"memnon":"713924","philoctetes":"b36b43","idomeneus":"c68f6c","chaos":"575187","tartarus":"743735","erebus":"505079","aether":"e7c39c","hypnos":"ceacb2","hyperion":"b25225","pontus":"7c969e","styx":"a0adc3","thetis":"c8b6b4","iris":"bf7945","triton":"968971","boreas":"a6adbc","moirae":"b47c70","asclepius":"b77451","ceto":"82a196","dionysus":"dd8d63"}
body=source[source.index('for ix,role in enumerate('):source.index(" bones['root'].location=((")]
body=body.replace('roles.strip().splitlines()', '[definition]').replace("colors=[skin0,", "colors=[pale.get(idol,skin0),")
body=body.replace("if key=='sphinx':","if key in ['nike','iris','eros','boreas','zephyrus','notus','hypnos','eos']:")
bpy.ops.object.camera_add()
S.camera=cam=bpy.context.object
cam.data.type="ORTHO"
S.world=bpy.data.worlds.new('Pantheon')
S.world.color=(.255,.18,.319)
s=S
exec((pantheon_dir/'portraits.py').read_text().split('s=bpy.context.scene')[1].split('for role,angle')[0])
S.cycles.samples=10
S.render.resolution_x=S.render.resolution_y=384
S.render.image_settings.quality=91
selection=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(definitions)
for idol in selection:
 definition=definitions[idol]
 exec(body)
 for m in pigments.values():
  if m.get('painted'):continue
  m.use_nodes=True
  shader=m.node_tree.nodes.get("Principled BSDF")
  shader.inputs["Base Color"].default_value=m.diffuse_color[:]
  shader.inputs["Roughness"].default_value=.51
  shader.inputs["Metallic"].default_value=.49 if m.metallic>.1 else 0
  m['painted']=True
 angle=(.34 if sum(map(ord,idol))%2 else -.37)
 bones["root"].rotation_euler.z=angle
 bones["head"].rotation_euler=(.044,.07*angle,-angle*.47)
 bones["armR"].rotation_euler=(-.28,-.336,0)
 bones["elbowR"].rotation_euler.x=-1.18
 bones["armL"].rotation_euler=(-.16,.29,0)
 bones["elbowL"].rotation_euler=(-.91,0,.53)
 bpy.context.view_layer.update()
 for side,d in [('R',1),('L',-1)]:
  grip=bones['tool'+side]
  grip.rotation_euler=(grip.parent.matrix_world.to_quaternion().inverted()@Vector((.17*d,.08,1)).to_track_quat('Z','Y')).to_euler()
 cam.data.ortho_scale=2.37 if headSize>.55 else 2.12
 cam.location=(.10,-7,2.69)
 cam.rotation_euler=(Vector((.039,0,2.39))-cam.location).to_track_quat('-Z','Y').to_euler()
 S.render.filepath=str(pantheon_dir.parent/'assets'/(('tale-' if idol in epilogue_cast else 'god-')+idol+'.webp'))
 bpy.ops.render.render(write_still=True)
 for ob in list(col.objects):bpy.data.objects.remove(ob,do_unlink=True)
 bpy.data.collections.remove(col)
