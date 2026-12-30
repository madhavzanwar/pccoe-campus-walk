You are joining my 3D game of the PCCOE college campus in Pune: https://github.com/madhavzanwar/pccoe-campus-walk (Three.js 0.180, plain JavaScript, no build step, runs in the browser on laptop and phone). Do FOUR jobs:
A. Carrom that I can play, alone and with a friend. Use an open source carrom game, do not write one from scratch.
B. Play with a friend online, by link or code, in table tennis, badminton and carrom.
C. Natural sunlight in the gym, table tennis and carrom room, and lights on at night.
D. A big underground parking below the new Computer Science building, next to gate 3.

==================== START ====================
1. `git fetch --all`, then read WORK_SPLIT.md, docs/handover/BUILD_RULES.md, ROUND4_RULES.md, tabletennis.md, badminton.md and docs/FACTS.md. Paths like /home/claude are from another computer.
2. Other sessions work at the same time. NOT yours, do not touch their branches or files: `people`, `vehicles`, `talav`, `railway`, and `parking` (the parking under the SPORTS complex). `a-friends-tt` is now YOURS.
3. Use sub-agents, at most 3 at a time, each on its own branch and in its own git worktree:
   - Agent 1: branch `a-friends-tt` (exists), then `carrom` made from it. Jobs B and A.
   - Agent 2: branch `gym-light` from main. Job C.
   - Agent 3: branch `cs-parking`. Job D.
   Agents 1 and 2 share the gym room. Agent 2 changes game/sports/tt_room.js. Agent 1 changes tabletennis.js, tt_carrom.js and new carrom files, and keeps away from tt_room.js.
4. Tests: `npm i three@0.180.0 n8ao@2.1.2` in a folder outside the repo, install Playwright for Python and Google Chrome, then
   `NODE_MODULES=<folder>/node_modules OUT=<pictures folder> python3 tools/shot.py '["start",{"js":"@robot.js"}]'`
   It must say wentInside 0. The same tool takes pictures, see the notes at its top. The game gives you `window.__g` for tests.
Map: x = metres east, y = metres north. In Three.js: (x, height, -y).

==================== JOB B FIRST: PLAY WITH A FRIEND ====================
MOST OF THIS IS ALREADY WRITTEN on branch `a-friends-tt`, for table tennis AND badminton. It is NOT in main yet. The helper was stopped during its last tests. Read it and finish it. Do not start again.
- game/net/room.js: rooms with a 5 letter code, browser to browser with PeerJS (MIT, a copy is in game/net/vendor). The top of the file explains how a sport uses it.
- game/ui/friends.js: the screen "Play with a friend": make a room, share code or link, join, choose a game.
- game/sports/tt_duel.js: table tennis with a friend. game/sports/badminton_friend.js and badminton_net.js: badminton with a friend.
- tools/friends_two.py and tools/badminton_two.py: tests with two pages. `?net=local` connects two tabs without internet.
What I want:
- I press "Play with a friend", get a link and a code, and send the link on WhatsApp. My friend opens it on his own phone or laptop and lands in my room. We choose table tennis, badminton or carrom, and both of us go straight into the match.
- Works laptop with laptop, phone with phone, and mixed. No login. Each one sees his own side of the table, court or board in front of him.
- My own movement feels immediate. The friend's movement is smooth. Score and points are always the same on both screens.
- Clear simple messages for: wrong code, room full, friend left, internet lost, connection blocked. A short break of the internet should not end the match if it can be saved.
- Rematch button. After the match both are back in the campus, still in the same room, and can choose another game.
- Check everything that comes from the friend: type, range and length. Never use it as HTML.
Finish:
1. Bring the newest main into the branch. In game/game.js keep every module in the module list and keep `m.always` in live().
2. Run both two-page tests. Play one full table tennis match and one full badminton match to the end between two pages. Also test with 150 ms delay and 3% lost messages.
3. Test one time over the real internet, not only `?net=local`. If your computer blocks it, say so and give me the exact steps to test with two phones.
4. The link needs a public https page. Check if GitHub Pages is on for this repo. If not, tell me: Settings, Pages, branch main, folder / (root), Save. The game is then at https://madhavzanwar.github.io/pccoe-campus-walk/game/. The share link must work from that address.
5. PeerJS uses a free public meeting server and direct connections. Some college Wi-Fi and mobile networks block that. Tell me honestly when it fails and what a TURN relay server would cost. Do not sign up for anything and never put a password or key in the repo.
Merge this into main before you start carrom.

