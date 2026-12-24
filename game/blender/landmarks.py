"""One landmark per project. Moving parts are separate objects named <model>_<part>; the game animates them."""
from kit import *

WHITE, INK, STEEL = '#FFFFFF', '#2B2440', '#AEB6C6'


def P(c, rough=0.4, metal=0.0, name='solid', emit=0):
    return mat(name, c, rough, metal, emit)


def lm(name, static, moving=()):
    kids = [join(static, name + '_base')] if static else []
    for m in moving:   # an empty at the pivot holds the mesh, so compression cannot shift the pivot
        n = m.name; loc = m.location.copy(); m.name = n + '_mesh'; m.location = (0, 0, 0)
        kids.append(empty(n, [m], loc))
    return empty('lm_' + name, kids)


def cell(p, r, c, nuc='#4A2C8F'):
    return [lumpy(ball(p, r, P(c, 0.3), 3), 0.0), ball(Vector(p) + Vector((0, -r * 0.35, r * 0.55)), r * 0.55, P(nuc, 0.35), 2)]


def helix():
    a, b, rungs = [], [], []
    cs = ['#89CFF0', '#FF9ECF', '#FFD166', '#7BD8B0']
    for i in range(61):
        u = i / 60; th = u * TAU * 1.75; z = 0.5 + u * 6.6
        p = Vector((math.cos(th) * 1.35, math.sin(th) * 1.35, z)); q = Vector((-p.x, -p.y, z))
        a.append(p); b.append(q)
        if i % 4 == 2:
            m = p.lerp(q, 0.5); k = i // 4
            rungs += [tube([p, p.lerp(m, 0.5), m], 0.13, P(cs[k % 4]), 8), tube([q, q.lerp(m, 0.5), m], 0.13, P(cs[(k + 1) % 4]), 8)]
    o = join([tube(a, 0.27, P('#8B5CF6', 0.3), 10), tube(b, 0.27, P('#4FA9D8', 0.3), 10)] + rungs, 'helix_spin')
    return lm('helix', [cyl((0, 0, 0.15), 1.9, 0.3, P(WHITE), bevel=0.08)], [o])


def fluidfm():
    st = [cyl((0, 0, 0.12), 3.1, 0.24, P('#DDF1FB', 0.15), bevel=0.08), torus((0, 0, 0.3), 3.05, 0.12, P('#BFE3F5', 0.2)),
          box((-4.2, 0, 2.4), (1.6, 1.8, 1.5), P(INK, 0.3), 0.2), cyl((-4.2, 0, 1), 0.3, 2.2, P(STEEL, 0.25, 0.9)), box((-4.2, 0, 0.15), (2, 2.2, 0.3), P(INK), 0.1)]
    beam = join([box((-1.55, 0, 2.3), (4.2, 0.85, 0.2), P('#F2C94C', 0.25, 0.6), 0.05), cyl((0.35, 0, 1.95), 0.34, 0.6, P('#F2C94C', 0.25, 0.6), r2=0.34, seg=20),
                 tube([(-3.3, 0, 2.45), (-1.5, 0, 2.5), (0.3, 0, 2.45)], 0.12, P('#4FA9D8', 0.2), 8)], 'fluidfm_beam')
    pivot(beam, (-3.5, 0, 2.3))
    c = join(cell((0.35, 0, 0), 1.0, '#35C98B'), 'fluidfm_cell'); pivot(c, (0.35, 0, 0)); c.location.z = 0.95
    return lm('fluidfm', st, [beam, c])


