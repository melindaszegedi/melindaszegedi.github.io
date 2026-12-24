"""The 14 cells you can be. Each is an empty called cell_<id> with a membrane and what is inside it."""
from kit import *

COLORS = {
    'ipsc': '#35C98B', 'neuron': '#7B5CFF', 'astrocyte': '#FF8A3D', 'endothelial': '#12B5A6', 'cardio': '#F0445A',
    'chondro': '#3D8BFF', 'hsc': '#F7B731', 'entero': '#86C232',
    'macrophage': '#FF7A59', 'neutrophil': '#5CC3F2', 'dendritic': '#1FA38A', 'tcell': '#4C6FFF', 'nk': '#D6336C', 'bcell': '#F59F00',
}
NUC = '#4A2C8F'


def nucleus(r=0.45, p=(0, 0, 0), scale=(1, 1, 0.9), seed=1):
    n = lumpy(ball((0, 0, 0), r, mat('nucleus', NUC, 0.35), 3, scale), 0.06, 2.2, seed)
    n.data.transform(Matrix.Translation(p))
    d = mat('nucleolus', '#8E6BE0', 0.4)
    return [n, ball(Vector(p) + Vector((0.12, -0.1, r * 0.72)), r * 0.24, d, 2), ball(Vector(p) + Vector((-0.16, 0.12, r * 0.7)), r * 0.16, d, 2)]


def dots(n, r0, r1, color, size=(0.03, 0.06), squash=0.9, rough=0.4):
    m = mat('organelle', color, rough)
    out = []
    for d in fib(n):
        out.append(ball(Vector((d.x, d.y, d.z * squash)) * rnd.uniform(r0, r1), rnd.uniform(*size), m, 1))
    return out


def skin(id):
    return mat('jelly', COLORS[id], 0.18)


def pack(id, membrane, inner, extra=()):
    membrane.name = f'{id}_membrane'
    kids = [membrane]
    if inner:
        kids.append(join(inner, f'{id}_inside'))
    kids += list(extra)
    return empty('cell_' + id, kids)


def ipsc():
    o = lumpy(ball((0, 0, 0), 1, skin('ipsc'), 5, (1, 1, 0.88)), 0.09, 1.5, 3)
    return pack('ipsc', o, nucleus(0.56) + dots(26, 0.68, 0.82, '#FF9FCB'))


def arm(d, L, r0, r1, bend=0.3, lift=0.0, n=8):
    d = Vector(d).normalized(); s = d.cross(Vector((0, 0, 1))).normalized() * rnd.uniform(-bend, bend)
    pts = [d * 0.4, d * (0.4 + L * 0.5) + s * L * 0.5 + Vector((0, 0, lift * 0.5)), d * (0.4 + L) + s * L * 0.2 + Vector((0, 0, lift))]
    c = catmull(pts, n)
    return tube(c, lambda u: r0 + (r1 - r0) * u ** 0.7), c


