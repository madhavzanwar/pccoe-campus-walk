# Carrom you can play (branch carrom)
## What we looked at and why we chose this
1. drsensor/karambol (BSD-3-Clause): only an empty start of a project, 3 kB of code, no pieces and no rules.
2. CARROM-X, Nikhil-creat/carrom (MIT, JavaScript, November 2026): complete small 2D game with a computer player. Best one, but its sliding depends on the picture speed and its rules are short. We use its way of thinking for the computer: try many shots on a copy of the board, count, take the best.
3. Zafor/carrom-react, bibhuticoder/carrimboard, hanzallah-ashaar/carromBoard (MIT): old, no real rules, no computer player.
4. qburst/striking and samiranrl/Carrom_rl are GPL-3.0, others (Ras-al-Ghul, erilyth, SairamNaragoni ...) have no licence: not used, their code was not copied.
5. So: our own sliding, collisions and pockets from tt_carrom.js, new rules, and the thinking of CARROM-X (text in game/sports/licenses/carromx-MIT.txt).
Licences and descriptions were read on GitHub; only CARROM-X's code was read closely, and none of the games was run.
## Files
- game/sports/carrom_core.js: board, fixed steps (1/480 s), rules, computer player. No page, no Three.js.
- game/sports/carrom_play.js: camera, mouse, finger, keys, score, sounds, friend.
- game/sports/tt_carrom.js: draws pieces and moves the students. `car.game` is set while you play.
- `node tools/carrom_test.mjs 200`: computer against computer and all rules. `python3 tools/carrom_two.py 25 150`: browser, mouse, finger, two pages.
## Rules here
White begins. The colours change with every new board. Own piece in: play again. Queen only after one own piece, then cover it with the next shot (or in the same shot), else it comes back. Striker in: foul, one own piece comes back (or later, if you have none), turn over. The last piece cannot go before the queen is covered: it comes back. Win: pieces the other side has left, +3 for the queen.
Easier than the official rules: no penalty of the whole board, no time limit, no 25 point match, thumb shots backwards are not possible. After 60 shots without a piece the side with fewer pieces wins.
## With a friend
Messages cr.ready, cr.new, cr.aim (live, may get lost), cr.shot (guest to host), cr.res (host: shot and all places), cr.again. The host plays the guest's shot himself and refuses a shot out of turn. Everything is checked for type and range.
## Guesses
Sizes and weights are normal carrom sizes; sliding (0.95 m/s2) and bounce are chosen by feeling. Power of the levels: see LEVELS in carrom_core.js.
## Tested and not tested
Tested: 200 computer boards in node; mouse and finger (6 shots each); boards to the end against Easy, Medium and Hard with shots given by code; two pages, 31 + 10 shots by mouse with the same places after each; end of a board and a new board together (that board was set up nearly finished).
Not tested: a whole match by hand, the real internet, a real phone, sound by ear, speed on a normal computer, lost messages.
