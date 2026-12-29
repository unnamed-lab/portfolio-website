# Render turnaround + pose frames from assets/mascot/mascot.blend.
# Run: blender -b assets/mascot/mascot.blend -P tools/blender/render_turnaround.py
import bpy
import math
import os
from mathutils import Vector

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
OUT = os.path.join(REPO, "docs", "mascot", "turnaround")
os.makedirs(OUT, exist_ok=True)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 640
scene.render.resolution_y = 800
scene.render.resolution_percentage = 100
try:
    scene.eevee.taa_render_samples = 32
except Exception:
    pass

# paper backdrop world
world = bpy.data.worlds.new("PaperWorld") if not scene.world else scene.world
scene.world = world
world.use_nodes = True
for n in world.node_tree.nodes:
    if n.type == "BACKGROUND":
        n.inputs[0].default_value = (0.93, 0.89, 0.82, 1.0)
        n.inputs[1].default_value = 0.85

arm = bpy.data.objects["MascotRig"]

def add_sun(name, loc, energy, angle=0.6):
    ld = bpy.data.lights.new(name, "SUN")
    ld.energy = energy
    ld.angle = angle
    ob = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(ob)
    ob.location = loc
    direction = Vector((0, 0, 0.6)) - Vector(loc)
    ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return ob

add_sun("Key", (2.5, -2.5, 4.0), 3.0)
add_sun("Fill", (-3.0, -1.5, 1.5), 1.2)
add_sun("Back", (-1.5, 3.0, 3.0), 1.6)

# ground disc (render only)
gd = bpy.data.meshes.new("GroundDisc")
gd.from_pydata([(math.cos(a) * 1.4, math.sin(a) * 1.4, 0) for a in
                [2 * math.pi * i / 40 for i in range(40)]] + [(0, 0, 0)], [],
               [(40, i, (i + 1) % 40) for i in range(40)])
gd.update()
gob = bpy.data.objects.new("GroundDisc", gd)
scene.collection.objects.link(gob)
gm = bpy.data.materials.new("GroundMat")
gm.use_nodes = True
for n in gm.node_tree.nodes:
    if n.type == "BSDF_PRINCIPLED":
        n.inputs["Base Color"].default_value = (0.96, 0.94, 0.90, 1)
        n.inputs["Roughness"].default_value = 0.95
gd.materials.append(gm)

cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 55
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
TARGET = Vector((0, 0, 0.62))

def shoot(name, loc, action=None, frame=1):
    if action:
        arm.animation_data.action = bpy.data.actions[action]
    scene.frame_set(frame)
    cam.location = loc
    cam.rotation_euler = (TARGET - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    scene.render.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("SHOT", name, "action=", action, "frame=", frame, flush=True)

FRONT = (0, -3.4, 0.85)
TQ = (2.1, -2.5, 1.05)
SIDE = (3.4, 0, 0.85)
BACK = (0.6, 3.3, 1.0)

shoot("front", FRONT, "Idle", 1)
shoot("three-quarter", TQ, "Idle", 1)
shoot("side", SIDE, "Idle", 1)
shoot("back", BACK, "Idle", 1)
shoot("pose-idle", TQ, "Idle", 30)
shoot("pose-walk", TQ, "Walk", 8)
shoot("pose-run", TQ, "Run", 5)
shoot("pose-jump", TQ, "Jump", 11)
shoot("pose-land", TQ, "Land", 6)
shoot("pose-slide", TQ, "Slide", 12)
shoot("pose-inspect", TQ, "Inspect", 35)
shoot("pose-point", TQ, "Point", 25)
shoot("pose-wave", TQ, "Wave", 25)
print("DONE", OUT)
