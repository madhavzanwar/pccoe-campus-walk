# PCCOE campus walk
An unofficial 3D game of the PCCOE campus (Nigdi, Pune), made by a student. Runs in the browser with Three.js. No build step.

Walk, ride a scooter or fly a drone, go inside 14 rooms, and press V to see your own character. Sports you can watch and play are being added now.

Play on your computer: `cd game && python3 -m http.server 8000`, then open http://localhost:8000

| File | What it does |
|---|---|
| `game/index.html` | page, buttons, help |
| `game/game.js` | light, movement, trees, roads, people, rain, own character, buttons |
| `game/look.js` | skies, rooms behind windows, grass, rain, walking people |
| `game/athlete.js` | sports people: run, reach, hold a racket or bat, sit, kick |
| `game/build.js` | tools that make walls, windows, signs |
| `game/campus.js` | every building, sign, tour text |
| `game/details.js` | small details and inside rooms |
| `game/canteen.js`, `game/sports/` | canteen and sports, one file each (being built) |
| `game/sound.js`, `game/sounds/` | everything you hear; where each recording comes from |
| `docs/FACTS.md` | what is known about each place and how sure we are |
| `docs/TASKS.md` | who is doing what, and the rules |
| `docs/MULTIPLAYER.md` | ideas for playing together |

Test: `python3 tools/shot.py '["start"]'` saves pictures. It needs Playwright, Chrome, and three@0.180.0 and n8ao@2.1.2 from npm; run `npm i three@0.180.0 n8ao@2.1.2` in this folder first. `tools/robot.js` tries to walk through walls and must report 0.

Canteen queue check: `python3 tools/shot.py '[{"js":"@canteen_test.js"}]'` runs six simulated minutes and checks that both queues serve students without invalid positions. Coffee, snack and meal buttons use pretend purchases; the menu and room sizes are guesses. No real money is used.

## Credits
Table tennis rules and ball flight: PingPong-3D by ibra-kdbra (MIT, text in game/sports/licenses/pingpong-MIT.txt).
Map data: OpenStreetMap contributors (ODbL). Skies and surfaces: Poly Haven and ambientCG (CC0). People and their movements: Microsoft Rocketbox (MIT). Soft shadows: n8ao (CC0). 3D engine: Three.js (MIT).
Playing with a friend: PeerJS 1.5.5 (MIT) and its small parts, texts in `game/net/vendor/peerjs-LICENSES.txt`. The two browsers find each other through the free public PeerJS server (the address is one line in `game/net/room.js`).

Carrom: the way the computer player thinks follows CARROM-X by Nikhil Chary Sriramoju (MIT, text in `game/sports/licenses/carromx-MIT.txt`).
Badminton uses ideas and code from pickleball_1226 by panther37027 (MIT), badminton_simulation by 2537885597 (MIT) and DeepSeek-Badminton3D by epcdiy (MIT). Their licences are in `game/sports/licenses`.
Sounds: CC0 recordings by Kenney, Joseph Sardin and people on OpenGameArt and Freesound, listed one by one in game/sounds/CREDITS.md. Check them with `python3 tools/sound_test.py`.
Not an official college project.