def plate():
    st = [box((0, 0, 0.45), (8.6, 5.9, 0.8), P(WHITE, 0.3), 0.18), box((0, 0, 0.2), (9, 6.3, 0.4), P('#E6ECF5', 0.3), 0.14)]
    cs = ['#FF6B8A', '#FF9FB4', '#FFD166', '#89CFF0', '#F7F0FF']
    for r in range(8):
        for c in range(12):
            st.append(cyl((-3.75 + c * 0.682, 2.38 - r * 0.682, 0.86), 0.26, 0.06, P(cs[min(4, int((c + r * 0.6 + rnd.random() * 2) / 4))], 0.2), seg=12))
    pip = [cyl((0, 0, 1.1), 0.05, 0.7, P('#F2F6FF', 0.2), r2=0.17, seg=16), cyl((0, 0, 2.6), 0.28, 2.4, P('#4FA9D8', 0.3), seg=20, bevel=0.08), cyl((0, 0, 4.1), 0.16, 0.8, P(WHITE), seg=16, bevel=0.05), cyl((0, 0, 4.55), 0.3, 0.2, P('#FF6B8A'), seg=20, bevel=0.06)]
    p = join(pip, 'plate_pipette'); p.location = (1.4, 0.4, 0.6)
    return lm('plate', st, [p])


def hydrogel():
    fibres = []
    m = P('#5AA9FF', 0.35)
    for _ in range(46):
        a = Vector((rnd.uniform(-2.5, 2.5), rnd.uniform(-2.5, 2.5), rnd.uniform(0.5, 3.6))); d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.5, 0.5))).normalized()
        b = a + d * 2.2
        q = [Vector((max(-2.6, min(2.6, v.x)), max(-2.6, min(2.6, v.y)), max(0.4, min(3.7, v.z)))) for v in (a, a.lerp(b, 0.5) + Vector((0, 0, 0.25)), b)]
        fibres.append(tube(catmull(q, 4), 0.055, m, 5))
    cs = []
    for p, r in (((-1.2, -1.1, 1.6), 0.85), ((1.2, -0.7, 2.6), 0.75), ((0.4, 1.3, 1.5), 0.8), ((-1.1, 1.0, 2.9), 0.6)):
        cs += cell(p, r, '#FF8FC0')
    gel = box((0, 0, 2.05), (5.7, 5.7, 3.7), mat('glass', '#A9D8FF', 0.1), 0.5, seg=5); gel.name = 'hydrogel_gel'
    return lm('hydrogel', fibres + cs, [gel])


def vessel():
    st, L = [], 9.0
    wall, inner = P('#F0708A', 0.4), P('#C9304F', 0.45)
    # half-open tube, so you look into the lumen
    def shell(r, m, flip):
        bm = bmesh.new(); rows = []
        for i in range(2):
            rows.append([bm.verts.new((-L / 2 + L * i, math.cos(a) * r, 2.0 + math.sin(a) * r)) for a in [math.radians(-200 + 230 * k / 30) for k in range(31)]])
        for k in range(30):
            f = (rows[0][k], rows[1][k], rows[1][k + 1], rows[0][k + 1]); bm.faces.new(f if flip else f[::-1])
        return from_bm(bm, 'shell', m)
    st += [shell(1.75, wall, True), shell(1.4, inner, False)]
    for a in (-200, 30):
        r = 1.575; y, z = math.cos(math.radians(a)) * r, 2 + math.sin(math.radians(a)) * r
        st.append(tube([(-L / 2, y, z), (0, y, z), (L / 2, y, z)], 0.19, wall, 8))
    for x in (-L / 2, L / 2):
        st.append(tube([Vector((x, math.cos(a) * 1.575, 2 + math.sin(a) * 1.575)) for a in [math.radians(-200 + 230 * k / 24) for k in range(25)]], 0.19, wall, 8))
    for x in (-3, 0.2, 3.1):
        st.append(ball((x, -1.55, 1.1), 0.5, P('#7BD8B0', 0.4), 3, (1.8, 0.5, 0.8)))
    # astrocyte with end-feet on the vessel
    b = Vector((1.2, 2.4, 3.9)); parts = [ball(b, 0.62)]
    for t in ((0.2, 1.0, 3.5), (2.6, 1.0, 3.4), (1.2, 1.2, 3.55), (2.6, 3.4, 4.4), (0.0, 3.4, 4.5), (1.4, 3.3, 5.0)):
        t = Vector(t); parts += [tube(catmull([b, b.lerp(t, 0.5) + Vector((0, 0, 0.2)), t], 5), lambda u: 0.24 - 0.1 * u), ball(t, 0.24, None, 2)]
    st.append(fuse(parts, 'as', P('#FF8A3D', 0.35), 0.09, 4, 2200))
    return lm('vessel', st)


