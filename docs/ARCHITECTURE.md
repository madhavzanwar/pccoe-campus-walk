# How the game is put together

Plain JavaScript (ES modules) with Three.js 0.180. No build step: the folder `game/` is the website. `wrangler.jsonc` puts it on Cloudflare.

## Folders
| Path | What is in it |
|---|---|
| `game/index.html` | The page, the import map and styles |
| `game/game.js` | Main loop, walking, scooter, drone, doors, loading of all modules |
| `game/boot.js` | Tells the player when the game cannot load. A normal script without imports, so it works when no module does |
| `game/input.js` | Keyboard, mouse, locked mouse, touch and gamepad. A gamepad button sends the same key events as the keyboard |
| `game/campus.js`, `details.js`, `places.js`, `signs.js` | Campus plan, rooms, small things outdoors |
| `game/bld/` | One file for each building, and files for what lies behind or below it: `academic_back.js`, `boys_front.js`, `boys_back.js`, `sports_deck.js`, `central_below.js`, `mech_back.js` with `mech_walk.js`, `mech_shade.js` and `mech_workshop.js` |
| `game/build.js`, `kit.js`, `lay.js` | Tools to draw walls, windows, boxes and strips |
| `game/land.js`, `land_grid.js` | Height of the ground |
| `game/near.js`, `game/near/` | Shops, houses and roadsides right beside the campus, one file for each side |
| `game/floor.js`, `gates.js`, `street.js`, `trees.js`, `hood.js` | Paving and roads, gates and campus wall, footpath outside, trees, houses around the campus |
| `game/pots.js` | Potted plants and nets, drawn many times from one shape |
| `game/look.js` | Shaders for windows, paint and ground, the sky, rain, dust in the sun |
| `game/post.js` | What happens to the finished picture, and the reflection in wet roads |
| `game/slim.js`, `bc.js` | Lower the memory use after loading |
| `game/frames.js` | How often a picture is drawn |
| `game/canteen.js`, `girlscanteen.js`, `studio.js`, `parking.js`, `openpark.js`, `railway.js`, `talav*.js` | One place each |
| `game/athlete.js`, `bump.js` | People who move; nobody walks through them |
| `game/sports/` | Badminton, table tennis, carrom, football and other ground games |
| `game/fun/` | Jokes, funny people, coins, jobs, quiz, dogs, mess |
| `game/ui/` | Menus, map, settings, character screen |
| `game/net/` | Playing with a friend ([more](MULTIPLAYER.md)) |
| `tools/` | Tests and the scripts that made the sound and people files |
| `docs/` | These notes, [campus facts](FACTS.md), [map picture](campus-map.png), `osm_near.json` (OpenStreetMap data, ODbL) |

## Map coordinates
- Metres: `x` = east, `y` = north, centre = 18.6528 N, 73.7621 E.
- In Three.js a map point is `(x, height, -y)`. A heading `f` is a map angle (0 = east, PI/2 = north).
- Rooms are built far away, at map x of about 1200. A room in `ROOMS` (`details.js`) has centre `c`, width `w`, depth `d` (keep it under 80), height `h` and a group `g` that is hidden when nobody is inside.

## Ground height
- All code works as if the ground was flat: height 0 is the ground at that place. This holds for walking, collisions, games and people.
- `rise(x,y)` in `land.js` gives the real height. The graphics card adds it to every point, so people, trees and cars always stand on the ground. The camera goes up by the same amount for the picture only.
- `rise` is made in steps. Each step takes the height of the step before and changes it in one part of the map:

| Function in `land.js` | What it makes |
|---|---|
| `land` | The smooth slopes, from `land_grid.js`. `tools/make_land.mjs` makes that file from the open height data in `tools/heights.json` and the heights in `KNOWN`, which come from photos. The lake is level |
| `terrace` | Added to `land`: walls, steps and driveways between the gates and the Academic Building |
| `drive` | Gate 4 and the front of the boys hostel on one level. The road drops behind the gate |
| `court` | The level, low ground below the sports complex and the lane that goes down to it |
| `walk` | The walk in front of the Academic building, three steps higher |
| `field` | The level sports ground below the main road |

