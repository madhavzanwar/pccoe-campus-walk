# Vehicles
All in game/vehicles.js: scooter, motorbike, bicycle, hatchback, sedan, small SUV, auto rickshaw, college bus, scooter with rider, old blue car, handlebars for the first person view.
Each kind has three shapes (close, middle, far). One shared material and one shared picture for all.

## A row of parked two-wheelers in your own file
    import {parkRow} from './vehicles.js';
    const row = parkRow(parent, {from:[x1,y1], to:[x2,y2], n:25, face:Math.PI/2, h:.02, seed:1});
    ctx.solids.push(...row.walls);
- parent: `ctx.scene` outside, or the `r.g` of a room. It hides with the room and picks the shapes by itself. No update call.
- from, to: middle of the first and last vehicle, map metres. n = how many, or gap = metres between them.
- face: heading of the front wheels (0 east, PI/2 north). Left out: straight across the row, to the left when you look from `from` to `to`.
- h: ground height. kinds: shares, like {scooter:6,motorbike:3,bicycle:1}. skip: share of empty places 0 to 1.
- 80 to 120 vehicles: call it once for each row with the same parent. All rows of one parent share the same draw calls.
- `row.remove()` takes them away again.

## Guesses
- Look of the old blue car, its exact place on the old scooter row (41.9, -73.6), the bus colours, the mix and colours of vehicles.
- Number plates begin with MH00, which is not a real district.
- "All scooters of that row" was read as the row in front of Mechanical and Civil.

## Checks
tools/vehicles_count.js (drawing cost), tools/oldcar_check.js (nobody walks through the car).
