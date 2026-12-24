"""Builds every model of the game and exports it.

    pip install bpy                       # Blender as a Python module (or run inside Blender)
    python build.py [out_dir] [font.ttf]  # writes cells.glb, landmarks.glb, props.glb and organoid.blend
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import cells, landmarks, props

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'assets')
FONT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'Fredoka.ttf')


def export(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_yup=True, export_texcoords=False, export_apply=False, export_animations=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons)
    print(f'## {name}: {tris} triangles')


def place(make, cols, step, y0=0):
    for i, f in enumerate(make):
        f().location = ((i % cols) * step, y0 - (i // cols) * step, 0)


what = os.environ.get('ONLY', 'cells,landmarks,props,blend').split(',')
if 'cells' in what:
    reset(); [f() for f in cells.ALL]; export('cells')
if 'landmarks' in what:
    reset(); [f() for f in landmarks.ALL]; export('landmarks')
if 'props' in what:
    reset(); [f() for f in (props.lipid, props.channel, props.dish, props.tissue, props.factor, props.bacterium, props.virus, props.antibody, props.rbc)]; props.letters(FONT); export('props')
if 'blend' in what:   # everything laid out side by side, to open in Blender
    reset(); place(cells.ALL, 7, 9); place(landmarks.ALL, 8, 14, -30)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'organoid.blend'), compress=True)
