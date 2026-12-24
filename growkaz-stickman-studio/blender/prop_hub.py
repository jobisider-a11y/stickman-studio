"""Hero hub for the feathering-propeller Short: 3 blades, cut-open spinner and hub (piston, spring, blade roots), engine cowl.
The propeller axis is Y; the camera sits on the -Y side (in front of the airplane). 9:16 1080x1920, 30 fps, EEVEE.

  Blender -b -P prop_hub.py -- OUT_DIR [--shot hook] [--frames 1,45] [--scale 50] [--fast]
Shots (one hub for all): hook = windmilling + drag arrows; gov = governor X-ray; feather = blades turn edge-on;
hold / loss = oil pressure holding the blades vs oil lost (844 and 1076 px tall, stacked into build/blender/oil with ffmpeg vstack); late = pins locked.
"""
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
OUT = os.path.abspath(argv[0] if argv else "build/blender")
FRAMES = [int(x) for x in opt("--frames", "").split(",") if x]
SCALE, FAST, SHOT = int(opt("--scale", 100)), "--fast" in argv, opt("--shot", "hook")
FPS = 30
N_FRAMES = int(opt("--n", {"hook": 216, "gov": 316, "feather": 260, "hold": 202, "loss": 202, "late": 367}[SHOT]))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end, sc.render.fps = 1, N_FRAMES, FPS
link = lambda o: (sc.collection.objects.link(o), o)[1]