==================== JOB A: CARROM ====================
Now: the carrom board stands in the games room on the boys hostel top floor (room id `gym`), and four students play it by themselves (game/sports/tt_carrom.js). I can only watch. I want to play it.
STEP 1, SEARCH. Look on GitHub, itch.io and CodePen for open source carrom games that run in the browser. Search words: carrom javascript, carrom three.js, carrom matter.js, carrom planck.js, carrom phaser, carrom html5 canvas, carrom multiplayer socket.io, karrom, disc pool. Look at 8 or more. Give me a short table: link, licence, language, last change, rules complete or not, computer player or not, online or not, size, how it feels when you run it.
Three places to begin. I have not checked their quality or full licence text:
- https://github.com/drsensor/karambol (JavaScript, listed as BSD-3-Clause, small and simple)
- "Striking" by QBurst, https://www.qburst.com/products/opensource/carrom-board (two players in one browser, licence to be checked)
- https://github.com/samiranrl/Carrom_rl (a carrom simulator with rules, useful for rules and computer player ideas, licence to be checked)
Licence rule: use code only if the repo itself has a clear free licence: MIT, BSD, Apache-2.0, ISC, zlib or CC0. No licence file means we may NOT use it. Ask me before using GPL. Do not copy from Poki, CrazyGames, app stores or any closed game. Keep the licence text in the repo and credit it in README.md. Do not use pictures, sounds, logos or names from the other game unless their licence is clear too.
STEP 2, CHOOSE. Take the one that needs the least work and feels best. We mainly need its physics, rules, turns and computer player. We draw everything with our own 3D board. If no carrom game is good enough and free, do not write a new one: combine our own tt_carrom.js, which already has sliding pieces, collisions, pockets and a function that chooses good shots, with a small free physics library or the open source rules you found. Tell me what you chose and why in 5 lines, then continue without waiting.
STEP 3, PUT IT IN, the same way as badminton and table tennis:
- Walk to the carrom board, the button says "Play carrom". I sit on the free side. The camera looks down at the board like a real player, so all four pockets are visible.
- Laptop: move the striker left and right on the base line, pull back with the mouse to aim and set the power, let go to flick. Phone: the same with a finger, with big enough touch areas. Show a thin aim line and a power bar. Esc or the close button leaves the game.
- Rules: 9 white, 9 black, 1 red queen. White breaks. The striker must stand on the base line, touching both lines or neither. Pocket your own piece and you play again. The queen must be covered. A pocketed striker is a foul, one piece comes back. Turn, score, whose colour, queen and fouls are always clear on the screen. If the open source game has complete rules, follow them and tell me the differences.
- Alone: against the computer, 3 levels, Easy, Medium and Hard. Easy must be beatable by a beginner. Hard must be difficult but not perfect. Also "2 players on this device".
- With a friend: by the same link and code as table tennis. Use game/net/room.js, register carrom with `room.games.set(...)` and add it to the list in game/ui/friends.js. Carrom goes turn by turn, so: the player whose turn it is sends his aim live and his shot (striker place, angle, power). One side, the host, works out the real result and sends the final place of all pieces. After every shot both boards must be exactly the same. Use fixed time steps in the physics.
- Looks: real wood grain, shiny powdered surface, dark frame, round pockets with nets, black, cream and red pieces with ring marks, an ivory striker, soft shadows. The three other students stay around the board and watch or play. A hand flicks the striker.
- Sounds through `ctx.sfx` (notes near the end of game/sound.js): striker hits a piece, piece hits a piece, wooden frame, piece falls in the pocket, soft slide. Louder for harder hits. The names in game/sound.js for room `gym` already have a disc sound.
- When nobody plays, the four students continue as today.
PROVE: 200 computer against computer boards without a stuck piece, a piece outside the board or an endless turn. Easy, Medium and Hard have clearly different strength, give the numbers. One full board against the computer by mouse and one by touch at 390 x 844. One full board between two pages with exactly the same positions after each shot.

