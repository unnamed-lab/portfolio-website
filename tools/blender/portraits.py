"""Run against the saved production .blend; no changes saved to the working rig."""
from math import sin,cos,radians
from pathlib import Path
import sys
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[2]
out = root/'docs/mascot/turnaround'
out.mkdir(exist_ok=True,parents=True)
scene = bpy.context.scene
rig = bpy.data.objects['Mascot']
scene.render.engine = 'CYCLES'
scene.render.resolution_percentage = 100
scene.cycles.samples = 6
scene.cycles.max_bounces = 2
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.use_persistent_data = True
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.41,.43,.46)
for name,pos,energy in [('Key',(-2,-4,5),1.65),('Fill',(3,-3,1.8),.78),('Rim',(2,3,4),1.55)]:
    lamp = bpy.data.lights.new(name,'SUN')
    lamp.energy = energy
    lamp.angle = .55
    light = bpy.data.objects.new(name,lamp)
    scene.collection.objects.link(light)
    light.rotation_euler = (-Vector(pos)).to_track_quat('-Z','Y').to_euler()
camera = bpy.data.cameras.new('Portrait')
camera.type = 'ORTHO'
cam = bpy.data.objects.new('Portrait',camera)
scene.collection.objects.link(cam)
scene.camera = cam


def shoot(name,clip='Idle',frame=1,angle=0,face=False):
    rig.animation_data.action = bpy.data.actions[clip]
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    direction = Vector((sin(radians(angle)),-cos(radians(angle)),0 if face else .06))
    camera.ortho_scale = .65 if face else 2.01
    scene.render.resolution_x = 448 if face else 384
    scene.render.resolution_y = 448 if face else 576
    center = rig.pose.bones['Head'].head+Vector((0,0,.19)) if face else Vector((0,0,.9))
    cam.location = center+direction*4
    cam.rotation_euler = (-direction).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath = str(out/(name+'.png'))
    assert 'FINISHED' in bpy.ops.render.render(write_still=True)


for name,clip,frame in [('neutral','Idle',1),('glance','Idle',25),('blink','Idle',61),
                         ('brows','Inspect',24),('jaw','PushAway',17),('corners','Wave',19)]:
    shoot('face-'+name,clip,frame,face=True)
for name,angle in [('front',0),('three-quarter',-34),('side',-90),('back',180)]:
    shoot(name,angle=angle)
for clip,frame,angle in [('Idle',14,-16),('Run',1,-57),('Walk',15,-45),('Jump',10,-40),
                         ('Land',5,-40),('Slide',15,-55),('Inspect',23,-16),('Point',20,-23),
                         ('Wave',19,0),('PushAway',17,-29)]:
    shoot('pose-'+clip.lower(),clip,frame,angle)
if '--sequence' in sys.argv:
    for i in range(8):
        shoot('stride-'+str(i),'Run',1+round(i*2.5),-50)
