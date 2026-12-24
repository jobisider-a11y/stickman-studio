"""Gear-train reduction machine (inspired by Arthur Ganson's "Machine with Concrete").

A motor spins the first gear fast; each compound stage (10-tooth pinion -> 30-tooth gear) turns 3x slower,
so the camera glides along the train from a blur to a gear that is set in a concrete block (front quarter cut away).
Top-down 3/4 view, 9:16 1080x1920, 30 fps, EEVEE.

  Blender -b -P gear_train.py -- OUT_DIR [--frames 1,150,280] [--scale 50] [--size 720x1280]
Writes OUT_DIR/0001.jpg ... (renders stay out of git).
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "build/blender")
FRAMES = None; SCALE = 100
if "--frames" in argv: FRAMES = [int(x) for x in argv[argv.index("--frames") + 1].split(",")]
if "--scale" in argv: SCALE = int(argv[argv.index("--scale") + 1])
SIZE = (1080, 1920)
if "--size" in argv: SIZE = tuple(int(v) for v in argv[argv.index("--size") + 1].split("x"))   # e.g. 720x1280 for faster tests
SAMPLES = int(argv[argv.index("--samples") + 1]) if "--samples" in argv else 48   # EEVEE samples: 48 = final, 16 = fast
FAST = "--fast" in argv   # preset: 16 samples, soft shadows off; ~2x faster, near-identical look (motion blur kept)

FPS, N_FRAMES = 30, 300
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, N_FRAMES
scene.render.fps = FPS

# ---------------- materials ----------------
def mat(name, color, metal=0.0, rough=0.4, emit=None, es=1.0, noise=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    if noise:  # mottled surface (concrete): noise -> colour ramp -> base colour
        tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = noise
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (color[0] * 0.55, color[1] * 0.55, color[2] * 0.55, 1)
        ramp.color_ramp.elements[1].color = (*color, 1)
        nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m

GOLD = mat("Gold", (1.0, 0.55, 0.12), metal=1.0, rough=0.24)
STEEL = mat("Steel", (0.75, 0.78, 0.84), metal=1.0, rough=0.28)
DARKSTEEL = mat("DarkSteel", (0.12, 0.13, 0.15), metal=1.0, rough=0.35)
CONCRETE = mat("Concrete", (0.3, 0.3, 0.29), rough=0.92, noise=18)
CUT = mat("CutFace", (0.5, 0.05, 0.02), rough=0.6, emit=(0.8, 0.08, 0.02), es=0.12)
BASE = mat("Base", (0.012, 0.015, 0.02), rough=0.75)
LED = mat("Led", (0.2, 0.9, 1.0), emit=(0.24, 0.88, 1.0), es=6.0)

# ---------------- geometry ----------------
MOD = 0.1
def gear_mesh(name, teeth, width):
    rp = MOD * teeth / 2; ra, rf = rp + MOD, rp - 1.25 * MOD
    bm = bmesh.new(); step = 2 * math.pi / teeth; pts = []
    for i in range(teeth):
        for frac, r in ((0.0, rf), (0.18, rf), (0.32, ra), (0.68, ra), (0.82, rf)):
            a = (i + frac) * step; pts.append((r * math.cos(a), r * math.sin(a)))
    face = bm.faces.new([bm.verts.new((x, y, -width / 2)) for x, y in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, width))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return me, rp

def add(ob):
    scene.collection.objects.link(ob); return ob

def bevel(ob, w=0.012):
    b = ob.modifiers.new("Bevel", "BEVEL"); b.width = w; b.segments = 2; b.limit_method = "ANGLE"

def gear(name, teeth, width, material, loc, hub=0.0):
    me, rp = gear_mesh(name, teeth, width); ob = add(bpy.data.objects.new(name, me))
    ob.data.materials.append(material); ob.location = loc; bevel(ob)
    if hub:  # spokes look: 4 round cut-outs lighten the big gears
        for k in range(4):
            a = k * math.pi / 2 + math.pi / 4
            bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=hub, depth=width * 4, location=(0, 0, 0))
            c = bpy.context.active_object; c.location = (math.cos(a) * rp * 0.55, math.sin(a) * rp * 0.55, 0)
            c.parent = ob; c.hide_render = c.hide_viewport = True
            bo = ob.modifiers.new(f"Hole{k}", "BOOLEAN"); bo.operation = "DIFFERENCE"; bo.object = c; bo.solver = "EXACT"
        ob.modifiers.move(ob.modifiers.find("Bevel"), len(ob.modifiers) - 1)
    return ob, rp

def cyl(r, depth, loc, material, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.active_object; o.data.materials.append(material); return o

NB, NP = 30, 10            # big gear / pinion teeth -> each stage 3x slower
W, LAYER = 0.26, 0.32      # gear width, layer spacing (z)
STAGES = 8                 # shafts 0..7, the last one is in concrete
D = MOD * (NB + NP) / 2    # centre distance = 2.0
ANG = [math.radians(90 + (26 if i % 2 == 0 else -26)) for i in range(STAGES)]
P = [Vector((0, 0, 0))]
for i in range(STAGES - 1): P.append(P[-1] + Vector((math.cos(ANG[i]) * D, math.sin(ANG[i]) * D, 0)))
cx = (max(q.x for q in P) + min(q.x for q in P)) / 2
P = [p - Vector((cx, 0, 0)) for p in P]  # centre the zigzag on x = 0

OMEGA0 = 2 * math.pi * 2.5    # motor: 2.5 rev/s (blurs on purpose)
def shaft_angle(i, t):        # each stage: x(1/3), direction alternates
    return OMEGA0 * t * ((-NP / NB) ** i)

stepP, stepB = 2 * math.pi / NP, 2 * math.pi / NB
rot_objs = []  # (object, shaft index, phase)
for i in range(STAGES):
    lb = (i % 2)                       # big gear layer
    zb = lb * LAYER
    big, rb = gear(f"Big{i}", NB, W, GOLD, (P[i].x, P[i].y, zb), hub=0.36)
    # phase: big gear i has a gap facing the pinion of shaft i-1
    if i == 0: phB = 0.0
    else:
        th = math.atan2(P[i - 1].y - P[i].y, P[i - 1].x - P[i].x)
        # gap centre at th when shaft angle(i,0)=0 ... gap centres sit at k*stepB
        phB = th
    rot_objs.append((big, i, phB))
    if i < STAGES - 1:
        zp = (1 - lb) * LAYER
        pin, _ = gear(f"Pin{i}", NP, W, STEEL, (P[i].x, P[i].y, zp))
        th = math.atan2(P[i + 1].y - P[i].y, P[i + 1].x - P[i].x)
        rot_objs.append((pin, i, th - 0.5 * stepP))   # tooth centre faces the next big gear
        top = max(zb, zp)
    else:
        top = zb
    # shaft + collar
    cyl(0.12, 1.0, (P[i].x, P[i].y, 0.1), STEEL)
    cyl(0.2, 0.08, (P[i].x, P[i].y, top + W / 2 + 0.04), DARKSTEEL)

# keep meshing exact: big gear i turns with shaft i; pinion phase offsets match the rolling contact
bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
for ob, i, ph in rot_objs:
    for f in (-29, N_FRAMES + 1):   # starts before frame 1 so frame 1 already has motion blur
        t = (f - 1) / FPS
        # a big gear driven by pinion i-1 rolls opposite: its own shaft angle already includes that
        ob.rotation_euler.z = ph + shaft_angle(i, t)
        ob.keyframe_insert("rotation_euler", index=2, frame=f)

# meshing stays exact: shaft i+1 turns -NP/NB times shaft i, so tooth/gap alignment at each contact is constant

# motor housing under shaft 0 with a glowing ring
m = cyl(0.75, 0.6, (P[0].x, P[0].y, -0.55), DARKSTEEL, 64)
cyl(0.78, 0.05, (P[0].x, P[0].y, -0.33), LED, 64)

# base plate
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (P[0].y + P[-1].y) / 2, -0.9))
bp = bpy.context.active_object; bp.scale = (12, P[-1].y + 14, 0.4); bp.data.materials.append(BASE)

# concrete block around the last gear; its front half is cut away so the gear emerges from the red section face
last = P[-1]
bpy.ops.mesh.primitive_cube_add(size=1, location=(last.x, last.y + 0.4, 0.05))
cb = bpy.context.active_object; cb.scale = (4.4, 4.6, 1.5); cb.data.materials.append(CONCRETE); bevel(cb, 0.03)
bpy.ops.mesh.primitive_cube_add(size=1, location=(last.x, last.y - 1.5, 0.6))
cutter = bpy.context.active_object; cutter.scale = (5.0, 3.0, 1.8); cutter.data.materials.append(CUT)
cutter.hide_render = cutter.hide_viewport = True
bo = cb.modifiers.new("Cutaway", "BOOLEAN"); bo.operation = "DIFFERENCE"; bo.object = cutter; bo.solver = "EXACT"
try: bo.material_mode = "TRANSFER"
except Exception: pass
cb.modifiers.move(cb.modifiers.find("Cutaway"), 0)

# ---------------- world + lights ----------------
world = bpy.data.worlds.new("World"); scene.world = world; world.use_nodes = True
bgn = world.node_tree.nodes["Background"]; bgn.inputs["Color"].default_value = (0.010, 0.014, 0.022, 1); bgn.inputs["Strength"].default_value = 1.0

def area(name, loc, energy, size, color, target):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = color
    o = add(bpy.data.objects.new(name, l)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

mid = (0, P[-1].y / 2, 0)
area("Key", (6, -3, 9), 4500, 7, (1.0, 0.9, 0.78), (0, 3, 0))
area("Key2", (6, P[-1].y - 2, 8), 3500, 7, (1.0, 0.9, 0.78), (0, P[-1].y, 0))
area("Fill", (-8, P[-1].y / 2, 5), 1800, 10, (0.55, 0.72, 1.0), mid)
area("Rim", (0, P[-1].y + 7, 4), 3000, 8, (0.7, 0.85, 1.0), mid)

# ---------------- camera ----------------
cd = bpy.data.cameras.new("Cam"); cd.lens = 35
cam = add(bpy.data.objects.new("Cam", cd)); scene.camera = cam
tgt = add(bpy.data.objects.new("Target", None))
tc = cam.constraints.new("TRACK_TO"); tc.target = tgt; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
cd.dof.use_dof = True; cd.dof.focus_object = tgt; cd.dof.aperture_fstop = 2.8

bpy.context.preferences.edit.keyframe_new_interpolation_type = "BEZIER"
def ckey(t, target, offset):
    f = round(t * FPS) + 1
    tgt.location = target; tgt.keyframe_insert("location", frame=f)
    cam.location = Vector(target) + Vector(offset); cam.keyframe_insert("location", frame=f)

Y0, YL = P[0].y, P[-1].y
ckey(0.0, (P[0].x, Y0 + 0.5, 0.2), (0.9, -3.0, 3.6))      # hook: tight on the blurred motor gear
ckey(2.8, ((P[0].x + P[1].x) / 2, Y0 + 1.2, 0.2), (0.8, -3.7, 4.4))
ckey(6.6, (last.x * 0.4, YL - 1.6, 0.1), (0.7, -4.6, 5.6))      # glide down the train
ckey(10.0, (last.x, YL + 0.2, 0.3), (0.3, -4.0, 5.0))     # settle on the concrete

# ---------------- render ----------------
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try: scene.render.engine = eng; break
    except TypeError: continue
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = SIZE[0], SIZE[1], SCALE
r.use_motion_blur = True
try: r.motion_blur_shutter = 0.6
except Exception: pass
if FAST:
    for o in bpy.data.lights:
        try: o.use_soft_shadow = False
        except Exception: pass
    try: scene.eevee.shadow_ray_count = 1; scene.eevee.shadow_step_count = 4
    except Exception: pass
try:
    scene.eevee.taa_render_samples = 16 if FAST and "--samples" not in argv else SAMPLES
    scene.eevee.use_shadows = True
except Exception: pass
try:
    scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
r.image_settings.file_format = "JPEG"; r.image_settings.quality = 94
os.makedirs(OUT, exist_ok=True)
r.filepath = os.path.join(OUT, "####")
if FRAMES:
    for f in FRAMES:
        scene.frame_set(f); r.filepath = os.path.join(OUT, f"{f:04d}"); bpy.ops.render.render(write_still=True)
        print("WROTE", r.filepath)
else:
    bpy.ops.render.render(animation=True)
    print("WROTE ANIMATION", OUT)
