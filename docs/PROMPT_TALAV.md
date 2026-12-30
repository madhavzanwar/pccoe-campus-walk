You are joining my 3D game of the PCCOE college campus in Pune: https://github.com/madhavzanwar/pccoe-campus-walk (Three.js 0.180, plain JavaScript, no build step, runs in the browser). You do ONE job only: build the full Ganesh Talav, the real lake park (also called Veer Savarkar Udyan, Pradhikaran, Nigdi) just outside gate 4, so that players can walk around in it. It must match the real place.

Other sessions work at the same time: people, vehicles, places, playing with a friend (Claude) and railway, parking (another agent). Do not touch their branches or files.

START
1. Clone the project fresh into a new folder. Work on branch `talav`. It has the newest main and the research notes. NO building code exists yet.
2. Read first: this prompt, docs/handover/BUILD_RULES.md (how a part plugs into the game, map, people) and docs/handover/ROUND4_RULES.md. Open other files only when needed. Paths like /home/claude are from an old computer.
3. Play: `cd game && python3 -m http.server 8000`, open http://localhost:8000
4. Test: `npm i three@0.180.0 n8ao@2.1.2` in the main folder, install Playwright for Python and Google Chrome, then `python3 tools/shot.py '["start",{"js":"@robot.js"}]'`. It must say wentInside 0. The same tool takes pictures from any place.
5. Work alone. Push to `talav` after every finished step, so nothing is lost if your limit ends.

WHERE IT IS (OpenStreetMap, file docs/handover/tools/osm_near.json, metres: x = east, y = north; in Three.js: x, height, -y)
- Gate 4 of the college: (22.7, 186.8). The boys hostel is just south of the lake.
- Water: id 92371919, x from -4 to 104, y from 189 to 318, about 7,800 square metres.
- Two more outlines without a name: id 468689298 (x 2 to 205, y 210 to 768) and id 547002272 (x -107 to 85, y 190 to 608). They are probably the park's east and west parts: GUESS, check them in the file.
- Long wall: id 550157663. Service road beside the lake: id 1120257496, near (105, 246). Akurdi Railway Station Road: id 236559609, near (184, 197).
- Use these shapes. Never copy or trace Google Maps, Google Earth or Street View.

RESEARCH DONE SO FAR
Still frames of 26 YouTube videos were looked at. Long videos were not watched from start to end.
| Video | What it showed |
|---|---|
| BKtzYq6VUxA | Road gate, stone main gate, drive with lamp carrying statues, memorial wall, bridge, paver path, stream, waterfall, red track, benches, play area |
| 3cEYeBHSblE | Stone gate, memorial, benches (yellow and blue-green), bridge, geese, shed, paver path, bamboo |
| _67DKRTfax4 | Bamboo tunnel, shed, the track along the lake with palms, hedge and lamps, play area, waterfall |
| N1AcAEz35II | Monsoon: wet bridge, lawns, lake, brown waterfall |
| 9PXZenAisTg, O5ovZnMh8ww | Night. Festival decoration was skipped, only the row of lit palms behind the lake was used |
| Q5_TRIkkP5I | Trees, bamboo, both bridges, bougainvillea, pavers |
| EqIGEzsfxbA | Memorial, statue, red track, waterfall rail, court, play area, lake track |
| kSIZbcGrluU | Outdoor exercise machines, play area, waterfall, four white geese |
| LNN4-YyXi44 | Stone gate, exercise machines, steps to the memorial, red and yellow tiles, lawn mound |
| 3JGd5Zl00Og | Evening: white lamps, stone bank, lake |
| uZQEMMe219I | Rain: memorial court, parking, bamboo tunnel, lake with two fountains, red terrace |
| H4S5jZ09ppg | Pavers, waterfall, kerbs, play area, bridge |
| A95wjJ70cBo | Memorial steps, stream, exercise wheel, slides, woods |
| p1OExJ0HpxE | Terrace rail, lamp posts, jetty with black water birds, bougainvillea, bridge |
| YORdedvqqKM | Waterfall |
| UPxmDBIeP_k | Road gate and red board, stone gate, statue, memorial, lake, geese, pump box, benches, ant hill |
| JYz77Oor2Xw | Bridge, woods, exercise machines |
| QHGD_0S7Mjg | Geese on the stony bank |
| i8Fgv8yc9xA | Waterfall, lake covered with green plants in one season, play area, bridge |
| Gx4jXubDvp4 | Memorial wall |
| ItAUFG_FSUY | Memorial court, play area, bridge |
| oqAu-LT-GII | Best for the lake: stone banks, inlet pipe, terrace, jetty, blue tank, low wall in the water |
| PAWOWOgFxac | Memorial, waterfall rail, terrace from the water side, ant hill |
| dt24mXsRigw | Lake bank, geese |
| tNgMOTE4Fvw | Red board, stone gate, play area, kerbs |

Not counted: cvE0_t3gmzs (festival, frames did not load).
Photos: one image search gave only 1 or 2 pictures of this place, so the facts come from the videos.