def mat(name, color, metal=0.0, rough=0.4, emit=None, es=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    return m
BLADE = mat("Blade", (0.045, 0.05, 0.06), 0.3, 0.38); TIP = mat("Tip", (0.9, 0.42, 0.03), 0, 0.45)
CHROME = mat("Chrome", (0.82, 0.84, 0.88), 1, 0.16); STEEL = mat("Steel", (0.55, 0.58, 0.63), 1, 0.3)
BRASS = mat("Brass", (0.95, 0.58, 0.2), 1, 0.25); CUT = mat("Cut", (0.55, 0.05, 0.02), 0, 0.55, (0.8, 0.08, 0.02), 0.15)
COWL = mat("Cowl", (0.62, 0.65, 0.7), 0.1, 0.3); DARK = mat("Dark", (0.02, 0.022, 0.026), 0.2, 0.6)
OIL = mat("Oil", (0.0, 0.06, 0.6), 0, 0.25, (0.0, 0.10, 1.0), 0.5); CYAN = mat("Cyan", (0.05, 0.6, 0.8), 0, 0.4, (0.05, 0.7, 1.0), 0.8)
PIN = mat("Pin", (0.8, 0.0, 0.0), 0, 0.35, (1.0, 0.0, 0.0), 0.9)
DRAG = mat("Drag", (0.9, 0.09, 0.005), 0, 0.45, (1.0, 0.09, 0.0), 0.55)

root = link(bpy.data.objects.new("Spin", None))     # everything that turns with the propeller
def finish(o, m, parent=root, smooth=True):
    o.data.materials.append(m); o.parent = parent
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def lathe(name, prof, m, parent=root, seg=96, a0=0.0, a1=2 * math.pi, cap=None):
    """Turn (radius, y) points around the Y axis from a0 to a1; a closed profile + cap material gives a clean cutaway."""
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6; n = seg if full else seg + 1; k = len(prof)
    v = [(r * math.cos(a0 + (a1 - a0) * i / seg), y, r * math.sin(a0 + (a1 - a0) * i / seg)) for i in range(n) for r, y in prof]
    f = [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for i in range(seg) for j in range(k)]
    if not full: f += [tuple(range(k)), tuple(range((n - 1) * k, n * k))]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate(); o = link(bpy.data.objects.new(name, me)); finish(o, m, parent)
    if cap and not full:
        me.materials.append(cap)
        for p in me.polygons[-2:]: p.material_index = 1; p.use_smooth = False
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT"); o.select_set(False)
    e = o.modifiers.new("Split", "EDGE_SPLIT"); e.split_angle = math.radians(35)
    return o
rod = lambda name, r, y0, y1, m, parent=root: lathe(name, [(0.0001, y0), (r, y0), (r, y1), (0.0001, y1)], m, parent, 48)

# ---- spinner and hub barrel: a 110-degree wedge is cut away so the pitch mechanism shows ----
W0, W1 = math.radians(205), math.radians(455)      # kept part
ts = [i / 20 for i in range(21)]
sp_out = [(0.92 * math.sin(math.pi / 2 * t) ** 0.8 + 0.001, -1.75 + 1.95 * t) for t in ts]
sp_in = [(max(0.001, r - 0.05), y + (0.05 if i == 0 else 0)) for i, (r, y) in enumerate(sp_out)][::-1]
lathe("Spinner", sp_out + sp_in, CHROME, a0=W0, a1=W1, cap=CUT)
lathe("Backplate", [(0.2, 0.2), (0.92, 0.2), (0.92, 0.27), (0.2, 0.27)], STEEL)
lathe("Cylinder", [(0.34, -1.2), (0.42, -1.2), (0.42, -0.36), (0.34, -0.36)], STEEL, a0=W0, a1=W1, cap=CUT)
piston = rod("Piston", 0.335, -0.09, 0.09, BRASS); rod("Rod", 0.09, -1.15, 0.25, CHROME)
rod("HubCore", 0.4, -0.34, 0.2, STEEL)
sp = bpy.data.curves.new("Spring", "CURVE"); sp.dimensions = "3D"; sp.bevel_depth = 0.03; sp.bevel_resolution = 4   # feathering spring
s = sp.splines.new("POLY"); n = 220; s.points.add(n - 1)
for i, p in enumerate(s.points):
    a = i / (n - 1) * 6 * 2 * math.pi; p.co = (0.22 * math.cos(a), i / (n - 1), 0.22 * math.sin(a), 1)
sp.materials.append(CHROME); so = link(bpy.data.objects.new("Spring", sp)); so.parent = root; so.location.y = -1.17
oil = lathe("OilFill", [(0.1, 0), (0.325, 0), (0.325, 1), (0.1, 1)], OIL); oil.hide_render = SHOT in ("hook", "late")
def mech(deg, frame=None, oil_on=True):
    """Pitch mechanism: oil behind the piston holds it forward (low pitch, spring squeezed); without oil the spring pushes it back (feather)."""
    set_pitch(deg, frame); k = (deg - 14) / 71; y = -0.69 + 0.23 * k
    piston.location.y = y; so.scale.y = y - 0.09 + 1.17; oil.location.y = y + 0.09; oil.scale.y = max(0.001, -0.36 - y - 0.09) if oil_on else 0.001
    if frame:
        for o, path in ((piston, "location"), (so, "scale"), (oil, "location"), (oil, "scale")): o.keyframe_insert(path, index=1, frame=frame)

# ---- blades: twisted, tapered aerofoil sections; each blade hangs on a pitch pivot (rotate about its own long axis) ----
def blade_mesh():
    v, f, m = [], [], []; NS, NP = 40, 28; L0, L1 = 0.62, 4.3
    for i in range(NS):
        t = i / (NS - 1); z = L0 + (L1 - L0) * t
        root_k = max(0.0, 1 - t / 0.13)                                  # round shank blending into the aerofoil
        chord = 0.34 + 0.42 * math.sin(math.pi * min(1, t * 0.95 + 0.12)) ** 0.8
        if t > 0.93: chord *= math.sqrt(max(0.02, 1 - ((t - 0.93) / 0.07) ** 2))
        th, tw = 0.19 - 0.12 * t, math.radians(24 * (1 - t))
        for j in range(NP):
            a = 2 * math.pi * j / NP
            x, y = chord / 2 * math.cos(a), chord * th * math.sin(a) * (1 - 0.45 * math.cos(a)) * 0.8
            x, y = x * (1 - root_k) + 0.17 * math.cos(a) * root_k, y * (1 - root_k) + 0.17 * math.sin(a) * root_k
            v.append((x * math.cos(tw) - y * math.sin(tw), x * math.sin(tw) + y * math.cos(tw), z))
        if i:
            for j in range(NP):
                f.append(((i - 1) * NP + j, (i - 1) * NP + (j + 1) % NP, i * NP + (j + 1) % NP, i * NP + j)); m.append(1 if t > 0.9 else 0)
    f.append(tuple(range((NS - 1) * NP, NS * NP))); m.append(1)
    me = bpy.data.meshes.new("Blade"); me.from_pydata(v, [], f); me.materials.append(BLADE); me.materials.append(TIP)
    for p, k in zip(me.polygons, m): p.material_index = k; p.use_smooth = True
    return me
BM, pitch = blade_mesh(), []
for k in range(3):
    arm = link(bpy.data.objects.new(f"Arm{k}", None)); arm.parent = root; arm.rotation_euler = (0, 2 * math.pi * k / 3, 0)
    pv = link(bpy.data.objects.new(f"Pitch{k}", None)); pv.parent = arm; pitch.append(pv)
    b = link(bpy.data.objects.new(f"Blade{k}", BM)); b.parent = pv
    for r, z0, z1, m in ((0.27, 0.3, 0.52, STEEL), (0.21, 0.52, 0.7, BRASS)):   # clamp and bearing ring on the blade root
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2)); finish(bpy.context.active_object, m, pv, False).modifiers.new("B", "BEVEL").width = 0.015
def set_pitch(deg, frame=None):       # ~12 = low pitch (flat to the wind), ~85 = feather (edge-on)
    for p in pitch:
        p.rotation_euler.z = -math.radians(deg)
        if frame: p.keyframe_insert("rotation_euler", index=2, frame=frame)

