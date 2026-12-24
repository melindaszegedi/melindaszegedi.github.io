"""Cycles renders: cell portraits for the collection screen and the two pictures on the start page.

    python render.py portraits|tiles|sheet out_dir
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Euler
import cells, landmarks, props


def jelly(m, thin=0.24):
    """See-through in the middle, denser at the rim, wet on top."""
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; out = nt.nodes['Material Output']
    b.inputs['Roughness'].default_value = 0.12
    b.inputs['Coat Weight'].default_value = 0.6
    b.inputs['Subsurface Weight'].default_value = 0.35
    b.inputs['Subsurface Radius'].default_value = (0.5, 0.3, 0.3)
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = thin; mr.inputs['To Max'].default_value = 1.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); c = [1 - (1 - x) * 0.35 for x in b.inputs['Base Color'].default_value[:3]]; tr.inputs['Color'].default_value = (*c, 1)
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lw.outputs['Facing'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], mx.inputs['Fac'])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(b.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])


def dress():
    for m in bpy.data.materials:
        n = m.name.split('|')[0]
        if n == 'jelly': jelly(m)
        elif n == 'halo': jelly(m, 0.12)
        elif n == 'glass': jelly(m, 0.25)


def eyes(root, size=0.15, yaw=0.0):
    """Two eyes on the front (+X) of a cell, found by casting rays at the membrane."""
    mem = [o for o in root.children if o.name.endswith('_membrane')][0]
    dark = mat('eye', '#1B1230', 0.05); glint = mat('glint', '#FFFFFF', 0.2, emit=1.5)
    from mathutils.bvhtree import BVHTree
    bvh = BVHTree.FromPolygons([v.co for v in mem.data.vertices], [p.vertices for p in mem.data.polygons])
    for s in (1, -1):
        d = Vector((math.cos(0.62) * math.cos(0.36 * s), math.cos(0.62) * math.sin(0.36 * s), math.sin(0.62)))
        hit = bvh.ray_cast(d * 6, -d)
        p, n = hit[0], hit[1]
        q = n.lerp(d, 0.5).normalized()
        e = ball((0, 0, 0), size, dark, 3, (0.45, 0.85, 1.15)); e.data.transform(Matrix.Translation(p) @ q.to_track_quat('X', 'Z').to_matrix().to_4x4()); e.parent = root
        g = ball(p + q * size * 0.42 + Vector((0, -size * 0.2 , size * 0.5)), size * 0.26, glint, 2); g.parent = root


def stage(res, samples, transparent=True, sun=3.0, bg=1.0):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True
    s.cycles.max_bounces = 8; s.cycles.transparent_max_bounces = 16
    s.render.resolution_x, s.render.resolution_y = res; s.render.film_transparent = transparent
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.95, 0.96, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = bg
    def area(p, size, power, col=(1, 1, 1)):
        l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = col
        o = bpy.data.objects.new('a', l); s.collection.objects.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    return s, area


def camera(p, target, lens=50, ortho=None):
    c = bpy.data.cameras.new('c'); c.lens = lens
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    o.location = p; o.rotation_euler = (Vector(target) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    return o


def shoot(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)


def fit(root):
    lo = Vector((9e9,) * 3); hi = -lo
    for o in root.children_recursive:
        if o.type != 'MESH': continue
        for c in o.bound_box:
            v = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, v)); hi = Vector(map(max, hi, v))
    return lo, hi


def portraits(out, only=None):
    for f in cells.ALL:
        if only and f.__name__ not in only: continue
        reset(); r = f(); eyes(r); dress()
        r.rotation_euler = (0, 0, -math.pi / 2 + 0.35); bpy.context.view_layer.update()
        lo, hi = fit(r); c = (lo + hi) / 2; span = max(hi.x - lo.x, hi.z - lo.z, (hi.y - lo.y) * 0.8)
        if f.__name__ == 'neuron': c = Vector((c.x * 0.45, c.y * 0.45, c.z)); span *= 0.72
        s, area = stage((320, 320), 96, bg=0.75)
        area((-4, -5, 7), 4, 420); area((6, 2, 4), 5, 220, (0.9, 0.93, 1))
        d = Vector((0, -math.cos(0.72), math.sin(0.72)))
        camera(c + d * 20, c, ortho=span * 1.16); shoot(os.path.join(out, f.__name__ + '.png'))


def sheet(out, which):
    reset()
    mod = {'cells': cells, 'landmarks': landmarks}[which]; step = 5.4 if which == 'cells' else 12.5; cols = 5 if which == 'cells' else 4
    for i, f in enumerate(mod.ALL):
        r = f(); r.location = ((i % cols) * step, -(i // cols) * step, 0)
        if which == 'cells': eyes(r); r.rotation_euler.z = -math.pi / 2 + 0.3
    dress()
    rows = (len(mod.ALL) - 1) // cols + 1
    cx, cy = (cols - 1) * step / 2, -(rows - 1) * step / 2
    bpy.ops.mesh.primitive_plane_add(size=500, location=(cx, cy, -1.2 if which == 'cells' else 0)); bpy.context.object.data.materials.append(mat('floor', '#EFD9EC', 0.8))
    s, area = stage((1200, 900), 24, False, bg=0.6)
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 2.6; l.angle = 0.2; o = bpy.data.objects.new('sun', l); s.collection.objects.link(o); o.rotation_euler = Euler((0.6, -0.5, 0))
    d = Vector((0, -math.cos(0.85), math.sin(0.85)))
    camera(Vector((cx, cy, 0)) + d * 120, (cx, cy, 0), ortho=cols * step * 1.05); shoot(os.path.join(out, f'sheet_{which}.png'))


if __name__ == '__main__':
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    if sys.argv[1] == 'portraits': portraits(out, sys.argv[3:])
    if sys.argv[1] == 'sheet': sheet(out, sys.argv[3])
