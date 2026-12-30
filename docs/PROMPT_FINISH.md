You are finishing my 3D game of the PCCOE college campus in Pune: https://github.com/madhavzanwar/pccoe-campus-walk (Three.js 0.180, plain JavaScript, no build step, laptop and phone). Almost everything is already WRITTEN on branches. Your work: test it, repair it, join it into main one part at a time, then make the game ready to launch. Do NOT write these parts again from zero.

==================== READ FIRST ====================
1. `git fetch --all`. Read WORK_SPLIT.md, docs/handover/BUILD_RULES.md, FUN_RULES.md, MONEY_RULES.md, then game/fun/money.js and game/fun/talk.js. Paths like /home/claude or /tmp/nm are from another computer.
2. Map: x = metres east, y = metres north. Three.js place: (x, height, -y). Each part of the game is a module `export async function build(ctx)`; the list of modules is in game/game.js in the line `for(const m of[badminton,tabletennis,...])`.
3. Tests: `npm i three@0.180.0 n8ao@2.1.2` in a folder outside the repo, Playwright for Python and Google Chrome. Then
   `NODE_MODULES=<folder>/node_modules OUT=<pictures folder> python3 tools/shot.py "$(cat tools/merge_test.json)"`
   It starts the game, starts badminton and table tennis and lets a robot walk. Good result: `True`, `True`, `"wentInside":0`. It also saves pictures. `window.__g` helps in tests. Wait 4 seconds before Play is pressed in a test, else you photograph the start screen. A computer without a graphics card shows about 1 picture a second, that is normal.

==================== WHAT IS WHERE ====================
In main and working: gate 3 start with guards, joke ID card, helmet, Xerox shop (game/fun/gate.js); vlogger, fake teacher, mess card man (fun/people.js); coins, shop, notice boards (fun/coins.js); square tents, coffee counter, blue truck removed (archfront.js, canteen.js); gym light; play with a friend; Ganesh Talav; railway; first underground parking. See WORK_SPLIT.md for whether money and carrom are ticked too.
Waiting on branches:
| Branch | What is in it | State |
|---|---|---|
| `fun-coins` | exact money, wallet with history, 28 paid tasks, 23 stamps, energy bar, prices for ID card (50) and helmet (40) | tested: 150 to 60 after both; shop takes money once. Not tested: match and bell prizes, energy while walking |
| `carrom` | carrom against the computer (3 levels), two players, with a friend | tested in 200 boards; not tested: real internet, sound |
| `jobs` | game/fun/jobs.js (rubbish, dustbins, deliveries, lost wallet), game/fun/jokes.js (18 jokes), canteen prices, guard in place of the ATM, study hall students | written, NOT tested by the lead, no pictures seen |
| `mess` | boys hostel door on the Gate 4 side, mess life, thali, chai, biscuits (game/fun/mess.js) | written, NOT tested |
| `dogs` | four dogs (game/fun/dogs.js) and a test script | written, tests not finished |
| `cs-parking` | second underground parking, way up in the gap, door into the building | first version tested, the last extension NOT finished |

UPDATE, 30 December 20:40: fun-coins, carrom, jobs, mess and dogs ARE IN MAIN, and every place that takes or gives coins is tested (tools/coins_all_test.js, "bad" must stay empty). Only `cs-parking` is still waiting, then the part READY TO LAUNCH.

==================== HOW TO JOIN, ONE BY ONE ====================
Order: fun-coins and carrom (if not in main yet), then jobs, mess, dogs, cs-parking. For each:
a) `git checkout main && git pull`, make a test branch, merge the part.
b) If game/game.js clashes: keep the newest `const ctx={...}` line with ALL its entries (for example `get hero(){return heroS},`) and keep EVERY name in the module list. Never lose a name.
c) Every coin goes through money.js: earn(), spend(), lose(). Search the part for `bag.coins` being changed anywhere else and repair it. A thing is given only when spend() was true; double click or closing a box never pays twice.
d) Run the test, LOOK at pictures of the new part from standing height, repair what looks wrong.
e) Merge into main, pull again, push. Commit after every small step with a clear message in simple English. Never force push. Tick WORK_SPLIT.md.

