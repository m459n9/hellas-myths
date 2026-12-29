"""Render game mode portraits from the playable rigs. Run after cast.py."""
import bpy,math
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(base/'Герои.blend'))
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=18
s.cycles.use_denoising=True
s.render.resolution_x=720
s.render.resolution_y=690
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=95
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world.color=(.24,.195,.31)
s.camera.data.ortho_scale=2.24
s.camera.location=(.3,-7,2.72)
s.camera.rotation_euler=(Vector((0,0,2.18))-s.camera.location).to_track_quat('-Z','Y').to_euler()
for ob in list(s.objects):
 if ob.type=='LIGHT':ob.hide_render=True
def area(x,y,z,col,w,r):
 bpy.ops.object.light_add(type='AREA',location=(x,y,z))
 o=bpy.context.object
 o.data.energy=w;o.data.color=col;o.data.shape='DISK';o.data.size=r
 o.rotation_euler=(Vector((0,0,2.3))-o.location).to_track_quat('-Z','Y').to_euler()
area(-3,-3.5,5,(1,.83,.61),338,3)
area(2.6,-2,2.1,(.54,.72,1),146,2.3)
area(1.33,2,3.8,(1,.65,.22),564,1.84)
area(-2,.7,3,(.31,.86,1),174,1.65)
for role,angle in [('gaia',.39),('messenger',-.44)]:
 for col in s.collection.children:col.hide_render=col.name!=role
 col=bpy.data.collections[role]
 s.frame_set(1)
 nodes={o.name.split('.')[0]:o for o in col.objects if o.type=='EMPTY'}
 for ob in nodes.values():ob.animation_data_clear();ob.rotation_euler=(0,0,0)
 nodes['root'].location=(0,0,0)
 nodes['root'].rotation_euler.z=angle
 nodes['head'].rotation_euler=(.045,-.061,-angle*.45)
 nodes['armR'].rotation_euler=(-.29,-.353,0)
 nodes['elbowR'].rotation_euler.x=-1.17
 bpy.context.view_layer.update()
 grip=nodes['toolR']
 grip.rotation_euler=(grip.parent.matrix_world.to_quaternion().inverted()@Vector((.305,.08,1)).to_track_quat('Z','Y')).to_euler()
 nodes['armL'].rotation_euler=(-.15,.26,0)
 nodes['elbowL'].rotation_euler=(-.79,0,.66)
 s.render.filepath=str(base.parent/'assets'/('mode-'+role+'.webp'))
 bpy.ops.render.render(write_still=True)