def chip():
    st = [box((0, 0, 0.35), (9.6, 5.4, 0.5), P('#F4F8FF', 0.15), 0.16)]
    for y, c in ((1.45, '#89CFF0'), (0, '#FFB7D8'), (-1.45, '#C6B3FF')):
        st.append(box((0, y, 0.6), (7.6, 1.0, 0.16), P(c, 0.12), 0.07))
        for x in (-4.1, 4.1):
            st += [cyl((x, y, 0.85), 0.5, 0.6, P(WHITE, 0.25), seg=24, bevel=0.06), cyl((x, y, 1.16), 0.34, 0.05, P(c, 0.1), seg=20)]
    v = P('#86C232', 0.35)
    for i in range(12):
        x = -3.4 + i * 0.62
        st.append(tube([(x, -1.45, 0.6), (x + 0.05, -1.45, 1.1), (x, -1.45, 1.55)], lambda u: 0.24 - 0.04 * u, v, 10))
    return lm('chip', st)


def marrow():
    bone = P('#FFF6E3', 0.5)
    parts = [cyl((0, 0, 0), 1.35, 5.6, axis='x'), ball((-3.1, 0.85, 0), 1.3), ball((-3.1, -0.85, 0), 1.3), ball((3.1, 0.85, 0), 1.3), ball((3.1, -0.85, 0), 1.3)]
    b = fuse(parts, 'bone', bone, 0.12, 8, 3500); b.data.transform(Matrix.Translation((0, 0, 1.55)))
    st = [b, ball((0, -0.75, 2.05), 1.1, P('#D9455F', 0.4), 3, (1.75, 0.7, 0.85))]
    for i in range(16):
        a = rnd.uniform(-1.5, 1.5)
        st.append(ball((a, -1.15 + rnd.uniform(-0.25, 0.3), 2.15 + rnd.uniform(-0.45, 0.7)), rnd.uniform(0.2, 0.36), P(rnd.choice(['#F7B731', '#FF7A8A', '#FFE3EA', '#89CFF0']), 0.3), 2))
    return lm('marrow', st)


def organoid():
    st = []
    for i in range(7):
        t = i / 6; c = '#%02x%02x%02x' % tuple(int(a + (b - a) * t) for a, b in zip((139, 92, 246), (137, 207, 240)))
        st.append(box((-3.0 + i, 0, 0.45), (1.02, 5, 0.6), P(c, 0.2), 0.1))
    o = ball((0, 0, 0), 2.0, P('#FF9CC2', 0.4), 6, (1.15, 1, 0.92))
    for v in o.data.vertices:   # cortical folds
        n = v.co.normalized(); w = noise.noise_vector(v.co * 0.55) * 1.6
        f = abs(math.sin((v.co.x + w.x) * 2.6 + math.sin((v.co.y + w.y) * 2.2) * 1.4))
        v.co += n * (0.26 * f ** 0.6 - 0.15)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = 0.14; apply_mods(o); smooth(o)
    o.name = 'organoid_spin'; o.location = (0, 0, 3.0)
    return lm('organoid', st, [o])


def bandage():
    st = []
    w, w2 = P('#FFFFFF', 0.6), P('#F0E6FF', 0.6)
    # a roll of bandage with its tail pulled out, a heating wire and the control unit
    c = Vector((-2.3, 0, 1.55))
    spiral = [c + Vector((math.cos(a) * (0.35 + a * 0.062), 0, math.sin(a) * (0.35 + a * 0.062))) for a in [k / 90 * TAU * 2.95 for k in range(91)]]
    tail = catmull([spiral[-1], (-1.1, 0, 0.42), (0.6, 0, 0.36), (2.2, 0, 0.62), (3.9, 0, 0.36)], 8)
    def strip(path, width, m, th=0.09):
        bm = bmesh.new(); rows = [[bm.verts.new((p.x, y, p.z)) for y in (-width / 2, width / 2)] for p in path]
        for q, r in zip(rows, rows[1:]):
            bm.faces.new((q[0], r[0], r[1], q[1]))
        o = from_bm(bm, 'strip', m); k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = th; k.offset = 0; apply_mods(o); return autosmooth(o)
    st += [strip(spiral, 2.7, w, 0.13), strip(tail, 2.7, w, 0.13), cyl(c, 0.34, 2.8, w2, axis='y')]
    z = lambda x: next((q.z for q in tail if q.x >= x), 0.4)
    st.append(tube([Vector((-0.9 + i * 0.36, 0.95 if i % 2 else -0.95, z(-0.9 + i * 0.36) + 0.12)) for i in range(13)], 0.07, P('#FF7A3D', 0.3, emit=0.8), 6))
    st += [box((1.3, 0, 0.8), (1.5, 1.15, 0.4), P(INK, 0.3), 0.16), box((1.3, 0, 1.0), (1.0, 0.7, 0.08), P('#89CFF0', 0.2, emit=0.6), 0.04)]
    return lm('bandage', st)


