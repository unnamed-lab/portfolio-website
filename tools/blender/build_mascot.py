# Build the rigged 3D mascot from public/profile.png and export a GLB.
# Run: blender -b --factory-startup -P tools/blender/build_mascot.py
# Outputs: assets/mascot/mascot.blend, public/models/mascot.glb
import bpy
import math
import os
import sys
from mathutils import Vector, Matrix, Quaternion

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
OUT_BLEND = os.path.join(REPO, "assets", "mascot", "mascot.blend")
OUT_GLB = os.path.join(REPO, "public", "models", "mascot.glb")
FPS = 30

# ---------------------------------------------------------------- scene reset
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
for coll in (bpy.data.meshes, bpy.data.armatures, bpy.data.actions,
             bpy.data.materials, bpy.data.cameras, bpy.data.lights):
    for item in list(coll):
        if item.users == 0:
            coll.remove(item)
scene = bpy.context.scene
scene.render.fps = FPS
scene.unit_settings.system = "METRIC"

# ---------------------------------------------------------------- colours
def lin(hexstr):
    h = hexstr.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(c ** 2.2 for c in rgb) + (1.0,)

def make_mat(name, hexstr, rough=0.62):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    if m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                n.inputs["Base Color"].default_value = lin(hexstr)
                n.inputs["Roughness"].default_value = rough
                break
    m.diffuse_color = lin(hexstr)
    return m

MAT = {
    "skin": make_mat("Skin", "#8C5B3F", 0.58),
    "skin_dark": make_mat("SkinDark", "#7E4F30", 0.6),
    "hair": make_mat("Hair", "#141416", 0.62),
    "shirt": make_mat("ShirtBlue", "#52A9C3", 0.72),
    "white": make_mat("White", "#F4F2EC", 0.7),
    "collar": make_mat("CollarWhite", "#DDEDF0", 0.72),
    "trousers": make_mat("TrousersNavy", "#302F56", 0.78),
    "shoe": make_mat("ShoeBlack", "#17181A", 0.45),
    "sole": make_mat("Sole", "#E8E6E1", 0.55),
    "iris": make_mat("Iris", "#613320", 0.25),
    "pupil": make_mat("Pupil", "#160C07", 0.3),
    "eye_white": make_mat("EyeWhite", "#FFFFFF", 0.35),
    "highlight": make_mat("Highlight", "#FFFFFF", 0.2),
    "brow": make_mat("Brow", "#2A1B12", 0.6),
    "mouth": make_mat("Mouth", "#4A2318", 0.5),
    "teeth": make_mat("Teeth", "#FFFFFF", 0.4),
}

# ---------------------------------------------------------------- mesh helpers
def fix_winding(verts, faces, center):
    """Ensure face normals point away from center (for star-convex shapes)."""
    if not faces:
        return faces
    c = Vector(center)
    f = faces[0]
    a, b, d = Vector(verts[f[0]]), Vector(verts[f[1]]), Vector(verts[f[2]])
    n = (b - a).cross(d - a)
    fc = (a + b + d) / 3.0
    if n.dot(fc - c) < 0:
        faces = [tuple(reversed(fc2)) for fc2 in faces]
    return faces

def add_mesh(name, verts, faces, mat, smooth=True, center=(0, 0, 0)):
    faces = fix_winding([tuple(v) for v in verts], [tuple(f) for f in faces], center)
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob

def sphere_mesh(name, center, radii, mat, seg=28, rings=20, deform=None,
                keep=None, rot=None):
    """UV sphere in world space. deform(unit)->world(Vector). keep(unit_dir)->bool for faces."""
    C = Vector(center)
    R = Vector(radii)
    unit = []
    unit.append((0.0, 0.0, 1.0))  # top pole index 0
    for iy in range(1, rings):
        phi = math.pi * iy / rings
        sp, cp = math.sin(phi), math.cos(phi)
        for ix in range(seg):
            th = 2 * math.pi * ix / seg
            unit.append((sp * math.cos(th), sp * math.sin(th), cp))
    unit.append((0.0, 0.0, -1.0))  # bottom pole
    bot = len(unit) - 1

    def ring_idx(iy, ix):
        return 1 + (iy - 1) * seg + (ix % seg)

    faces = []
    for ix in range(seg):  # top fan
        faces.append((0, ring_idx(1, ix + 1), ring_idx(1, ix)))
    for iy in range(1, rings - 1):
        for ix in range(seg):
            a = ring_idx(iy, ix); b = ring_idx(iy, ix + 1)
            c = ring_idx(iy + 1, ix + 1); d = ring_idx(iy + 1, ix)
            faces.append((a, b, c, d))
    for ix in range(seg):  # bottom fan
        faces.append((bot, ring_idx(rings - 1, ix), ring_idx(rings - 1, ix + 1)))

    def face_dir(f):
        s = Vector((0, 0, 0))
        for i in f:
            s += Vector(unit[i])
        return s.normalized() if s.length > 1e-6 else Vector((0, 0, 1))

    if keep is not None:
        faces = [f for f in faces if keep(face_dir(f))]

    verts = []
    for u in unit:
        v = Vector(u)
        if deform is not None:
            p = deform(v)
        else:
            p = Vector((C.x + v.x * R.x, C.y + v.y * R.y, C.z + v.z * R.z))
        if rot is not None:
            p = rot @ (p - C) + C
        verts.append(p)
    ob = add_mesh(name, verts, faces, mat, center=center)
    used = sorted({i for f in faces for i in f})
    return ob, verts, used

