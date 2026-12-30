You are joining my 3D game of the PCCOE college campus in Pune: https://github.com/madhavzanwar/pccoe-campus-walk (Three.js, plain JavaScript, no build step, runs in the browser). Finish TWO jobs: the railway and the underground parking. Another Claude session is doing people, vehicles, places, talav and playing with a friend. Do not touch those branches or their files.

START
1. `git fetch --all`. The code for both jobs is ALREADY WRITTEN on branches `railway` and `parking`, with the newest main inside. Continue it, do not start again. It was stopped in the middle, so read it before trusting it.
2. Read docs/handover/NEXT_AGENT_2.md, NEXT_AGENT.md (part 4, railway), ROUND4_RULES.md, BUILD_RULES.md and docs/FACTS.md. Paths like /home/claude are from another computer.
3. Use two sub-agents at the same time, one per branch. Agent 1 works only on `railway`, agent 2 only on `parking`. Each uses its own copy of the project (git worktree).
4. Test: `npm i three@0.180.0 n8ao@2.1.2` in the main folder, install Playwright for Python and Google Chrome, then `python3 tools/shot.py '["start",{"js":"@robot.js"}]'`. It must say wentInside 0. The same tool takes pictures: see the notes in tools/shot.py.
Map: x = metres east, y = metres north. In Three.js: (x, height, -y).

AGENT 1: RAILWAY (branch railway, file game/railway.js)
What I want: outside gate 3 (26,-199.5) and gate 2 (-38,-153.6), after the road, a raised railway track. A high quality blue Indian Railways train every 1 to 1.5 minutes, with real "tadak tadak, tadak tadak" sound and horn, heard ONLY near the track.
Facts from the open map (docs/handover/tools/osm_near.json, OpenStreetMap): it is the Mumbai-Pune line, two electric tracks. The line passes about (-131,-149), (-80,-194), (43,-292), (69,-315). Between the last two points it is a bridge over the road. The station platforms start near (134,-382). The height is a guess: 5 to 6 m.
Already written: bank, two tracks, bridge, coaches with real windows and doors, engine, train sound (class TrainSound).
Check and finish:
- Bank with grass and stones, ballast, concrete sleepers, shining rails, poles with overhead wires, bridge with walls and road under it, clean joins with ground, roads and houses, no trees on the track.
- Electric engine without logo or name, 12 to 16 blue coaches, turning wheels, light sway, smooth on the curve, lit windows and headlight at night.
- One train every 60 to 90 seconds, both directions in turn. Hidden and free when no train is near.
- Sound: use `ctx.sfx` (read the notes near the end of game/sound.js). The beat must fit the real speed. Clear at gate 3, nothing beyond about 180 m, almost nothing inside rooms, follows the sound button and volume.
- I can go out of the gate up to the bank, but never onto the rails or through the bank.
Prove: time between 5 trains, loudness at 20, 60, 120, 180 and 250 m, no jumps in the train's movement, speed of the game with and without a train.

AGENT 2: UNDERGROUND PARKING AND SIDE GATE (branch parking, file game/parking.js)
What I want: an open underground parking below the sports complex. People can enter and see many scooties parked. The way in is at point B: the lane side between the sports complex and the Academic Building (docs/handover/pictures/parking-ramp-question.jpg). Also a gate on the side of the Academic Building on the same lane (docs/handover/pictures/side-gate-place.jpg). From there people enter the study hall and library on the GROUND floor. That is the hall with white tables with yellow edges we already have (room id `lib`). Name on the board and button: "Study hall and library".
Already written: ramp and steps on the lane side, basement with pillars, lights, parked rows, guard, students, side gate, second way into the room.
Check and finish:
- From outside: a true opening in the ground with side walls, "PARKING" height bar, yellow-black edges, light from inside, no flicker, nothing floating.
- Inside: low concrete ceiling with beams, numbered pillars, painted bays and arrows, tube lights with one flickering, pipes, 80 to 120 scooties and some motorbikes, a few cars, a guard, students parking and leaving.
- I can walk in AND ride in on the scooter and come out again. Never stuck, never through pillars, walls or bikes, feet always on the floor. The drone cannot enter.
- Going in by the side gate means coming out by the side gate. The old library door must still work.
- Vehicles: another helper is making better models on branch `vehicles` (game/vehicles.js). Do not make your own. Use the game's present models through one small function, so the new ones can be put in later.
- Add "Underground parking" and "Study hall and library, side gate" to the big map (game/ui/map.js).
Prove: 50 walks and 50 rides down and up the ramp from different angles with 0 stuck, both doors tested, speed compared with main.

RULES FOR BOTH
- Look at your own pictures (day, evening, night, rain) from standing height and fix everything that looks cheap. Very real graphics, no lag, no bugs.
- Never copy or trace Google Maps, Google Earth or Street View. No real logos, faces or names. No fest things. Outside code or sounds only with a clear free licence, credited in README.md.
- Change as few lines as possible in game/game.js and game/details.js, because others edit them too.
- Finish railway first. Then: pull main, merge main into the branch, test again, merge into main, push. Then the same for parking. Keep everyone's changes, never force push, never delete a branch. After each merge: the game loads with no errors, wentInside 0, badminton and table tennis still start, not slower than before.
- Tick the job in WORK_SPLIT.md and mark guesses in docs/FACTS.md.
- Never write passwords or keys in the repo.
- Talk to me in very simple words, show pictures after each job, and say honestly what you did not test.
Start by pulling and running both branches, tell me in 5 lines what already works and what is missing, then continue without waiting.