WHAT IS SEEN IN THEM (video and time in brackets)
- Water: calm, olive green, brown in the rains (uZQEMMe219I 0:32). About 1 m below the path. Two small floating fountains (uZQEMMe219I 0:35, 0:40).
- Banks: loose grey stones (oqAu 4:28, 4:58). South side: grey stone wall, road and hostel above it (UPxm 5:16).
- Hostel tower mirrored in the water: white with brown upright bands (uZQE 0:35).
- Track along the lake: brown earth, about 3.5 m wide, concrete kerb, in other videos red and white or yellow and green kerb. Lake side: clipped hedge, leaning coconut palms with a white and red-brown band, white lattice lamp posts (_67D 1:42 to 2:47).
- Terrace: grey pavers with red bands, red low walls, white steel rails, red steps and a small jetty over the water, palms in round beds, blue tank, green metal box (oqAu 4:46 to 5:09).
- Road side: grey gate with two curved white tusks, dark red board with yellow words "गणेश तलाव" (UPxm 1:45), then the stone gate with a beam and round log ends (BKtz 0:10, 0:24).
- Drive: left a fence of white posts with yellow and orange caps and black bars, in front statues of men and women who carry a lamp on the head (BKtz 0:17 to 0:38; UPxm 2:58).
- Memorial wall: white, two gold relief panels, gold disc, black plate, two dark red text boards, low hedges, red paving, steps (LNN4 0:41).
- Two bridges with brown log-shaped rails (N1Ac 0:31, 1:09). Yellow bamboo beside them.
- Waterfall over dark rock, big leaved plants, round dark rail for people looking (Eq 1:57; YORd).
- Play area on bare earth: blue and red towers, slides, net, swings, yellow duck merry-go-round. Exercise machines: blue-green posts, yellow wheels.
- Benches: blue-green slats with yellow edges and pale metal ends (3cEY 4:10).
- White geese on the bank beside a brown pump box (UPxm 5:38), black water birds on the jetty (p1OE 0:29).
- Tree trunks have a white and red-brown band. Big red ant hill round a tree (UPxm 8:23). Shed with a thin roof on posts (oqAu 4:07).
- People: old couples on benches, walkers, joggers, families. Motorbikes park beside the drive, so in the game the scooter may use the drive and the parking, not the garden.

STILL NOT CLEAR
- The exact place of each thing along the path: gate, memorial, bridges, waterfall, stream, play area, terrace, jetty. Look again at BKtzYq6VUxA, UPxmDBIeP_k, oqAu-LT-GII and _67DKRTfax4, which walk through the park, and note the order of things. Then place them on the open map outline.
- Sizes. Estimate from people in the picture (1.7 m).
- Whether you reach the park gate directly from college gate 4 or by the road. I say: you enter it right after gate 4.
Only look at videos, do not download them. Write new findings into docs/handover/talav.md with video and time, marked SEEN or GUESS, and count honestly how many videos you really opened.

BUILD (new file game/talav.js, more files game/talav_*.js if useful)
1. Rough whole park first: ground, water, banks, path, gates. Take pictures, push. Then detail.
2. Water: calm olive green, soft waves, sky reflection made cheaply with the game's sky picture, darker edges, floating leaves, rain rings, two small fountains. No second full drawing of the scene.
3. Stone banks, lake track with kerb, hedge, leaning palms and lattice lamp posts, red terrace with steps and jetty, stone wall on the hostel side.
4. Road gate with board, stone gate, drive with lamp statues, memorial wall with plain shapes (no real faces or names), two log-rail bridges, stream, waterfall, bamboo, play area, exercise machines, benches, shed, ant hill. Exercise machines belong HERE; they were removed from the girls hostel.
5. Life: white geese, black water birds, walkers, joggers, families, old people on benches (use game/athlete.js and the game's own trees by instancing).
6. Night: lamps with glow on the water. Rain: wet path. Sound: use `ctx.sfx` (notes near the end of game/sound.js) for water, birds and geese.
7. Player: can walk everywhere on paths and lawns, never into the water, never stuck. Scooter only on the drive and the parking.
8. Draw it only when the player is within about 200 m, so the campus stays as fast as before. Compare speed at gate 4 with main.
9. Add "Ganesh Talav" to the big map (one entry in game/ui/map.js) with Go there.
Change as few lines as possible in game/game.js, because others edit it too.

RULES
- Very real look, no lag, no bugs. Look at your own pictures from standing height by day, evening, night and rain, and fix what looks cheap.
- No festival or idol immersion scenes, no logos, no real faces or names. The board may say "गणेश तलाव".
- Outside models or sounds only with a clear free licence, kept in the repo and credited in README.md. Never write passwords or keys.
- Prove: a script walks the whole round, 5,000 random steps at the water's edge with 0 in the water, nobody stuck, wall test wentInside 0.
- When all is good: pull main, merge main into `talav`, test again, merge into main, push. Keep everyone's changes, never force push. Badminton and table tennis must still start. Tick talav in WORK_SPLIT.md.
- Talk to me in very simple words, show pictures after each step, and say honestly what is a guess and what you did not test.
Start by running the game, tell me in 5 lines what you understood, then begin without waiting.
