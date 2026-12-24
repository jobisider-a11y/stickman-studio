"""Great Molasses Flood Short: tank, North End street, elevated railway and a sculpted molasses wave. 1080x1920, 30 fps, EEVEE. Units: metres.

  Blender -b -P molasses.py -- OUT_DIR --shot burst [--frames 1,60] [--scale 50] [--fast]
Shots, in story order: burst run cut groan kids paint warm rivets wall shove street after trapped candles summer plates loop. --samples N overrides quality.
The wave mesh is rebuilt every frame from time-based noise (no fluid sim). Street runs along Y, tank at the far end, camera on the -Y side.
"""
import bpy, math, sys, os, random
from mathutils import Matrix, Vector, noise
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
OUT = os.path.abspath(argv[0]); SHOT = opt("--shot", "burst"); SCALE = int(opt("--scale", 100)); FAST = "--fast" in argv
N = int(opt("--n", 120)); FRAMES = [int(x) for x in opt("--frames", "").split(",") if x] or range(1, N + 1)
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
link = lambda o: (sc.collection.objects.link(o), o)[1]

# ---------- materials ----------
def mat(name, c, metal=0.0, rough=0.5, emit=None, es=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    return m
def grime(m, scale, lo, hi, bump=0.0, c2=None):
    """Noise-driven roughness, optional bump and second colour, so big surfaces do not look like plastic."""
    nt = m.node_tree; n = nt.nodes; b = n["Principled BSDF"]; t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = 8
    co = n.new("ShaderNodeTexCoord"); nt.links.new(co.outputs["Object"], t.inputs["Vector"])
    r = n.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .3; r.inputs["From Max"].default_value = .7; r.inputs["To Min"].default_value = lo; r.inputs["To Max"].default_value = hi
    nt.links.new(t.outputs[0], r.inputs["Value"]); nt.links.new(r.outputs[0], b.inputs["Roughness"])
    if bump:
        u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; nt.links.new(t.outputs[0], u.inputs["Height"]); nt.links.new(u.outputs[0], b.inputs["Normal"])
    if c2:
        cr = n.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .68
        cr.color_ramp.elements[0].color = b.inputs["Base Color"].default_value; cr.color_ramp.elements[1].color = (*c2, 1); nt.links.new(t.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"])
    return m
def brick(name, a, bcol):
    m = mat(name, a, 0, .85); nt = m.node_tree; n = nt.nodes; t = n.new("ShaderNodeTexBrick"); uv = n.new("ShaderNodeUVMap")
    for k, v in (("Color1", (*a, 1)), ("Color2", (*bcol, 1)), ("Mortar", (.16, .14, .13, 1)), ("Scale", 1.0), ("Brick Width", .42), ("Row Height", .14), ("Mortar Size", .014)): t.inputs[k].default_value = v
    nt.links.new(uv.outputs[0], t.inputs["Vector"]); b = n["Principled BSDF"]; nt.links.new(t.outputs[0], b.inputs["Base Color"])
    u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = .5; u.invert = True; nt.links.new(t.outputs[1], u.inputs["Height"]); nt.links.new(u.outputs[0], b.inputs["Normal"]); return m
BRICKS = [brick("B1", (.23, .06, .035), (.13, .035, .025)), brick("B2", (.17, .07, .045), (.10, .04, .03)), brick("B3", (.27, .10, .06), (.18, .06, .04))]
STONE = grime(mat("Stone", (.30, .29, .27), 0, .8), 2, .6, .9); COBBLE = brick("Road", (.075, .075, .085), (.035, .036, .042))
for nd in COBBLE.node_tree.nodes:
    if nd.type == "TEX_BRICK": nd.inputs["Brick Width"].default_value = .34; nd.inputs["Row Height"].default_value = .22; nd.inputs["Mortar"].default_value = (.012, .012, .014, 1); nd.inputs["Mortar Size"].default_value = .022
COBBLE.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .38
TANK = grime(mat("Tank", (.10, .042, .02), .45, .45), .8, .32, .62, .08, (.17, .075, .038)); GREY = grime(mat("Bare", (.20, .22, .25), .7, .4), 1.1, .3, .6, .08, (.30, .32, .35))
IRON = grime(mat("Iron", (.05, .06, .07), .6, .45), 2, .3, .6, .05, (.09, .10, .11)); GLASS = mat("Glass", (.01, .015, .025), 0, .08); LIT = mat("Lit", (.2, .1, .03), 0, .4, (1, .5, .15), 3)
WOOD = grime(mat("Wood", (.16, .09, .045), 0, .7), 4, .5, .8, .2, (.24, .14, .07)); LAMP = mat("Lamp", (1, .8, .5), 0, .4, (1, .62, .25), 18)
HOT = mat("Hot", (.30, .06, .0), 0, .6, (1, .33, .0), .9); WPAINT = mat("Fresh", (.12, .045, .018), 0, .16)
MOL = mat("Molasses", (.055, .013, .002), 0, .07); b = MOL.node_tree.nodes["Principled BSDF"]
b.inputs["Coat Weight"].default_value = 1; b.inputs["Coat Roughness"].default_value = .03; b.inputs["IOR"].default_value = 1.5
b.inputs["Subsurface Weight"].default_value = .35; b.inputs["Subsurface Radius"].default_value = (1.0, .32, .06); b.inputs["Subsurface Scale"].default_value = .5
_n = MOL.node_tree.nodes; lw = _n.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .35; cr = _n.new("ShaderNodeValToRGB")   # thin edges glow amber
cr.color_ramp.elements[0].color = (.03, .006, .001, 1); cr.color_ramp.elements[1].color = (.55, .17, .02, 1); cr.color_ramp.elements[0].position = .15
MOL.node_tree.links.new(lw.outputs[1], cr.inputs[0]); MOL.node_tree.links.new(cr.outputs[0], b.inputs["Base Color"])

# ---------- geometry helpers ----------
def mesh(name, v, f, m, smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m)
    if uv:
        l = me.uv_layers.new(); [setattr(l.data[i], "uv", c) for i, c in enumerate(uv)]
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update(); return link(bpy.data.objects.new(name, me))
def box(x0, x1, y0, y1, z0, z1, m, name="Box"):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    uv = [((v[i][1], v[i][2]) if k < 2 else (v[i][0], v[i][2]) if k < 4 else (v[i][0], v[i][1])) for k, q in enumerate(f) for i in q]
    return mesh(name, v, f, m, uv=uv)
def rod(p, q, r, m, seg=16):
    p, q = Vector(p), Vector(q); d = q - p; rot = d.to_track_quat("Z", "Y")
    v = [p + rot @ Vector((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for z in (0, d.length) for i in range(seg)]
    return mesh("Rod", v, [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)] + [tuple(range(seg))[::-1], tuple(range(seg, 2 * seg))], m)
def ball_mesh(r, m, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r); o = bpy.context.object; me = o.data; me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); bpy.data.objects.remove(o); return me
def put(me, p, s=1.0):
    o = link(bpy.data.objects.new("i", me)); o.location = p; o.scale = s if hasattr(s, "__len__") else (s, s, s); return o
def area(p, tgt, size, power, col):
    l = bpy.data.lights.new("A", "AREA"); l.size = size; l.energy = power; l.color = col; o = link(bpy.data.objects.new("A", l)); o.location = p; o.rotation_euler = (Vector(tgt) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); return o
def cam(p, tgt, lens, p2=None, t2=None):
    c = bpy.data.cameras.new("C"); c.lens = lens; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.clip_end = 600; o = link(bpy.data.objects.new("C", c)); sc.camera = o; p, tgt = Vector(p), Vector(tgt); p2, t2 = Vector(p2 or p), Vector(t2 or tgt)
    def go(k, shake=0.0, t=0.0):
        s = Vector((noise.noise((t * 7, 0, 3)), noise.noise((0, t * 7, 9)), noise.noise((5, 1, t * 7)))) * shake
        o.location = p.lerp(p2, k) + s; o.rotation_euler = (tgt.lerp(t2, k) + s * .4 - o.location).to_track_quat("-Z", "Y").to_euler()
    go(0); return go
def world(top, hor, strength=1.0):
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; t = n.new("ShaderNodeTexCoord"); s = n.new("ShaderNodeSeparateXYZ"); r = n.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*hor, 1); r.color_ramp.elements[1].color = (*top, 1); r.color_ramp.elements[0].position = .02; r.color_ramp.elements[1].position = .55
    nt.links.new(t.outputs["Generated"], s.inputs[0]); nt.links.new(s.outputs[2], r.inputs[0]); nt.links.new(r.outputs[0], n["Background"].inputs[0]); n["Background"].inputs[1].default_value = strength
def sun(rot, e, col, ang=4):
    l = bpy.data.lights.new("S", "SUN"); l.energy = e; l.color = col; l.angle = math.radians(ang); o = link(bpy.data.objects.new("S", l)); o.rotation_euler = [math.radians(a) for a in rot]

# ---------- set pieces ----------
def building(side, y0, y1, h, m, x=6.5, depth=9, lit=.12):
    """Row house: brick box, window grid with stone sills and lintels, cornice, ground-floor doors. side = -1 left, 1 right."""
    X = side * x; a, b_ = sorted((X, X + side * depth)); box(a, b_, y0, y1, 0, h, m)
    out = lambda d0, d1: sorted((X - side * d0, X - side * d1))
    box(*out(-.2, .45), y0 - .1, y1 + .1, h - .1, h + .35, STONE); box(*out(-.2, .25), y0, y1, h - .5, h - .1, STONE); box(*out(-.2, .12), y0, y1, 3.5, 3.75, STONE)
    n = max(1, int((y1 - y0) / 2.4)); step = (y1 - y0) / n
    for fl in range(int((h - 1) // 3.3)):
        for i in range(n):
            c = y0 + (i + .5) * step; z = .9 + fl * 3.3 + (.25 if fl else 0); door = fl == 0 and i % 3 == 1; z0 = .15 if door else z
            box(*out(-.02, .03), c - .55, c + .55, z0, z + 1.75, WOOD if door else LIT if R.random() < lit else GLASS)
            box(*out(-.02, .12), c - .75, c + .75, z + 1.75, z + 2.0, STONE)
            if not door:
                box(*out(-.02, .16), c - .7, c + .7, z - .16, z, STONE); box(*out(0, .06), c - .55, c + .55, z + .83, z + .9, STONE); box(*out(0, .06), c - .03, c + .03, z, z + 1.75, STONE)
def street(y0=-14, y1=46, x=6.5, lit=.12):
    box(-60, 60, -60, 140, -.5, 0, COBBLE); box(-x, -x + 1.6, y0, y1, 0, .16, STONE); box(x - 1.6, x, y0, y1, 0, .16, STONE)
    for s in (-1, 1):
        y = y0
        while y < y1: w = R.uniform(7, 11); building(s, y, min(y + w, y1), R.choice([10.4, 11.2, 13.8, 14.4]), R.choice(BRICKS), x, lit=lit); y += w
def lamp(x, y, lean=0.0, z=0.0, light=250):
    before = set(sc.objects); rod((0, 0, 0), (0, 0, 3.8), .07, IRON); rod((0, 0, 0), (0, 0, .7), .14, IRON); put(ball_mesh(.24, LAMP), (0, 0, 4.1), (1, 1, 1.2)); rod((0, 0, 4.35), (0, 0, 4.55), .16, IRON)
    l = bpy.data.lights.new("P", "POINT"); l.energy = light; l.color = (1, .6, .28); l.shadow_soft_size = .25; o = link(bpy.data.objects.new("P", l)); o.location = (0, 0, 4.1)
    e = link(bpy.data.objects.new("LampRoot", None))
    for o in set(sc.objects) - before - {e}: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (lean, lean * .5, 0); return e
def elevated(y, bent=0.0, span=16, h=6.8):
    """Elevated railway crossing the street: lattice columns, plate girders, sleepers and rails. bent > 0 buckles the columns away from the tank."""
    for x in (-4.6, 4.6):
        pts = [(x, y - bent * math.sin(math.pi * min(1, i / 8 * 1.05)) * (1 if x < 0 else .7), h * i / 8) for i in range(9)]
        for dy in (-.32, .32):
            for dx in (-.28, .28):
                for a, c in zip(pts, pts[1:]): rod((a[0] + dx, a[1] + dy, a[2]), (c[0] + dx, c[1] + dy, c[2]), .075, IRON, 8)
        for a, c in zip(pts, pts[1:]):
            for dx in (-.28, .28): rod((x + dx, a[1] - .32, a[2]), (x + dx, c[1] + .32, c[2]), .035, IRON, 6); rod((x + dx, a[1] + .32, a[2]), (x + dx, c[1] - .32, c[2]), .035, IRON, 6)
            for dy in (-.32, .32): rod((x - .28, a[1] + dy, a[2]), (x + .28, c[1] + dy, c[2]), .035, IRON, 6)
    sag = bent * .45
    for dy in (-1.3, 1.3):
        for i in range(16):
            x0, x1 = -span + i * span / 8, -span + (i + 1) * span / 8; f = lambda x: -sag * math.exp(-(x / 3.5) ** 2)
            z0, z1 = h + f(x0), h + f(x1); v = [(x0, y + dy - .1, z0), (x1, y + dy - .1, z1), (x1, y + dy - .1, z1 + 1.1), (x0, y + dy - .1, z0 + 1.1), (x0, y + dy + .1, z0), (x1, y + dy + .1, z1), (x1, y + dy + .1, z1 + 1.1), (x0, y + dy + .1, z0 + 1.1)]
            mesh("Girder", v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (3, 2, 6, 7)], IRON); box(x0 - .05, x0 + .05, y + dy - .18, y + dy + .18, z0, z0 + 1.1, IRON)
            if dy < 0:
                for k in (0, .33, .66): xx = x0 + k * span / 8; z = h + f(xx) + 1.1; box(xx - .13, xx + .13, y - 1.7, y + 1.7, z, z + .16, WOOD)
    for dy in (-.7, .7): rod((-span, y + dy, h + 1.33 - sag * .6), (span, y + dy, h + 1.33 - sag * .6), .06, IRON, 8)
RIV = ball_mesh(1, TANK, 2)
def tank(cy, r=13.7, h=15.2, gap0=0.0, m=TANK, riv=.085, peel0=1.0, torn=4, clean=False):
    """Riveted tank: 7 courses of overlapping plates. gap (radians) opens it toward -Y and peels the torn plates outward."""
    C, P = 7, 18; pts = []
    for c in range(C):
        gap, peel = (gap0, peel0) if c < torn else (0.0, 0.0)          # the upper courses stay as a ring
        z0, z1 = c * h / C, (c + 1) * h / C + .12; rr = r - .035 * c
        for p in range(P):
            off = .5 * (c % 2); a0, a1 = 2 * math.pi * (p + off) / P, 2 * math.pi * (p + 1.03 + off) / P; mid = (a0 + a1) / 2 % (2 * math.pi) - math.pi  # 0 = facing the camera
            edge = gap * (.75 + .5 * ((c * 37 + 11) % 10) / 10) * (1.15 - .35 * c / C)
            if clean: edge = gap
            if abs(mid) < edge: continue
            k = max(0, 1 - (abs(mid) - edge) / .42) if gap else 0; sg = 1 if mid > 0 else -1; S = 10; v = []
            def pos(a, z, dr=0.0):
                aa = a % (2 * math.pi) - math.pi; t = max(0, 1 - (abs(aa) - edge * .9) / .6) if gap else 0; pl = peel * t * t * (4.5 + 2.0 * noise.noise((c * 1.7, sg, z * .3)))
                x, y = math.sin(aa) * (rr + dr), -math.cos(aa) * (rr + dr); return Vector((x + sg * pl * .55, y - pl + 0, z + .5 * t * noise.noise((aa * 3, z, 1)))) + Vector((0, cy, 0))
            for th in (0, .05):
                for z in (z0, z1): v += [pos(a0 + (a1 - a0) * i / S, z, th) for i in range(S + 1)]
            W = S + 1; f = [(i, i + 1, W + i + 1, W + i) for i in range(S)] + [(2 * W + i, 3 * W + i, 3 * W + i + 1, 2 * W + i + 1) for i in range(S)] + [(W + i, W + i + 1, 3 * W + i + 1, 3 * W + i) for i in range(S)] + [(0, W, 3 * W, 2 * W), (S, 2 * W + S, 3 * W + S, W + S)]
            mesh("Plate", v, f, m, True).modifiers.new("E", "EDGE_SPLIT")
            if abs(mid) < 1.7:
                n = int((a1 - a0) * r / .42); pts += [pos(a0 + (a1 - a0) * (i + .5) / n, z0 + dz, .06) for i in range(n) for dz in (.09, .3)]
                nz = int((z1 - z0) / .42); pts += [pos(a0 + da, z0 + (i + .5) * (z1 - z0) / nz, .06) for i in range(nz) for da in (.012, .03)]
    v0, f0 = [tuple(q.co * riv) for q in RIV.vertices], [tuple(p.vertices) for p in RIV.polygons]; v, f = [], []
    for q in pts: o = len(v); v += [(a + q.x, b2 + q.y, c2 + q.z) for a, b2, c2 in v0]; f += [tuple(i + o for i in t) for t in f0]
    mesh("Rivets", v, f, m, True)
def surge(name, prof, half, rng, cy=0.0, amp=1.0, NU=150, NV=130, spread=None):
    """Molasses body swept along a (y, z) profile that starts far behind and ends at the foot of the front. update(t, dy) re-sculpts it."""
    P = [Vector((0, y, z)) for y, z in prof]; L = [0]
    for a, c in zip(P, P[1:]): L.append(L[-1] + (c - a).length)
    def at(u):
        s = u * L[-1]; i = max(0, min(len(P) - 2, next((j for j in range(len(P) - 1) if L[j + 1] >= s), len(P) - 2))); k = (s - L[i]) / (L[i + 1] - L[i])
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        return .5 * ((2 * p1) + (p2 - p0) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (3 * p1 - p0 - 3 * p2 + p3) * k ** 3)
    Q = [at((i / NU) ** .75) for i in range(NU + 1)]
    f = [(i * (NV + 1) + j, i * (NV + 1) + j + 1, (i + 1) * (NV + 1) + j + 1, (i + 1) * (NV + 1) + j) for i in range(NU) for j in range(NV)]
    o = mesh(name, [(0, 0, 0)] * ((NU + 1) * (NV + 1)), f, MOL, True)
    def update(t, dy=0.0, hz=1.0):
        co = []
        for i, q in enumerate(Q):
            u = i / NU
            for j in range(NV + 1):
                s = 2 * j / NV - 1; x = s * (spread(q.y) if spread else half); lob = noise.noise((x * .28 + rng, 0, t * .5)) + .55 * noise.noise((x * .75, rng, t * .9)); front = u ** 3
                y = q.y + dy - front * lob * 2.6 * amp + 1.3 * front * s * s
                z = q.z * hz * (1 + .16 * amp * lob * front)
                n1 = noise.noise((x * .35, y * .35 - t * 1.2, z * .4 + rng)); n2 = noise.noise((x * 1.1, y * .9 - t * 2.2, z * 1.0)); n3 = noise.noise((x * 2.6 + 4, y * .8, z * .55 + t * 3)); hk = min(1, q.z / 1.5)
                y -= amp * hk * (.55 * n1 + .34 * n2 + .16 * n3) * (.3 + front); z += amp * hk * (.55 * n1 + .22 * n2 + .07 * n3)
                co += [x, y + cy, max(z, .02) if u < .995 else .0]
        o.data.vertices.foreach_set("co", co); o.data.update()
    return update
def splash(n, origin, vel, size, seed, m=MOL, stretch=1.6, grav=9.8, loop=0, slow=1.0, move=0.0):
    """Thrown blobs or rivets on ballistic paths; update(t) with t in seconds."""
    r = random.Random(seed); kinds = []; A = []
    for q in range(5):
        me = ball_mesh(1, m, 4 if m is MOL else 2); kinds.append(me)
        if m is MOL:
            for vv in me.vertices: c = vv.co; w_ = 1 + .55 * noise.noise(c * 1.3 + Vector((q * 9, 0, 0))); tp = 1 - .45 * max(0, c.z); vv.co = Vector((c.x * w_ * tp + .35 * math.sin(c.z * 2 + q), c.y * w_ * tp, c.z * (1.5 + .3 * q)))
    for _ in range(n): A.append((put(r.choice(kinds), (0, 0, -9)), Vector(origin(r)), Vector(vel(r)), size * r.uniform(.3, 1) ** 3, r.uniform(0, .5)))
    def update(t):
        for o, p, v, s, t0 in A:
            q = t * slow + t0
            if loop: q = (t * slow + t0 * 2 * loop) % loop
            o.location = p + v * q + Vector((0, move * t, 0)) + Vector((0, 0, -grav / 2 * q * q)); w = v + Vector((0, 0, -grav * q)); o.rotation_euler = w.to_track_quat("Z", "Y").to_euler(); o.scale = (s, s, s * stretch) if o.location.z > .05 else (0, 0, 0)
    return update
BREAK = [(34, 5.2), (22, 5.6), (13, 6.4), (7, 7.3), (3.4, 7.9), (.8, 7.6), (-1.1, 6.5), (-1.5, 5.4), (-.9, 4.4), (-.5, 3.2), (-1.0, 1.7), (-2.4, .6), (-4.2, 0)]   # crest curling over the foot
steps = []; amber = (1, .5, .16); blue = (.45, .65, 1); warm = (1, .82, .6)
CLOTH = [grime(mat("Cl%d" % i, c, 0, .8), 6, .7, .9) for i, c in enumerate([(.05, .06, .09), (.16, .08, .04), (.07, .10, .07), (.20, .16, .11)])]; SKIN = mat("Skin", (.80, .66, .52), 0, .55); INK = mat("Ink", (.01, .01, .012), 0, .4)
def group(fn):
    """Build objects with fn() and parent them to one empty, so they move together."""
    before = set(sc.objects); fn(); e = link(bpy.data.objects.new("Group", None))
    for o in set(sc.objects) - before - {e}:
        if not o.parent: o.parent = e
    return e
def man(x, y, h=1.75, rot=0.0, c=0, arms=((-.45, -.25, -.55), (.45, -.25, -.55)), cap=True, z=0.0, legs=.16):
    """3D stick figure facing -Y. arms = hand offsets from the shoulders (unit height 1.75)."""
    M = CLOTH[c]
    def b():
        put(ball_mesh(.19, SKIN), (0, 0, 1.56), (1, 1, 1.12)); [put(ball_mesh(.025, INK, 2), (e, -.18, 1.59)) for e in (-.07, .07)]
        rod((0, 0, .78), (0, 0, 1.38), .13, M); put(ball_mesh(.135, M), (0, 0, 1.36), (1.25, 1, .8)); put(ball_mesh(.135, M), (0, 0, .8))
        for sx, a in ((-.14, arms[0]), (.14, arms[1])):
            S = Vector((sx, 0, 1.34)); H = S + Vector(a); E_ = (S + H) / 2 + Vector((sx * .5, .08, -.05)); rod(S, E_, .055, M, 10); rod(E_, H, .05, M, 10); put(ball_mesh(.055, M, 2), E_); put(ball_mesh(.065, SKIN, 2), H)
        for sx in (-1, 1): rod((sx * .06, 0, .8), (sx * legs, 0, .06), .065, M, 10); put(ball_mesh(.085, INK, 2), (sx * legs, -.05, .06), (1, 1.7, .7))
        if cap: put(ball_mesh(.2, M), (0, .01, 1.68), (1.12, 1.15, .5)); put(ball_mesh(.15, M), (0, -.17, 1.655), (1, .9, .16))
    e = group(b); e.location = (x, y, z); e.rotation_euler = (0, 0, rot); e.scale = (h / 1.75,) * 3; return e
def horse(x, y, z, rot):
    """Horse shown from the chest up (it stands in the syrup)."""
    H = grime(mat("Horse", (.10, .045, .022), 0, .6), 3, .45, .7)
    def b():
        put(ball_mesh(1, H, 4), (0, .75, .98), (.36, .95, .42)); put(ball_mesh(1, H, 4), (0, 1.45, 1.02), (.37, .42, .42))
        for i in range(25): q = i / 24; put(ball_mesh(1, H), (0, .05 - .52 * q, 1.12 + .50 * q), (.23 - .08 * q, .32 - .13 * q, .30 - .10 * q))
        for i in range(23): q = i / 22; put(ball_mesh(1, H), (0, -.50 - .58 * q, 1.74 - .30 * q), (.15 - .035 * q, .16, .19 - .065 * q))
        for sx in (-1, 1): put(ball_mesh(1, H, 2), (sx * .09, -.42, 1.95), (.045, .04, .13)); put(ball_mesh(.032, INK, 2), (sx * .135, -.66, 1.72))
        for i in range(12): q = i / 11; put(ball_mesh(1, INK, 2), (0, .30 - .62 * q, 1.36 + .52 * q), (.05, .13, .15))
    before = set(sc.objects); b(); parts = list(set(sc.objects) - before); skin = [o for o in parts if o.data.materials[0] is H]   # fuse the body parts into one smooth skin
    for o in skin: o.data = o.data.copy()
    bpy.context.view_layer.update()
    with bpy.context.temp_override(active_object=skin[0], object=skin[0], selected_objects=skin, selected_editable_objects=skin): bpy.ops.object.join()
    skin[0].data.transform(skin[0].matrix_world.copy()); skin[0].matrix_world = Matrix.Identity(4)      # real size, so the voxels are even
    for md, kw in (("REMESH", dict(mode="VOXEL", voxel_size=.028, use_smooth_shade=True)), ("SMOOTH", dict(factor=.5, iterations=22))):
        q_ = skin[0].modifiers.new(md, md); [setattr(q_, a_, v_) for a_, v_ in kw.items()]
    e = link(bpy.data.objects.new("Group", None))
    for o in set(sc.objects) - before - {e}: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, 0, rot); return e
def cart():
    box(-1.1, 1.1, -1.9, 1.9, .55, .7, WOOD); [box(x - .05, x + .05, -1.9, 1.9, .7, 1.35, WOOD) for x in (-1.1, 1.1)]; box(-1.1, 1.1, 1.85, 1.95, .7, 1.35, WOOD)
    for sx in (-1.3, 1.3):
        for sy in (-1.2, 1.2):
            p = lambda a: (sx, sy + .7 * math.cos(a * math.pi / 10), .6 + .7 * math.sin(a * math.pi / 10))
            for a in range(20): rod(p(a), p(a + 1), .06, IRON, 6)
            for a in range(5): rod((sx, sy, .6), (sx, sy + .7 * math.cos(a * 1.257), .6 + .7 * math.sin(a * 1.257)), .035, WOOD, 6)
def wagon(x, y, z, rot): e = group(cart); e.location = (x, y, z); e.rotation_euler = rot; return e
def flood(level, x=9, y0=-30, y1=40, amp=1.0, NX=150, NY=260):
    mesh("Flood", [(-x + 2 * x * j / NX, y0 + (y1 - y0) * i / NY, level + amp * (.10 * noise.noise((j * .07, i * .1, 0)) + .035 * noise.noise((j * .22, i * .25, 3)))) for i in range(NY + 1) for j in range(NX + 1)], [(i * (NX + 1) + j, i * (NX + 1) + j + 1, (i + 1) * (NX + 1) + j + 1, (i + 1) * (NX + 1) + j) for i in range(NY) for j in range(NX)], MOL, True)
def planks(n, sx, y0, y1, z):
    for i in range(n):
        L_ = R.uniform(1.0, 4); o = box(-L_ / 2, L_ / 2, -.13, .13, -.05, .05, WOOD); o.location = (R.gauss(0, sx), R.uniform(y0, y1), z + R.uniform(-.1, .2)); o.rotation_euler = (R.uniform(-.3, .3), R.uniform(-.45, .45), R.uniform(0, 6))
def skyline(y=48):
    for i in range(16): x = -56 + i * 7.4; h = R.uniform(7, 13); box(x, x + 7.2, y, y + 8, 0, h, R.choice(BRICKS)); [box(x + 1 + k * 1.5, x + 1.8 + k * 1.5, y - .05, y, f * 3 + 1.2, f * 3 + 2.8, LIT if R.random() < .2 else GLASS) for k in range(4) for f in range(int(h // 3))]
def drip(x, y, top, Lh, r0, out=.06):
    S = 14; H = 26; v = []
    for a in range(H + 1):
        q = a / H; rr = r0 * (1.5 * math.exp(-q * 9) + .75 + 1.15 * math.exp(-((q - .93) / .07) ** 2)) * (1 if q < .97 else .45); v += [(rr * math.cos(2 * math.pi * j / S) + .02 * math.sin(q * 5 + x * 9), .7 * rr * math.sin(2 * math.pi * j / S), -q) for j in range(S)]
    o = mesh("Drip", v, [(a * S + j, a * S + (j + 1) % S, (a + 1) * S + (j + 1) % S, (a + 1) * S + j) for a in range(H) for j in range(S)] + [tuple(range(H * S, H * S + S))], MOL, True); o.location = (x, y, top); o.scale.z = Lh; return o
def tank_drips(n, cy, spread, seed, r=13.75, courses=(1, 2, 3), k0=.6, size=(.05, .12)):
    q = random.Random(seed); D = []
    for _ in range(n): a = q.uniform(-spread, spread); L_ = q.uniform(.7, 2.0); D.append((drip(math.sin(a) * r, cy - math.cos(a) * r, q.choice(courses) * 15.2 / 7 + .05, L_, q.uniform(*size)), L_))
    return lambda t, k: [setattr(o, "scale", (1, 1, L_ * (k0 + (1.15 - k0) * k))) for o, L_ in D]

# ---------- shots ----------
if SHOT == "burst":
    world((.05, .11, .24), (.36, .47, .62), .75); sun((58, 0, -38), 2.2, (.8, .88, 1)); tank(19, gap0=.30, riv=.12); street(-22, 2, 15.5, lit=.05)
    w = surge("Wave", [(20, 7.6), (12, 7.5), (7.5, 7.3), (4.5, 7.0), (2.4, 6.6), (.6, 6.0), (-.8, 5.2), (-1.2, 4.3), (-.8, 3.4), (-.8, 2.2), (-1.6, 1.0), (-3.4, .3), (-5, 0)], 0, 2.0, 0, 1.25, spread=lambda y: 3.6 + max(0, 6 - y) * .85)
    skyline(); s1 = splash(150, lambda r: (r.uniform(-4, 4), r.uniform(0, 5), r.uniform(4, 7.5)), lambda r: (r.uniform(-5, 5), r.uniform(-11, -2), r.uniform(0, 8)), .42, 3, loop=1.7, slow=.6, move=-2.4)
    s2 = splash(60, lambda r: (r.uniform(-7, 7), 4, r.uniform(3, 13)), lambda r: (r.uniform(-9, 9), r.uniform(-16, -6), r.uniform(-1, 6)), .13, 5, IRON, 1.2, loop=1.9, slow=.6)
    area((-9, -9, 9), (0, 3, 6), 6, 2600, amber); area((0, 16, 12), (0, 0, 5), 7, 3500, amber); g = cam((.6, -29, 1.5), (0, 8, 7.4), 25, (0, -25, 1.7), (0, 8, 7.0))
    steps += [lambda t, k: w(t * .7, 1.5 - 2.6 * t), lambda t, k: s1(t), lambda t, k: s2(t), lambda t, k: g(k, .35, t)]
elif SHOT in ("paint", "rivets"):
    PAINT = SHOT == "paint"; world((.06, .12, .24), (.30, .42, .58), .7); M = GREY if PAINT else TANK; W = 5
    for r_ in range(-3, 4):                                        # flat plate wall, lap seams every 2 m
        bulge = 0 if PAINT else .0; box(-W, W, -.04 * (r_ % 2), .3, r_ * 2 - 1, r_ * 2 + 1.12, M)
    me = ball_mesh(.095, M, 3); hot = ball_mesh(.095, HOT, 3); fly = []
    pr = [(.0, -.075), (.04, -.07), (.075, -.048), (.095, -.01), (.097, .02), (.05, .022), (.05, .34), (.0, .345)]; S_ = 20       # real rivet: domed head + straight shank
    hot = mesh("RivetShape", [(q_ * math.cos(2 * math.pi * j_ / S_), y_, q_ * math.sin(2 * math.pi * j_ / S_)) for q_, y_ in pr for j_ in range(S_)], [(i_ * S_ + j_, i_ * S_ + (j_ + 1) % S_, (i_ + 1) * S_ + (j_ + 1) % S_, (i_ + 1) * S_ + j_) for i_ in range(len(pr) - 1) for j_ in range(S_)], GREY); bpy.data.objects.remove(hot); hot = bpy.data.meshes["RivetShape"]
    for r_ in range(-2, 4):
        for i in range(-13, 14):
            for dz in (.0, .22):
                x, z = i * .3 + .07 * (dz > 0), r_ * 2 - .94 + dz
                if not PAINT and r_ == 1 and abs(x) < 1.75:
                    o = put(hot, (x, -.055, z)); fly.append((o, Vector((x, -.055, z)), abs(x) * 1.0 + dz * .5, Vector((R.uniform(-2, 2), R.uniform(-9, -5), R.uniform(-1, 2.5)))))
                else: put(me, (x, -.05, z), (1, .62, 1))
    if PAINT:
        drips = []
        for i in range(17):                                         # drips oozing out of the seams
            x = R.uniform(-1.9, 1.9); top = R.choice([-1, 1, 1, 3]) + .02; Lh = R.uniform(.5, 1.5); r0 = R.uniform(.035, .075); S = 14; v = []; H = 26
            for a in range(H + 1):
                q = a / H; rr = r0 * (1.5 * math.exp(-q * 9) + .75 + 1.15 * math.exp(-((q - .93) / .07) ** 2)) * (1 if q < .97 else .45); v += [(x + rr * math.cos(2 * math.pi * j / S) + .02 * math.sin(q * 5 + i), -.06 + .7 * rr * math.sin(2 * math.pi * j / S), -q) for j in range(S)]
            o = mesh("Drip", v, [(a * S + j, a * S + (j + 1) % S, (a + 1) * S + (j + 1) % S, (a + 1) * S + j) for a in range(H) for j in range(S)] + [tuple(range(H * S, H * S + S))], MOL, True); o.location.z = top; drips.append((o, Lh))
        coat = mesh("Coat", [(0, 0, 0)] * 82, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(40)], WPAINT); brush = link(bpy.data.objects.new("Brush", None)); before = set(sc.objects)
        box(-.75, .75, -.32, -.12, .02, .42, WOOD); box(-.78, .78, -.34, -.10, -.02, .14, IRON); rod((0, -.24, .4), (0, -.5, 2.6), .07, WOOD)
        for i in range(70): rod((-.72 + i * 1.44 / 69, R.uniform(-.28, -.14), 0), (-.72 + i * 1.44 / 69 + R.uniform(-.02, .02), -.07, -.42), .016, WOOD, 6)
        for o in set(sc.objects) - before: o.parent = brush
        def paint(t, k):
            zt, zb = 2.9, 2.9 - 4.2 * min(1, .15 + .85 * k)
            for o, Lh in drips: o.scale.z = Lh * (.65 + .5 * k)
            brush.location = (0, 0, zb + .42); brush.rotation_euler.y = .05 * math.sin(t * 3)
            for i in range(41):
                x = -.78 + 1.56 * i / 40; j = noise.noise((x * 14, 2, 0)) * .14; coat.data.vertices[i * 2].co = (x, -.21, zt + j); coat.data.vertices[i * 2 + 1].co = (x, -.21, zb + j * .3)
            coat.data.update()
        steps.append(paint); area((-4, -5, 5), (0, 0, 0), 3, 420, blue); area((4, -4, -2), (0, 0, .5), 2, 260, amber); g = cam((-.5, -6.4, -.5), (0, 0, .3), 38, (.3, -6.0, .3), (0, 0, .5))
    else:
        crack = mesh("Crack", [(0, 0, 0)] * 122, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(60)], HOT)
        b4 = set(sc.objects); s3 = splash(60, lambda r: (r.uniform(-1.3, 1.3), -.05, 1.15), lambda r: (r.uniform(-2, 2), r.uniform(-5, -1.5), r.uniform(-1, 2)), .085, 11, loop=1.1, slow=.6)
        SP = [o for o in sc.objects if o not in b4]
        def rip(t, k):
            for i in range(61):
                x = -2 + 4 * i / 60; j = .10 * noise.noise((x * 3, 1, 1)) + .05 * noise.noise((x * 9, 1, 1)); wd = max(0, (.1 + .35 * k) * (1 - (abs(x) / (.7 + 1.4 * k)) ** 2)) * .7
                crack.data.vertices[i * 2].co = (x, -.06, 1.17 + j - wd / 2); crack.data.vertices[i * 2 + 1].co = (x, -.06, 1.17 + j + wd / 2)
            crack.data.update(); s3(max(0, t - 1.5)); [setattr(o, "hide_render", t < 1.55) for o in SP]
            for o, p, t0, v in fly:
                q = max(0, t - 1.6 - t0); o.location = p + v * q + Vector((0, 0, -4.9 * q * q)); o.scale = (1, 1, 1); o.rotation_euler = (q * v.z * 2.2, q * 3, q * v.x * 2.5)
        steps.append(rip); area((-4, -5, 6), (0, 0, 1), 3, 420, blue); area((0, -1.3, 1.1), (0, 0, 1.2), 1.6, 70, (1, .35, .06)); area((4, -4, -1), (0, 0, 1), 2, 200, amber); g = cam((-.7, -6, -.3), (0, 0, 1.1), 40, (0, -4.9, .3), (0, 0, 1.15))
    steps.append(lambda t, k: g(k, .0 if PAINT else .08, t))
elif SHOT in ("run", "wall", "crest"):                                      # the wave racing down a street / a low look up at the 25 ft crest
    WALL = SHOT != "run"; world((.05, .10, .22), (.42, .50, .60), .85); sun((52, 0, 24), 1.6, (.85, .9, 1)); street(-34, 60)
    for x, y in ((-4.3, -6), (4.4, 4), (-4.3, 15), (4.4, -17)):
        if SHOT != "crest" or y > 0: lamp(x, y)
    w = surge("Wave", BREAK, 6.4, 12.0 if WALL else 3.0, 0, 1.15); V = -1.6 if SHOT == "crest" else -2.0 if WALL else -7.5; Y0 = 10 if WALL else 22
    s1 = splash(130, lambda r: (r.uniform(-6, 6), Y0 + r.uniform(-2, 2), r.uniform(5, 8)), lambda r: (r.uniform(-3, 3), r.uniform(-8, -2), r.uniform(1, 7)), .26, 4, loop=1.6, slow=.7, move=V)
    c1 = wagon(1.5, 0, 0, (0, 0, .4)); L1 = area((-4, 0, 9), (0, 10, 4), 4, 1500, amber); L2 = area((3, 0, 14), (0, 0, 5), 6, 3000, amber)
    def go(t, k):
        y = Y0 + V * t; w(t, y, 1.0); s1(t); hit = max(0, -(y - 2.5)) if not WALL else 0; c1.location = (1.5, -1.5 if WALL else min(1, y - 2.0), .1 if y > 3 else min(3.6, (3 - y) * .9)); c1.rotation_euler = (0, 0, .4) if y > 3 or WALL else ((3 - y) * .35, (3 - y) * .12, .4 + (3 - y) * .1)
        L1.location.y = y - 9; L2.location.y = y + 9
    if SHOT == "crest": c1.scale = (.001,) * 3; g = cam((-4.6, -6, 2.4), (1.0, 7.5, 5.0), 30, (-3.6, -8, 2.0), (.4, 5.5, 4.9))
    elif WALL: c1.scale = (.001,) * 3; man_ = man(-.9, -6.5, 1.75, math.pi, 1, ((-.5, -.1, .25), (.5, -.1, .25))); g = cam((.5, -12.5, .8), (0, 4, 5.2), 24, (.1, -13.8, .7), (0, 0, 5.0))
    else: g = cam((0, -13, 1.9), (0, 14, 4.2), 26, (0, -23, 1.7), (0, 0, 4.0))
    steps += [go, lambda t, k: g(k, .3, t)]
elif SHOT == "shove":                                              # a wooden house pushed off its foundations
    world((.05, .10, .22), (.42, .50, .60), .85); sun((50, 0, -30), 1.8, (.85, .9, 1)); street(-20, 50, 13); skyline(52); SIDING = brick("Siding", (.40, .37, .31), (.34, .31, .26))
    for nd in SIDING.node_tree.nodes:
        if nd.type == "TEX_BRICK": nd.inputs["Brick Width"].default_value = 6; nd.inputs["Row Height"].default_value = .24; nd.inputs["Mortar"].default_value = (.07, .06, .05, 1)
    def house():
        box(-3.4, 3.4, -3, 3, 0, 5.6, SIDING); mesh("Roof", [(-3.8, -3.4, 5.5), (3.8, -3.4, 5.5), (3.8, 3.4, 5.5), (-3.8, 3.4, 5.5), (-3.8, 0, 8), (3.8, 0, 8)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (0, 3, 2, 1)], IRON); box(1.6, 2.4, .6, 1.4, 6, 9, BRICKS[0])
        for z in (.9, 3.5):
            for x in (-2.2, 0, 2.2): dr = z < 1 and x == 0; box(x - .55, x + .55, -3.05, -2.9, .05 if dr else z, z + 1.45, WOOD if dr else LIT if x > 1 else GLASS); box(x - .7, x + .7, -3.12, -2.9, z + 1.45, z + 1.62, STONE)
    h_ = group(house); box(-3.7, 3.7, -3.3, 3.3, 0, .35, STONE); w = surge("Wave", BREAK, 0, 21.0, 0, 1.2, spread=lambda y: 11.5); s1 = splash(110, lambda r: (r.uniform(-7, 7), 3.5, r.uniform(2, 7)), lambda r: (r.uniform(-6, 6), r.uniform(-7, 0), r.uniform(2, 8)), .26, 6, loop=1.5, slow=.8, move=-2.5)
    def push(t, k): h_.location = (.5 * k, -4.6 * k, .36 + .5 * k); h_.rotation_euler = (.20 * k, .16 * k, .22 * k); w(t, 5.4 - 3.2 * t); s1(t)
    area((-7, -9, 9), (0, 2, 3), 5, 2600, amber); area((0, 14, 13), (0, 4, 5), 6, 3000, amber); g = cam((-2.4, -19, 2.0), (0, 0, 3.8), 27, (-1.6, -20.5, 1.9), (0, 0, 3.6)); steps += [push, lambda t, k: g(k, .45, t)]
elif SHOT == "cut":                                                # tank opened like a cutaway, filling up
    world((.03, .07, .16), (.24, .36, .52), .8); sun((55, 0, -35), 2.0, (.8, .88, 1)); tank(19, gap0=1.12, m=GREY, riv=.1, peel0=0, torn=7, clean=True); skyline(); box(-60, 60, -80, 140, -.5, 0, COBBLE); man(-6.5, 1, 1.8, .2, 1); man(-5.2, 1.6, 1.7, -.3, 0)
    NA, NR = 160, 26; liq = mesh("Liquid", [(0, 0, 0)] * (NA * (NR + 14)), [(i * NA + j, i * NA + (j + 1) % NA, (i + 1) * NA + (j + 1) % NA, (i + 1) * NA + j) for i in range(NR + 13) for j in range(NA)], MOL, True)
    def fill(t, k):
        lv = 3.0 + 10.6 * (1 - (1 - min(1, k * 1.15)) ** 2); co = []
        for i in range(NR + 14):
            rr = 13.45 * min(1, i / NR); d = max(0, i - NR) / 13
            for j in range(NA): a = 2 * math.pi * j / NA; x, y = rr * math.sin(a), -rr * math.cos(a); z = lv + .16 * noise.noise((x * .35, y * .35, t * 1.4)) if d == 0 else (lv - .12) * (1 - d) ; bul = .10 * math.sin(min(1, d) * math.pi) * noise.noise((a * 5, z * .5, t)); co += [x * (1 + bul * .1), 19 + y * (1 + bul * .1), max(z, 0)]
        liq.data.vertices.foreach_set("co", co); liq.data.update()
    area((-9, -9, 9), (0, 8, 6), 7, 5200, amber); area((8, -12, 14), (0, 10, 8), 7, 3000, blue); area((0, 19, 24), (0, 19, 5), 12, 5000, amber); g = cam((0, -31, 3), (0, 8, 7.6), 25, (0, -25.5, 6.5), (0, 8, 7.0)); steps += [fill, lambda t, k: g(k)]
elif SHOT == "groan":                                              # right under the tank, looking up while it shudders
    world((.04, .09, .2), (.3, .42, .58), .8); sun((60, 0, -50), 2.4, (.8, .88, 1)); tank(15, m=GREY, riv=.1); box(-60, 60, -80, 140, -.5, 0, COBBLE); d_ = tank_drips(38, 15, .55, 5, courses=(1, 2, 3, 4), size=(.05, .11)); area((-5, -7, 3), (0, 1.5, 6), 3, 1100, amber)
    g = cam((1.2, -8.5, 1.1), (0, 1.5, 6.6), 26, (.4, -7.4, 1.1), (0, 1.5, 7.2)); steps += [d_, lambda t, k: g(k, .32 * max(0, math.sin(t * 2.4)) + .04, t * 1.8)]
elif SHOT == "kids":                                               # local children catching the drips
    world((.10, .16, .26), (.50, .58, .64), .9); sun((50, 0, -35), 2.6, (1, .93, .82)); tank(15, m=GREY, riv=.09); box(-60, 60, -80, 140, -.5, 0, COBBLE); d_ = tank_drips(30, 15, .32, 9, courses=(1, 1, 2), k0=.75, size=(.045, .09)); TIN = mat("Tin", (.6, .62, .65), 1, .3)
    def pail(): o = rod((0, 0, 0), (0, 0, .3), .15, TIN, 24); [setattr(v_, "co", Vector((v_.co.x * (1 + .8 * v_.co.z), v_.co.y * (1 + .8 * v_.co.z), v_.co.z))) for v_ in o.data.vertices]; rod((0, 0, .27), (0, 0, .31), .172, MOL, 24)
    K = [man(-1.25, -.35, 1.25, math.pi - .5, 1, ((-.12, -.42, .1), (.12, -.42, .1))), man(.15, -.6, 1.05, math.pi + .1, 2, ((-.12, -.42, .25), (.12, -.42, .25))), man(1.45, -.4, 1.32, math.pi + .55, 0, ((-.3, -.3, -.35), (.2, -.35, .5)))]
    for x, y, z in ((-1.05, .05, .98), (.12, -.32, .92), (1.0, -.75, 0)): p_ = group(pail); p_.location = (x, y, z)
    for i, (x, y) in enumerate(((-.5, .4), (.8, .5), (.1, .2))): mesh("Puddle", [(x, y, .03)] + [(x + (.5 + .16 * math.sin(a * .9 + i)) * math.cos(a * math.pi / 16), y + .3 * math.sin(a * math.pi / 16), .015) for a in range(32)], [(0, a + 1, (a + 1) % 32 + 1) for a in range(32)], MOL, True)
    def bob(t, k): [setattr(e, "rotation_euler", (0, .05 * math.sin(t * 5 + i), e.rotation_euler.z)) or setattr(e, "location", (e.location.x, e.location.y, .04 * abs(math.sin(t * 4 + i * 1.3)))) for i, e in enumerate(K)]
    area((3, -5, 4), (0, 0, 1), 2, 220, amber); g = cam((-.4, -6.6, 1.5), (0, 0, 1.75), 32, (.3, -5.8, 1.4), (0, 0, 1.65)); steps += [d_, bob, lambda t, k: g(k)]
elif SHOT in ("warm", "loop"):                                     # the painted tank: mild January sun / the ending that runs into frame 1
    W_ = SHOT == "warm"; world((.10, .24, .48) if W_ else (.05, .11, .24), (.75, .62, .46) if W_ else (.36, .47, .62), .9); sun((58, 0, -48 if W_ else -38), 4.0 if W_ else 2.4, warm if W_ else (.8, .88, 1), 2); tank(19, riv=.12); skyline(); box(-60, 60, -80, 140, -.5, 0, COBBLE); d_ = tank_drips(26, 19, .8, 3, size=(.08, .16)); lamp(-7, -6); wagon(6, -3, 0, (0, 0, .5)); man(-3.5, -7, 1.75, .3, 0); man(3.6, -9, 1.7, -.5, 3)
    if W_: g = cam((-5, -30, 2.2), (0, 8, 7.2), 25, (3, -28, 2.6), (0, 8, 7.2)); steps += [d_, lambda t, k: g(k)]
    else: area((-9, -9, 9), (0, 3, 6), 6, 2600, amber); g = cam((.6, -38, 1.5), (0, 8, 8.4), 25, (.6, -29, 1.5), (0, 8, 7.4)); steps += [d_, lambda t, k: g(k * k, .5 * k * k, t * 2)]
elif SHOT == "trapped":                                            # people and a horse waist-deep
    world((.012, .03, .085), (.09, .16, .30), 1.5); sun((45, 0, -30), 2.0, (.45, .62, 1), 10); street(-16, 40, 8, lit=.3); lamp(-5.4, 2, lean=-.2, light=700); lamp(5.6, 7, light=600); flood(.92, 9, -16, 40, .8); planks(26, 3.4, -6, 20, .98); wagon(-.6, 11, .4, (.2, -.3, .8))
    P_ = [man(-.85, -.7, 1.8, .15, 1, ((-.55, -.2, .25), (.5, -.3, .1))), man(-1.9, 4.2, 1.75, .4, 0, ((-.4, -.2, .55), (.5, -.2, .3))), man(2.3, 5.2, 1.8, -.4, 2, ((-.5, -.2, .4), (.45, -.2, .55)), cap=False)]; H_ = horse(.95, .3, .12, -.5)
    def pull(t, k):
        for i, e in enumerate(P_ + [H_]): e.rotation_euler = (.09 * math.sin(t * 2.6 + i * 1.7), .10 * math.sin(t * 2.1 + i * 2.3), e.rotation_euler.z)
    area((-4, -6, 5), (0, 0, 1), 2.5, 520, amber); area((3, -5, 6), (0, 0, 1), 4, 520, blue); g = cam((-.3, -6.6, 2.3), (0, 0, 1.4), 32, (.2, -5.7, 2.1), (0, 0, 1.4)); steps += [pull, lambda t, k: g(k)]
elif SHOT == "candles":                                            # 21 candles, one for each person
    world((.004, .010, .03), (.012, .03, .07), .8); box(-30, 30, -20, 30, -.5, 0, mat("Slab", (.03, .035, .045), .1, .22)); WAX = mat("Wax", (.85, .76, .6), 0, .5, (1, .5, .16), .12); FL = mat("Flame", (1, .6, .2), 0, .5, (1, .42, .08), 14); fl = []; n_ = 0
    for row, cnt in enumerate((3, 4, 7, 7)):
        for i in range(cnt):
            x = (i - (cnt - 1) / 2) * (.62 if cnt < 5 else .5); y = row * .75; h = .42 + .16 * ((n_ * 7) % 5) / 5 + row * .16; rod((x, y, 0), (x, y, h), .085, WAX, 24); f_ = put(ball_mesh(.05, FL), (x, y, h + .12), (.8, .8, 2)); fl.append((f_, n_)); n_ += 1
            if i % 2 == row % 2: l = bpy.data.lights.new("P", "POINT"); l.energy = 5; l.color = (1, .55, .2); l.shadow_soft_size = .05; o = link(bpy.data.objects.new("P", l)); o.location = (x, y - .04, h + .16)
    assert n_ == 21
    def flick(t, k): [setattr(o, "scale", (.8, .8, 2 + .35 * noise.noise((t * 3, i * 3.1, 0)))) for o, i in fl]
    g = cam((0, -4.6, 1.9), (0, .9, .72), 34, (0, -4.1, 1.75), (0, .9, .74)); steps += [flick, lambda t, k: g(k)]
elif SHOT == "summer":                                             # decades later: clean street, amber stains in the cobbles, the smell is still there
    world((.12, .30, .60), (.85, .72, .52), 1.0); sun((42, 0, -28), 4.6, (1, .84, .6), 2); street(-16, 60, 7.5, lit=.0); lamp(-5.3, 8, light=0); lamp(5.3, 16, light=0)
    for i in range(16):
        x, y = R.uniform(-4, 4), R.uniform(-4, 18); s_ = R.uniform(.5, 1.5); ph = R.uniform(0, 6); mesh("Stain", [(x, y, .012)] + [(x + s_ * (1 + .3 * math.sin(a * .8 + ph)) * math.cos(a * math.pi / 16), y + .8 * s_ * (1 + .25 * math.sin(a * .55 + ph)) * math.sin(a * math.pi / 16), .012) for a in range(32)], [(0, a + 1, (a + 1) % 32 + 1) for a in range(32)], MOL)
    M_ = [man(-1.1, -.6, 1.8, .35, 3, ((-.3, -.12, -.55), (.0, -.3, .16))), man(1.3, .3, 1.7, -.35, 2, ((-.05, -.3, .15), (.3, -.12, -.5)), cap=False), man(-3.2, 9, 1.75, 1.2, 1), man(3.1, 12, 1.7, -1.0, 0)]
    def sniff(t, k): [setattr(e, "rotation_euler", (-.07 * max(0, math.sin(t * 2.6 + i)), 0, e.rotation_euler.z)) for i, e in enumerate(M_)]
    g = cam((-.4, -7.2, 1.6), (0, 0, 1.75), 30, (.3, -6.2, 1.5), (0, 0, 1.7)); steps += [sniff, lambda t, k: g(k)]
elif SHOT == "plates":                                             # the steel as built next to the thickness it needed
    world((.015, .035, .08), (.05, .11, .2), 1.0); box(-30, 30, -20, 30, -.5, 0, mat("Slab", (.03, .04, .055), .2, .3)); E1 = mat("Edge1", (.8, .3, .05), .3, .4, (1, .3, .02), .6); E2 = mat("Edge2", (.1, .45, .7), .3, .4, (.05, .55, 1), .6)
    def slab(x, w, m, e):
        def b(): box(-w / 2, w / 2, 0, 1.5, 0, 3.0, m); box(-w / 2 - .004, w / 2 + .004, -.02, 0, 0, 3.004, e); [put(ball_mesh(.07, m, 3), (sx * (w / 2), .3 + .3 * j, z), (.6, 1, 1)) for sx in (-1, 1) for j in range(4) for z in (.3, 1.2, 2.1, 2.8)]
        q = group(b); q.location = (x, 0, .02); return q
    a_, b_ = slab(-.95, .28, TANK, E1), slab(.85, .56, GREY, E2)
    def turn(t, k): a_.rotation_euler.z = -.42 + .3 * k; b_.rotation_euler.z = -.42 + .3 * k
    area((-4, -5, 5), (0, 0, 1.5), 2.5, 700, amber); area((4, -5, 5), (0, 0, 1.5), 2.5, 700, blue); area((0, 5, 5), (0, 0, 2), 3, 500, blue); g = cam((0, -7.6, 2.6), (0, 0, 1.35), 36, (0, -6.6, 2.3), (0, 0, 1.35)); steps += [turn, lambda t, k: g(k)]
elif SHOT == "street":
    world((.05, .10, .22), (.42, .50, .60), .8); sun((52, 0, 24), 1.5, (.85, .9, 1)); street(-16, 46); tank(66, gap0=.3, riv=.1); elevated(1.5, bent=1.5)
    w = surge("Wave", BREAK, 6.4, 5.0, 8.5, 1.15); lamp(-4.2, -3.2, lean=.32); lamp(4.6, -9)
    s1 = splash(170, lambda r: (r.uniform(-6, 6), r.uniform(5, 8), r.uniform(5, 8)), lambda r: (r.uniform(-3, 3), r.uniform(-10, -3), r.uniform(1, 8)), .27, 4, loop=1.6, slow=.6, move=-1.6)
    deb = []
    for i in range(34):
        L_ = R.uniform(1, 3.2); o = box(-L_ / 2, L_ / 2, -.1, .1, -.04, .04, WOOD); deb.append((o, R.uniform(-5.6, 5.6), R.uniform(-1.6, 6), R.uniform(0, 6), R.uniform(3.5, 7.6)))
    wheel = []
    def debris(t, k):
        for o, x, y, a, z in deb: o.location = (x, 7.0 - 1.8 * t + y, z + .5 * math.sin(t * 3 + a)); o.rotation_euler = (a + t * 2, a * 2 + t, a * 3)
    area((-5, -6, 8), (0, 6, 4), 4, 1300, amber); area((3, 14, 14), (0, 5, 5), 6, 3000, amber); g = cam((0, -14, 1.7), (0, 6, 4.4), 26, (0, -16.5, 1.6), (0, 4, 4.2))
    steps += [lambda t, k: w(t * .7, .6 - 1.8 * t, 1.12), lambda t, k: s1(t), debris, lambda t, k: g(k, .3, t)]
elif SHOT == "after":
    world((.012, .03, .085), (.07, .13, .26), 1.7); sun((40, 0, -30), 2.0, (.45, .62, 1), 10); street(-26, 34, 8, lit=.22); elevated(9, bent=1.6, span=18); lamp(-5.4, -4, lean=-.3); lamp(5.4, 0, lean=.12); lamp(-5.6, 17); NX = 150; v = []
    flood = mesh("Flood", [(-9 + 18 * j / NX, -30 + 70 * i / 260, .85 + .10 * noise.noise((j * .07, i * .1, 0)) + .035 * noise.noise((j * .22, i * .25, 3))) for i in range(261) for j in range(NX + 1)], [(i * (NX + 1) + j, i * (NX + 1) + j + 1, (i + 1) * (NX + 1) + j + 1, (i + 1) * (NX + 1) + j) for i in range(260) for j in range(NX)], MOL, True)
    for i in range(70):
        L_ = R.uniform(1.0, 4); o = box(-L_ / 2, L_ / 2, -.13, .13, -.05, .05, WOOD); o.location = (R.gauss(0, 3.4), R.uniform(-14, 24), .95 + R.uniform(-.1, .2)); o.rotation_euler = (R.uniform(-.3, .3), R.uniform(-.45, .45), R.uniform(0, 6))
    for cx, cy, tilt in ((1.6, -3.5, .5), (-2.2, 4, -.7)):              # half-sunk wagons
        before = set(sc.objects); box(-1.1, 1.1, -1.9, 1.9, .55, .7, WOOD); [box(x - .05, x + .05, -1.9, 1.9, .7, 1.35, WOOD) for x in (-1.1, 1.1)]; box(-1.1, 1.1, 1.85, 1.95, .7, 1.35, WOOD)
        for sx in (-1.3, 1.3):
            for sy in (-1.2, 1.2):
                for a in range(20): p = lambda a: (sx, sy + .7 * math.cos(a * math.pi / 10), .6 + .7 * math.sin(a * math.pi / 10)); rod(p(a), p(a + 1), .06, IRON, 6)
                for a in range(5): rod((sx, sy, .6), (sx, sy + .7 * math.cos(a * 1.257), .6 + .7 * math.sin(a * 1.257)), .035, WOOD, 6)
        e = link(bpy.data.objects.new("Cart", None))
        for o in set(sc.objects) - before - {e}: o.parent = e
        e.location = (cx, cy, .55); e.rotation_euler = (.16, tilt * .5, tilt)
    area((0, -12, 16), (0, -4, 0), 9, 2600, blue); area((0, 24, 12), (0, 2, 0), 8, 5000, (.5, .7, 1)); [setattr(o, "visible_glossy", False) for o in sc.objects if o.type == "LIGHT" and o.data.type == "AREA"]; g = cam((0, -19, 11), (0, 1, 1.5), 28, (0, -23, 15), (0, 1, 1)); steps.append(lambda t, k: g(k))

# ---------- render ----------
def snap(): bpy.context.view_layer.update(); return {o.name: tuple(x for row in o.matrix_world for x in row) for o in sc.objects if o.type == "MESH"}
for s in steps: s(.0, 0.0)
A_ = snap()
MOVED = set()
for tt in (1.037, 2.51, 3.93):                                     # anything that moves at any of these times is kept separate
    for s in steps: s(tt, tt / 5)
    B_ = snap(); MOVED |= {n for n in A_ if A_[n] != B_[n]}
still = [o for o in sc.objects if o.type == "MESH" and not o.modifiers and o.name not in MOVED and o.name.split(".")[0] not in ("Wave", "Coat", "Crack", "Liquid")]
for o in still:
    if o.data.users > 1: o.data = o.data.copy()
    if not o.data.uv_layers: o.data.uv_layers.new()
    o.data.uv_layers[0].name = "UVMap"
if len(still) > 1:
    MW = {o.name: o.matrix_world.copy() for o in still}
    for o in still: o.parent = None; o.matrix_world = MW[o.name]
    with bpy.context.temp_override(active_object=still[0], object=still[0], selected_objects=still, selected_editable_objects=still): bpy.ops.object.join()
r = sc.render; r.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE_NEXT"
r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = 1080, 1920, SCALE, 30; r.image_settings.file_format = "JPEG"; r.image_settings.quality = 93
sc.eevee.taa_render_samples = int(opt("--samples", 16 if FAST else 48)); sc.eevee.use_raytracing = True; sc.eevee.clamp_surface_indirect = 2.5; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = float(opt("--exp", .3))
os.makedirs(OUT, exist_ok=True)
for fr in FRAMES:
    t = (fr - 1) / 30
    for s in steps: s(t, (fr - 1) / max(1, N - 1))
    r.filepath = os.path.join(OUT, f"{fr:04d}.jpg" if "--plain" in argv else f"{SHOT}_{fr:04d}.jpg"); bpy.ops.render.render(write_still=True)
