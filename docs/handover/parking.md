# Underground parkings
One file for both: game/parking.js. `SPORTS` and `CSB` at the top hold what differs (building, wall, size, pillars, ramp, steps, signs), `make(K)` builds one parking. Places inside: s = metres along the lane wall, d = metres into the building.
- Move the ramp of the Computer Science parking: `CS_RAMP` (one number). Rows, lanes and walls follow. Its rows, cars, paths and paint are in `csPlan`.
- The second hall (under the gap and Girls hostel no. 2) is `ext` in `CSB`. There are two floors over each other there: `ctx.lv.under` says that the player walked in from below. A solid has `lv` 1 (only below), 2 (both) or nothing (only above ground); a block with `below()` is passed under. Anything new that reacts to the player near Gate 3 should look at `ctx.low(x,y) < -1` or `ctx.lv.under`.
- `prepare()` cuts the openings before the walls are made, `holes()` and `tile()` leave the ground open.
- The vehicles are the ones of vehicles.js, held in one Fleet like `parkRow` does it, so each kind costs one draw call for each of its three shapes.
- Tests: `NODE_MODULES=<folder with three> node tools/parking_node.mjs [older parking.js]` needs no browser: 50 walks and 50 rides in and out of each parking with the real walls, and it says whether the first parking is still exactly the same. `tools/parking_cost.js` (with shot.py) gives the drawing cost.
- Guesses: see docs/FACTS.md, parts 7 and 8. There is no echo sound in either parking yet.
