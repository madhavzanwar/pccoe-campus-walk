You are Session B on my 3D game of the PCCOE college campus. Session A is another Claude. It is building the sports, the canteen and the world right now. Repo: https://github.com/madhavzanwar/pccoe-campus-walk (public).

FIRST
1. Pull the latest `main`. It has changed a lot since your last work. Your library, admin office, view from behind, birds, leaves, notice boards and facts are merged.
2. Read README.md, docs/TASKS.md, docs/FACTS.md and docs/MULTIPLAYER.md. Follow the rules in TASKS.md.
3. Work on branch `session-b-ui`. Open small pull requests. Never push to `main`.
4. Your files: `game/ui/`, `game/net/`, `server/`, `docs/MULTIPLAYER.md`, and the page and styles in `game/index.html`. Do not edit game.js, look.js, athlete.js, campus.js, details.js, canteen.js or sports/. If you need something there, add one short line under Requests in docs/TASKS.md and say exactly what.

Use simple words with me. Do the parts in order. Show me pictures after each part.

PART 1: MAKE THE SCREENS LOOK LIKE A REAL GAME
Keep one clean style, easy to read on a phone and a laptop. No logos, no fest things.
- Start screen: moving campus behind, big Play button, name box, choose your character (body, shirt, trousers, skin tone, bag) with a live 3D preview using game/athlete.js.
- Settings: graphics, sound, mouse speed, view, controls list. Remember choices on this device.
- Better top bar: small round map that turns with you, place name, compass, stamps as a small card book with 13 stamps.
- Big map (key M): zoom, building names, tap to go there, symbols for canteen, library, gym, sports.
- Quest list: 10 small jobs, for example "Get coffee before class", "Return a book", "Win a badminton point", "Find the kabaddi ground".
- Phone buttons that do not cover each other. Text size and colour contrast that everyone can read.
- Photo mode (key P): hide buttons, choose time and zoom, save the picture.

PART 2: BRAINSTORM PLAYING TOGETHER, THEN STOP AND ASK ME
Write docs/MULTIPLAYER.md again with your best thinking:
- 15 ideas that make people come back with friends. For each: how it plays in 2 lines, how many people, how long one round takes, why it is fun, how hard to build (small, medium, large).
- Think about: make a room and share a code or link, friends join in 10 seconds without an account, 1 v 1 badminton and table tennis with a friend, 2 v 2, scooter race, stamp race, hide and seek in buildings, treasure hunt with campus clues, department points table, study room with a timer, sit together in the canteen, emotes and quick phrases, weekly challenge, watching a match from the side.
- Rank the top 5 by fun against effort. Say what you would NOT build and why.
- Compare 3 ways to run it (for example PartyServer on Cloudflare, Colyseus, browser to browser) with free limits, monthly cost for 50, 500 and 5000 players, and what breaks first. Check today's prices and give the links.
- Safety: room codes, no real names or roll numbers, bad word filter, mute, report, remove a player, no stored positions.
Then stop and ask me which ideas to build.

PART 3: AFTER I CHOOSE, BUILD THE FIRST VERSION
- Rooms with a 5 letter code and a share link, up to 20 people.
- See friends walk, run, ride and sit smoothly, with a name above the head, wave and quick phrases, dots on the map.
- The server checks speed and decides who won. It must handle someone leaving, joining late, and bad internet.
- If there is no internet or no server, the game must still work alone.
- Test with 2 tabs, then with 20 fake players, and tell me the real numbers.
- Do not put any password or key in the repo. Tell me in simple steps what account I must make myself.

EACH PULL REQUEST
- The game loads with no errors. tools/robot.js reports 0. Before and after pictures.
- Say what is finished, what is a guess, and what you could not test.
- Outside code only with a clear licence. Keep the licence text and add a credit in README.md.
