# Guide for coding agents

A 3D walk through a real college campus. Plain JavaScript modules and Three.js 0.180. The folder `game/` is the website: no build step. Read this page first, then only the part of the code that you need.

## Commands
Run `npm install` once. It is only for these tools, the game does not need it.

| Command | What it does | Time |
|---|---|---|
| `npm run map` | Lists all files: what they are for and what they export | 1 s |
| `npm run map -- floor` | Outline of one file with line numbers, and who uses each name | 1 s |
| `npm run map -- floor buildFloor` | Prints one function, laid out for reading | 1 s |
| `npm run map -- --find rise` | Where a name is defined and used | 1 s |
| `npm run check` | Syntax, wrong imports, the two copies of the ground height formula | 1 s |
| `npm run build-check` | Builds campus and surroundings without a browser. Finds things on roads and in front of gates, things in the air, houses nobody draws, bad numbers. Triangles and build time of each file | 5 to 10 s |
| `npm run build-check -- --file near/west` | The same for one file, with the places | 5 s |
| `npm run shot -- '["gate2","green"]' --fast` | Pictures without games, people, railway and lake. `--list` shows the ready views | 15 to 25 s, and the wait |
| `npm run shot -- '["gate2","green"]'` | Pictures of the whole game, page errors, draw calls | 25 to 40 s, and the wait |
| `npm run preload` | After you add or remove a module: brings the module list in `index.html` up to date. `npm run check` warns when it is old | 1 s |
| `npm run screens` | Start page, buttons and dialogs at many screen sizes | |
| `npm test` | `check` and all tests that need no browser, at the same time | 1 to 3 min |
| `node tools/routes.mjs` | Ways and places of people, vehicles, coins and tasks: what stands in a wall or is cut off | |
| `npm run walls` | A robot walks 312,000 steps: `wentInside` must be 0 | 1 to 2 min |
| `npm run memory` | Memory of the browser processes, and the shapes and pictures that the game keeps | 40 s |
| `npm run load` | Pictures per second, and load of the graphics card and the processor, while walking, standing, in a menu. `-- --game folder` measures another copy | 1 min |
| `npm run live` | Serves http://localhost:8000 and shows saved changes in the open page. Files with an error are not served, the page shows what is wrong. `-- --calm` when several agents save files | 1 s, and the reload |

## Work in this order
1. Find the file with the table below or `npm run map`. Read the outline, then single functions. Do not print whole files: many have lines of more than 400 characters. When you search, cut long lines: `grep -n word game/x.js | cut -c1-200`.
2. Edit. Match the style of the file.
3. `npm run check` after every edit, `npm run build-check -- --file <file>` after every change of a shape. They need no graphics card and no waiting.
4. `npm run shot -- '[...]' --fast` with all views in one run. Look at `sheet.jpg`. One run at a time: each one loads the game on the graphics card.
5. Before you finish: `npm test`, and `npm run walls` if you moved anything that people can walk into.

## Where things are
| To change | File |
|---|---|
| One building | `game/bld/<id>.js`. Admin `office`, Computer Science `hostel3`, Girls hostel no. 2 `tower`, Architecture `central`, Management `sbp`, the others by name |
| In front of, behind or below a building | `bld/boys_front.js`, `academic_back.js`, `boys_back.js`, `central_below.js`, `mech_back.js` (with `mech_walk`, `mech_shade`, `mech_workshop`) |
| Covered walk with columns below the street side of the Admin and IT building | `bld/office_porch.js` |
| Court, steps, yard and seats in front of the Architecture college | `archfront.js`, paving in `floor.js`, ground: `PLAZA` and `terrace()` in `land.js` |
| Car park, driveway and covered channel of the Architecture college | `bld/central_below.js`, hedge and trees in `trees.js` |
| Platform, railing and steps around the sports complex | `bld/sports_deck.js` |
| Parking below the sports complex, underground parking | `parking.js` |
| Right inside Gate 3: grating, shed, plant box, low wall | `drain_end.js`, paving in `floor.js`, palms in `trees.js`. The drain with the bikes: `places.js` |
| 3D printing lab between Academic and Mechanical | `bld/util.js` |
| Walls, windows, boxes (the drawing tools) | `build.js`, `kit.js`, `lay.js` |
| Window, paint and ground shaders, sky, colours | `look.js` |
| Light at the four times of day | `times` in `game.js` |
| Shade in corners, glow, light shafts, motion blur, colours of the picture (`GRADE`), reflection in wet roads | `post.js` |
| Soft shadows of the sun | `speed.js`, `sun.shadow.radius` in `game.js` |
| Light in skin | `flesh()` in `uniform.js` |
| Memory | `slim.js`, `bc.js` |
| How often a picture is drawn | `frames.js` |
| What is shown first, and how late things appear | `reveal.js` |
| Ground height | `land.js`: `terrace()` walls and steps of the campus, `drive()` Gate 4 and boys hostel, `court()` sports complex and the lane beside it, `walk()` in front of the Academic building, `field()` sports ground. The big slopes: `KNOWN` in `tools/make_land.mjs`, then `node tools/make_land.mjs` |
| Paving, roads, stone walls, stairs | `floor.js` |
| Gates and campus wall, street outside | `gates.js`, `street.js` |
| Road width | Fifth value of a road in `around.json`, in metres. Read it with `wide()` in `hood.js` |
| Trees, potted plants | `trees.js`, `pots.js` |
| Shops, houses and roadsides right beside the campus | `game/near/<side>.js`, tools in `near.js` |
| Houses and land further away | `hood.js` |
| Signs, benches, small things outdoors | `signs.js`, `places.js`, `details.js` |
| Keyboard, mouse, touch, gamepad | `input.js` |
| Message when the game cannot load | `boot.js` |
| Rooms | `ROOMS` and `buildRooms` in `details.js` |
| Games, people, coins, jokes | `sports/`, `fun/` |