def robot():
    y = P('#FFC83D', 0.3); k = P(INK, 0.35)
    parts = [ball((0, 0, 0), 1.25, y, 4, (1.75, 1, 0.95)), torus((1.45, 0, 0), 0.72, 0.13, k, 'x'), ball((1.5, 0, 0), 0.68, P('#89CFF0', 0.05), 3, (0.75, 1, 1)),
             box((-0.2, 0, 1.25), (1.4, 0.7, 0.5), y, 0.18), cyl((-0.5, 0, 1.85), 0.09, 0.9, k, seg=12), ball((-0.5, 0, 2.35), 0.17, P('#FF5A5F', 0.3, emit=0.8), 2),
             box((-1.6, 0, 0.95), (0.9, 0.12, 1.0), y, 0.05), box((-1.5, 1.05, 0), (0.8, 0.9, 0.12), y, 0.05), box((-1.5, -1.05, 0), (0.8, 0.9, 0.12), y, 0.05),
             torus((0.1, 0, 0), 1.23, 0.07, k, 'x')]
    for s in (1, -1):
        parts += [tube(catmull([(0.9, 0.7 * s, -0.8), (1.7, 0.85 * s, -1.1), (2.3, 0.5 * s, -0.9)], 5), 0.1, k, 8), ball((2.35, 0.45 * s, -0.88), 0.17, k, 2)]
    body = join(parts, 'robot_body')
    prop = join([box((0, 0, 0), (0.1, 0.24, 1.9), k, 0.04), box((0, 0, 0), (0.1, 1.9, 0.24), k, 0.04), ball((0, 0, 0), 0.2, y, 2)], 'robot_prop'); prop.name = 'robot_prop_mesh'; pe = empty('robot_prop', [prop], (-2.3, 0, 0)); pe.parent = body
    body.location = (0, 0, 2.6)
    return lm('robot', [], [body])


def rheometer():
    st = [box((0, 0.6, 0.3), (4.6, 4.6, 0.6), P('#E9EDF6', 0.3), 0.2), box((0, 2.2, 2.9), (2.6, 1.0, 5.2), P(WHITE, 0.3), 0.25), box((0, 0.7, 5.2), (2.6, 3.4, 1.4), P(WHITE, 0.3), 0.3),
          box((0, -1.02, 5.2), (1.5, 0.1, 0.75), P('#4FA9D8', 0.2, emit=0.4), 0.04), cyl((0, 0, 0.75), 1.7, 0.35, P(STEEL, 0.2, 0.9), bevel=0.05), cyl((0, 0, 1.05), 1.3, 0.28, P('#5AA9FF', 0.1), bevel=0.08)]
    top = join([cyl((0, 0, 1.3), 1.35, 0.2, P(STEEL, 0.2, 0.9), bevel=0.05), cyl((0, 0, 3.0), 0.2, 3.4, P(STEEL, 0.2, 0.9), seg=20), box((0, -0.25, 2.4), (0.8, 0.8, 0.3), P('#FF6B8A'), 0.08)], 'rheometer_top')
    return lm('rheometer', st, [top])