# ---- engine cowl behind the propeller ----
cw = link(bpy.data.objects.new("CowlRoot", None))
lathe("Cowl", [(0.75, 0.42), (0.98, 0.36), (1.2, 0.5), (1.38, 0.95), (1.46, 1.8), (1.46, 5.0), (1.38, 5.0), (1.38, 1.8), (1.1, 0.8), (0.75, 0.6)], COWL, cw)
rod("CowlDark", 1.2, 0.85, 0.95, DARK, cw)

def spin(rev_s):
    for f in (-29, N_FRAMES + 1):     # starts before frame 1 so frame 1 already has motion blur
        root.rotation_euler.y = math.radians(PH) + 2 * math.pi * rev_s * (f - 1) / FPS; root.keyframe_insert("rotation_euler", index=1, frame=f)
def arrow(ang, r, length, w, m=None, scale=None):         # drag: points back along the airflow (+Y), beside the cowl
    e = link(bpy.data.objects.new("Arr", None)); e.location = (r * math.sin(ang), -0.35, r * math.cos(ang))
    lathe("A", [(0.0001, 0), (w, 0), (w, length), (w * 2.6, length), (0.0001, length + w * 5.5)], m or DRAG, e, 40)
    for f in range(1, N_FRAMES + 1, 5):
        k = scale(f) if scale else (1, 1)     # (thickness, length)
        e.scale = (max(0.001, k[0]), max(0.001, k[1]) * (1 + 0.13 * math.sin(f / FPS * 7 + ang)), max(0.001, k[0])); e.keyframe_insert("scale", frame=f)

bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
cd = bpy.data.cameras.new("Cam"); cam = link(bpy.data.objects.new("Cam", cd)); sc.camera = cam; cd.lens = 34
tgt = link(bpy.data.objects.new("Tgt", None)); c = cam.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
if SHOT == "hook":
    PH = 320; mech(14); spin(0.55)
    for a in (35, 100, 160, 215, 275, 325): arrow(math.radians(a), 1.9, 1.9, 0.1)
    tgt.location = (0, 0.1, 0)
    for f in range(1, N_FRAMES + 2, 6):   # low orbit from the left, slowly rising
        k = (f - 1) / N_FRAMES; az = math.radians(-46 + 26 * k); el = math.radians(-14 + 8 * k); d = 7.6 - 0.8 * k
        cam.location = (d * math.sin(az) * math.cos(el), -d * math.cos(az) * math.cos(el), d * math.sin(el)); cam.keyframe_insert("location", frame=f)

RING = (35, 100, 160, 215, 275, 325)
sm = lambda x: (lambda c: c * c * (3 - 2 * c))(max(0.0, min(1.0, x)))
def orbit(a0, a1, e0, e1, d0, d1, target):
    tgt.location = target
    for f in range(1, N_FRAMES + 2, 6):
        k = sm((f - 1) / N_FRAMES); az, el, d = math.radians(a0 + (a1 - a0) * k), math.radians(e0 + (e1 - e0) * k), d0 + (d1 - d0) * k
        cam.location = Vector(target) + Vector((d * math.sin(az) * math.cos(el), -d * math.cos(az) * math.cos(el), d * math.sin(el))); cam.keyframe_insert("location", frame=f)
