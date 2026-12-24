"""Things that fill the tissue: membrane lipids, neighbours, pickups, pathogens and the name."""
import os
from kit import *


def solo(o, name):
    o.name = name; return o


def lipid():
    # one phospholipid lying on its side: head at +X, two fatty-acid tails pointing to -X
    h = ball((1.05, 0, 0), 0.55, mat('solid', '#8B6BE8', 0.3), 2)
    t = [tube(catmull([(0.7, s * 0.2, 0), (0.1, s * 0.27, 0), (-0.45, s * 0.2, 0), (-0.95, s * 0.27, 0)], 3), 0.13, mat('solid', '#FFE1A8', 0.4), 6) for s in (1, -1)]
    return solo(join([h] + t, 'lipid'), 'prop_lipid')


def channel():
    m = mat('solid', '#4FA9D8', 0.3); parts = []
    for i in range(5):
        a = i / 5 * TAU
        parts.append(tube(catmull([(-2.4, math.cos(a) * 1.15, math.sin(a) * 1.15), (0, math.cos(a) * 0.85, math.sin(a) * 0.85), (2.4, math.cos(a) * 1.2, math.sin(a) * 1.2)], 6), lambda u: 0.62 + 0.18 * abs(u - 0.5) * 2, None, 12))
    return solo(fuse(parts, 'channel', m, 0.12, 4, 2200), 'prop_channel')


def dish():
    prof = [(0, 0.0), (6.3, 0.0), (6.42, 0.1), (6.42, 0.62), (6.3, 0.68), (6.16, 0.62), (6.12, 0.2), (5.95, 0.12), (0, 0.12)]
    bm = bmesh.new(); N = 72
    rows = [[bm.verts.new((math.cos(k / N * TAU) * r, math.sin(k / N * TAU) * r, z)) for k in range(N)] for r, z in prof]
    for a, b in zip(rows, rows[1:]):
        for k in range(N):
            bm.faces.new((a[k], a[(k + 1) % N], b[(k + 1) % N], b[k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return solo(autosmooth(from_bm(bm, 'dish', mat('solid', '#FFFFFF', 0.2)), 0.9), 'prop_dish')


def tissue():
    s = lumpy(ball((0, 0, 0), 1, mat('jelly', '#FFFFFF', 0.2), 3), 0.16, 1.4, 21)
    n = lumpy(ball((0, 0, 0), 1, mat('nucleus', '#FFFFFF', 0.35), 2), 0.12, 1.6, 22)
    return solo(s, 'prop_tissue'), solo(n, 'prop_nucleus')


def factor():
    # a folded protein: overlapping domains melted together
    parts = [ball(p, r) for p, r in (((0, 0, 0), 0.5), ((0.45, 0.1, 0.15), 0.36), ((-0.3, 0.35, 0.1), 0.36), ((-0.2, -0.4, 0.05), 0.34), ((0.1, 0.05, 0.48), 0.34), ((0.15, -0.1, -0.42), 0.3))]
    return solo(fuse(parts, 'f', mat('solid', '#FFFFFF', 0.25), 0.07, 3, 900), 'prop_factor')


def bacterium():
    c = mat('solid', '#FFFFFF', 0.3)
    parts = [tube(catmull([(-0.75, 0, 0), (0, 0.06, 0), (0.75, 0, 0)], 5), 0.42, c, 14)]
    for s in (-0.5, 0, 0.5):
        parts.append(torus((s, 0, 0), 0.41, 0.05, c, 'x', seg=18, ring=6))
    for s in (0.16, -0.16, 0):
        parts.append(tube([Vector((-1.1 - k * 0.16, s * (1 + k * 0.12) + math.sin(k * 0.9 + s * 9) * 0.16, 0.06 * k * (1 if s else 0.2))) for k in range(10)], 0.045, c, 5))
    for d in fib(22):
        p = Vector((d.x * 0.9, d.y * 0.4, d.z * 0.4)); parts.append(tube([p, p + d * 0.1, p + d * 0.2], 0.022, c, 4))
    return solo(join(parts, 'b'), 'prop_bacterium')


def virus():
    c = mat('solid', '#FFFFFF', 0.35); parts = [ball((0, 0, 0), 0.5, c, 2)]
    for d in fib(18):
        parts += [tube([d * 0.45, d * 0.58, d * 0.68], 0.045, c, 5), ball(d * 0.72, 0.09, c, 1)]
    return solo(join(parts, 'v'), 'prop_virus')


def antibody():
    c = mat('solid', '#FFF1C2', 0.3)
    return solo(join([tube([(-0.5, 0, 0), (-0.2, 0, 0), (0.05, 0, 0)], 0.12, c, 8)] + [tube([(0.05, 0, 0), (0.3, s * 0.2, 0), (0.55, s * 0.42, 0)], 0.13, c, 8) for s in (1, -1)], 'a'), 'prop_antibody')


def rbc():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.42)
    for v in bm.verts:
        r = math.hypot(v.co.x, v.co.y) / 0.42; v.co.z *= 0.2 + 0.3 * r * r
    return solo(from_bm(bm, 'r', mat('solid', '#E5384F', 0.3)), 'prop_rbc')


def letters(font_path):
    f = bpy.data.fonts.load(font_path)
    cols = ['#89CFF0', '#B9A2FF', '#FF9ECF', '#7BD8B0', '#FFD166', '#FF9A76', '#8FB6FF']
    out = []
    for w, word in enumerate(('MELINDA', 'SZEGEDI')):
        for i, ch in enumerate(word):
            o = text(ch, f, 7.6, 0.42, mat('solid', cols[(i + w * 3) % 7], 0.28), f'letter_{w}_{i}', 0.36)
            xs = [v.co.x for v in o.data.vertices]; ys = [v.co.y for v in o.data.vertices]
            o.data.transform(Matrix.Translation((-(min(xs) + max(xs)) / 2, -(min(ys) + max(ys)) / 2, 0.8)))
            d = o.modifiers.new('d', 'DECIMATE'); d.ratio = 0.5; apply_mods(o); autosmooth(o, 0.9); o.name = f'letter_{w}_{i}'
            out.append(o)
    return out