def neuron():
    parts = [ball((0, 0, 0), 0.92, None, 3, (1, 0.92, 0.85))]
    for a in (-62, -28, 8, 40, 74, 118, -118):
        t, c = arm((math.cos(math.radians(a)), math.sin(math.radians(a)), 0.05), rnd.uniform(1.0, 1.5), 0.26, 0.07)
        parts.append(t)
        m = c[len(c) * 6 // 10]
        for s in (0.7, -0.6):
            b = math.radians(a) + s
            parts.append(tube(catmull([m, m + Vector((math.cos(b), math.sin(b), 0.1)) * 0.4, m + Vector((math.cos(b + s * 0.3), math.sin(b + s * 0.3), 0.1)) * 0.75], 5), lambda u: 0.085 - 0.04 * u))
    ax = catmull([(-0.6, 0, 0), (-1.8, 0.25, 0), (-3.1, -0.25, 0), (-4.4, 0.2, 0), (-5.2, 0, 0)], 10)
    parts.append(tube(ax, lambda u: 0.3 * (1 - u) ** 3 + 0.09))
    for s in (0.7, 0, -0.7):
        e = ax[-1]; tip = e + Vector((-0.7, s, 0))
        parts += [tube([e, e.lerp(tip, 0.5) + Vector((0, s * 0.1, 0)), tip], 0.075), ball(tip, 0.16, None, 2)]
    o = fuse(parts, 'n', skin('neuron'), 0.055, 5, 6500)
    my = mat('myelin', '#FFF3DC', 0.3); sheath = []
    for i in range(4):
        a, b = 11 + i * 7, 16 + i * 7
        sheath.append(tube(ax[a:b + 1], lambda u: 0.13 + 0.1 * math.sin(math.pi * min(1, max(0, u))) ** 0.5, my, 12))
    return pack('neuron', o, nucleus(0.46) + sheath)


def astrocyte():
    parts = [ball((0, 0, 0), 0.8, None, 3, (1, 1, 0.85))]
    for i in range(9):
        a = i / 9 * TAU + rnd.uniform(-0.12, 0.12)
        t, c = arm((math.cos(a), math.sin(a), rnd.uniform(-0.1, 0.25)), rnd.uniform(1.2, 1.7), 0.27, 0.09, 0.35)
        parts += [t, ball(c[-1], 0.2, None, 2, (1, 1, 0.6))]
        m = c[len(c) // 2]; b = a + rnd.choice((-0.8, 0.8))
        parts.append(tube([m, m + Vector((math.cos(b), math.sin(b), 0.1)) * 0.3, m + Vector((math.cos(b), math.sin(b), 0.15)) * 0.7], lambda u: 0.1 - 0.04 * u))
    return pack('astrocyte', fuse(parts, 'a', skin('astrocyte'), 0.055, 5, 6500), nucleus(0.42))


def endothelial():
    parts = [ball((0, 0, 0.05), 1, None, 4, (1.75, 1.05, 0.42)), ball((0, 0, 0.14), 0.62, None, 3, (1, 1, 0.72))]
    for x in (-1.4, 1.4):
        parts.append(ball((x, 0.15 * x, 0), 0.5, None, 3, (1.3, 0.8, 0.5)))
    o = fuse(parts, 'e', skin('endothelial'), 0.055, 8, 4500)
    rim = mat('junction', '#D7FFF6', 0.3); beads = []
    for i in range(34):
        a = i / 34 * TAU
        beads.append(ball((math.cos(a) * 1.82, math.sin(a) * 1.06 + 0.12 * math.cos(a) * 1.2, 0.02), 0.075, rim, 1))
    return pack('endothelial', o, nucleus(0.4, (0, 0, 0.08), (1.2, 1, 0.75)) + beads)


def cardio():
    parts = [ball((0, 0, 0), 0.8, None, 3, (2.1, 0.95, 0.85))]
    for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        parts.append(tube(catmull([(0.6 * sx, 0.1 * sy, 0), (1.5 * sx, 0.34 * sy, 0), (2.25 * sx, 0.5 * sy, 0)], 6), lambda u: 0.5 - 0.12 * u))
    o = fuse(parts, 'c', skin('cardio'), 0.055, 6, 5000)
    st = mat('sarcomere', '#FFD1D8', 0.4); bands = []
    for i in range(9):
        x = -1.6 + i * 0.4
        if abs(x) < 0.5:
            continue
        for y in (-0.34, 0, 0.34):
            bands.append(box((x, y, 0), (0.09, 0.26, 0.85 - 0.12 * abs(x)), st, 0.03, seg=1))
    return pack('cardio', o, nucleus(0.38, (0, 0, 0.04), (1.25, 0.9, 0.9)) + bands)


def chondro():
    o = lumpy(ball((0, 0, 0), 0.86, skin('chondro'), 4), 0.07, 1.6, 5)
    halo = lumpy(ball((0, 0, 0), 1.35, mat('halo', '#FFB3DC', 0.2), 4, (1, 1, 0.9)), 0.1, 1.5, 6); halo.name = 'chondro_halo'
    fib_ = mat('collagen', '#FFFFFF', 0.4); f = []
    for i, d in enumerate(fib(16)):
        t = d.cross(Vector((0.3, 0.5, 0.8))).normalized()
        f.append(tube(catmull([(d * 1.05 + t * k).normalized() * 1.1 for k in (-0.5, 0, 0.5)], 4), 0.025, fib_, 5))
    return pack('chondro', o, nucleus(0.42) + f, [halo])


def hsc():
    o = lumpy(ball((0, 0, 0), 0.82, skin('hsc'), 4), 0.06, 1.8, 8)
    return pack('hsc', o, nucleus(0.58) + dots(10, 0.66, 0.72, '#FFF0B8'))


def entero():
    o = fuse([ball((0, 0, 0.75), 0.72, None, 3, (1, 1, 0.8)), cyl((0, 0, 0), 0.72, 1.7), ball((0, 0, -0.8), 0.76, None, 3, (1, 1, 0.45))], 'en', skin('entero'), 0.055, 10, 3000)
    v = mat('villi', '#CDEB8B', 0.3); vs = []
    for i in range(46):
        a = i * 2.39996; r = math.sqrt(i / 46) * 0.62
        z = 1.18 - r * r * 0.35
        vs.append(tube([(math.cos(a) * r, math.sin(a) * r, z), (math.cos(a) * r * 1.12, math.sin(a) * r * 1.12, z + 0.17), (math.cos(a) * r * 1.2, math.sin(a) * r * 1.2, z + 0.34)], 0.052, v, 6))
    return pack('entero', o, nucleus(0.4, (0, 0, -0.4), (1, 1, 1.25)) + vs)


# ── immune cells ──────────────────────────────────────────
def macrophage():
    parts = [ball((0, 0, 0), 1.1, None, 4, (1.1, 1, 0.8))]
    for i in range(8):
        a = i / 8 * TAU + 0.2; L = rnd.uniform(0.95, 1.5)
        t, c = arm((math.cos(a), math.sin(a), -0.15), L, 0.44, 0.17, 0.4)
        parts += [t, ball(c[-1], 0.27, None, 2, (1, 1, 0.6))]
    o = lumpy(fuse(parts, 'm', skin('macrophage'), 0.06, 6, 6500), 0.12, 2.4, 2)
    # kidney-shaped nucleus and digestive vacuoles
    n = fuse([ball((-0.05, 0.3, 0.05), 0.36), ball((-0.32, 0, 0.05), 0.36), ball((-0.05, -0.3, 0.05), 0.36)], 'k', mat('nucleus', NUC, 0.35), 0.05, 6, 1200)
    vac = [ball(p, r, mat('vacuole', '#FFE3B0', 0.25), 2) for p, r in (((0.5, 0.25, 0.25), 0.2), ((0.55, -0.3, 0.2), 0.15), ((0.25, 0.62, 0.1), 0.13), ((0.75, 0, 0.0), 0.12))]
    return pack('macrophage', o, [n] + vac)


def neutrophil():
    o = lumpy(ball((0, 0, 0), 0.95, skin('neutrophil'), 5, (1, 1, 0.88)), 0.2, 1.7, 4)
    nm = mat('nucleus', NUC, 0.35)
    c = [Vector(p) for p in ((-0.42, 0.2, 0.05), (-0.1, 0.46, 0.1), (0.34, 0.25, 0.08), (0.32, -0.26, 0.05))]
    n = [ball(p, r, nm, 3) for p, r in zip(c, (0.32, 0.3, 0.33, 0.3))] + [tube([c[i], c[i].lerp(c[i + 1], 0.5), c[i + 1]], 0.085, nm, 8) for i in range(3)]
    return pack('neutrophil', o, n + dots(46, 0.5, 0.82, '#FF9BC8', (0.035, 0.06)))


def dendritic():
    parts = [ball((0, 0, 0), 0.78, None, 3, (1, 1, 0.85))]
    for i, d in enumerate(fib(17)):
        if d.z < -0.55:
            continue
        flat = Vector((d.x, d.y, d.z * 0.55))
        t, c = arm(flat, rnd.uniform(1.0, 1.55), 0.25, 0.05, 0.5)
        parts.append(t)
        # thin sheet-like veils between some dendrites
        if i % 3 == 0:
            parts.append(ball(c[len(c) // 2], 0.36, None, 2, (1, 1, 0.3)))
    o = fuse(parts, 'd', skin('dendritic'), 0.055, 4, 7000)
    return pack('dendritic', o, nucleus(0.4, (0, 0, 0), (1.2, 0.95, 0.9)))


def studded(id, r, n, make, seed, inner):
    o = lumpy(ball((0, 0, 0), r, skin(id), 4), 0.06, 1.8, seed)
    st = []
    for d in fib(n):
        if d.z < -0.75:
            continue
        st += make(d * r * 0.98, d)
    return pack(id, o, inner + st)


def tcell():
    m = mat('receptor', '#C9D6FF', 0.3)
    def tcr(p, d):
        s = d.cross(Vector((0.2, 0.9, 0.3))).normalized() * 0.055
        return [tube([p + k * s, p + k * s + d * 0.1, p + k * s * 1.3 + d * 0.22], 0.036, m, 6) for k in (1, -1)]
    return studded('tcell', 0.84, 44, tcr, 9, nucleus(0.58, (0, 0, 0), (1, 1, 0.95)))


def bcell():
    m = mat('antibody', '#FFE9B0', 0.3)
    def ig(p, d):
        s = d.cross(Vector((0.2, 0.9, 0.3))).normalized(); f = p + d * 0.17
        return [tube([p, p + d * 0.09, f], 0.034, m, 6)] + [tube([f, f + (d + k * s) * 0.07, f + (d + k * s) * 0.14], 0.04, m, 6) for k in (1, -1)]
    return studded('bcell', 0.84, 32, ig, 11, nucleus(0.55, (0, 0, 0), (1, 1, 0.95)))


def nk():
    parts = [ball((0, 0, 0), 0.95, None, 4, (1.05, 1, 0.88))]
    for d in fib(16):
        if d.z > -0.6:
            parts.append(ball(d * 0.9, 0.24, None, 2))
    o = fuse(parts, 'k', skin('nk'), 0.055, 5, 4500)
    # cytotoxic granules gather at the front, ready to be released
    g = [ball((0.55 + rnd.uniform(-0.12, 0.18), rnd.uniform(-0.4, 0.4), rnd.uniform(-0.2, 0.45)), rnd.uniform(0.06, 0.11), mat('granule', '#FFD23F', 0.3), 2) for _ in range(16)]
    return pack('nk', o, nucleus(0.44, (-0.22, 0, 0), (0.9, 1.15, 0.9)) + g)


ALL = [ipsc, neuron, astrocyte, endothelial, cardio, chondro, hsc, entero, macrophage, neutrophil, dendritic, tcell, nk, bcell]
