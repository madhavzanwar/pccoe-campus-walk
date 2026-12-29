# Badminton (branch s-badminton)
Owner's words: the sports complex has 4 badminton courts with 4 nets. Students play there. At the very end there is a washroom. Show students really playing. When my character goes to a court he should be able to play badminton. Use an open source game, not one from scratch.
State: sports/badminton.js (joins all), _hall.js (hall), _sim.js (shuttle flight, rules, rival), _game.js (player's game), _view.js (players and rackets). Licences are in sports/licenses. First pictures were only starting.
Open source used (MIT): github.com/panther37027/pickleball_1226 (flight, shots, rival), github.com/2537885597/badminton_simulation (racket, shuttle), github.com/epcdiy/DeepSeek-Badminton3D (rules). Gravity 9.81, dragK about 0.2125, net 1.524 middle and 1.55 at posts.
Left: look at hall and strokes, racket must meet the shuttle (under 0.12 m), 3 levels, first to 11, touch buttons, washrooms, 100 point self test.

Common: read BUILD_RULES.md and VIDEO_NOTES.md first. The code was saved while the helper was still working. It passes a syntax check only; nobody has reviewed or fully tested it. Read it before trusting it. When merging, take main's athletes.json. Finished = loads with no errors, looks real in pictures, robot test reports 0.
