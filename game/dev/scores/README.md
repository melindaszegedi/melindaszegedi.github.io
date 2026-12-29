# The shared leaderboard

The website is on GitHub Pages, which cannot store anything. So the scores that everyone sees are in a free Firestore database. Until it is connected, `game/score.js` keeps the scores in the player's own browser.

## Connecting it, once

1. Go to https://console.firebase.google.com and create a project. Google Analytics is not needed. Stay on the free Spark plan, which needs no payment details.
2. Open Firestore Database and create a database: Standard edition, the name `(default)`, a location in Europe, production mode.
3. In the tab Rules, replace everything with the text of `firestore.rules` in this folder, and publish.
4. In the project settings, under Your apps, add a web app (without hosting). It shows a `projectId` and an `apiKey`.
5. Put these two in `CLOUD` at the top of `game/score.js`, and raise the version numbers of `score.js` in `worlds.js`, `worlds.js` in `game.js` and `game.js` in `index.html`.

The key is meant to be public: it only says which project it is. The rules decide what is allowed.

## Good to know

- To remove a score or a rude name, open Firestore Database, then `boards`, the game, `scores`, and delete the entry.
- The points are counted in the player's browser, so somebody who knows how can send a made-up score. The rules only stop impossible ones, above 3,000 points.
- The time a very good player needs for each round is in `BEST` in `game/score.js`.
