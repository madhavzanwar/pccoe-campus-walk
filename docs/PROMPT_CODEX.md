You are joining a student project. You start fresh, so here is everything.

THE GAME
"PCCOE campus walk" is an unofficial 3D game of a real college campus: Pimpri Chinchwad College of Engineering (PCCOE), Nigdi, Pune, India. It runs in the browser. You walk, ride a scooter or fly a drone, enter rooms like the library and labs, collect stamps, press V to see your own character, and change between morning, evening, night and rain. The owner, Madhav, is a student there. He wants it to look and move like the real campus.
Repo: https://github.com/madhavzanwar/pccoe-campus-walk
It uses Three.js 0.180 with plain JavaScript files and no build step.
Run: `cd game && python3 -m http.server 8000`, open http://localhost:8000
Test: `npm i three@0.180.0 n8ao@2.1.2` in the main folder, install Playwright for Python and Google Chrome (check the Chrome path in tools/shot.py), then `python3 tools/shot.py '["start",{"js":"@robot.js"}]'`. It must report wentInside 0, which means nobody walks through walls.

READ FIRST
WORK_SPLIT.md, README.md, docs/TASKS.md, docs/FACTS.md (what the real places look like), docs/handover/BUILD_RULES.md (how a part plugs in; paths like /home/claude are from an old computer), docs/handover/VIDEO_NOTES.md, docs/handover/first-look.jpg, and the handover file of the part you are doing.

WHO DOES WHAT
A Claude session does badminton (branch s-badminton) and volleyball (branch s-ground). Do not touch those branches or files game/sports/badminton* and ground_volley.js. You do the jobs below, in this order. The code for 1 to 3 is already written on its branch and loads. Continue it, do not start again.

1. CANTEEN (branch s-canteen, docs/handover/canteen.md). It is under the Architecture building. First a Nescafe coffee shop selling Maggi, pasta, puffs and coffee. Right next to it a vending machine. Further on, stationery and a Xerox shop. Then the main canteen inside, with benches. Check every view by day and night, people eating and queueing, walking from the coffee shop to the food counter, and add simple buttons to buy coffee, snacks and food.
2. FOOTBALL (branch s-football, docs/handover/football.md). On the green ground in front of the IT building. One goal in front of the IT building, one in front of the Architecture building. Only to watch. Check for doubled code first. Real running, kicks that meet the ball, goalkeepers, no sliding.
3. HOSTEL TOP FLOOR (branch s-tabletennis, docs/handover/tabletennis.md). A gym, beside it 2 or 3 table tennis tables, and a carrom table in the same room. My character must be able to play table tennis: 3 levels, 11 points, win by 2, laptop and phone. The game code comes from https://github.com/ibra-kdbra/PingPong-3D (MIT). Do not use its pingpong.glb or ping.mp3.
4. CRICKET AND KABADDI. Wait until Claude has merged s-ground into main, then improve game/sports/ground_cricket.js and ground_kabaddi.js on a new branch. Only to watch. Cricket is in the middle of the wide ground, kabaddi is just in front of the boys hostel after the parked cars.
5. SCREENS AND MENUS. Part 1 of docs/PROMPT_SESSION_B.md: start screen, choose character, settings, big map, small quests, photo mode, phone buttons.
6. PLAYING WITH FRIENDS. Part 2 of the same file: write the ideas, then stop and ask Madhav which ones to build.

RULES
- One job at a time: finish, test, take pictures, merge, push, then tick it in WORK_SPLIT.md.
- Before each merge: pull main, keep both sides' changes (all parts touch game.js, details.js and athlete.js), use main's athletes.json, test again. Never force push and never delete a branch.
- Very real graphics and movement. No bugs. It must also run on a normal laptop.
- No fest or event things. No college logo without permission. No real people's faces or names. No copying from Google Maps or Street View.
- Outside code only with a clear licence such as MIT or CC0. Keep the licence text and add a credit in README.md.
- Never put a password or key in the repo.
- If a fact about the campus is not in FACTS.md or VIDEO_NOTES.md, ask Madhav or mark it as a guess.
- Report in very simple words: what is done, what is a guess, what you did not test, with pictures.

Start by running the game from main, then tell me in 5 lines what you understood, then begin job 1.
