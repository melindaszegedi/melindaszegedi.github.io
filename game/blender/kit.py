"""Small modelling kit on top of bpy. Used by build.py and render.py."""
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix, noise

rnd = random.Random(7)
TAU = math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def mat(name, color, rough=0.45, metal=0.0, emit=0.0):
    """Names starting with 'jelly' turn into the see-through cell material in the game."""
    key = f'{name}|{color}'
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    col = (*lin(color), 1)
    b.inputs['Base Color'].default_value = col
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = col
        b.inputs['Emission Strength'].default_value = emit
    m.diffuse_color = col
    return m


def link(me, name, material):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if material:
        me.materials.clear()
        me.materials.append(material)
    return o


def smooth(o, on=True):
    o.data.polygons.foreach_set('use_smooth', [on] * len(o.data.polygons))
    o.data.update()
    return o


def from_bm(bm, name, material, sm=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return smooth(link(me, name, material), sm)


def ball(p, r, material=None, sub=3, scale=(1, 1, 1), rot=None, name='ball'):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    m = Matrix.Translation(p) @ (rot.to_matrix().to_4x4() if rot else Matrix()) @ Matrix.Diagonal((*scale, 1))
    bm.transform(m)
    return from_bm(bm, name, material)


def cyl(p, r, h, material=None, r2=None, seg=40, axis='z', bevel=0.0, name='cyl'):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bevel:
        e = [e for e in bm.edges if e.calc_face_angle(0) > 0.8]
        bmesh.ops.bevel(bm, geom=e, offset=bevel, segments=3, affect='EDGES', profile=0.5)
    r_ = {'z': Matrix(), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'y': Matrix.Rotation(math.pi / 2, 4, 'X')}[axis]
    bm.transform(Matrix.Translation(p) @ r_)
    o = from_bm(bm, name, material)
    return autosmooth(o)


def box(p, size, material=None, bevel=0.08, rot=None, name='box', seg=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.transform(Matrix.Diagonal((*size, 1)))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * 0.49), segments=seg, affect='EDGES', profile=0.5)
    bm.transform(Matrix.Translation(p) @ (rot.to_matrix().to_4x4() if rot else Matrix()))
    return autosmooth(from_bm(bm, name, material))


def torus(p, R, r, material=None, axis='z', arc=TAU, seg=48, ring=12, name='torus'):
    pts = [Vector((math.cos(a) * R, math.sin(a) * R, 0)) for a in [arc * i / seg for i in range(seg + (0 if arc >= TAU else 1))]]
    o = tube(pts, r, material, ring=ring, closed=arc >= TAU, name=name)
    m = {'z': Matrix(), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'y': Matrix.Rotation(math.pi / 2, 4, 'X')}[axis]
    o.data.transform(Matrix.Translation(p) @ m)
    return o


def autosmooth(o, angle=0.6):
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    bm = bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges:
        e.smooth = e.calc_face_angle(0) < angle
    bm.to_mesh(o.data); bm.free()
    return o


def catmull(pts, n=8):
    pts = [Vector(p) for p in pts]
    if len(pts) < 3:
        return [pts[0].lerp(pts[-1], i / n) for i in range(n + 1)]
    P = [2 * pts[0] - pts[1]] + pts + [2 * pts[-1] - pts[-2]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(pts[-1])
    return out


def tube(pts, r, material=None, ring=10, closed=False, name='tube'):
    """r is a number or a function of 0..1 along the path."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    rf = r if callable(r) else (lambda u: r)
    bm = bmesh.new(); rings = []
    up = Vector((0.13, 0.21, 0.97)).normalized()
    for i, p in enumerate(pts):
        a = pts[(i - 1) % n] if (closed or i) else p
        b = pts[(i + 1) % n] if (closed or i < n - 1) else p
        t = (b - a).normalized()
        s = t.cross(up)
        if s.length < 1e-3:
            s = t.cross(Vector((1, 0, 0)))
        s.normalize(); u = s.cross(t).normalized()
        rr = rf(i / max(1, n - 1))
        rings.append([bm.verts.new(p + (s * math.cos(k / ring * TAU) + u * math.sin(k / ring * TAU)) * rr) for k in range(ring)])
    for i in range(n if closed else n - 1):
        A, B = rings[i], rings[(i + 1) % n]
        for k in range(ring):
            bm.faces.new((A[k], B[k], B[(k + 1) % ring], A[(k + 1) % ring]))
    if not closed:
        for rg, sgn, p, q in ((rings[0], 1, pts[0], pts[1]), (rings[-1], -1, pts[-1], pts[-2])):
            tip = bm.verts.new(p + (p - q).normalized() * rf(0 if sgn > 0 else 1) * 0.8)
            for k in range(ring):
                f = (rg[k], rg[(k + 1) % ring], tip)
                bm.faces.new(f if sgn > 0 else f[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, material)


def join(objs, name):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = name; o.data.name = name
    return o


def apply_mods(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); o.data = me
    return o


def fuse(objs, name, material, voxel=0.06, soft=6, tris=4000):
    """Melt separate pieces into one organic surface (voxel remesh, smooth, decimate)."""
    o = join(objs, name)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    if soft:
        s = o.modifiers.new('s', 'SMOOTH'); s.factor = 0.5; s.iterations = soft
    apply_mods(o)
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > tris:
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n
        apply_mods(o)
    o.data.materials.clear(); o.data.materials.append(material)
    return smooth(o)


def lumpy(o, amp=0.08, freq=1.4, seed=0):
    off = Vector((seed * 7.1, seed * 3.3, seed * 5.7))
    for v in o.data.vertices:
        n = noise.noise(v.co * freq + off)
        v.co += v.co.normalized() * n * amp
    o.data.update()
    return o


def fib(n):
    """Evenly spread directions on a sphere."""
    g = math.pi * (3 - math.sqrt(5))
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        r = math.sqrt(1 - z * z)
        yield Vector((math.cos(g * i) * r, math.sin(g * i) * r, z))


def empty(name, kids=(), loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc
    for k in kids:
        k.parent = e
    return e


def pivot(o, p):
    """Move the object's origin to p without moving the mesh."""
    p = Vector(p)
    o.data.transform(Matrix.Translation(-p)); o.location = p
    return o


def text(body, font, size, depth, material, name, soft=0.05):
    c = bpy.data.curves.new(name, 'FONT')
    c.body = body; c.font = font; c.size = size; c.extrude = depth; c.bevel_depth = soft; c.bevel_resolution = 4; c.resolution_u = 6
    c.align_x = 'CENTER'
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o)
    return link(me, name, material)