- All these functions exist twice, in JavaScript and in `GLSL`. Change both. `npm run check` compares them.
- They are made of soft steps, `sm(from, to, x)`. A short distance from `from` to `to` is a wall, a long one is a slope. Each function returns at once outside its own box, so it must fade out before the edge of the box.
- The walls you see at such a step are drawn in `floor.js`. They must stand where the step is.
- `dip`, `eastOf` and `kerbOf` give the shape of the driveway beside the Architecture college. `PLAZA` gives the raised court in front of it: `PLAZA.at(along, out)` is a place on the map. `terrace` uses them.
- `underTerraces()` puts the open land under the paving. It follows `land` only, so it never comes through a terrace.
- The GLSL copies of `drive`, `court` and `field` are `landDrive`, `landCourt` and `landLow`. The walls and rails that belong to them are in `fieldWall` in `floor.js`.
- The level of each building is the ground at its door: `DOOR` in `campus.js`. Things that hang on a building but are built in another file go through `attach(batch)` or `attachMesh(mesh)` from `campus.js`, so they stay on its level.
- `drapeAll()` cuts long walls, rails and wires so that they follow the ground. It runs once at the end of loading and leaves out what `settle()` has put on one level.
- Rooms stand far in the east (x 1200), where the land is flat.
- A building must not bend with the ground. `settle()` puts it on the level of its main door, and `buildCampus` adds a plinth where the ground is lower.
- `bend()` cuts big flat faces into tiles so that they follow the ground. Call it for every new batch of paving or lines.
- A light has no points, so add `rise(x,y)` to its height yourself.

## Around the campus
`near.js` draws what stands right beside the campus, one file for each side in `near/`. Each file exports:
- `AREA`: a map shape. `hood.js` leaves out the houses of the open map in it, so the file must draw all of them. `npm run build-check` lists those that nobody draws. `wires.js` and `life.js` have no `AREA`.
- `build(kit)`: draws the side. The comment above `buildNear` in `near.js` lists the kit.

Roads come from `around.json`. The fifth value of a road is its width in metres. Without it `wide(road)` in `hood.js` takes the width of the road class. Always ask `wide()`.

What the kit does with heights:
- Things drawn directly follow the ground, point by point. This is right for kerbs, walls and parked scooters.
- `level(at, fn)` puts all that `fn` draws on one level, the ground at `at`. `house()` does this for a whole house and adds a foot below the walls.
- All paint of a side becomes one mesh, all glass one mesh, all signs one picture. More houses cost triangles, but no draw calls.

`hood.js` draws the houses further away, by rules and not one by one.

## Buildings
Each file in `game/bld/` has two exports:
- `export default {id, name, sure, p, o, per}`: `p` is the outline, `o` holds options for all walls, `per` options for one wall.
- `export function more(kit)`: everything that `building()` cannot draw, such as porches, names and roof things. `kit.edge(i)` gives a wall, `kit.b` takes painted boxes and `kit.G` takes glass.

More fields of the default export:
- `noPlinth: [0, 2]`: these walls get no plinth, because the ground floor is open there.
- `under(x, y, h)`: true where people can walk below the building. `h` is the height above the ground.
- `lift`: metres between the ground and the first floor of a building on posts.

`buildCampus` puts every mesh that `more` adds to the scene on the level of the building. Set `mesh.userData.ground = true` for a mesh that must stay on the ground, such as paving or a drain. Meshes with the name `vehicles` stay on the ground too.

### Open car park below a building
Examples: `boys.js` with `boys_back.js`, `central.js` with `central_below.js`, `sports.js` with `parking.js` and `sports_deck.js`.
1. Shape the ground in `land.js`, in both copies, so that the car park lies on the level of the ground beside it.
2. Leave the wall open: `gap` in `per`, or `lift`. Add the wall to `noPlinth`.
3. Say where people can walk with `under`. In `sports.js` the parking module sets it.
4. Push posts and closed walls into `INSIDE`.
5. Set `userData.ground` for floor marks. Place vehicles with `parkRow`.

