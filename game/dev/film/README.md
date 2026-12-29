# How the intro video is made

Everything in the video is the game itself. A small Mac program opens the local game in a hidden window, moves time forward by 1/30 second, takes a picture, and repeats. The page never loads this folder.

The video has text and music, but no voice. The text is part of the picture.

| File | What it does |
| --- | --- |
| `../../data.js` (`INTRO`) | The text, sentence by sentence |
| `pace.mjs` | How long each sentence stays on the screen. The parts of the video follow this by themselves |
| `film.js` | The director: what happens in each part, for both shapes of the video |
| `clock.js` | Stops the clock of the page, so that every picture can take as long as it needs |
| `mix.js` | The game's music and sound effects |
| `record.swift` | Takes the pictures and saves the sound |
| `join.swift` | Joins the parts and the sound into one small file |
| `make.sh` | Runs all of it |

## Making it

```bash
node game/dev/serve.js                               # leave this running
game/dev/film/make.sh ~/work pictures wide           # then again with: tall
game/dev/film/make.sh ~/work film game/assets/intro
```

After changing one scene, record only that one: `make.sh ~/work pictures wide stem`. After changing the text, record everything again, because the times move. When the files in `game/assets/intro/` change, raise `V` in `game/film.js`.

To check a scene quickly, `record sheet` puts one picture for every half second on a single page.