More: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). What is real and what is a guess: [docs/FACTS.md](docs/FACTS.md).

## Recipes
**Change a house or shop beside the campus**
1. `grep -rl "<name of the shop>" game/near` gives the file. `npm run map -- west build` prints the code.
2. A house of the open map is an entry of `kit.houses`. Draw it with `kit.house()`. Put its shop fronts and balconies into `level(at, fn)` with the same place `at`, so they stand on the same level.
3. `npm run build-check -- --file near/west`, then one picture from the street.

**Change a slope**
1. A wall, a step or a slope on the campus: change the function in `land.js` and the same formula in `GLSL`. A slope outside: add a measured height to `KNOWN` in `tools/make_land.mjs` and run it.
2. Walls and rails at the slope are in `floor.js`. A building takes its level from `DOOR` in `campus.js`.
3. `npm run build-check`: look for walls that end above the ground. Then pictures from below and from above.

**Add a fact from a photo**
1. Write it in `docs/FACTS.md`: SEEN, the source, the month, the place `x, y`. What the photo does not show is a GUESS.
2. Write the same in one line at the top of the file that draws it.
3. Take a picture from the place of the photo and compare the two.

## Rules that are easy to break
- Map units are metres, `x` east, `y` north. In Three.js that is `(x, height, -y)`.
- Build everything from height 0. The graphics card adds the real ground height. Only lights need `rise(x,y)` added by hand.
- The land has slopes of up to 12 m. What must stand level goes through `settle()` (or `level()` in `near/`). Everything else follows the ground.
- Each height function in `land.js` is there twice, in JavaScript and in `GLSL`. Change both. `npm run check` tells you when they differ.
- Things that repeat go into an `InstancedMesh` or into the shared batch `pr`. Every new mesh is a draw call, and one more in the shadow map.
- Shaders are changed by replacing markers such as `#include <map_fragment>`. If another change removed the marker, nothing happens and there is no error. `npm run shot` prints `SHADER MARKER NOT FOUND`.
- Use `rnd()`, not `Math.random()`, for anything that is built. `reseed(n)` in `game.js` keeps one part from moving the things of the next.
- In `bld/` files: `mesh.userData.ground = true` keeps a mesh on the ground, `noPlinth` lists walls that are open at the foot, `under(x,y,h)` says where people can walk below the building. See "Open car park below a building" in ARCHITECTURE.
- What people can walk into must also be in `solids`, or in `INSIDE` for files in `bld/`.
- Triangle counts jump by up to a third between two runs. Compare several runs, or count one mesh.
- After loading, `slim.js` compresses the pictures, empties the canvases and drops the points of the shapes from the page. A canvas that is painted again later needs `texture.userData.live = true`. A shape whose points change needs `setUsage(THREE.DynamicDrawUsage)`. Do not read `geometry.attributes` or the lists of a `Batch` after loading.
- Only `fun/money.js` changes coins.

## Content
- Build only what can be seen in a photo. Leave out what you are not sure of. No street vendors and no carts: the roadside is used for parking.
- Never copy or trace Google Maps, Google Earth or Street View. Looking at them is allowed.
- No real faces, names or logos of other people. Material from others only with a clear free licence and a credit in `README.md`.
- A new campus fact goes into `docs/FACTS.md` as SEEN with its source, or as GUESS.
- Text for players and docs: simple, short sentences.

## Several agents at once
- Give each agent its own files. One building is one file, so buildings never collide. `game.js`, `campus.js`, `build.js` and `look.js` are shared: one owner each, others ask.
- An agent that tries things out works in its own git worktree, or in a copy of `game/` with `npm run shot -- '[...]' --game <copy>/game`.
- Only 3 runs of `npm run shot` draw at a time, the others wait in order. Give your own `--out` folder: of the runs that wait with the same folder only the newest two stay.
- If another agent is editing a file, `npm run shot` may stop with an error in it. Wait a minute or work in a copy.