`buildCampus` makes one painted mesh and one glass mesh for each building. Window frames, bars and rooms behind the glass are drawn by a shader and cost no triangles. `GLASS` in `build.js` lists the kinds. `reseed(n)` starts the random numbers again, so a change in one part does not move the trees and cars of the next part.

## Modules
`game.js` calls `build(ctx)` of each module. It returns `null` or an object:

```js
return {
  room: 'sport',            // live when the player is in this room
  // or c: [x, y], range: 140   (live when the camera is near), or always: true
  live: group,              // THREE.Group of moving things, shown only while live
  update(dt, now) {},       // every frame while live
  play: [{ x, y, r, label: 'Play badminton', start() {}, update(dt, now) {}, stop() {} }]
};
```

- Standing within `r` of a `play` spot shows the blue button (E key). Between `start` and `stop` your `update` moves the camera. Put score and help in `ctx.ui`. Esc ends it.
- `ctx` also has `scene`, `cam`, `me`, `key`, `stick`, `std` (material maker), `say(text, seconds)`, `beep`, `solids` (push `[[x0,y0],[x1,y1]]` walls), `PP` (people), `ROOMS`, `side(...)`. See the line `const ctx=` in `game.js`.

To add a module: write `game/yourthing.js` with `export async function build(ctx)`, import it in `game.js`, and add it to the `LATE` and `NAMES` lists there.

## Picture
- `makePost()` in `post.js` makes the steps after the campus is drawn: shade in corners (N8AO), glow, then one step for motion blur, light shafts and colours, then smooth edges. Medium quality has only glow and colours, low quality only colours.
- Motion blur compares the place of each dot with the picture before. It is off when the system asks for less motion, and there is a switch in the settings.
- The light shafts read the shadow map of the sun, at a quarter of the size.
- `makeMirror()` draws the campus upside down in every third picture, only at high quality, outdoors, when it is wet. `ground()` in `look.js` shows it.
- The roughness of ground and paint comes from the colour picture and from noise in the shader. There are no extra pictures for it.

## Load
- `frames.js` decides for each turn of the screen if a picture is drawn. Moving or in a match: 60 per second. Nothing moves the view for 2.5 seconds, or the start page: 30. A menu is open, or another window is in front: 20.
- "Auto" in the graphics settings (`perf.js`) has nine levels: a quality, a part of the usual sharpness, and how often the shadow is drawn. It starts from the name of the card, or from the level that was good last time on this device (`auto` in `ui/store.js`). It lowers the sharpness first, because that costs nothing, and goes up only when there is clear room. A level that was too slow is not tried again. High, Medium and Low in the settings are fixed and never changed. `tools/perf_test.mjs` tests the choices without a browser.
- A change of size or quality keeps the steps of `post.js` and their shaders (`size()` in `game.js`). Shaders for the shadows of people are prepared after the start (`warmShadows()` in `speed.js`).
- All street lamps stay on every device. Another number of visible lamps makes all shaders new.
- `cull.js` puts the copies of all squares of trees, lamps and railings that you see into one mesh for each shape, and cuts very big meshes into squares. Do not move a tree after the start without `needsUpdate` on its `instanceMatrix`.
- The player can choose 30, 60 or as many as the screen shows in the settings.
- Pictures come at every second, third or fourth turn of the screen, so the movement stays even. A screen with 144 Hz shows 72 and not 60.
- `G.tick()` always draws. `G.stop()` turns the limit off, for tools that count pictures.
- Glow, light shafts with motion blur, smooth edges, leaves and people each take less than a tenth of the time of a picture (measured on an M5 Pro at high quality). `npm run load` measures the sum.

## Start
- A surface needs its program (shader) before it can be drawn, and each program can take a graphics card up to a second. So keep their number low: put what differs between two things into a uniform and not into the shader text, and give the same `customProgramCacheKey`. All bodies of people share a few programs this way (`uniform.js`, `look.js`, `athlete.js`).
- `reveal.js` prepares only the big things of the first picture before "Play". The rest is prepared next to the game, the nearest first, and shown in small steps. Things that wait are hidden with layer 0.
- The list `LATE` in `game.js` names the parts whose files are fetched after "Play" is on. Put new rooms and games there, with `import()`, and not at the top of the file.
- Pictures arrive while the campus is built. The skies of the evening, the night and the rain come after the start.
- The number of lamps that are on must not change: three.js makes all programs again when it does. Set `intensity` to 0 instead. A lamp that is off or out of reach costs nothing.

