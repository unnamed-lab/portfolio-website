"""Check evaluated skin, not just animation channels. Run on the saved .blend."""
import bpy
import numpy as np

body = bpy.data.objects['Character']
rig = body.parent
edges = np.array([e.vertices[:] for e in body.data.edges])
rest = np.array([v.co[:] for v in body.data.vertices])


def lengths(points):
    return np.linalg.norm(points[edges[:,0]]-points[edges[:,1]],axis=1)


base = lengths(rest)
failures = []
for action in bpy.data.actions:
    rig.animation_data.action = action
    maximum = 0
    floor = []
    for frame in range(1,int(action.frame_range[1])+1):
        bpy.context.scene.frame_set(frame)
        verts = body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices
        co = np.empty(len(verts)*3,dtype=np.float32)
        verts.foreach_get('co',co)
        co = co.reshape(-1,3)
        floor.append(co[:,2].min())
        stretch = lengths(co)-base
        if stretch.max()>maximum:
            maximum = stretch.max()
            worst = edges[stretch.argmax()]
    print(action.name,'max edge growth (mm)',round(maximum*1000,1),'sole range',round(min(floor),3),round(max(floor),3))
    if maximum>.075:
        failures.append((action.name,rest[worst].round(3).tolist()))
    if min(floor)<-.001 or (action.name not in ('Run','Jump') and max(floor)>.001):
        failures.append((action.name,'sole contact'))
assert not failures,('Skin tearing',failures)
