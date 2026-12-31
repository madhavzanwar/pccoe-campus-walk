# How the game is put together

Plain JavaScript (ES modules) with Three.js 0.180. No build step: the folder `game/` is the website. `wrangler.jsonc` puts it on Cloudflare.

## Folders
| Path | What is in it |
|---|---|
| `game/index.html` | The page, the import map and styles |
| `game/game.js` | Main loop, walking, scooter, drone, doors, loading of all modules |
| `game/campus.js`, `details.js`, `places.js`, `signs.js` | Buildings, rooms, small things outdoors |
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
Without a browser (Node):
```sh
node tools/quiz_test.mjs
node tools/money_test.mjs
node tools/balance.mjs
node tools/carrom_test.mjs 20
node tools/badminton_net_test.mjs
```
In a browser (needs Python with Playwright, Chrome or Chromium, and `npm i three@0.180.0 n8ao@2.1.2`; set `CHROME` to the browser's path if Playwright has none of its own):
```sh
python3 tools/shot.py '["start",{"js":"@robot.js"}]'    # walls: wentInside must be 0
python3 tools/rig.py . /tmp/out tools/long_test.js      # a long day of play: must end with WRONG: 0
```
Other files in `tools/` test one place each; the first lines say how.
