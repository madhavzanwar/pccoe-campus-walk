# Continue here (30 December, 11:50). Newer than NEXT_AGENT.md

**Changed: railway and parking go to a second session (docs/PROMPT_RAILWAY_PARKING.md). Claude A does the rest.**
`main` works and has none of the work below. Everything below is on its own branch, pushed, syntax-checked. Nothing of it is merged. All helpers were stopped, some in the middle of an edit: read the code before trusting it.

| Order | Branch | State | Left to do |
|---|---|---|---|
| 1 | a-signs | Doors, name boards, hostel entrance, lift, signposts with metres, map names written; close to finished, no final report | Look at every door, ride the lift, wall test, merge |
| 2 | a-sounds | game/sound.js and volume setting written; close to finished, no final report. Nobody has listened to it | Test, listen, merge |
| 3 | a-friends-tt | Room code (game/net/room.js), friends screen, table tennis with a friend, harder levels written | Final tests with two pages, then merge. Measure: Easy, Medium, Hard with a scripted player (before: 11-1, 11-1, 11-0, too easy) |
| 4 | a-friends-badminton | FINISHED and tested between two pages: same points on both sides, 0 to 200 ms delay | Merge after a-friends-tt (it holds an older copy of room.js: keep the one from a-friends-tt), test again |
| 5 | people | First version: uniforms for 70%, scooter and walker stop for people | 100 rides with 0 passes, uniform share, pictures |
| 6 | vehicles | New models in game/vehicles.js | Look at them, old blue car, speed |
| 7 | places | Benches with cover, drain, open gym removed | Look, free lane test, merge |
| 8 | railway | Track, train, sound | Look, timing, sound only near the track |
| 9 | parking | Just begun, contains a-signs | See below |
| 10 | talav | Only notes, NO code: docs/handover/talav.md on that branch lists 26 videos seen and the facts | Build game/talav.js from the notes |

Full wishes for 5 to 8 and 10: NEXT_AGENT.md. Working rules: ROUND4_RULES.md (paths there are from an old computer).

## parking (new wish of the owner)
- Open underground parking below the sports complex. People can enter, walk or ride in, and see many scooties parked.
- A gate on the side of the Academic Building facing the sports complex: pictures/side-gate-place.jpg shows the place. It opens into the study hall and library on the GROUND floor: that is the hall with white tables with yellow edges we already have (room id `lib`). Name: "Study hall and library". He leaves by the door he came in.
- The owner answered on 30 December: the scooties are parked at B, the lane side between the sports complex and the Academic Building, under the sports complex. Build the way in there (see pictures/parking-ramp-question.jpg, point B).

## Playing with a friend
Needs a public website (for example GitHub Pages); it does not work inside the claude.ai preview. Never tested on two real devices or over real internet.

## Merging
One branch at a time in the order above: pull main, merge, load test, tools/robot.js must say wentInside 0, both matches start, speed not worse, look at pictures, push, tick WORK_SPLIT.md. a-signs, places, parking and vehicles all touch details.js and game.js: keep both sides. Do not start more than 3 helpers at once on a small computer.
No fest, no real logos, no Google Maps data. Uniforms carry a plain patch and a plain card.