def zstack():
    st = []
    nucs = [(x, y, z, r, c) for x, y, z, r, c in ((-1.7, 0.9, 1.2, 1.0, '#FF6BB0'), (0.1, 0.9, 2.4, 1.15, '#FFC83D'), (1.6, 0.6, 1.6, 1.1, '#35C98B'), (-1.5, -0.8, 2.9, 1.05, '#4C8DFF'), (0.2, -0.8, 1.0, 1.0, '#FF8A3D'), (1.6, -0.9, 3.0, 1.1, '#8B5CF6'))]
    slabs = []
    for L in range(4):
        z = 0.55 + L * 1.0
        s = [box((0, 0, 0), (5.0, 3.6, 0.1), mat('glass', '#CFE8FF', 0.1), 0.05)]
        for x, y, nz, r, c in nucs:
            d = z - nz
            if abs(d) < r:
                s.append(cyl((x, y, 0.09), math.sqrt(r * r - d * d) * 1.15, 0.1, P(c, 0.35), seg=24, bevel=0.03))
        o = join(s, f'zstack_slab{L}'); o.location = (0, 1.5 - L * 0.0 + L * 0.75 - 1.6, z); slabs.append(o)
    st.append(box((0, 0.9, 0.12), (5.4, 6.2, 0.24), P('#E9EDF6'), 0.1))
    return lm('zstack', st, slabs)


