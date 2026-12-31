# Playing together

## What works today
Two friends can play table tennis, badminton or carrom. Press "Play with a friend", make a room and send the code or link.
- `game/net/room.js`: the room. Its comments explain how a sport uses it. The two browsers talk directly (PeerJS, MIT, in `game/net/vendor`); a free public server only helps them find each other.
- `game/ui/friends.js` and `friends.css`: the screen.
- `game/sports/tt_duel.js`, `badminton_friend.js`, `badminton_net.js`, `carrom_play.js`: the games.
- The maker of the room decides the points. Everything from the friend is checked and only shown as plain text.

## Tests
- `node tools/badminton_net_test.mjs` (no browser).
- `tools/badminton_two.py`, `tools/friends_two.py`, `tools/carrom_two.py`: two real pages (see the top of each file).

## Weak points
- Two devices on different networks have not been tested. Some college Wi-Fi and mobile networks block the direct connection; a TURN relay is not set up.

## Ideas for more (not built)
| Idea | How it plays | Work |
|---|---|---|
| Shared walk | See friends as students, wave, sit, emoji | small |
| Stamp race | First to collect all 13 stamps wins | small |
| Freshers' tour | A senior leads, the group follows, "bring everyone to me" button | small |
| Race the bell, together | Same start, random class, last one in is late | small |
| Scooter time trial | Gate 1 to Gate 4, best times, ghost of the best run | medium |
| Hide and seek | One guard, others hide in the campus and rooms | medium |
| Library whisper | In the library only people close to you can read your chat | medium |
| Department cup | Points per department for the week | medium |

## How a shared walk could work (needs a room server, not built)
```
 Player A --- position, 10 times a second ---> ROOM SERVER ---> Player B
          <-- everyone's positions ------------ (checks speed, walls, score)
```
1. Each browser sends place, direction, mode (walk, scooter, drone) and room. About 20 bytes.
2. The server keeps the list, checks that nobody moves too fast, and decides who won.
3. Other players are drawn 100 ms late and moved smoothly between two updates.
4. `people.js` already makes a character from a small list of choices, so send the choices once and not the model.
5. Send only people within about 80 m or in the same room. Far friends show as dots on the map.

## Tools to look at
| Tool | Good for | Licence |
|---|---|---|
| [Colyseus](https://github.com/colyseus/colyseus) | Game rooms, shared state, matchmaking. **Best fit** | MIT |
| [PartyServer](https://github.com/cloudflare/partykit) | Small rooms on Cloudflare, no server to look after | ISC, client MIT |
| [Supabase Realtime](https://github.com/supabase/supabase-js) | Quick demo, plus login and score tables | MIT |
| [Trystero](https://github.com/dmotz/trystero), [PeerJS](https://github.com/peers/peerjs) | 2 to 6 friends, browser to browser. No judge, so cheating is easy | MIT |
| [Socket.IO](https://github.com/socketio/socket.io) | Learning, you write the rooms yourself | MIT |
| [geckos.io](https://github.com/geckosio/geckos.io) | Fast UDP style, only if badminton is built | BSD-3 |
| [snapshot-interpolation](https://github.com/geckosio/snapshot-interpolation) | Smooth movement of other players | BSD-3 |
| [obscenity](https://github.com/jo3-l/obscenity) | Filter bad words in names | MIT |

## Steps
1. Extend `game/net/` so that two tabs see each other move.
2. Name, clothes, map dots.
3. Wave, sit, emoji. Test with 20 people on college Wi-Fi.
4. Stamp race with the server as judge.

## Safety
- Room codes, no open lobby at first. Quick phrases before free chat.
- Mute, report and remove buttons. No real names, photos or roll numbers.
- Do not store positions. Ask the college before using its name or mark in a public game.
