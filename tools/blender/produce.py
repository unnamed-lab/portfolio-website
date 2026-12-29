"""Blender 5.3, fresh background process only. Build from the approved Meshy source."""
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'assets/mascot'
NEUTRAL = ASSETS / 'meshy_output/character-neutral'
HEIGHT = 1.902866
SIDES = [(1, '.L'), (-1, '.R')]


def smooth(a, b, x):
    t = max(0, min(1, (x-a)/(b-a)))
    return t*t*(3-2*t)


def finish(result):
    assert 'FINISHED' in result, result


def simplify():
    finish(bpy.ops.import_scene.gltf(filepath=str(NEUTRAL/'source.glb'),
                                     merge_vertices=True, import_shading='SMOOTH'))
    ob = max((o for o in scene.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    ob.name = 'Character'
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    finish(bpy.ops.object.transform_apply(location=True, rotation=True, scale=True))
    mesh = ob.data
    if mesh.has_custom_normals:
        finish(bpy.ops.mesh.customdata_custom_splitnormals_clear())
    mod = ob.modifiers.new('Web surface', 'DECIMATE')
    mod.ratio = 30100 / len(mesh.polygons)
    mod.use_collapse_triangulate = True
    finish(bpy.ops.object.modifier_apply(modifier=mod.name))
    mesh = ob.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00008)
    bmesh.ops.dissolve_degenerate(bm, edges=list(bm.edges), dist=.00005)
    # Relax narrow folds left by the source remesh before fitting the rig.
    for _ in range(2):
        bmesh.ops.smooth_vert(bm, verts=list(bm.verts), factor=.26,
                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    base = min(v.co.z for v in mesh.vertices)
    for v in mesh.vertices:
        v.co.z -= base
        x, y, z = v.co
        h = z / HEIGHT
        # Recover the drawn head-to-body ratio without changing the neckline.
        scale = smooth(.69,.725,h)
        v.co.x *= 1+.13*scale
        v.co.y *= 1+.105*scale
        v.co.z += .13*scale*(z-.71*HEIGHT)
    mesh.update()
    mesh.polygons.foreach_set('use_smooth', [True]*len(mesh.polygons))
    mesh.materials.clear()
    mat = bpy.data.materials.new('Cotton and skin')
    tree = mat.node_tree
    shader = next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(str(ASSETS/'textures/mascot.jpg'))
    tex.image.pack()
    tex.location = (-500,300)
    tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value = .78
    mesh.materials.append(mat)
    return ob


def import_rig():
    finish(bpy.ops.import_scene.gltf(filepath=str(NEUTRAL/'rigged.glb'),merge_vertices=True,
                                     import_shading='SMOOTH'))
    rig = next(o for o in scene.objects if o.type=='ARMATURE')
    body = next(o for o in scene.objects if o.type=='MESH' and o.find_armature()==rig)
    for o in list(scene.objects):
        if o not in (rig,body):
            bpy.data.objects.remove(o,do_unlink=True)
    rig.animation_data_clear()
    for action in list(bpy.data.actions):
        bpy.data.actions.remove(action)
    for pb in rig.pose.bones:
        pb.matrix_basis = Matrix.Identity(4)
        pb.custom_shape = None
        pb.rotation_mode = 'QUATERNION'
    body.name,rig.name = 'Character','Mascot'
    data = rig.data
    # Meshy's file uses centimetres with a 0.01 armature scale, including end bones.
    scale = Matrix.Scale(rig.scale.x,4)
    body.data.transform(scale)
    data.transform(scale)
    rig.scale = (1,1,1)
    body.matrix_parent_inverse = Matrix.Identity(4)
    body.matrix_basis = Matrix.Identity(4)
    body.data.polygons.foreach_set('use_smooth',[True]*len(body.data.polygons))
    tex = next(n for n in body.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
    tex.image = bpy.data.images.load(str(ASSETS/'textures/mascot.jpg'))
    tex.image.pack()
    aliases = {'Spine':'Chest','Spine02':'Spine','Spine01':'MidSpine','neck':'Neck'}
    for s,suffix in SIDES:
        prefix = 'Left' if s==1 else 'Right'
        for old,new in [('Shoulder','Clavicle'),('Arm','Arm'),('ForeArm','Forearm'),
                        ('Hand','Hand'),('UpLeg','Thigh'),('Leg','Shin'),('Foot','Foot'),('ToeBase','Toe')]:
            aliases[prefix+old] = new+suffix
    for old,new in aliases.items():
        data.bones[old].name = new
        if old in body.vertex_groups:
            body.vertex_groups[old].name = new
    rig.show_in_front = True
    data.display_type = 'STICK'
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    finish(bpy.ops.object.mode_set(mode='EDIT'))
    bones = data.edit_bones
    for name in ('head_end','headfront'):
        bones.remove(bones[name])
    for b in bones:
        if b.children:
            b.tail = b.children[0].head
        else:
            b.length = .38 if b.name=='Head' else .075

    def bone(name, parent, head, tail):
        b = data.edit_bones.new(name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = data.edit_bones[parent]
        return b

    bones['Hips'].parent = bone('Root',None,(0,0,0),(0,-.15,0))
    bone('Jaw','Head',(0,-.078,1.27),(0,-.208,1.213))
    for s, suffix in SIDES:
        x = s*.102
        bone('Corner'+suffix,'Head',(s*.041,-.21,1.239),(s*.041,-.21,1.259))
        bone('Blink'+suffix,'Head',(x,-.20,1.354),(x,-.20,1.399))
        bone('Gaze'+suffix,'Blink'+suffix,(x,-.21,1.36),(x,-.24,1.36))
        bone('Brow'+suffix,'Head',(x,-.22,1.45),(x,-.22,1.48))
        wrist = bones['Hand'+suffix]
        wrist.tail = (s*.252,-.06,.603)
        bone('Fingers'+suffix,wrist.name,wrist.tail,(s*.249,-.06,.537))
        bone('Thumb'+suffix,wrist.name,(s*.235,-.087,.65),(s*.22,-.109,.594))
    finish(bpy.ops.object.mode_set(mode='OBJECT'))
    for label,parts in [('Expression',('Corner','Jaw','Brow','Gaze','Blink')),
                        ('Hands',('Hand','Fingers','Thumb'))]:
        group = data.collections.new(label)
        for b in data.bones:
            if b.name.startswith(parts):
                group.assign(b)
                b.color.palette = 'THEME04' if label=='Expression' else 'THEME03'
    bpy.context.view_layer.update()
    return body,rig


def bind(ob, rig):
    ob.parent = rig
    ob.modifiers.new('Skin', 'ARMATURE').object = rig
    return {b.name:ob.vertex_groups.new(name=b.name) for b in rig.data.bones if b.use_deform}


def distal_arms(mesh):
    # The hands are closer to the trousers than to the wrists. Follow surface
    # connectivity below the cuffs instead of proximity to the hand bone.
    adj = [[] for v in mesh.vertices]
    for e in mesh.edges:
        a,b = e.vertices
        adj[a].append(b)
        adj[b].append(a)
    unseen = {v.index for v in mesh.vertices if v.co.z<.86}
    arms = set()
    while unseen:
        part = [unseen.pop()]
        for i in part:
            for j in adj[i]:
                if j in unseen:
                    part.append(j)
                    unseen.remove(j)
        if min(mesh.vertices[i].co.z for i in part)>.5:
            arms.update(part)
    assert len(arms)>1400
    return arms


def paint(ob, rig):
    # Preserve the Meshy bind along the body and refine the head and distal hands.
    groups = {b.name:ob.vertex_groups.get(b.name) or ob.vertex_groups.new(name=b.name) for b in rig.data.bones}
    arms = distal_arms(ob.data)
    names = list(groups)
    skin = np.zeros((len(ob.data.vertices),len(names)))
    for v in ob.data.vertices:
        x,y,z = v.co
        side = '.L' if x>0 else '.R'
        x = abs(x)
        weights = {ob.vertex_groups[g.group].name:g.weight for g in v.groups}
        for group in list(weights):
            ob.vertex_groups[group].remove([v.index])
        for tip in ('head_end','headfront'):
            weights['Head'] = weights.get('Head',0)+weights.pop(tip,0)
        if v.index in arms:
            wrist = smooth(.731,.646,z)
            elbow = smooth(.79,.94,z)
            weights = {'Hand'+side:wrist,'Forearm'+side:1-wrist-elbow,'Arm'+side:elbow}
        elif z<.86:
            weights = {n:w for n,w in weights.items() if not n.startswith(('Hand','Forearm','Arm','Clavicle'))}
            if sum(weights.values())<.05:
                weights = {'Spine':1} if z>.76 else {'Thigh'+side:1}
        if z>1.18 or (z>1.16 and y<-.12):
            front = smooth(-.09,-.142,y)
            jaw = .75*smooth(1.25,1.215,z)*front*smooth(.15,.05,x)
            brow = smooth(.04,.018,abs(z-1.451))*smooth(.1,.064,abs(x-.109))*front
            lid = smooth(.085,.064,abs(x-.102))*smooth(.071,.055,abs(z-1.361))*front*(1-brow)
            gaze = lid*smooth(.061,.031,abs(x-.102))*smooth(.05,.026,abs(z-1.36))
            # A shallow arc keeps the upper lid from folding into the socket.
            v.co.y += (-.214+1.34*x*x-y)*lid*.78
            weights = {'Jaw':jaw,'Blink'+side:lid-gaze,'Gaze'+side:gaze,'Brow'+side:brow,
                       'Head':1-jaw-lid-brow}
        hand = weights.get('Hand'+side,0)
        if hand:
            thumb = hand*smooth(-.08,-.105,y)*smooth(.67,.613,z)
            fingers = (hand-thumb)*smooth(.628,.573,z)
            weights.update({'Fingers'+side:fingers,'Thumb'+side:thumb,'Hand'+side:hand-thumb-fingers})
        for name,amount in weights.items():
            skin[v.index,names.index(name)] = amount/sum(weights.values())
    # Blur over the real edge graph at the sleeve transition, not across
    # the small air gap between the inner sleeve and the side of the shirt.
    adj = [[] for v in ob.data.vertices]
    for e in ob.data.edges:
        a,b = e.vertices
        adj[a].append(b)
        adj[b].append(a)
    band = [v.index for v in ob.data.vertices if .775<v.co.z<1.1]
    for _ in range(10):
        skin[band] = [skin[i]*.4+skin[adj[i]].mean(axis=0)*.6 for i in band]
    for v in ob.data.vertices:
        top = sorted(((n,w) for n,w in zip(names,skin[v.index]) if w>=.01),key=lambda item:-item[1])[:4]
        total = sum(w for _,w in top)
        assert total > 0
        for name,w in top:
            groups[name].add([v.index],float(w/total),'REPLACE')


def lips(ob, rig):
    # A centred, tapered closed lip seam conforming to the actual cheek surface.
    # Lower edge follows Jaw. Each corner also has its own control.
    vertices, faces, weights = [],[],[]
    for i in range(25):
        t = (i-12)/12
        x = t*.042
        radius = .0008+.0026*(1-t*t)**.5
        for j in range(8):
            a = j*math.pi/4
            z = 1.239+radius*math.cos(a)
            hit,p,_,_ = ob.ray_cast((x,-1,z),(0,1,0))
            assert hit
            vertices.append((x, p.y-.0005-.004*math.sin(a),z))
            smile = .85*t*t
            jaw = .5*(1-math.cos(a))*(1-smile)
            weights.append({'Jaw':jaw, 'Corner.L' if x>0 else 'Corner.R':smile, 'Head':1-jaw-smile})
            if i:
                q = i*8+j
                r = i*8+(j+1)%8
                faces.append((q-8,r-8,r,q))
    faces.extend([tuple(reversed(range(8))),tuple(range(192,200))])
    mesh = bpy.data.meshes.new('Lip contour')
    mesh.from_pydata(vertices,[],faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.uv_layers.new(name='UVMap')
    for face in mesh.polygons:
        rings = {v//8 for v in face.vertices}
        seam = {0,7}.issubset({v%8 for v in face.vertices})
        for index in face.loop_indices:
            i,j = divmod(mesh.loops[index].vertex_index,8)
            uv = (.03+.94*i/24, .03+.62*(8 if seam and j==0 else j)/8)
            if len(rings)==1:
                angle = j*math.pi/4
                uv = (.25+i/48+.12*math.cos(angle),.83+.12*math.sin(angle))
            mesh.uv_layers.active.data[index].uv = uv
    lip = bpy.data.objects.new('Mouth',mesh)
    scene.collection.objects.link(lip)
    mat = bpy.data.materials.new('Lip shadow')
    shader = next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = (.045,.012,.009,1)
    shader.inputs['Roughness'].default_value = .9
    mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    mesh.materials.append(mat)
    groups = bind(lip,rig)
    for i, influences in enumerate(weights):
        for name, amount in influences.items():
            if amount>0:
                groups[name].add([i],amount,'REPLACE')


if __name__=='__main__':
    assert bpy.app.background and not bpy.data.filepath, 'Use a new background Blender process'
    finish(bpy.ops.wm.read_factory_settings(use_empty=True))
    scene = bpy.context.scene
    scene.render.fps = 30
    if '--prepare' in sys.argv:
        body = simplify()
        bpy.context.view_layer.update()
        print('Rig input',len(body.data.polygons),tuple(body.dimensions))
        finish(bpy.ops.export_scene.gltf(filepath=str(NEUTRAL/'rig-input.glb'),export_format='GLB',export_yup=True))
        sys.exit(0)
    body,rig = import_rig()
    paint(body,rig)
    body.data.update()
    bpy.context.view_layer.update()
    lips(body,rig)
    sys.path.insert(0,str(Path(__file__).parent))
    from performances import animate
    animate(rig, scene)
    print('Character', len(body.data.polygons),tuple(body.dimensions))
    bpy.context.preferences.filepaths.save_version = 0
    finish(bpy.ops.wm.save_as_mainfile(filepath=str(ASSETS/'mascot.blend'),compress=True))
    finish(bpy.ops.export_scene.gltf(filepath=str(NEUTRAL/'candidate.glb'),export_format='GLB',
        export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,
        export_frame_range=False,export_image_format='AUTO',export_yup=True))
