"""Blender test frame: two meshing gears, the big one with a quarter cutaway.

Run:  /Applications/Blender.app/Contents/MacOS/Blender -b -P gear_test.py -- OUT.png
9:16, 1080x1920, EEVEE. Renders and .blend files stay out of git.
"""
import bpy, bmesh, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//gear_test.png"

# ---------- clean scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
def mat(name, color, metal=0.0, rough=0.4, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = 0.6
    return m

GOLD = mat("Gold", (1.0, 0.55, 0.12), metal=1.0, rough=0.25)
STEEL = mat("Steel", (0.72, 0.74, 0.78), metal=1.0, rough=0.32)
CUT = mat("CutFace", (0.85, 0.12, 0.08), metal=0.0, rough=0.5, emit=(0.5, 0.05, 0.02))
FLOOR = mat("Floor", (0.035, 0.04, 0.05), metal=0.0, rough=0.6)

# ---------- gear builder ----------
def gear(name, teeth, module=0.1, width=0.35, bore=0.25, material=None):
    rp = module * teeth / 2            # pitch radius
    ra = rp + module                   # tip radius
    rf = rp - 1.25 * module            # root radius
    bm = bmesh.new()
    pts = []
    step = 2 * math.pi / teeth
    for i in range(teeth):
        a = i * step
        # root, flank up, tip, flank down (simple trapezoid tooth)
        for frac, r in ((0.00, rf), (0.18, rf), (0.32, ra), (0.68, ra), (0.82, rf)):
            ang = a + frac * step
            pts.append((r * math.cos(ang), r * math.sin(ang)))
    verts = [bm.verts.new((x, y, -width / 2)) for x, y in pts]
    face = bm.faces.new(verts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, width))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    if material:
        ob.data.materials.append(material)

    # bore hole
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=bore, depth=width * 3)
    hole = bpy.context.active_object
    hole.hide_render = True
    hole.hide_viewport = True
    bo = ob.modifiers.new("Bore", "BOOLEAN")
    bo.operation = "DIFFERENCE"
    bo.object = hole
    bo.solver = "EXACT"

    bev = ob.modifiers.new("Bevel", "BEVEL")
    bev.width = 0.012
    bev.segments = 2
    bev.limit_method = "ANGLE"
    return ob, rp

# Big gear (gold) with a quarter cutaway, small pinion (steel).
g1, r1 = gear("BigGear", 32, width=0.40, bore=0.35, material=GOLD)
g2, r2 = gear("Pinion", 14, width=0.40, bore=0.18, material=STEEL)

# Shafts
def shaft(x, y, r, length):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=length, location=(x, y, 0))
    s = bpy.context.active_object
    s.data.materials.append(STEEL)
    return s

# Mesh positions: centres r1 + r2 apart; offset pinion by half a tooth.
g2.location = (r1 + r2, 0, 0)
g2.rotation_euler.z = math.pi / 14 + math.radians(4)
shaft(0, 0, 0.35, 1.0)
shaft(r1 + r2, 0, 0.18, 1.0)

# Quarter-section cutaway on the big gear (cut faces in red).
bpy.ops.mesh.primitive_cube_add(size=1)
cutter = bpy.context.active_object
cutter.scale = (2.0, 2.0, 0.21)
cutter.location = (-1.0, -1.0, 0.105)  # removes front half of the width in one quadrant
cutter.data.materials.append(CUT)
cutter.hide_render = True
cutter.hide_viewport = True
cm = g1.modifiers.new("Cutaway", "BOOLEAN")
cm.operation = "DIFFERENCE"
cm.object = cutter
cm.solver = "EXACT"
try:
    cm.material_mode = "TRANSFER"
except Exception:
    pass
# keep bevel last
g1.modifiers.move(g1.modifiers.find("Cutaway"), 1)

# Stand the pair up facing camera, tilted slightly.
rig = bpy.data.objects.new("Rig", None)
scene.collection.objects.link(rig)
for o in list(scene.collection.objects):
    if o is not rig and o.parent is None and o.name not in ("Rig",):
        o.parent = rig
        # centre the pair's outer extent (tip circles) at rig origin -> frame centre
        o.location.x -= ((r1 + r2) + (r2 + 0.1) - (r1 + 0.1)) / 2
rig.rotation_euler = (math.radians(68), 0, math.radians(-14))

# Floor (dark studio)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -2.6))
bpy.context.active_object.data.materials.append(FLOOR)

# ---------- world ----------
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.014, 0.02, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0

# ---------- lights ----------
def area(name, loc, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.size = size
    l.color = color
    o = bpy.data.objects.new(name, l)
    o.location = loc
    scene.collection.objects.link(o)
    d = Vector((0, 0, 0)) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o

area("Key", (3.5, -5, 4), 900, 3, (1.0, 0.92, 0.82))
area("Fill", (-5, -3, 1.5), 250, 4, (0.6, 0.75, 1.0))
area("Rim", (0, 5, 3), 700, 2, (0.8, 0.9, 1.0))

# ---------- camera ----------
cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 50
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
cam.location = (0, -14.5, 2.2)
target = Vector((0, 0, 0))
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

# ---------- render ----------
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        continue
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
r.fps = 30
r.image_settings.file_format = "PNG"
r.filepath = OUT
try:
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
bpy.ops.render.render(write_still=True)
print("WROTE", bpy.path.abspath(OUT))
