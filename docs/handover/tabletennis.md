# Hostel gym, table tennis, carrom (branch s-tabletennis)
Owner's words: on the boys hostel top floor there is a gym. On the side of the gym are 2 or 3 table tennis tables where people play, and my character should be able to play too, like badminton, using open source. A carrom table is in the same room as table tennis.
State: sports/tabletennis.js (joins all), tt_room.js (room, gym), tt_body.js (people exercising), tt_engine.js (ball and rival, from open source), tt_rally.js (students playing), tt_play.js (player's game), tt_carrom.js, tt_kit.js. Written, pictures were only starting.
Open source used (MIT): github.com/ibra-kdbra/PingPong-3D (match.js). Do not use its pingpong.glb or ping.mp3 (no source stated).
Left: look at room, contact moments, carrom, player's view; 3 levels, 11 points, win by 2; bat meets ball (under 0.08 m); 100 point self test.

Common: read BUILD_RULES.md and VIDEO_NOTES.md first. The code was saved while the helper was still working. It passes a syntax check only; nobody has reviewed or fully tested it. Read it before trusting it. When merging, take main's athletes.json. Finished = loads with no errors, looks real in pictures, robot test reports 0.