def tube_mesh(name, p1, p2, r1, r2, mat, seg=20, rings=5, profile=None):
    """Tapered tube p1->p2 with end-cap poles and optional radius profile(t)."""
    A, B = Vector(p1), Vector(p2)
    axis = (B - A)
    L = axis.length
    axis.normalize()
    helper = Vector((0, 0, 1)) if abs(axis.dot(Vector((0, 0, 1)))) < 0.9 else Vector((1, 0, 0))
    u = axis.cross(helper).normalized()
    v = axis.cross(u).normalized()
    verts = []
    for ir in range(rings + 1):
        t = ir / rings
        c = A.lerp(B, t)
        r = r1 + (r2 - r1) * t
        if profile is not None:
            r *= profile(t)
        for ix in range(seg):
            th = 2 * math.pi * ix / seg
            verts.append(c + (u * math.cos(th) + v * math.sin(th)) * r)
    faces = []
    for ir in range(rings):
        for ix in range(seg):
            a = ir * seg + ix; b = ir * seg + (ix + 1) % seg
            c = (ir + 1) * seg + (ix + 1) % seg; d = (ir + 1) * seg + ix
            faces.append((a, b, c, d))
    cap_a = len(verts); verts.append(A - axis * 0.004)
    cap_b = len(verts); verts.append(B + axis * 0.004)
    for ix in range(seg):
        faces.append((cap_a, (ix + 1) % seg, ix))
        base = rings * seg
        faces.append((cap_b, base + ix, base + (ix + 1) % seg))
    mid = (A + B) / 2
    return add_mesh(name, verts, faces, mat, center=mid)