def turn(angle_fn):                    # keyed propeller angle (degrees) per frame
    for f in range(-5, N_FRAMES + 2): root.rotation_euler.y = math.radians(angle_fn(f)); root.keyframe_insert("rotation_euler", index=1, frame=f)
def hide_cowl():
    for o in cw.children: o.hide_render = True

if SHOT == "gov":
    # governor behind the hub: spinning head with two flyweights, speeder spring above them, oil line to the piston
    hide_cowl(); turn(lambda f: 320)
    gv = link(bpy.data.objects.new("Gov", None)); gv.location = (0, 1.0, 0); gv.scale = (1.3, 0.85, 1.3)
    rod("GovShaft", 0.07, -1.1, 1.75, CHROME, gv); rod("GovHead", 0.36, -0.08, 0.06, STEEL, gv); rod("GovSeat", 0.3, 0.78, 0.86, BRASS, gv); rod("GovTop", 0.34, 1.6, 1.7, STEEL, gv)
    c2 = sp.copy(); q = link(bpy.data.objects.new("SpeederSpring", c2)); q.parent = gv; q.location.y = 0.86; q.scale = (1.15, 0.74, 1.15)
    arms = []
    for sgn in (1, -1):
        e = link(bpy.data.objects.new("Fly", None)); e.parent = gv; e.location = (0, 0.05, 0.3 * sgn); arms.append((e, sgn))
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.045, depth=0.62, location=(0, 0.31, 0), rotation=(math.pi / 2, 0, 0)); finish(bpy.context.active_object, STEEL, e)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.2, location=(0, 0.62, 0)); finish(bpy.context.active_object, BRASS, e)
    for f in range(1, N_FRAMES + 2, 3):
        s_ = math.sin((f - 1) / N_FRAMES * 4 * math.pi)                      # rpm rises and falls; weights and pitch follow
        for e, sgn in arms: e.rotation_euler.x = sgn * math.radians(32 + 20 * s_); e.keyframe_insert("rotation_euler", index=0, frame=f)
        gv.rotation_euler.y = 2 * math.pi * 0.35 * (f - 1) / FPS; gv.keyframe_insert("rotation_euler", index=1, frame=f)
        mech(26 + 10 * s_, f)
    for x in (0.55,):                                                          # oil line, governor to hub
        l = bpy.data.curves.new("Line", "CURVE"); l.dimensions = "3D"; l.bevel_depth = 0.06; l.bevel_resolution = 6; b_ = l.splines.new("BEZIER"); b_.bezier_points.add(3)
        for pt, co in zip(b_.bezier_points, ((0, 1.0, -0.45), (0, 0.85, -0.95), (0, 0.45, -0.95), (0, 0.25, -0.4))): pt.co = co; pt.handle_left_type = pt.handle_right_type = "AUTO"
        l.materials.append(OIL); link(bpy.data.objects.new("Line", l))
    orbit(-60, -52, -4, 6, 7.4, 6.6, (0, 0.35, -0.1))
if SHOT == "feather":
    ang = [80.0]                                                               # windmilling, then slowing to a stop as the blades turn
    k_ = lambda f: sm((f - 60) / 155)      # "feather ... rotate" to "cutting the drag"
    for f in range(1, N_FRAMES + 8): ang.append(ang[-1] + 360 * 0.55 / FPS * (1 - k_(f)))
    ang = [a - ang[N_FRAMES] + 320 for a in ang]
    turn(lambda f: ang[max(0, min(len(ang) - 1, f))])
    for f in range(1, N_FRAMES + 2, 3): mech(14 + 71 * k_(f), f)
    for a in RING:
        arrow(math.radians(a), 1.9, 1.9, 0.1, DRAG, lambda f: (1 - k_(f), 1 - 0.7 * k_(f)))
        arrow(math.radians(a), 1.9, 2.6, 0.022, CYAN, lambda f: (k_(f), 0.4 + 0.6 * k_(f)))
    orbit(-30, -14, -8, 4, 8.2, 8.8, (0, 0, 0))
