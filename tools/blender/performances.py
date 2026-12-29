"""Body and expression actions. Angles below are deltas in the rest frame, in degrees."""
from math import cos, radians, sin, tau

import bpy
import numpy as np
from mathutils import Euler, Vector


def ease(t, start, end):
    x = min(1, max(0, (t-start)/(end-start)))
    return x*x*(3-2*x)


def pose(clip, t):
    def pulse(a,b,c,d):
        return ease(t,a,b)*(1-ease(t,c,d))

    stride = clip in ('Run','Walk')
    run = clip=='Run'
    phase = t*tau
    breath = sin(phase) if clip=='Idle' else 0
    jump = pulse(.13,.43,.6,1) if clip=='Jump' else 0
    squat = pulse(0,.14,.14,.36) if clip=='Jump' else 0
    if clip=='Land':
        squat = pulse(0,.29,.3,.94)*1.2
    push = pulse(.03,.30,.67,.99) if clip=='PushAway' else 0
    reach = pulse(.28,.46,.55,.77) if clip=='PushAway' else 0
    wave = pulse(0,.3,.73,1) if clip=='Wave' else 0
    look = pulse(0,.36,.68,1) if clip=='Inspect' else 0
    point = pulse(.02,.34,.7,1) if clip=='Point' else 0
    slide = pulse(0,.30,.66,1) if clip=='Slide' else 0
    blink = pulse(.59,.625,.637,.68) if clip=='Idle' else 0
    swing = cos(phase) if stride else 0
    lean = 8*run + 3*stride + 13*squat + 10*look - 7*reach - 12*slide
    lift = -.066*squat + .148*jump - .023*push - .15*slide
    if stride:
        lift += (.04 if run else .018)*cos(phase*2) - .009
    rot = {'Chest': (lean*.6+breath*.8,0,5*swing+9*point+6*look),
           'Spine': (lean*.4,0,0), 'Neck': (-lean*.42,0,3*look),
           'Head': (-lean*.4+12*look+4*push,2*wave,8*point+7*look-3*swing),
           'Jaw': (3.5*reach,0,0), 'Hips': (0,0,-3*swing)}
    offsets = {'Hips':(0,.032*reach,lift), 'Chest':(0,0,.005*breath)}
    glance = pulse(.18,.215,.35,.41) if clip=='Idle' else 0
    for s, suffix in [(1,'.L'),(-1,'.R')]:
        offsets['Corner'+suffix] = (s*.002*wave,-.004*wave,.009*wave)
        offsets['Gaze'+suffix] = (.006*glance+.009*point+.008*look,0,-.004*look+.002*jump)
        offsets['Brow'+suffix] = (0,0,(.007+.004*s)*look+.006*wave-.005*reach+.006*jump)
        lead = s*swing
        knee = 0
        hip = 0
        if stride:
            recovery = max(0,-s*sin(phase-.63))
            knee = 5+(56 if run else 28)*recovery
            hip = -(33 if run else 19)*lead-.48*knee
        bend = 21*squat + 10*push
        hip -= bend + (29+11*s)*jump + (43+s*8)*slide
        knee += 2*bend + (53-8*s)*jump + (18+s*5)*slide
        rot['Thigh'+suffix] = (hip,0,0)
        rot['Shin'+suffix] = (knee,0,0)
        rot['Foot'+suffix] = (-hip-knee + 16*jump + 12*slide,0,0)
        rot['Toe'+suffix] = (-12*max(0,-lead),0,0)
        hello = wave if s>0 else 0
        show = point if s>0 else 0
        pitch = (35 if run else 19)*lead + 23*run + 18*squat - 34*jump
        pitch += -24*push-42*reach-68*show-48*hello+22*slide
        spread = 4+45*hello+15*show+11*jump+17*slide-8*push
        rot['Clavicle'+suffix] = (0,-s*5*(show+hello+push),0)
        rot['Arm'+suffix] = (pitch,-s*spread,0)
        rot['Forearm'+suffix] = (-6-47*run-11*stride-79*push+67*reach-87*hello-9*show-17*look,0,0)
        def rotation(angles):
            return Euler(tuple(map(radians,angles))).to_quaternion()
        # Turn palms toward the viewer independently of the bent elbow.
        fore = rotation(rot['Clavicle'+suffix]) @ rotation(rot['Arm'+suffix]) @ rotation(rot['Forearm'+suffix])
        palm = rotation((-169,0,s*82))
        wave_turn = rotation((0,s*18*sin(phase*2.4)*hello,0))
        rot['Hand'+suffix] = rotation((-12*show,0,0)).slerp(fore.inverted() @ wave_turn @ palm,push+hello)
        rot['Fingers'+suffix] = (0,s*(19*run-9*push-8*hello+16*show),0)
        rot['Thumb'+suffix] = (-13*push-9*hello,0,s*8*run)
    return rot, offsets, blink


def animate(rig, scene):
    lengths = dict(Idle=96, Walk=32, Run=20, Jump=18, Land=12, Slide=30,
                   Inspect=48, Point=42, Wave=39, PushAway=33)
    anim = rig.animation_data_create()
    for clip, frames in lengths.items():
        action = bpy.data.actions.new(clip)
        action.use_fake_user = True
        anim.action = action
        anim.action_slot = action.slots.new(id_type='OBJECT',name=rig.name)
        for frame in range(frames+1):
            angles, offsets, blink = pose(clip, frame/frames)
            for pb in rig.pose.bones:
                name = pb.name
                basis = pb.bone.matrix_local.to_quaternion()
                if name in angles:
                    q = angles[name] if name.startswith('Hand.') else Euler(tuple(map(radians, angles[name]))).to_quaternion()
                    pb.rotation_quaternion = basis.inverted() @ q @ basis
                    pb.keyframe_insert('rotation_quaternion',frame=frame+1)
                if name in offsets:
                    pb.location = basis.inverted() @ Vector(offsets[name])
                    pb.keyframe_insert('location',frame=frame+1)
                if name.startswith('Blink.'):
                    pb.scale = (1,1-.958*blink,1)
                    pb.keyframe_insert('scale',frame=frame+1)
        if clip in ('Walk','Run','Slide','Land','Jump','PushAway'):
            # Bake actual sole contacts after skinning, allowing flight only
            # between strides or during takeoff and descent.
            body = bpy.data.objects['Character']
            hips = rig.pose.bones['Hips']
            up = hips.bone.matrix_local.to_quaternion().inverted() @ Vector((0,0,1))
            positions = np.empty(len(body.data.vertices)*3,dtype=np.float32)
            for frame in range(frames+1):
                t = frame/frames
                scene.frame_set(frame+1)
                body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices.foreach_get('co',positions)
                flight = .06*max(0,cos(t*tau*2))**2 if clip=='Run' else 0
                if clip=='Jump':
                    flight = .19*ease(t,.14,.48)*(1-ease(t,.56,1))
                hips.location += up*float(flight-positions[2::3].min())
                hips.keyframe_insert('location',frame=frame+1)
    anim.action = bpy.data.actions['Idle']
    scene.frame_start, scene.frame_end = 1,97
    scene.frame_set(1)