def smoothstep(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- joints (rest pose)
# Character faces -Y. .L limbs at +X, .R at -X (character's left when facing -Y).
J = {
    "hips": ((0, 0, 0.52), (0, 0, 0.60)),
    "spine": ((0, 0, 0.60), (0, 0, 0.72)),
    "chest": ((0, 0, 0.72), (0, 0, 0.845)),
    "neck": ((0, 0, 0.845), (0, 0, 0.93)),
    "head": ((0, 0, 0.93), (0, 0, 1.12)),
}
for s, sx in (("L", 1), ("R", -1)):
    J[f"shoulder.{s}"] = ((sx * 0.06, 0, 0.83), (sx * 0.145, 0, 0.825))
    J[f"upperarm.{s}"] = ((sx * 0.145, 0, 0.825), (sx * 0.240, 0, 0.660))
    J[f"forearm.{s}"] = ((sx * 0.240, 0, 0.660), (sx * 0.286, -0.077, 0.512))
    J[f"hand.{s}"] = ((sx * 0.286, -0.077, 0.512), (sx * 0.316, -0.121, 0.396))
    J[f"thigh.{s}"] = ((sx * 0.085, 0, 0.54), (sx * 0.092, 0, 0.30))
    J[f"shin.{s}"] = ((sx * 0.092, 0, 0.30), (sx * 0.092, 0, 0.115))
    J[f"foot.{s}"] = ((sx * 0.092, 0, 0.115), (sx * 0.092, -0.135, 0.05))
J["eye.L"] = ((0.082, -0.16, 1.045), (0.082, -0.16, 1.095))
J["eye.R"] = ((-0.082, -0.16, 1.045), (-0.082, -0.16, 1.095))

PARENTS = {
    "hips": None, "spine": "hips", "chest": "spine", "neck": "chest",
    "head": "neck", "eye.L": "head", "eye.R": "head",
}
for s in ("L", "R"):
    PARENTS[f"shoulder.{s}"] = "chest"
    PARENTS[f"upperarm.{s}"] = f"shoulder.{s}"
    PARENTS[f"forearm.{s}"] = f"upperarm.{s}"
    PARENTS[f"hand.{s}"] = f"forearm.{s}"
    PARENTS[f"thigh.{s}"] = "hips"
    PARENTS[f"shin.{s}"] = f"thigh.{s}"
    PARENTS[f"foot.{s}"] = f"shin.{s}"

# ---------------------------------------------------------------- body geometry
HEAD_C = Vector((0, 0, 1.04))
HEAD_R = Vector((0.20, 0.185, 0.205))

def head_deform(u):
    p = Vector((HEAD_C.x + u.x * HEAD_R.x, HEAD_C.y + u.y * HEAD_R.y,
                HEAD_C.z + u.z * HEAD_R.z))
    if u.z < 0.05:
        t = smoothstep((-u.z + 0.05) / 0.95)
        f = 1.0 - 0.22 * t
        p.x *= f
        p.y = HEAD_C.y + (p.y - HEAD_C.y) * (1.0 - 0.18 * t)
    # gentle chin flatten
    if p.z < 0.87:
        p.z = 0.87 + (p.z - 0.87) * 0.6
    return p

head_ob, head_verts, _ = sphere_mesh("Head", HEAD_C, HEAD_R, MAT["skin"],
                                     seg=36, rings=26, deform=head_deform)
tube_mesh("Neck", (0, 0, 0.80), (0, 0, 0.95), 0.055, 0.05, MAT["skin"], seg=18, rings=3)

# ears
for s, sx in (("L", 1), ("R", -1)):
    sphere_mesh(f"Ear.{s}", (sx * 0.200, 0.012, 1.000), (0.040, 0.048, 0.058),
                MAT["skin"], seg=18, rings=12)
    sphere_mesh(f"EarInner.{s}", (sx * 0.219, 0.0, 1.002), (0.016, 0.030, 0.040),
                MAT["skin_dark"], seg=14, rings=10)

# hair cap with straight low hairline
def hair_keep(d):
    front = smoothstep((-d.y + 0.25) / 0.9)
    thresh = -0.62 + (0.26 + 0.62) * front
    return d.z > thresh

HAIR_C = Vector((0, 0.014, 1.065))
HAIR_R = Vector((0.22, 0.195, 0.21))

def hair_deform(u):
    p = Vector((HAIR_C.x + u.x * HAIR_R.x, HAIR_C.y + u.y * HAIR_R.y,
                HAIR_C.z + u.z * HAIR_R.z))
    # flatten the crown toward the reference's close crop (keep cap proud of scalp:
    # hair top must stay above head top 1.245 at centre)
    if u.z > 0.5:
        p.z = HAIR_C.z + (p.z - HAIR_C.z) * 0.90
    # tuck the bottom edge slightly toward the scalp
    front = smoothstep((-u.y + 0.25) / 0.9)
    thresh = -0.62 + 0.88 * front
    t = (u.z - thresh)
    if t < 0.12:
        k = 0.965 + 0.035 * max(0.0, t) / 0.12
        p = HEAD_C + (p - HEAD_C) * k
    return p

hair_ob, _, _ = sphere_mesh("Hair", HAIR_C, HAIR_R, MAT["hair"], seg=36, rings=26,
                            deform=hair_deform, keep=hair_keep)

# face placement via raycast on the evaluated head mesh
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
head_eval = head_ob.evaluated_get(dg)
head_mesh_eval = head_eval.to_mesh()

def face_point(direction, origin_offset=0.0):
    d = Vector(direction).normalized()
    hit, loc, normal, idx, *_rest = scene.ray_cast(dg, HEAD_C + d * 0.02, d)
    if not hit:
        return HEAD_C + d * 0.18, d
    return loc + normal * origin_offset, normal

def orient_from_normal(normal):
    """Rotation matrix mapping local -Y (face front) to normal, Z up-ish."""
    n = Vector(normal).normalized()
    up = Vector((0, 0, 1))
    if abs(n.dot(up)) > 0.9:
        up = Vector((0, 1, 0))
    x = up.cross(n).normalized()
    z = x.cross(-n).normalized()
    y = z.cross(x).normalized()  # local +Y points opposite front? build basis below
    # columns: local X -> x, local Y -> -n (front is -Y local), local Z -> z
    m = Matrix(((x.x, -n.x, z.x, 0), (x.y, -n.y, z.y, 0), (x.z, -n.z, z.z, 0), (0, 0, 0, 1)))
    return m

eye_groups = {}
for s, sx in (("L", 1), ("R", -1)):
    edir = Vector((sx * 0.36, -0.90, -0.16)).normalized()
    cpos, nrm = face_point(edir, origin_offset=-0.004)
    rot = orient_from_normal(nrm)
    # white of eye (tall oval, flattened top); iris fills almost all of it,
    # as in the reference (white shows only as a thin crescent)
    def white_deform(u, C=cpos):
        p = Vector((C.x + u.x * 0.052, C.y + u.y * 0.020, C.z + u.z * 0.062))
        if u.z > 0.55:
            p.z = C.z + (p.z - C.z) * 0.82
            p.x = C.x + (p.x - C.x) * 1.04
        return p
    sphere_mesh(f"EyeWhite.{s}", cpos, (0.052, 0.020, 0.062), MAT["eye_white"],
                seg=22, rings=16, rot=rot, deform=white_deform)
    ipos = cpos + nrm * 0.014 + Vector((-sx * 0.009, 0, 0))
    sphere_mesh(f"Iris.{s}", ipos, (0.051, 0.016, 0.061), MAT["iris"],
                seg=22, rings=16, rot=rot)
    ppos = cpos + nrm * 0.021 + Vector((-sx * 0.009, 0, -0.003))
    sphere_mesh(f"Pupil.{s}", ppos, (0.023, 0.010, 0.032), MAT["pupil"],
                seg=18, rings=12, rot=rot)
    hpos = ppos + nrm * 0.006 + Vector((-sx * 0.012, 0, 0.015))
    sphere_mesh(f"Highlight.{s}", hpos, (0.0105, 0.006, 0.0105), MAT["highlight"],
                seg=12, rings=8, rot=rot)
    eye_groups[s] = cpos
    # brow: short curved dash above eye
    bdir = Vector((sx * 0.37, -0.87, 0.21)).normalized()
    bpos, bnrm = face_point(bdir, origin_offset=0.004)
    brot = orient_from_normal(bnrm) @ Matrix.Rotation(math.radians(-sx * 3), 4, "Z")
    sphere_mesh(f"Brow.{s}", bpos, (0.052, 0.012, 0.014), MAT["brow"],
                seg=18, rings=10, rot=brot)

# nose + mouth
npos, nnrm = face_point(Vector((0.05, -1, -0.38)), origin_offset=0.001)
sphere_mesh("Nose", npos, (0.012, 0.010, 0.016), MAT["skin_dark"], seg=14, rings=10,
            rot=orient_from_normal(nnrm))
mpos, mnrm = face_point(Vector((-0.08, -0.92, -0.62)), origin_offset=-0.002)
mrot = orient_from_normal(mnrm) @ Matrix.Rotation(math.radians(-14), 4, "Z")
sphere_mesh("Mouth", mpos, (0.046, 0.013, 0.021), MAT["mouth"], seg=18, rings=12, rot=mrot)
tpos = mpos + mnrm * 0.008 + Vector((0, 0, 0.006))
sphere_mesh("Teeth", tpos, (0.030, 0.009, 0.012), MAT["teeth"], seg=16, rings=10, rot=mrot)

head_eval.to_mesh_clear()

# update eye bone rest positions to measured centres
for s in ("L", "R"):
    c = eye_groups[s]
    J[f"eye.{s}"] = ((c.x, c.y, c.z), (c.x, c.y, c.z + 0.05))

# ---------------------------------------------------------------- torso & clothing
def torso_deform(center, radii, taper=0.12, hem_z=None):
    C, R = Vector(center), Vector(radii)
    def f(u):
        s = 1.0 - taper * max(0.0, -u.z) + 0.05 * math.sin(math.pi * (u.z * 0.5 + 0.5))
        p = Vector((C.x + u.x * R.x * s, C.y + u.y * R.y * s, C.z + u.z * R.z))
        if hem_z is not None and p.z < hem_z:
            p.z = hem_z + (p.z - hem_z) * 0.25
        return p
    return f

sphere_mesh("Tee", (0, 0, 0.705), (0.148, 0.105, 0.21), MAT["white"],
            seg=28, rings=20,
            deform=torso_deform((0, 0, 0.705), (0.148, 0.105, 0.21), hem_z=0.53))

def shirt_keep(d):
    if d.y < -0.42:
        halfw = 0.24 + 0.14 * (1.0 - (d.z + 1.0) / 2.0)
        if abs(d.x) < halfw:
            return False
    return True

shirt_ob, _, _ = sphere_mesh("Shirt", (0, 0.004, 0.705), (0.168, 0.122, 0.205),
                             MAT["shirt"], seg=30, rings=22,
                             deform=torso_deform((0, 0.004, 0.705), (0.168, 0.122, 0.205), taper=0.10),
                             keep=shirt_keep)

# collar: flattened elliptical torus + front flaps
def collar_mesh():
    seg, tube_seg = 28, 12
    verts, faces = [], []
    for i in range(seg):
        th = 2 * math.pi * i / seg
        c = Vector((0.108 * math.cos(th), 0.084 * math.sin(th) + 0.002,
                    0.866 - 0.012 * max(0.0, -math.sin(th))))
        for j in range(tube_seg):
            ph = 2 * math.pi * j / tube_seg
            off = Vector((math.cos(th) * math.cos(ph) * 0.018,
                          math.sin(th) * math.cos(ph) * 0.018,
                          math.sin(ph) * 0.012))
            verts.append(c + off)
    for i in range(seg):
        for j in range(tube_seg):
            a = i * tube_seg + j
            b = i * tube_seg + (j + 1) % tube_seg
            c2 = ((i + 1) % seg) * tube_seg + (j + 1) % tube_seg
            d2 = ((i + 1) % seg) * tube_seg + j
            faces.append((a, b, c2, d2))
    # shirt collar has no band across the throat in the reference: keep back/sides only
    faces = [f for f in faces
             if sum(verts[i].y for i in f) / len(f) > -0.035]
    return add_mesh("Collar", verts, faces, MAT["collar"], center=(0, 0, 0.86))

def shirt_hem_rim():
    """Straight elliptical hem band (reference hem is straight across the hips,
    unlike the sphere's tapered pole). Front wedge omitted like the shirt shell."""
    seg, rings = 36, 3
    verts, faces = [], []
    levels = [(0.502, 0.150, 0.108), (0.555, 0.154, 0.111), (0.625, 0.160, 0.115)]
    for (z, rx, ry) in levels:
        for i in range(seg):
            th = 2 * math.pi * i / seg
            verts.append(Vector((rx * math.cos(th), 0.004 + ry * math.sin(th), z)))
    for ir in range(rings - 1):
        for i in range(seg):
            a = ir * seg + i; b = ir * seg + (i + 1) % seg
            c = (ir + 1) * seg + (i + 1) % seg; d = (ir + 1) * seg + i
            faces.append((a, b, c, d))
    faces = [f for f in faces
             if not (sum(verts[i].y for i in f) / len(f) < -0.05
                     and abs(sum(verts[i].x for i in f) / len(f)) < 0.075)]
    return add_mesh("ShirtHem", verts, faces, MAT["shirt"], center=(0, 0, 0.56))

shirt_hem_rim()
collar_mesh()
for s, sx in (("L", 1), ("R", -1)):
    # collar point: tapered tube from neck down the chest, flattened front-back
    flap = tube_mesh(f"CollarFlap.{s}",
                     (sx * 0.056, -0.088, 0.872), (sx * 0.084, -0.110, 0.772),
                     0.034, 0.007, MAT["collar"], seg=14, rings=4,
                     profile=lambda t: 1.0 - 0.25 * t)
    for v in flap.data.vertices:
        v.co.y = -0.098 + (v.co.y + 0.098) * 0.45
    flap.data.update()

# pelvis / trousers
def boxify(u, radii, center, power=0.62):
    C, R = Vector(center), Vector(radii)
    p = Vector((math.copysign(abs(u.x) ** power, u.x),
                math.copysign(abs(u.y) ** power, u.y),
                math.copysign(abs(u.z) ** power, u.z)))
    return Vector((C.x + p.x * R.x, C.y + p.y * R.y, C.z + p.z * R.z))

sphere_mesh("Pelvis", (0, 0, 0.60), (0.162, 0.105, 0.080), MAT["trousers"],
            seg=26, rings=18, deform=lambda u: boxify(u, (0.162, 0.105, 0.080), (0, 0, 0.60), 0.55))

for s, sx in (("L", 1), ("R", -1)):
    hip = J[f"thigh.{s}"]
    knee = J[f"shin.{s}"]
    sphere_mesh(f"ThighCloth.{s}", Vector(hip[0]).lerp(Vector(knee[0]), 0.5),
                (0.001, 0.001, 0.001), MAT["trousers"], seg=4, rings=2)  # placeholder removed below
    bpy.data.objects.remove(bpy.data.objects[f"ThighCloth.{s}"], do_unlink=True)
    tube_mesh(f"Thigh.{s}", (sx * 0.085, 0, 0.56), (sx * 0.092, 0, 0.30), 0.105, 0.090,
              MAT["trousers"], seg=22, rings=6,
              profile=lambda t: 1.0 + 0.10 * math.sin(math.pi * t))
    tube_mesh(f"ShinCloth.{s}", (sx * 0.092, 0, 0.30), (sx * 0.092, 0, 0.115), 0.090, 0.076,
              MAT["trousers"], seg=22, rings=6,
              profile=lambda t: 1.0 - 0.05 * t + 0.06 * math.sin(math.pi * t))
    tube_mesh(f"TrouserCuff.{s}", (sx * 0.092, 0, 0.175), (sx * 0.092, 0, 0.135), 0.076, 0.074,
              MAT["trousers"], seg=22, rings=2)
    # shoe: black upper + pale sole (foot points -Y)
    def shoe_deform(u, cx=sx * 0.092):
        p = boxify(u, (0.056, 0.112, 0.046), (cx, -0.052, 0.056), 0.55)
        if p.z < 0.020:
            p.z = 0.020 + (p.z - 0.020) * 0.15
        return p
    sphere_mesh(f"Shoe.{s}", (sx * 0.092, -0.052, 0.056), (0.056, 0.112, 0.046),
                MAT["shoe"], seg=24, rings=16, deform=shoe_deform)
    def sole_deform(u, cx=sx * 0.092):
        p = boxify(u, (0.060, 0.116, 0.018), (cx, -0.052, 0.020), 0.55)
        if p.z < 0.003:
            p.z = 0.003
        return p
    sphere_mesh(f"Sole.{s}", (sx * 0.092, -0.052, 0.020), (0.060, 0.116, 0.018),
                MAT["sole"], seg=24, rings=12, deform=sole_deform)

# arms: skin under short blue sleeves with white rolled cuffs
for s, sx in (("L", 1), ("R", -1)):
    sh = Vector(J[f"upperarm.{s}"][0]); el = Vector(J[f"upperarm.{s}"][1])
    wr = Vector(J[f"forearm.{s}"][1]); hd = Vector(J[f"hand.{s}"][1])
    sleeve_end = sh.lerp(el, 0.50)
    tube_mesh(f"Sleeve.{s}", sh - (el - sh).normalized() * 0.01, sleeve_end,
              0.070, 0.064, MAT["shirt"], seg=20, rings=4,
              profile=lambda t: 1.0 + 0.06 * math.sin(math.pi * t))
    cuff_end = sh.lerp(el, 0.74)
    tube_mesh(f"Cuff.{s}", sleeve_end, cuff_end, 0.072, 0.070, MAT["collar"],
              seg=20, rings=3, profile=lambda t: 1.0 + 0.18 * math.sin(math.pi * t))
    tube_mesh(f"UpperArmSkin.{s}", sleeve_end, el, 0.050, 0.043, MAT["skin"], seg=18, rings=4)
    tube_mesh(f"Forearm.{s}", el, wr, 0.043, 0.036, MAT["skin"], seg=18, rings=4,
              profile=lambda t: 1.0 + 0.08 * math.sin(math.pi * t * 0.7))
    # hand: flattened ball + thumb bump
    hc = wr.lerp(hd, 0.45)
    sphere_mesh(f"Hand.{s}", hc, (0.043, 0.049, 0.058), MAT["skin"], seg=20, rings=14,
                deform=lambda u, C=hc: Vector((C.x + u.x * 0.043, C.y + u.y * 0.049,
                                                C.z + u.z * 0.058 - 0.008 * max(0.0, -u.x * u.y))))
    thumb_c = hc + Vector((-sx * 0.030, -0.030, -0.018))
    sphere_mesh(f"Thumb.{s}", thumb_c, (0.016, 0.020, 0.026), MAT["skin"], seg=14, rings=10)

# solidify hair + shirt (thickness), baked now so export needs no modifiers
def bake_solidify(ob, thickness):
    mod = ob.modifiers.new("Thickness", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 0.0
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    with bpy.context.temp_override(object=ob, active_object=ob,
                                   selected_objects=[ob]):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    ob.select_set(False)

bake_solidify(hair_ob, 0.005)
# NOTE: shirt shell stays single-sided; Solidify crashes on this open shell in 5.3
# and a 5mm-thick edge is invisible at the 56-76px display size.

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("MascotRig")
arm = bpy.data.objects.new("MascotRig", arm_data)
scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
ebones = {}
for name, (h, t) in J.items():
    eb = arm_data.edit_bones.new(name)
    eb.head = h
    eb.tail = t
    ebones[name] = eb
for name, parent in PARENTS.items():
    if parent:
        ebones[name].parent = ebones[parent]
        ebones[name].use_connect = False
bpy.ops.object.mode_set(mode="OBJECT")

# log bone local axes (world directions of local X/Y/Z) for pose authoring
for name in ("hips", "spine", "chest", "head", "upperarm.L", "forearm.L",
             "thigh.L", "shin.L", "eye.L"):
    m = arm_data.bones[name].matrix_local
    print(f"BONEAXES {name}: X={tuple(round(v,2) for v in m.col[0].xyz)} "
          f"Y={tuple(round(v,2) for v in m.col[1].xyz)} Z={tuple(round(v,2) for v in m.col[2].xyz)}")

# ---------------------------------------------------------------- skinning
def dist_point_segment(p, a, b):
    ab = b - a
    t = 0.0 if ab.length_squared == 0 else max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length

SEGMENTS = {n: (Vector(h), Vector(t)) for n, (h, t) in J.items()}
EYE_BONES = {"EyeWhite.L": "eye.L", "Iris.L": "eye.L", "Pupil.L": "eye.L",
             "Highlight.L": "eye.L", "EyeWhite.R": "eye.R", "Iris.R": "eye.R",
             "Pupil.R": "eye.R", "Highlight.R": "eye.R"}

for ob in list(scene.objects):
    if ob.type != "MESH":
        continue
    groups = {}
    if ob.name in EYE_BONES:
        vg = ob.vertex_groups.new(name=EYE_BONES[ob.name])
        vg.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
    else:
        # meshes spanning joints must not grab distant bones (shirt spikes when
        # arms raise with distance-based weights)
        TORSO_BONES = {"hips", "spine", "chest", "neck", "shoulder.L", "shoulder.R"}
        allowed = None
        if ob.name in ("Shirt", "ShirtHem", "Tee", "Pelvis"):
            allowed = TORSO_BONES
        elif ob.name.startswith("Collar"):
            allowed = {"chest", "neck", "head"}
        elif ob.name in ("Hair", "Head"):
            allowed = {"head", "neck", "chest"}
        for v in ob.data.vertices:
            p = v.co
            scored = []
            for bname, (a, b) in SEGMENTS.items():
                if bname.startswith("eye."):
                    continue
                if allowed is not None and bname not in allowed:
                    continue
                scored.append((dist_point_segment(p, a, b), bname))
            scored.sort()
            total = 0.0
            ws = []
            for d, bname in scored[:4]:
                w = 1.0 / ((d + 0.025) ** 2)
                ws.append((bname, w))
                total += w
            for bname, w in ws:
                if bname not in groups:
                    groups[bname] = ob.vertex_groups.new(name=bname)
                groups[bname].add([v.index], w / total, "REPLACE")
    mod = ob.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    ob.parent = arm
    ob.matrix_parent_inverse = Matrix.Identity(4)

# ---------------------------------------------------------------- animation
pbones = arm.pose.bones

def ensure_action(name):
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    try:
        if len(act.layers) == 0:
            layer = act.layers.new(name="Layer")
        else:
            layer = act.layers[0]
        if len(layer.strips) == 0:
            layer.strips.new(type="KEYFRAME")
    except Exception as e:
        print("ACTIONSETUP", name, "ERR", e)
    try:
        slot = act.slots.new(id_type="OBJECT", name=arm.name)
        arm.animation_data_create()
        arm.animation_data.action = act
        arm.animation_data.action_slot = slot
    except Exception as e:
        print("SLOT", name, "ERR", e)
        arm.animation_data_create()
        arm.animation_data.action = act
    return act

def reset_pose():
    for pb in pbones:
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = Quaternion()
        pb.location = (0, 0, 0)
        pb.scale = (1, 1, 1)

R_ARM_BONES = {"upperarm.R", "forearm.R", "shoulder.R", "hand.R"}

def quat_from_spec(spec, bone=None):
    """Local X rotation swings both arms forward(-)/backward(+) — verified by
    probing upperarm.R world directions in the built rig (no mirroring needed)."""
    q = Quaternion()
    axes = {"X": Vector((1, 0, 0)), "Y": Vector((0, 1, 0)), "Z": Vector((0, 0, 1))}
    for axis, deg in spec:
        q = Quaternion(axes[axis], math.radians(deg)) @ q
    return q

def apply_pose(spec):
    """spec: bone -> list[(axis,deg)] rotations; special keys:
       'hips_loc' -> (x,y,z) local location; 'eyeL_squash','eyeR_squash' -> scale Y."""
    reset_pose()
    for bone, val in spec.items():
        if bone == "hips_loc":
            pbones["hips"].location = val
        elif bone in ("eye.L", "eye.R") and isinstance(val, (int, float)):
            pbones[bone].scale = (1.0, val, 1.0)
        elif bone == "chest_scale":
            pbones["chest"].scale = val
        else:
            pbones[bone].rotation_quaternion = quat_from_spec(val)

def key_pose(frame):
    for pb in pbones:
        pb.keyframe_insert("rotation_quaternion", frame=frame)
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("scale", frame=frame)

def lerp_spec(a, b, t):
    out = {}
    keys = set(a) | set(b)
    for k in keys:
        va, vb = a.get(k), b.get(k)
        if isinstance(va, (int, float)) and isinstance(vb, (int, float)):
            out[k] = va + (vb - va) * t
        elif isinstance(va, tuple) and va and isinstance(va[0], tuple):
            # rotation spec lists: convert both to quaternions and slerp via stored quat
            qa = quat_from_spec(va or [], bone=k)
            qb = quat_from_spec(vb or [], bone=k)
            out[k] = qa.slerp(qb, t)
        elif isinstance(va, tuple) and isinstance(vb, tuple):
            out[k] = tuple(va[i] + (vb[i] - va[i]) * t for i in range(len(va)))
        else:
            out[k] = va if va is not None else vb
    return out

def apply_mixed(spec):
    reset_pose()
    for bone, val in spec.items():
        if bone == "hips_loc":
            pbones["hips"].location = val
        elif bone in ("eye.L", "eye.R") and isinstance(val, (int, float)):
            pbones[bone].scale = (1.0, val, 1.0)
        elif bone == "chest_scale":
            pbones["chest"].scale = val
        elif isinstance(val, Quaternion):
            pbones[bone].rotation_quaternion = val
        else:
            pbones[bone].rotation_quaternion = quat_from_spec(val, bone=bone)

def animate(name, keyposes, step=2):
    """keyposes: [(frame, spec), ...]; samples with smoothstep easing between keys."""
    act = ensure_action(name)
    frames = [f for f, _ in keyposes]
    f0, f1 = min(frames), max(frames)
    f = f0
    sampled = list(range(f0, f1 + 1, step))
    if sampled[-1] != f1:
        sampled.append(f1)
    for fr in sampled:
        # find surrounding keys
        prev = keyposes[0]
        nxt = keyposes[-1]
        for i in range(len(keyposes) - 1):
            if keyposes[i][0] <= fr <= keyposes[i + 1][0]:
                prev, nxt = keyposes[i], keyposes[i + 1]
                break
        span = max(1, nxt[0] - prev[0])
        t = smoothstep((fr - prev[0]) / span) if nxt[0] != prev[0] else 0.0
        apply_mixed(lerp_spec(prev[1], nxt[1], t))
        key_pose(fr)
    print(f"CLIP {name}: frames {f0}-{f1} keys={len(sampled)}")
    return act

def cyc(t, phase=0.0):
    return math.sin(2 * math.pi * t + phase)

# ---- gait generator (analytic, loopable) ----
def gait(name, total_frames, thigh_amp, shin_amp, arm_amp, elbow_base, lean,
         bob, twist=4.0):
    keys = []
    steps = 24
    for i in range(steps + 1):
        t = i / steps
        fr = 1 + int(round(t * (total_frames - 1)))
        sL = cyc(t, 0.0)
        sR = cyc(t, math.pi)
        spec = {
            "thigh.L": [("X", -thigh_amp * sL)],
            "thigh.R": [("X", -thigh_amp * sR)],
            "shin.L": [("X", shin_amp * max(0.0, cyc(t, 2.1)))],
            "shin.R": [("X", shin_amp * max(0.0, cyc(t, 2.1 + math.pi)))],
            "foot.L": [("X", -(thigh_amp * sL * 0.25))],
            "foot.R": [("X", -(thigh_amp * sR * 0.25))],
            "upperarm.L": [("X", arm_amp * sL)],
            "upperarm.R": [("X", arm_amp * sR)],
            "forearm.L": [("X", elbow_base + 8 * sR)],
            "forearm.R": [("X", elbow_base + 8 * sL)],
            "spine": [("X", lean * 0.45), ("Y", twist * sL)],
            "chest": [("X", lean * 0.55), ("Y", -twist * 0.7 * sL)],
            "head": [("X", -lean * 0.55), ("Y", twist * 0.3 * sL)],
            "shoulder.L": [("X", arm_amp * 0.18 * sL)],
            "shoulder.R": [("X", arm_amp * 0.18 * sR)],
            "hips_loc": (0.004 * sL, bob * (0.5 + 0.5 * math.cos(4 * math.pi * t)) - bob * 0.5, 0),
        }
        keys.append((fr, spec))
    return animate(name, keys, step=1)

# ---- clips ----
# Idle: breathing + sway + two blinks (120f)
idle_keys = []
for i in range(25):
    t = i / 24
    fr = 1 + int(round(t * 119))
    br = math.sin(2 * math.pi * t)
    l, r = 1.0, 1.0
    for bc in (36, 96):
        if bc - 3 <= fr <= bc + 3:
            l = r = 0.12 if abs(fr - bc) <= 1 else 0.45
    idle_keys.append((fr, {
        "spine": [("X", 2.0 * br)], "head": [("X", 2.5 * br), ("Z", 1.5 * math.sin(math.pi * t))],
        "chest_scale": (1 + 0.018 * br, 1, 1 + 0.018 * br),
        "upperarm.L": [("X", 2.0 * br)], "upperarm.R": [("X", 2.0 * br)],
        "forearm.L": [("X", -6 + 1.5 * br)], "forearm.R": [("X", -6 + 1.5 * br)],
        "hips_loc": (0, 0.003 * br, 0),
        "eye.L": l, "eye.R": r,
    }))
animate("Idle", idle_keys, step=2)

gait("Walk", 30, thigh_amp=26, shin_amp=34, arm_amp=18, elbow_base=-16, lean=4, bob=0.014, twist=4)
gait("Run", 18, thigh_amp=47, shin_amp=72, arm_amp=32, elbow_base=-64, lean=15, bob=0.030, twist=7)

animate("Jump", [
    (1, {"hips_loc": (0, 0, 0)}),
    (4, {"hips_loc": (0, -0.105, 0), "thigh.L": [("X", -34)], "thigh.R": [("X", -34)],
         "shin.L": [("X", 52)], "shin.R": [("X", 52)],
         "spine": [("X", 12)], "chest": [("X", 8)], "head": [("X", -10)],
         "upperarm.L": [("X", 26)], "upperarm.R": [("X", 26)],
         "forearm.L": [("X", -10)], "forearm.R": [("X", -10)]}),
    (8, {"hips_loc": (0, 0.03, 0), "thigh.L": [("X", 6)], "thigh.R": [("X", 6)],
         "shin.L": [("X", 8)], "shin.R": [("X", 8)],
         "spine": [("X", -4)], "chest": [("X", -4)], "head": [("X", 4)],
         "upperarm.L": [("X", -150)], "upperarm.R": [("X", -150)],
         "forearm.L": [("X", -16)], "forearm.R": [("X", -16)]}),
    (11, {"hips_loc": (0, 0.165, 0), "thigh.L": [("X", -26)], "thigh.R": [("X", -26)],
          "shin.L": [("X", 62)], "shin.R": [("X", 62)],
          "spine": [("X", 2)], "chest": [("X", 2)], "head": [("X", -2)],
          "upperarm.L": [("X", -138)], "upperarm.R": [("X", -138)],
          "forearm.L": [("X", -24)], "forearm.R": [("X", -24)],
          "foot.L": [("X", 18)], "foot.R": [("X", 18)]}),
    (15, {"hips_loc": (0, 0.05, 0), "thigh.L": [("X", -8)], "thigh.R": [("X", -8)],
          "shin.L": [("X", 16)], "shin.R": [("X", 16)],
          "upperarm.L": [("X", -60)], "upperarm.R": [("X", -60)],
          "forearm.L": [("X", -26)], "forearm.R": [("X", -26)]}),
    (18, {"hips_loc": (0, -0.075, 0), "thigh.L": [("X", -26)], "thigh.R": [("X", -26)],
          "shin.L": [("X", 48)], "shin.R": [("X", 48)],
          "spine": [("X", 10)], "chest": [("X", 6)], "head": [("X", -8)],
          "upperarm.L": [("X", 14)], "upperarm.R": [("X", 14)]}),
    (21, {"hips_loc": (0, 0, 0)}),
], step=1)

animate("Land", [
    (1, {"hips_loc": (0, 0.02, 0), "thigh.L": [("X", -18)], "thigh.R": [("X", -18)],
         "shin.L": [("X", 28)], "shin.R": [("X", 28)],
         "upperarm.L": [("X", -70)], "upperarm.R": [("X", -70)]}),
    (4, {"hips_loc": (0, -0.085, 0), "thigh.L": [("X", -30)], "thigh.R": [("X", -30)],
         "shin.L": [("X", 56)], "shin.R": [("X", 56)],
         "spine": [("X", 13)], "chest": [("X", 8)], "head": [("X", -10)],
         "upperarm.L": [("X", 18)], "upperarm.R": [("X", 18)],
         "forearm.L": [("X", -14)], "forearm.R": [("X", -14)]}),
    (8, {"hips_loc": (0, -0.115, 0), "thigh.L": [("X", -36)], "thigh.R": [("X", -36)],
         "shin.L": [("X", 64)], "shin.R": [("X", 64)],
         "spine": [("X", 16)], "chest": [("X", 9)], "head": [("X", -12)],
         "upperarm.L": [("Z", 34)], "upperarm.R": [("Z", 34)],
         "forearm.L": [("X", -18)], "forearm.R": [("X", -18)]}),
    (12, {"hips_loc": (0, -0.02, 0), "thigh.L": [("X", -10)], "thigh.R": [("X", -10)],
          "shin.L": [("X", 20)], "shin.R": [("X", 20)],
          "spine": [("X", 5)], "upperarm.L": [("X", 4)], "upperarm.R": [("X", 4)]}),
    (15, {"hips_loc": (0, 0, 0)}),
], step=1)

animate("Slide", [
    (1, {"hips_loc": (0, 0, 0)}),
    (6, {"hips_loc": (0, -0.15, 0), "thigh.L": [("X", -72)], "thigh.R": [("X", -64)],
         "shin.L": [("X", 10)], "shin.R": [("X", 18)],
         "spine": [("X", -13)], "chest": [("X", -7)], "head": [("X", -6)],
         "upperarm.L": [("Z", 52), ("X", 14)], "upperarm.R": [("Z", 52), ("X", 14)],
         "forearm.L": [("X", -12)], "forearm.R": [("X", -12)]}),
    (16, {"hips_loc": (0, -0.145, 0), "thigh.L": [("X", -70)], "thigh.R": [("X", -62)],
          "shin.L": [("X", 12)], "shin.R": [("X", 20)],
          "spine": [("X", -12)], "chest": [("X", -7)], "head": [("X", -5)],
          "upperarm.L": [("Z", 50), ("X", 12)], "upperarm.R": [("Z", 50), ("X", 12)],
          "forearm.L": [("X", -10)], "forearm.R": [("X", -10)]}),
    (24, {"hips_loc": (0, 0, 0)}),
], step=1)

inspect_keys = []
for i in range(16):
    t = i / 15
    fr = 1 + int(round(t * 74))
    raise_amt = smoothstep(min(1.0, t / 0.3)) * (1 - smoothstep(max(0.0, (t - 0.8) / 0.2)))
    inspect_keys.append((fr, {
        "spine": [("X", 5 + 4 * raise_amt)],
        "chest": [("X", 3 + 3 * raise_amt)],
        "head": [("X", 2 + 5 * raise_amt), ("Y", 11 * math.sin(2 * math.pi * t * 0.8) * raise_amt),
                 ("Z", 3 * math.sin(2 * math.pi * t))],
        "upperarm.R": [("X", -34 * raise_amt)],
        "forearm.R": [("X", -8 - 52 * raise_amt)],
        "upperarm.L": [("X", 4 - 6 * raise_amt)],
        "forearm.L": [("X", -22 - 8 * raise_amt)],
        "hips_loc": (0.004 * math.sin(math.pi * t), -0.012 * raise_amt, 0),
    }))
animate("Inspect", inspect_keys, step=2)

point_keys = []
for i in range(13):
    t = i / 12
    fr = 1 + int(round(t * 47))
    amt = smoothstep(min(1.0, t / 0.25)) * (1 - smoothstep(max(0.0, (t - 0.78) / 0.22)))
    point_keys.append((fr, {
        "spine": [("X", 7 * amt)], "chest": [("X", 4 * amt), ("Y", -6 * amt)],
        "head": [("X", 4 * amt), ("Y", -14 * amt)],
        "upperarm.R": [("X", -82 * amt)],
        "forearm.R": [("X", -6 - 4 * amt + 3 * math.sin(6 * math.pi * t) * amt)],
        "hand.R": [("X", -10 * amt)],
        "upperarm.L": [("X", 8 * amt)], "forearm.L": [("X", -20 * amt)],
        "hips_loc": (0, -0.008 * amt, 0),
    }))
animate("Point", point_keys, step=2)

wave_keys = []
for i in range(16):
    t = i / 15
    fr = 1 + int(round(t * 59))
    amt = smoothstep(min(1.0, t / 0.18)) * (1 - smoothstep(max(0.0, (t - 0.82) / 0.18)))
    wave_keys.append((fr, {
        "upperarm.R": [("Z", 152 * amt), ("X", -8 * amt)],
        "forearm.R": [("Z", (14 + 10 * math.sin(4 * math.pi * t)) * amt), ("X", -6 * amt)],
        "hand.R": [("X", 18 * math.sin(4 * math.pi * t + 0.6) * amt)],
        "head": [("Z", 6 * amt), ("X", -3 * amt + 1.5 * math.sin(2 * math.pi * t))],
        "upperarm.L": [("X", 4 * amt)], "forearm.L": [("X", -16 * amt)],
        "hips_loc": (0, 0.004 * abs(math.sin(2 * math.pi * t)) * amt, 0),
    }))
animate("Wave", wave_keys, step=2)

# restore T-ish rest for saving / turnaround default
reset_pose()
arm.animation_data.action = bpy.data.actions.get("Idle") if bpy.data.actions.get("Idle") else None
scene.frame_set(1)

# ---------------------------------------------------------------- stats + save + export
total_tris = 0
for ob in scene.objects:
    if ob.type == "MESH":
        total_tris += len(ob.data.polygons) * 0  # placeholder, computed below properly
# proper tri count
total_tris = 0
for ob in scene.objects:
    if ob.type == "MESH":
        me = ob.data
        me.calc_loop_triangles()
        total_tris += len(me.loop_triangles)
print(f"STATS meshes={sum(1 for o in scene.objects if o.type=='MESH')} tris={total_tris}")
print("ACTIONS:", [a.name for a in bpy.data.actions])

os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print("SAVED BLEND", OUT_BLEND)

props = {}
try:
    rt = bpy.ops.export_scene.gltf.get_rna_type()
    props = {p.identifier for p in rt.properties}
    print("GLTF PROPS:", sorted(props))
except Exception as e:
    print("GLTF PROPS ERR", e)

kw = dict(filepath=OUT_GLB, export_format="GLB", use_selection=False,
          export_yup=True, export_animations=True)
for k, v in (("export_animation_mode", "ACTIONS"), ("export_force_sampling", True),
             ("export_apply", False), ("export_frame_range", False),
             ("export_nla_strips", False), ("export_optimize_animation_size", True)):
    if k in props:
        kw[k] = v
try:
    bpy.ops.export_scene.gltf(**kw)
    print("EXPORTED GLB", OUT_GLB, os.path.getsize(OUT_GLB))
except Exception as e:
    print("EXPORT ERR", e)
    raise