if SHOT in ("hold", "loss"):
    hide_cowl(); turn(lambda f: 320)
    for f in range(1, N_FRAMES + 2, 3):
        k = sm((f - 128) / 60) if SHOT == "loss" else 0
        mech(14 + 71 * k, f)
    orbit(-50, -44, -8, -4, 5.0, 4.7, (0, -0.45, 0))
    cd.shift_y = 0.116 if SHOT == "hold" else -0.116      # stacked 844 + 1076 px: hubs clear of the headlines and the captions
if SHOT == "late":
    ang = [80.0]
    for f in range(1, N_FRAMES + 8): ang.append(ang[-1] + 360 / FPS * (0.55 - 0.54 * sm((f - 1) / 100)))
    ang = [a - ang[125] + 320 for a in ang]
    turn(lambda f: ang[max(0, min(len(ang) - 1, f))])
    mech(14)
    for a in RING: arrow(math.radians(a), 1.9, 1.9, 0.1)
    for pv in pitch:                                                          # anti-feather pins snap into the blade clamps
        e = link(bpy.data.objects.new("PinRoot", None)); e.parent = pv.parent; e.location = (0, 0, 0.41)
        for sx in (1, -1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.075, depth=0.34, location=(0.36 * sx, -0.05, 0), rotation=(0, math.pi / 2, 0)); finish(bpy.context.active_object, PIN, e)
        for f, k in ((1, 0.001), (119, 0.001), (120, 1.8), (127, 1.0)):   # on the word "pins"
            e.scale = (k, min(1, k), min(1, k)); e.keyframe_insert("scale", frame=f)
    orbit(-40, -46, -6, -14, 5.6, 7.6, (0, 0, 0))

for a_ in bpy.data.actions:            # constant speed: every key linear (the preference is ignored in background mode)
    for fc in (a_.fcurves if hasattr(a_, "fcurves") else [f for l in a_.layers for q in l.strips for b in q.channelbags for f in b.fcurves]):
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# ---- light, world (plain gradient backdrop), render ----
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Window"], sep.inputs[0]); nt.links.new(sep.outputs["Y"], rp.inputs["Fac"]); nt.links.new(rp.outputs["Color"], bg.inputs["Color"])
rp.color_ramp.elements[0].color = (0.006, 0.014, 0.035, 1); rp.color_ramp.elements[1].color = (0.02, 0.09, 0.2, 1)
if SHOT == "loss": rp.color_ramp.elements[0].color = (0.03, 0.007, 0.002, 1); rp.color_ramp.elements[1].color = (0.22, 0.06, 0.008, 1)
bg.inputs["Strength"].default_value = 1.0
def area(loc, power, size, color, target=(0, 0, 0)):
    l = bpy.data.lights.new("L", "AREA"); l.energy, l.size, l.color = power, size, color; o = link(bpy.data.objects.new("L", l)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if FAST:
        try: l.use_soft_shadow = False
        except Exception: pass
area((-5, -7, 6), 1500, 4, (1, 0.93, 0.84)); area((6, -5, 1), 700, 5, (0.5, 0.75, 1)); area((0, 4, 7), 1400, 4, (0.6, 0.8, 1)); area((-6, 2, -4), 700, 4, (1, 0.45, 0.15))
r = sc.render; eng = [e.identifier for e in r.bl_rna.properties["engine"].enum_items]
r.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in eng else "BLENDER_EEVEE"
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, {"hold": 844, "loss": 1076}.get(SHOT, 1920), SCALE; r.use_motion_blur = True; r.motion_blur_shutter = 0.5
try: sc.eevee.taa_render_samples = 16 if FAST else 48; sc.eevee.use_raytracing = True
except Exception: pass
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
r.image_settings.file_format = "JPEG"; r.image_settings.quality = 94; os.makedirs(OUT, exist_ok=True)
if FRAMES:
    for f in FRAMES: sc.frame_set(f); r.filepath = os.path.join(OUT, f"{f:04d}"); bpy.ops.render.render(write_still=True); print("WROTE", r.filepath)
else: r.filepath = os.path.join(OUT, "####"); bpy.ops.render.render(animation=True); print("WROTE ANIMATION", OUT)