==================== JOB C: SUNLIGHT AND LIGHTS IN THE GYM, TABLE TENNIS AND CARROM ROOM ====================
Now this room is too dark and looks unnatural. It is on the top floor, so by day it must be bright and full of sunlight, and at night the lights must be on.
Where: game/sports/tt_room.js (room, windows, tubes, `roomLight`, window view `viewMat`), room id `gym`, 30 x 16 m, 3.4 m high. Windows are on both long sides. game/game.js has one lamp for all rooms (`rl`, set in `enter`). `ctx.time()` gives 0 day, 1 evening, 2 night, 3 rain. All rooms stand far away from the campus (x above 600), so the real sun does not come through these windows by itself.
What I want:
- DAY: sunlight clearly comes in through the windows. Bright window-shaped patches on the floor, tables and gym machines, slightly slanted, with the shadow of the window bars. Soft bright light in the whole room, light bouncing from the cream walls and off-white tiles, bright sky in the windows, light soft shadows under tables, machines and people. No black corners, but also no flat white look. Blue tables and red rails keep strong natural colours.
- EVENING: low warm orange sun, long patches, some tubes already on.
- NIGHT: all tube lights are ON and really light the room: bright tubes, clear light on tables, machines and faces, soft shadows, reflections of the tubes on the shiny tiles. Dark sky and small city lights in the windows. Bright enough to play table tennis comfortably.
- RAIN: grey daylight and tubes on.
- The change must also work when I change the time while standing in the room.
- The table tennis ball, carrom pieces and score must be easy to see at every time.
How: keep it fast. For example one sun light with its own shadow only while I am in this room, a few wide lamps without shadows, ready-made light patches and a better `roomLight` for each time. Lights of this room are off when I am outside. Do not make the campus or other rooms darker, brighter or slower. After it works, look at the badminton hall and the library too. If they have the same problem, tell me and show pictures, but do not change them without asking.
PROVE: before and after pictures from the same 5 places (door, gym side, table tennis, player's view at the table, carrom) for day, evening, night and rain. Measure the average brightness of the pictures, and the speed before and after on High and Low quality.

==================== JOB D: BIG UNDERGROUND PARKING BELOW THE NEW COMPUTER SCIENCE BUILDING ====================
Right after you enter from gate 3 there is a huge parking space just below the new Computer Science building. Make it like the parking under the sports complex, but BIGGER.
- The building has id `hostel3` in game/campus.js, "New Computer Science building", with its middle near (-7,-148). Gate 3 is at (26,-199.5). The wall nearest to gate 3 goes from (-3.2,-172.3) to (15.6,-146), on the lane between this building and "Girls hostel no. 2 and canteen". The wall from (-30.2,-153.9) to (-3.2,-172.3) looks to the other side.
- The exact entrance is not known. First guess: on the lane side, at the end nearest to gate 3, so I see it right after entering. Mark it as a GUESS in docs/FACTS.md, send me one picture from the gate and one map picture with the place marked, and ask me if it is right. Continue without waiting, and make the place easy to change in one line.
- The parking under the sports complex is already written: branch `parking`, file game/parking.js. Another agent is finishing it. Do not write a second one from scratch and do not change that branch. Wait until it is in main, then make its code usable for two buildings, with settings for building, wall, ramp place, size, number of vehicles. If it is not in main when you reach this job, make `cs-parking` from the branch `parking` and tell me.
- Size: about 1.5 to 2 times the area of the first one, under the whole building. Two wide lanes, a wide two-way ramp, 200 or more scooties and motorbikes in long straight rows with some empty places, 10 to 15 cars, some bicycles.
- Look: real opening in the ground with side walls, height bar with "PARKING", yellow-black edges, light coming from inside. Inside: concrete ceiling with beams, numbered pillars, painted bays, arrows, tube lights, pipes, fire buckets, oil stains and tyre marks, a guard at a small desk, students parking, walking and leaving. Stairs up as a second way out. It must be clearly visible inside, also at night.
- Vehicles: use the good models from game/vehicles.js with `parkRow` when they are in main. Notes are in docs/handover/vehicles.md on branch `vehicles`. Do not make your own models.
- I can walk in, ride in on my scooter, drive around, and come out again. Never stuck, never through pillars, walls or vehicles, feet and wheels always on the floor. The drone cannot enter. Sound inside: small echo, scooter engines, far horn.
- The study hall inside this building (room id `cs`) and its door must still work. Nothing of the building above may float or have a hole.
- Add "Parking, Computer Science building" to the big map (game/ui/map.js) and to one signpost near gate 3 (game/signs.js).
PROVE: 50 walks and 50 rides in and out from different angles with 0 stuck, robot test wentInside 0, speed inside, at the ramp and at gate 3 compared with main.

==================== RULES FOR ALL JOBS ====================
- Very real graphics, smooth, no bugs. Look at your own pictures from standing height and fix everything that looks cheap before you show me.
- Works on a normal laptop and on a phone. Things far away or hidden cost nothing.
- Change as few lines as possible in game/game.js, game/details.js, game/index.html and game/ui, because others edit them too.
- Never copy or trace Google Maps, Google Earth or Street View. No real logos, faces or names of people. No fest or event things.
- Outside code, sounds or pictures only with a clear free licence, credited in README.md.
- Never write passwords, keys or tokens in the repo. Do not open accounts or pay for anything.
- Order for main: B, C, A, D. One job at a time: pull the newest main, merge main into your branch, test again, merge into main, pull again, push. Keep everyone's changes. Never force push, never delete a branch.
- After each merge: the game loads with no errors, wentInside 0, badminton and table tennis still start, not slower than before.
- Commit messages in simple English. Tick the job in WORK_SPLIT.md, mark every guess in docs/FACTS.md, write a short docs/handover note for each job.
- If you must stop early: commit and push every branch at once and write what is left.
- Talk to me in very simple words. After each job show pictures and say honestly what you did not test.
Start now: pull, run branch `a-friends-tt`, tell me in 5 lines what already works and what is missing, then continue without waiting.