def radar():
    st = [cyl((0, 0, 0.3), 1.5, 0.6, P('#E9EDF6'), bevel=0.12), cyl((0, 0, 1.3), 0.35, 1.8, P(STEEL, 0.3, 0.7), r2=0.25, seg=20)]
    for i in range(7):
        a = i / 7 * TAU + 0.3
        st += [box((math.cos(a) * 3.0, math.sin(a) * 3.0, 0.12 + 0.04 * (i % 2)), (1.0, 1.35, 0.1), P(WHITE, 0.6), 0.03, rot=__import__('mathutils').Euler((0, 0, a + i)))]
        st += [box((math.cos(a) * 3.0, math.sin(a) * 3.0, 0.2 + 0.04 * (i % 2)), (0.62, 0.12, 0.05), P('#8B5CF6'), 0.02, rot=__import__('mathutils').Euler((0, 0, a + i)))]
    bm = bmesh.new(); rows = []
    for i in range(9):
        r = i / 8 * 1.95; rows.append([bm.verts.new((r * r * 0.26, math.cos(k / 36 * TAU) * r, math.sin(k / 36 * TAU) * r)) for k in range(36)])
    for i in range(8):
        for k in range(36):
            bm.faces.new((rows[i][k], rows[i][(k + 1) % 36], rows[i + 1][(k + 1) % 36], rows[i + 1][k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    d = from_bm(bm, 'dish', P(WHITE, 0.3))
    s = d.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.12; apply_mods(d); smooth(d)
    dish = join([d, tube([(0, 0, 0), (0.7, 0, 0), (1.5, 0, 0)], 0.07, P(INK), 8), ball((1.55, 0, 0), 0.22, P('#FF6B8A'), 2)], 'dish')
    dish.data.transform(Matrix.Rotation(-0.6, 4, 'Y')); dish.name = 'radar_dish'; dish.location = (0, 0, 2.6)
    return lm('radar', st, [dish])


def trophy():
    g = P('#FFC83D', 0.18, 0.85)
    prof = [(0.0, 1.55), (0.28, 1.55), (0.26, 2.2), (0.5, 2.5), (1.1, 2.95), (1.42, 3.7), (1.5, 4.7), (1.38, 4.72), (1.25, 3.75), (0.9, 3.2), (0.0, 2.9)]
    bm = bmesh.new(); rows = [[bm.verts.new((math.cos(k / 36 * TAU) * r, math.sin(k / 36 * TAU) * r, z)) for k in range(36)] for r, z in prof]
    for a, b in zip(rows, rows[1:]):
        for k in range(36):
            bm.faces.new((a[k], a[(k + 1) % 36], b[(k + 1) % 36], b[k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    cup = smooth(from_bm(bm, 'cup', g))
    parts = [cup, cyl((0, 0, 1.4), 0.75, 0.3, g, bevel=0.08)]
    for s in (1, -1):
        parts.append(tube(catmull([(1.35 * s, 0, 4.4), (2.15 * s, 0, 4.3), (2.05 * s, 0, 3.4), (1.1 * s, 0, 3.05)], 7), 0.13, g, 10))
    return lm('trophy', [box((0, 0, 0.35), (2.7, 2.7, 0.7), P('#6B4FBF', 0.3), 0.12), box((0, 0, 1.0), (1.9, 1.9, 0.6), P('#8B6BE8', 0.3), 0.12), cyl((-2.7, -0.6, 0.35), 0.75, 0.2, g, bevel=0.05), cyl((2.7, -0.6, 0.35), 0.75, 0.2, P('#C9CFDC', 0.2, 0.9), bevel=0.05)], [join(parts, 'trophy_spin')])


def book():
    st = [box((0, 0, 0.35), (5.6, 3.9, 0.22), P('#6B4FBF', 0.4), 0.08)]
    for s in (1, -1):
        bm = bmesh.new(); rows = []
        for i in range(13):
            u = i / 12; x = s * u * 2.6; z = 0.5 + 0.62 * math.sin(min(1, u * 1.15) * math.pi * 0.86) * (1 - 0.35 * u)
            rows.append([bm.verts.new((x, y, z)) for y in (-1.8, 1.8)])
        for a, b in zip(rows, rows[1:]):
            f = (a[0], b[0], b[1], a[1]); bm.faces.new(f if s > 0 else f[::-1])
        pg = from_bm(bm, 'pg', P('#FFFDF6', 0.6)); m = pg.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.3; apply_mods(pg); st.append(autosmooth(pg))
        for i in range(7):
            y = 1.35 - i * 0.42; w = rnd.uniform(1.1, 1.7)
            pts = [(s * (0.45 + k / 6 * w), y, 0.56 + 0.62 * math.sin(min(1, (0.45 + k / 6 * w) / 2.6 * 1.15) * math.pi * 0.86) * (1 - 0.35 * (0.45 + k / 6 * w) / 2.6)) for k in range(7)]
            st.append(tube(pts, 0.05, P('#9A90B5'), 5))
    pen = join([cyl((0, 0, 1.9), 0.17, 2.6, P('#FF6B8A', 0.25), seg=20, bevel=0.05), cyl((0, 0, 0.35), 0.03, 0.6, P('#F2C94C', 0.2, 0.8), r2=0.16, seg=16)], 'p')
    pen.data.transform(Matrix.Rotation(0.5, 4, 'Y')); pen.name = 'book_pen'; pen.location = (0.9, -0.3, 1.0)
    return lm('book', st, [pen])


def golgi():
    st = []
    for i in range(5):
        R = 2.5 - i * 0.12; c = ['#FF8FC0', '#FF7AB0', '#F065A5', '#E0559A', '#C9478E'][i]
        o = torus((0, 0, 0), R, 0.24, P(c, 0.3), arc=math.pi * 0.95, seg=30, ring=12)
        o.data.transform(Matrix.Translation((0, -0.9, 0.55 + i * 0.52)) @ Matrix.Diagonal((1, 0.95, 0.8, 1)))
        st += [o]
        for s in (0, math.pi * 0.95):
            st.append(ball((math.cos(s) * R, math.sin(s) * R * 0.95 - 0.9, 0.55 + i * 0.52), 0.36, P(c, 0.3), 2, (1, 1, 0.8)))
    env = join([box((0, 0, 0), (2.0, 0.22, 1.35), P(WHITE, 0.5), 0.07), tube([(-0.9, -0.14, 0.58), (0, -0.16, -0.12), (0.9, -0.14, 0.58)], 0.05, P('#8B5CF6'), 6)], 'golgi_mail')
    env.data.transform(Matrix.Rotation(-0.55, 4, 'X')); env.location = (0, -1.6, 2.2)
    return lm('golgi', st, [env])


ALL = [helix, fluidfm, plate, hydrogel, vessel, chip, marrow, organoid, bandage, robot, rheometer, zstack, radar, trophy, book, golgi]
