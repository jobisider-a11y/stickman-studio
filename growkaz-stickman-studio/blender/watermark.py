"""3D channel watermark: the Outer limits logo (disc, ring, O, L, plane) swinging left and right above extruded channel text.
Transparent PNG loop, 30 fps. Put it on a video with tools/watermark.sh.

  Blender -b -P watermark.py -- OUT_DIR [--text "CHANNEL NAME"] [--frames 1,30]
"""
import bpy, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "build/watermark")
opt = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
TEXT = opt("--text", "Outer limits")
FRAMES = [int(x) for x in opt("--frames", "").split(",") if x]
N = 120   # 4 s loop

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end, sc.render.fps = 1, N, 30

def mat(name, color, metal, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    return m
FACE = mat("Cream", (0.91, 0.87, 0.80), 0.0, 0.35)
EDGE = mat("Edge", (0.004, 0.012, 0.035), 0.0, 0.6)
NAVY = mat("Navy", (0.010, 0.020, 0.048), 0.0, 0.45)
ORANGE = mat("Orange", (0.80, 0.22, 0.05), 0.0, 0.35)

# ---- logo, parented to a pivot that swings. Units: ring radius = 1, measured from the channel logo ----
R = 1.33
pivot = bpy.data.objects.new("Pivot", None); sc.collection.objects.link(pivot); pivot.location = (0, 0, 1.5)
def plate(name, loops, z0, z1, m, bevel=0.012):
    """Extruded flat shape: loops of (x, y) points (first = outline, others = holes), from depth z0 to z1 (towards the camera)."""
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"
    c.extrude = (z1 - z0) / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = 3
    for pts in loops:
        sp = c.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for q, (x, y) in zip(sp.points, pts): q.co = (x, y, 0, 1)
    c.materials.append(m); o = bpy.data.objects.new(name, c); sc.collection.objects.link(o); o.parent = pivot
    o.scale = (R, R, R); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, -R * (z0 + z1) / 2, 0)
circle = lambda x, y, r, n=128: [(x + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
plate("Disc", [circle(0, 0, 1.40)], -0.12, 0.06, NAVY, 0.03)
plate("Ring", [circle(0, 0, 1.0), circle(0, 0, 0.93)], 0.05, 0.20, FACE)
plate("O", [circle(-0.22, 0.27, 0.37), circle(-0.22, 0.27, 0.205)], 0.05, 0.28, FACE)
plate("L", [[(0.09, 0.07), (0.265, 0.07), (0.265, -0.47), (0.58, -0.47), (0.58, -0.62), (0.09, -0.62)]], 0.05, 0.28, FACE)
half = [(0, 1.0), (0.10, 0.86), (0.13, 0.62), (0.13, 0.32), (0.95, -0.18), (0.95, -0.38), (0.13, -0.12), (0.10, -0.60), (0.36, -0.82), (0.36, -0.98), (0, -0.86)]
jet = half + [(-x, y) for x, y in half[-2:0:-1]]   # top view, nose up
ca, k = math.cos(-math.pi / 4), 0.165; sa = math.sin(-math.pi / 4)
plate("Plane", [[(0.40 + k * (x * ca - y * sa), 0.27 + k * (x * sa + y * ca)) for x, y in jet]], 0.05, 0.16, ORANGE, 0.006)
# swing left and right (never edge-on, so the mark is always readable); one sine per loop = seamless
for f in range(1, N + 2):
    pivot.rotation_euler = (0, 0, math.radians(35) * math.sin(2 * math.pi * (f - 1) / N)); pivot.keyframe_insert("rotation_euler", index=2, frame=f)

# ---- extruded text ----
t = bpy.data.curves.new("Text", "FONT"); t.body = TEXT; t.align_x = "CENTER"; t.align_y = "CENTER"
for p in ("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"):
    if os.path.exists(p): t.font = bpy.data.fonts.load(p); break
t.extrude = 0.07; t.bevel_depth = 0.012; t.bevel_resolution = 3
t.materials.append(FACE); t.materials.append(EDGE)
to = bpy.data.objects.new("Text", t); sc.collection.objects.link(to)
to.rotation_euler = (math.pi / 2, 0, 0); to.location = (0, 0, -1.0)
bpy.context.view_layer.update(); w = to.dimensions.x; to.scale = [min(1.0, 6.6 / w)] * 3 if w > 6.6 else [min(2.0, 6.6 / w)] * 3
# front faces white, sides blue
bpy.context.view_layer.objects.active = to; bpy.ops.object.select_all(action="DESELECT"); to.select_set(True); bpy.ops.object.convert(target="MESH")
for p in to.data.polygons: p.material_index = 0 if abs(p.normal.z) > 0.7 else 1

# ---- light, camera, render ----
w_ = bpy.data.worlds.new("W"); sc.world = w_; w_.use_nodes = True
w_.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.82, 0.95, 1); w_.node_tree.nodes["Background"].inputs[1].default_value = 0.4
def area(loc, size, power, target=(0, 0, 0.8)):
    l = bpy.data.lights.new("L", "AREA"); l.size = size; l.energy = power; o = bpy.data.objects.new("L", l); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area((-4, -6, 6), 4, 420); area((5, -5, 1), 3, 150)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -15, 2.6); cam.rotation_euler = (Vector((0, 0, 0.92)) - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 72
r = sc.render
engines = [e.identifier for e in r.bl_rna.properties["engine"].enum_items]
r.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
try: sc.eevee.taa_render_samples = 32
except AttributeError: pass
r.resolution_x, r.resolution_y, r.film_transparent = 720, 500, True
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "Standard"
os.makedirs(OUT, exist_ok=True)
if FRAMES:
    for f in FRAMES:
        sc.frame_set(f); r.filepath = os.path.join(OUT, f"{f:04d}.png"); bpy.ops.render.render(write_still=True)
else:
    r.filepath = os.path.join(OUT, "####"); bpy.ops.render.render(animation=True)
print("WATERMARK_OK", OUT)
