# PCCOE campus walk
An unofficial 3D game of the PCCOE campus (Nigdi, Pune). Runs in the browser with Three.js. No build step.

| File | What it does | Owner |
|---|---|---|
| `game/game.js` | light, movement, trees, roads, people, buttons | Session A |
| `game/build.js` | tools that make walls, windows, signs | Session A |
| `game/index.html` | page and buttons | Session A |
| `game/campus.js` | every building, sign, canteen, tour text | Session B |
| `game/details.js` | small details and inside rooms | Session B |
| `docs/FACTS.md` | what is known about each place and how sure we are | Session B |
| `docs/TASKS.md` | who is doing what | both |

Test: `npm i three@0.180.0 && python3 tools/shot.py '["start"]'` saves pictures in `tools/`. `tools/robot.js` tries to walk through walls; it must report 0.

Map data: OpenStreetMap contributors (ODbL). Surfaces: Poly Haven (CC0).
