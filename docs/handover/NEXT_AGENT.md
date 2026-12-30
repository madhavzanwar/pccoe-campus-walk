**Newer notes are in NEXT_AGENT_2.md. Read that first.**

# Continue here (30 December)

## Done and in main
Lag fix, badminton, volleyball, table tennis, gym, canteen, football, screens and menus (tested at 5 screen sizes), cricket, kabaddi.
Checked together after the last merge: loads, NaN 0, badminton and table tennis start, wall check wentInside 0.
Kabaddi: branch `kabaddi` has one later commit (6871b85) that is unfinished and NOT in main. Volleyball small leftovers: a foot slips sometimes, the ball brushes a body in about 1 of 7 rallies.
Known gaps in screens: badminton and table tennis ignore the chosen character; the nickname shows only in the welcome line. Never tested on a real phone.

## Not finished: 5 jobs from the owner
Each has a branch. The last commit there is "Unfinished work saved": code is syntax-checked only, NOT run, looked at or tested. Read it, finish it, test it, then merge.

| Branch | Files so far | State |
|---|---|---|
| `people` | game/uniform.js, athlete.js, look.js | uniform work begun; riding into people not found done |
| `vehicles` | game/vehicles.js, details.js, game.js | new models begun |
| `places` | game/places.js, details.js, game.js, docs/FACTS.md | benches, drain, gym begun |
| `railway` | game/railway.js, game.js | track and train begun |
| `talav` | nothing | only video research; build from the start |

### 1. people
- The scooter (and a walking player) must never pass through a person: walking, standing, groups, guards, rooms, sports grounds. Scooter slows and stops, students step aside. The player never gets stuck. Drone not affected. Use a cheap grid lookup.
- 70% of people wear the college uniform and 30% normal clothes, because the uniform is compulsory. Use the exact uniforms we already have (docs/FACTS.md, "Uniform and ID card"): some shirts, some t-shirts, both boys and girls, plain ID card with no logo. No uniform for guards, workers and players in a match.
- Test: 100 rides into people, passes 0, also at slow frame rate; count the uniform share (67 to 73%).

### 2. vehicles
- All vehicles look low quality even on high graphics. Make better scooters, motorbikes, cars, autos in the whole map: rounded bodies, glass, tyres, lights, mirrors, turning wheels. Instanced, cheap version far away. The rider's hands stay on the grips.
- A SIMPLE small old blue car, low and a bit sporty, with dust and yellow fallen leaves, so it is clear nobody has driven it for years. Place: between Mechanical and Civil (id mech) and the small white Service room (id util), where a row of scooters stands now. Remove ALL scooters of that row. No need to search for the real car.

### 3. places
- Academic Building: many benches, all the way to the sports complex, right at the ROAD edge, not near the building. Over them the same white round cover the game already has (the "covered walk" in game/game.js, `const walk=q=>along(q,3,...)`): move it from the building side to the road side. Order from the road: road, benches under the white round cover, empty strip and path, building.
- Covered drain: entering from gate 3 but by the back side, not in front of girls hostel 2. It begins after girls hostel no. 2 (id tower) at the far right along the compound wall, and ends at the small white building (id util), where you come out in front of the main building. Sewage water under a steel net, with many bikes parked along it. A person and a scooter must be able to pass the whole way.
- Remove the open gym (green poles, yellow seats, black mat) beside the girls hostel. It does not exist in reality.

### 4. railway
- Outside gate 3: road, then a raised railway line (now it is empty land). Two electric tracks and a bridge over the road; real lines in tools/osm_near.json (tag railway=rail). Height is a guess, 4 to 7 m.
- A good blue Indian Railways train with an electric engine every 1 to 1.5 minutes. Real "tadak tadak, tadak tadak" sound and horn, heard ONLY near the track, following the sound setting. No logo. Almost no cost when no train is near.

### 5. talav
- Full Ganesh Talav (Veer Savarkar Udyan) so people can roam there, entered right after gate 4 (22.7,186.8). It should match the real place. Water shape: id 92371919 in tools/osm_near.json (also 468689298, 547002272).
- The owner asked for at least 20 YouTube videos of it to be studied. Known ones: BKtzYq6VUxA 3cEYeBHSblE _67DKRTfax4 N1AcAEz35II 9PXZenAisTg O5ovZnMh8ww Q5_TRIkkP5I EqIGEzsfxbA cvE0_t3gmzs kSIZbcGrluU LNN4-YyXi44 3JGd5Zl00Og. Say the true number seen and mark SEEN or GUESS in docs/handover/talav.md.
- Water, path round the lake, railings, steps, tanks, benches, trees, lamps as seen. Nobody can walk into the water.

## Other work
"Claude A" in WORK_SPLIT.md does playing with friends, signboards, lift and campus sounds (branches a-*). Do not touch those.

## Rules
- Never force push. Before each merge pull main, keep both sides' changes, test, push, tick WORK_SPLIT.md. Merge one job at a time. The five branches all edit game/game.js and some edit details.js, so expect small conflicts and keep both sides.
- Loads without errors, wall check wentInside 0. It is smooth now: at the gate on high graphics it was 544 draw calls and 1.72 million triangles; keep it near that.
- No fest or events, no real logos, faces or names. Never copy Google Maps pictures or 3D data; shapes come from OpenStreetMap (ODbL, credit needed). Outside models or sounds only with a free licence and a README credit.
- Commits in plain simple English. Mark guesses clearly.

## Tools (docs/handover/tools)
- osm_near.json: real map around the campus in our metres (x east, y north), list of {id, t, p}. OpenStreetMap contributors, ODbL.
- rig.py: test browser. `python3 docs/handover/tools/rig.py . /tmp/out docs/handover/tools/quick_check.js`, then `wall_check.js`. It needs Playwright and `npm install three@0.180.0 n8ao`; change the path in NM at the top to your node_modules.
