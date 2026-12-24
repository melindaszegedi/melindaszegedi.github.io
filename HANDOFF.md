# Handoff: portfolio start page and game

Written 24 December 2026. Work stopped partway because Melinda wants to continue with Claude on her own computer.
Branch: `claude/serene-cray-dbutcs`, one commit on top of `main` (`ca96718`). No pull request, nothing merged, the live site is unchanged.

GitHub refused the push from the cloud session on 24 December (403: the Claude GitHub App has no access to this repository), so the branch was handed over as a git bundle, `portfolio-handoff.bundle`. Check whether it is on GitHub yet with `git ls-remote origin`.

## The request, word for word

> Continue working on my portfolio website. Update on the main landing page that I am not a "Biomedicalc Scientist" but I am a Biomedical Sciences MSc student. Then change the style of the main landing page to more Apple-looking clean. Then continue working on the game: add immune cells that you can differentiate into, add if you go out of the big cell membrane, or like the boundary, it will teleport you into a random pingt of my profile. make it into more game-looking like using Unity on the Melcsi laptop or Blender. Make it look less AI-generated with infinite amount of text, be a bit more clean.

Later messages: stop, continue with local Claude, put everything on a branch, write a handoff, include the initial request.

## Where each part stands

| Part | State |
| --- | --- |
| "Biomedical Sciences MSc student" on the start page | **Not done.** `index.html` still says "Biomedical scientist" in the meta description (line 7) and the role line (line 62). |
| Apple-like start page | **Not started.** |
| Immune cells | Written, not play-tested. |
| Teleport through the membrane | Written, not play-tested. |
| More game-like, Blender | Models built in Blender and loading in the game. |
| Less text, cleaner | Written: new HUD, short cards, details folded away. |

`portfolio.html` line 318 also says "a biomedical scientist from Hungary". It was not named in the request. The new game's `data.js` already says MSc student.

## Finding the game

- The game that is live today is a separate repository, `melindaszegedi/organoid-portfolio`, at `/organoid-portfolio/`. The start page links there. That repository was only read, never changed.
- The cloud session could read it but was told pushes to it would be refused, so the new version was built here in `game/` and would be served at `/game/`.
- `index.html` still links to `/organoid-portfolio/`. Until that link changes, or the new files move to the other repository, visitors get the old game.
- `game/` is a rewrite, not a patch. `sound.js` is the old soundtrack unchanged. It uses the same localStorage key (`ms-organoid-v1`), so saved progress carries over.

## What is in `game/`

| Path | What it is |
| --- | --- |
| `index.html`, `game.css` | Page, HUD, dialogs |
| `game.js` | Engine (three.js r170, copied into `vendor/`, no build step) |
| `data.js` | All text: projects, cells, pickups, papers |
| `assets/*.glb` | Compressed models: 14 cells, 16 landmarks, props and the 3D name |
| `assets/cells/*.webp` | Rendered portraits for the Cells screen |
| `blender/` | Python that builds every model (`cells.py`, `landmarks.py`, `props.py`), the portraits (`render.py`) and the floor texture (`floor.py`) |
| `dev/` | Local server and screenshot script |

How it plays: you start as a stem cell and collect molecules. SCF and BMP4 make you a blood stem cell; the pickups then switch to cytokines, which lead to macrophage, neutrophil, dendritic cell, T cell, NK cell or B cell. Macrophage, neutrophil, dendritic and B cells hunt bacteria; T and NK cells clear infected cells. Space uses the cell's ability. Picking a cell on the Cells screen shows an arrow to the next molecule. Swimming 9 units past the lipid membrane (`ESCAPE_R`) closes an iris and drops you at a random landmark, never the same one twice running, with its card open.

## What was checked

- `game.js` passes a syntax check and loads in headless Chromium without console errors (only software-rendering warnings).
- The title screen and the first view after pressing Play were rendered and looked right.
- The Blender models and portraits were checked by eye. All three build steps ran without errors.
- The titles, journals and DOIs of the immune-cell papers were looked up, except the full title of French et al. 2015, which was written from memory (its DOI, volume and pages were confirmed). That IL-7 and FLT3L are used in the two B-cell papers was not confirmed, and `data.js` says they stand in for a longer protocol.

Not checked: turning into any cell, abilities, pathogens, the teleport, landmarks up close, cards, dialogs, map clicks, phone layout, sound, and speed on a real graphics card.

## Seen in the two screenshots

- On the title screen the Play button covers the player's cell.
- Colours are paler in the game than in the Blender renders, most clearly the stem cell and neighbours.

## Not made yet

- `blender/organoid.blend`, a file with every model laid out. `build.py` writes it, but that step was never run.
- The pictures for the start page. `render.py` mentions a `tiles` mode in its header; it does not exist yet.
- `README.md` still describes the old site layout.

The start page idea so far, not agreed with Melinda: white background, system font, her name large and centred, the role under it, then two big tiles (Portfolio and Game) with Blender renders of the same models.

## Running and rebuilding

```bash
node game/dev/serve.js
```

Then open http://localhost:8098/game/. For screenshots, with Playwright installed and the server running (the steps are JavaScript; `g` is `window.game`):

```bash
node game/dev/shot.js test 1280 760 "g.start();g.tick(3)" "g.commit('macrophage');g.tick(2);return g.state()"
```

To rebuild models, use Python 3.13 with `pip install bpy pillow numpy` (Blender 5.3.1 was used), or run the scripts in Blender itself:

```bash
python game/blender/build.py raw_folder
```

`raw_folder` must exist. Compress each result into `game/assets/`:

```bash
npx @gltf-transform/cli meshopt raw_folder/cells.glb game/assets/cells.glb
```

Portraits come out as PNG from `python game/blender/render.py portraits out_folder` and were converted to WebP at quality 84. Set `ONLY=cells`, `landmarks`, `props` or `blend` to build one part.

Two things that are easy to trip over: moving parts of landmarks sit under an empty at their pivot, because compression moves mesh origins; and material names starting with `jelly`, `halo` or `glass` are swapped for the game's own see-through materials in `tune()`.

Unity was not used. Melinda's laptop was not connected to the cloud session, so Blender ran there as a Python module instead.