==================== WHAT I WANT IN EACH PART (check it) ====================
MONEY: 1 coin = 1 rupee. Start with 150 once. Prices: ID card 50, helmet 40, coffee 20, chai 10, biscuits 5, Maggi 40, thali 75, dog bite 10. Earn by stamps, tasks, race the bell, winning matches, jobs, coins on the road, each with a limit. The player can always see what he earned and paid. Coins never below 0. He is never stuck without money (Gate 2 is free). After joining, check that thali, chai, maggi, clean, dogrun, dogbite, vlogger, scold and delivery really finish their tasks (events `dispatchEvent(new CustomEvent('campus',{detail:'thali'}))` and so on), and that nobody gives free coffee or food any more. The carrom win must pay 30 like the other sports.
JOBS AND JOKES: rubbish in the bin 5 coins; delivery 25; wallet to the guard 25. Jokes: "5 minutes bhaiya", SHHHHH in the library, viva attack, lift overload, mom's call (at most once in 10 minutes), vending machine, bill split, mystery sabzi, topper, sleeping reader, coder, office windows, leg day, borrower, umpire, old couple, dramatic zoom, report card with real numbers. None may block the player or take money wrongly. ATM and stationery under the tin roof are gone, one guard stands there. About 20 students sit right on the chairs in the Computer Science study hall.
BOYS HOSTEL AND MESS: the entrance is on the Gate 4 side (north side, building `boys`, wall from (39.1,173.1) to (95.4,187.6)). The old side is a plain wall. Mess and lift open from the new side. Students take plates, get dal, rice, bhaji and chapati, sit with friends and chat. Day: lunch thali. Evening: chai in very small steel cups with biscuits, also in the gallery outside. The vlogger stands in front of the new door.
DOGS: four breeds (street dog, shepherd, labrador, small white pomeranian), roam freely, never in walls. If I ride at one he jumps aside and is never hurt, then chases me 60 to 120 seconds; a bite costs 10 coins, at most once in 15 seconds; feeding costs 5 coins and makes him friendly; escaping earns coins. They must look good from 2 metres, no box shapes.
PARKING: one huge underground parking right after Gate 3 under the girls hostel no. 2 (`tower`) AND the new Computer Science building (`hostel3`) and the gap between them, about 250 vehicles. Ramp near Gate 3, a second way up in the gap, a door inside the parking into the Computer Science study hall. Never stuck, nothing floats, good light at night. The first parking stays as it is.

==================== THEN: READY TO LAUNCH ====================
1. One long test of everything together: start at Gate 3 as a new player with 150 coins, buy card and helmet, ride in, coffee, thali, a delivery, a chase, a match, carrom, parking, lake. No errors in the console, no way to get stuck. Then the same as a returning player (reload).
2. Phone size 390 x 844 and laptop 1366 x 768: no button covers another one (coin box, tasks, map, talking box, jump and horn buttons).
3. Speed: compare draw calls and triangles at Gate 3, canteen, Ganesh Talav, both parkings and the mess on Low, Medium and High. Repair the three heaviest places. Measure the first loading size (now about 12 MB) and make it smaller if easy.
4. Old weak points: drain dark at night; library and badminton hall dim at night; volleyball feet slip.
5. A short "How to play" for new players: 4 pictures or lines, can be skipped.
6. Update README.md: what the game is, how to start it, credits and licences.
7. Hosting: Cloudflare Pages, connect the GitHub repo, branch main, no framework, empty build command, output folder `game`. Tell me the steps, I do the login myself. Check that the friend link works from that address.

==================== RULES ====================
- At most 3 sub-agents at a time, each on its own branch and git worktree.
- Never copy or trace Google Maps, Google Earth or Street View. No real logos. No real faces or names of people: the funny people are invented characters. Jokes are about what people do, never about body, religion, caste or gender. No fest or event things.
- Outside code, sounds or pictures only with a clear free licence, credited in README.md. Never put passwords, keys or tokens in the repo.
- Mark guesses in docs/FACTS.md. Say honestly what you did not test.
- If you must stop: commit and push every branch at once and write in WORK_SPLIT.md what is left.
- Talk to me in very simple words, show pictures after each part.
Start now: fetch, tell me in 5 lines what is in main and what is still waiting, then begin with the first part without waiting for me.