## Memory
- `slim.js` starts when the campus is ready and works in small steps. A worker (`bc.js`) compresses the pictures to BC1 or BC3. Directions and colours of the shapes are stored in fewer bytes. The canvases are emptied, and the points of a shape leave the page when the graphics card has them.
- Zipped copies stay in the page. If the graphics card is reset, the campus is built from them again.
- A graphics card without S3TC, as in many phones, gets the smaller shapes but not the compressed pictures.
- `npm run memory` measures it. The numbers for the graphics card need macOS.

## Rooms
Add a line to `ROOMS` in `game/details.js`; `buildRooms` in the same file draws it. Keep all people and things inside the room's group `r.g`.

## People
`new Squad(ctx.PP, [{k, x, y, h, f, clip, tone, shirt, shorts}])` from `athlete.js`. Add `squad.g` to the scene and call `squad.update(dt)` each frame. `k`: 0, 1 football kit, 2 sleeveless, 3, 4 men, 5 sports woman, 6 woman. Clips: `idle`, `walk`, `jog`, `run`, `sit`, `clap`, `cheer`, `talk`. Keep speed and clip speed matched so feet do not slide.

A row of parked two-wheelers: `parkRow` in `vehicles.js`.

## Coins (be careful)
- Only `game/fun/money.js` changes coins. Use `earn`, `spend`, `lose`. Never write `bag.coins` yourself. Prices are in `PRICE`, pay in `REWARD`.
- Take money once, only after the player chose, and give the thing only when `spend()` returned true. Show the price on the button.
- Every earning needs `once` or `key` and `max`, so one spot never gives endless coins.
- The player must never be stuck without a way to earn.
- After changing numbers run `node tools/balance.mjs`.

## Content rules
- No real faces or names of people. No real logos. No fest or event decoration.
- Nobody walks through walls. The player is never trapped.
- Never copy or trace Google Maps, Google Earth or Street View.
- Outside code, models and sounds only with a clear free licence; keep the licence text and add a credit in `README.md`.
- A new campus fact goes in [FACTS.md](FACTS.md), marked SEEN (with the source) or GUESS.

## Tests
The tools need `npm install` once. [AGENTS.md](../AGENTS.md) lists all of them.
```sh
npm run check    # syntax and wrong imports, 1 second
npm run build-check    # builds the campus in node and looks for mistakes, 10 seconds
npm test         # check and all tests that need no browser
npm run walls    # needs Chrome. A robot walks around: wentInside must be 0
npm run shot -- '["gate2","green"]'    # needs Chrome. Pictures and page errors
node tools/routes.mjs    # ways and places of people, vehicles, coins and tasks: nothing in a wall, nothing cut off
npm run load     # needs Chrome. Pictures per second, load of the graphics card and the processor
npm run memory   # needs Chrome. Memory of the browser, and what the game keeps
npm run screens  # needs Chrome. Start page, buttons and dialogs at many screen sizes
```
- `build-check` puts a small canvas in the place of the browser and builds in the order of `game.js`. It does not build what `game.js` makes itself and the modules with `build(ctx)`.
- `npm run preload` brings the list of modules in `game/index.html` up to date. Run it after you add or remove a file that the start page loads. `check` says when it is needed.
- `shot` changes the copy of `game.js` that its own browser gets: shaders are prepared once at the end, and `--fast` leaves out late modules. If the lines it looks for change, it says so and loads in the normal way.

Longer browser tests need Python with Playwright. Set `CHROME` to the browser's path if Playwright has none of its own:
```sh
python3 tools/rig.py . /tmp/out tools/long_test.js      # a long day of play: must end with WRONG: 0
```
Other files in `tools/` test one place each; the first lines say how.
