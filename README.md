# melindaszegedi.github.io

My website: **https://melindaszegedi.github.io/**

Plain HTML, CSS and JavaScript, no build step.

| Path | What it is |
| --- | --- |
| `index.html` | Start page |
| `portfolio.html` | Projects, awards, press and CV |
| `contact/` | Contact form |
| `game/` | The game, made with three.js. All its text is in `game/data.js`, the source of every scientific statement in `game/sources.js`, the explanations of the molecules in `game/molecules.js`, its look in `game/neon.js`, the wall of cells and the signals in `game/wall.js`, the first steps in `game/lesson.js`, the intro video in `game/film.js` (its files are in `game/assets/intro/`, and `game/dev/film/README.md` says how it is made), the confetti and the feedback form in `game/party.js`, the points and the leaderboards in `game/score.js` (`game/dev/scores/README.md` says how to connect the shared one), the cells' own worlds in `game/worlds/` (`game/worlds.js` runs them, `game/shapes.js` builds the organs and extra cells, `game/worlds/arena.js` and `game/worlds/bits.js` hold what several games share, `game/worlds/cast.js` the cells that several worlds show, `game/worlds/rules.js` makes the puzzles of the neuron game). After a change in the texts, run `node game/dev/check.mjs`: it checks that every statement has a source and that no cell is left out. `node game/dev/rules.mjs` checks that the puzzles are fair. |
| `demos/` | Live copies of my browser projects |
| `assets/` | Screenshots, styles and scripts |

`game/vendor/` and `demos/vendor/` hold copies of three.js (MIT licence).
