# How the intro video is made

Everything in the video is the game itself. A small Mac program opens the local game in a hidden window, moves time forward by 1/30 second, takes a picture, and repeats. The page never loads this folder.

The video has Melinda's voice, text and music. The text is part of the picture. The recordings themselves are not in this repository.

| File | What it does |
| --- | --- |
| `../../data.js` (`INTRO`) | The text, sentence by sentence |
| `voice.mjs` | Cuts the recordings into sentences and cleans the voice: noise, echo, tone, sharp sounds, loudness. The places of the sentences are at the top of the file, and next to them a tone correction for each recording (`TONE`), so that recordings from different days sound alike |
| `isolate.swift` | The voice isolation of the Mac, used by `voice.mjs`. Nothing leaves the computer |
| `pace.mjs` | How long each sentence stays on the screen: as long as it is spoken, but always long enough to read it. The parts of the video follow this by themselves |
| `film.js` | The director: what happens in each part, for both shapes of the video |
| `clock.js` | Stops the clock of the page, so that every picture can take as long as it needs. Works while the screen of the Mac sleeps, too |
| `mix.js` | The game's music and sound effects, quieter while somebody speaks, and the voice on top |
| `record.swift` | Takes the pictures and saves the sound |
| `join.swift` | Joins the parts and the sound into one small file |
| `make.sh` | Runs all of it |

## Making it

```bash
node game/dev/serve.js                               # leave this running
game/dev/film/make.sh ~/work voice one.m4a two.m4a three.m4a   # leave this out for a video with only text and music
game/dev/film/make.sh ~/work pictures wide           # then again with: tall
game/dev/film/make.sh ~/work film game/assets/intro
```

After changing one scene, record only that one: `make.sh ~/work pictures wide stem`. After changing the text or the voice, record everything again, because the times move. For a new recording, change the times at the top of `voice.mjs`. To record another copy of the game, set `PAGE` to its address. When the files in `game/assets/intro/` change, raise `V` in `game/film.js`.

To check a scene quickly, `record sheet` puts one picture for every half second on a single page.
